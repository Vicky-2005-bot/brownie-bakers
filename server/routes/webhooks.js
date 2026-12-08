import express from 'express'
import { markPaid } from './public.js'

/** Razorpay webhook: a safety net in case the customer closes the tab before checkout verification. */
export function webhookRoutes({ db, razorpay, log }) {
  const r = express.Router()
  r.post('/razorpay', express.raw({ type: '*/*', limit: '1mb' }), (req, res) => {
    const raw = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0)
    if (!razorpay.verifyWebhookSignature(raw, req.get('x-razorpay-signature'))) {
      log.warn('rejected webhook with bad signature')
      return res.status(400).json({ error: 'invalid signature' })
    }
    let event
    try {
      event = JSON.parse(raw.toString('utf8'))
    } catch {
      return res.status(400).json({ error: 'bad json' })
    }
    const eventId = req.get('x-razorpay-event-id') || null
    const payment = event?.payload?.payment?.entity
    const rzpOrderId = payment?.order_id || event?.payload?.order?.entity?.id || null
    try {
      db.prepare('INSERT INTO payment_events (event_id, type, razorpay_order_id, payload) VALUES (?, ?, ?, ?)').run(eventId, String(event.event), rzpOrderId, raw.toString('utf8').slice(0, 20000))
    } catch (e) {
      if (String(e.message).includes('UNIQUE')) return res.json({ ok: true, duplicate: true })
      throw e
    }
    if ((event.event === 'payment.captured' || event.event === 'order.paid') && rzpOrderId) {
      const order = db.prepare('SELECT total_paise FROM orders WHERE razorpay_order_id = ?').get(rzpOrderId)
      if (order && payment && payment.amount !== order.total_paise) log.warn(`webhook amount mismatch for ${rzpOrderId}`)
      else if (order && markPaid(db, rzpOrderId, payment?.id || null)) log.info(`webhook marked ${rzpOrderId} paid`)
    } else if (event.event === 'payment.failed' && rzpOrderId) {
      db.prepare("UPDATE orders SET payment_status = 'failed', updated_at = datetime('now') WHERE razorpay_order_id = ? AND payment_status = 'unpaid'").run(rzpOrderId)
    } else if (event.event === 'refund.processed' && payment?.order_id) {
      db.prepare("UPDATE orders SET payment_status = 'refunded', updated_at = datetime('now') WHERE razorpay_order_id = ?").run(payment.order_id)
    }
    res.json({ ok: true })
  })
  return r
}
