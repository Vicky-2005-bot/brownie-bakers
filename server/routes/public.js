import express from 'express'
import { z } from 'zod'
import { getSetting, tx } from '../db.js'
import { parse, HttpError, notFound } from '../lib/http.js'
import { listCategories, orderView, productRow, publicSettings } from '../lib/catalog.js'
import { phoneKey, publicOrderId, rateLimiter } from '../lib/security.js'

const phone = z
  .string()
  .trim()
  .refine((v) => /^\+?[\d\s-]{10,16}$/.test(v) && phoneKey(v).length === 10, 'Enter a valid 10-digit mobile number')
const text = (max) => z.string().trim().max(max)

const orderSchema = z.object({
  items: z.array(z.object({ productId: z.number().int().positive(), qty: z.number().int().min(1) })).min(1, 'Your cart is empty').max(50),
  customer: z.object({
    name: text(80).min(2, 'Enter your name'),
    phone,
    email: z.union([z.literal(''), z.email('Enter a valid email').max(120)]).optional(),
  }),
  branchId: z.string().min(1, 'Choose a branch'),
  fulfilment: z.enum(['pickup', 'delivery']),
  address: text(400).optional(),
  scheduledDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date').optional().or(z.literal('')),
  scheduledTime: z.string().regex(/^\d{2}:\d{2}$/, 'Choose a time').optional().or(z.literal('')),
  notes: text(500).optional(),
  paymentMethod: z.enum(['online', 'store']),
  website: z.string().max(0).optional(), // honeypot
})

const verifySchema = z.object({
  razorpay_order_id: z.string().min(1).max(64),
  razorpay_payment_id: z.string().min(1).max(64),
  razorpay_signature: z.string().min(1).max(256),
})

const reviewSchema = z.object({
  name: text(60).min(2, 'Enter your name'),
  rating: z.number().int().min(1).max(5),
  message: text(1000).min(10, 'Tell us a little more (10+ characters)'),
  website: z.string().max(0).optional(),
})

const enquirySchema = z.object({
  name: text(80).min(2, 'Enter your name'),
  phone,
  message: text(1500).min(5, 'Enter a message'),
  website: z.string().max(0).optional(),
})

export function publicRoutes({ db, cfg, razorpay, log }) {
  const r = express.Router()
  const writeLimit = rateLimiter({ windowMs: 10 * 60_000, max: 20 })
  const lookupLimit = rateLimiter({ windowMs: 10 * 60_000, max: 40 })

  r.get('/health', (req, res) => {
    db.prepare('SELECT 1').get()
    res.json({ ok: true })
  })

  r.get('/settings', (req, res) => res.json(publicSettings(db, cfg)))

  r.get('/products', (req, res) => {
    const products = db
      .prepare('SELECT * FROM products WHERE archived = 0 ORDER BY sort, id')
      .all()
      .map(productRow)
    res.set('Cache-Control', 'no-cache')
    res.json({ categories: listCategories(db), products })
  })

  r.get('/reviews', (req, res) => {
    const features = getSetting(db, 'features')
    if (!features.reviews) return res.json({ reviews: [] })
    const reviews = db
      .prepare("SELECT id, name, rating, message, created_at AS createdAt FROM reviews WHERE status = 'approved' ORDER BY id DESC LIMIT 30")
      .all()
    res.json({ reviews })
  })

  // ---------- Orders ----------
  r.post('/orders', writeLimit, async (req, res) => {
    const body = parse(orderSchema, req.body)
    if (body.website) return res.status(400).json({ error: 'Unable to place order.' })
    const features = getSetting(db, 'features')
    const ordering = getSetting(db, 'ordering')
    const business = getSetting(db, 'business')
    const settings = publicSettings(db, cfg)
    if (!features.onlineOrdering) throw new HttpError(403, 'Online ordering is switched off. Please order on WhatsApp.')

    const branch = business.branches.find((b) => b.id === body.branchId)
    if (!branch) throw new HttpError(400, 'Choose a branch.', { branchId: 'Choose a branch' })
    if (body.fulfilment === 'delivery') {
      if (!features.delivery) throw new HttpError(400, 'Delivery is not available. Please choose pickup.', { fulfilment: 'Delivery is not available' })
      if (!body.address || body.address.length < 10) throw new HttpError(400, 'Enter your delivery address.', { address: 'Enter the full address' })
    }
    if (body.paymentMethod === 'online' && !settings.features.onlinePayments)
      throw new HttpError(400, 'Online payment is not available right now. Choose pay at store.', { paymentMethod: 'Not available' })
    if (body.paymentMethod === 'store' && !settings.features.payAtStore)
      throw new HttpError(400, 'Please pay online for this order.', { paymentMethod: 'Not available' })
    if (body.scheduledDate) {
      const d = new Date(body.scheduledDate + 'T23:59:59+05:30')
      if (Number.isNaN(+d) || d < new Date()) throw new HttpError(400, 'Choose a date from today onwards.', { scheduledDate: 'Date is in the past' })
    }

    // Merge duplicate lines, then price everything from the database. Client prices are never trusted.
    const qtyById = new Map()
    for (const it of body.items) qtyById.set(it.productId, (qtyById.get(it.productId) || 0) + it.qty)
    const getProduct = db.prepare('SELECT * FROM products WHERE id = ? AND archived = 0')
    const lines = []
    for (const [id, qty] of qtyById) {
      const p = getProduct.get(id)
      if (!p) throw new HttpError(400, 'An item in your cart is no longer on the menu. Please refresh.')
      if (!p.available) throw new HttpError(400, `${p.name} is sold out right now.`)
      if (p.price_paise == null || p.price_paise <= 0) throw new HttpError(400, `${p.name} is priced on request. Please enquire on WhatsApp.`)
      if (qty > ordering.maxQtyPerItem) throw new HttpError(400, `You can order up to ${ordering.maxQtyPerItem} of ${p.name} online.`)
      lines.push({ product: p, qty, total: p.price_paise * qty })
    }
    const subtotal = lines.reduce((s, l) => s + l.total, 0)
    if (subtotal < (ordering.minOrderPaise || 0))
      throw new HttpError(400, `Minimum order is ₹${(ordering.minOrderPaise / 100).toLocaleString('en-IN')}.`)
    let deliveryFee = 0
    if (body.fulfilment === 'delivery') {
      const freeAbove = ordering.freeDeliveryAbovePaise
      deliveryFee = freeAbove != null && subtotal >= freeAbove ? 0 : ordering.deliveryFeePaise || 0
    }
    const total = subtotal + deliveryFee

    const publicId = publicOrderId()
    const online = body.paymentMethod === 'online'
    const orderId = tx(db, () => {
      const info = db
        .prepare(`INSERT INTO orders (public_id, status, payment_method, payment_status, subtotal_paise, delivery_fee_paise, total_paise,
          customer_name, customer_phone, customer_email, branch_id, fulfilment, address, scheduled_date, scheduled_time, notes)
          VALUES (?, ?, ?, 'unpaid', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(
          publicId,
          online ? 'pending_payment' : 'placed',
          body.paymentMethod,
          subtotal,
          deliveryFee,
          total,
          body.customer.name,
          body.customer.phone,
          body.customer.email || null,
          branch.id,
          body.fulfilment,
          body.fulfilment === 'delivery' ? body.address : null,
          body.scheduledDate || null,
          body.scheduledTime || null,
          body.notes || null
        )
      const ins = db.prepare('INSERT INTO order_items (order_id, product_id, name, unit_price_paise, qty, line_total_paise) VALUES (?, ?, ?, ?, ?, ?)')
      for (const l of lines) ins.run(info.lastInsertRowid, l.product.id, l.product.name, l.product.price_paise, l.qty, l.total)
      return info.lastInsertRowid
    })

    let payment = null
    if (online) {
      try {
        const rzp = await razorpay.createOrder({ amountPaise: total, receipt: publicId, notes: { order: publicId } })
        db.prepare("UPDATE orders SET razorpay_order_id = ?, updated_at = datetime('now') WHERE id = ?").run(rzp.id, orderId)
        payment = {
          keyId: razorpay.keyId,
          razorpayOrderId: rzp.id,
          amount: total,
          currency: 'INR',
          name: business.name,
          prefill: { name: body.customer.name, contact: body.customer.phone, email: body.customer.email || undefined },
        }
      } catch (e) {
        db.prepare("UPDATE orders SET status = 'cancelled', payment_status = 'failed', updated_at = datetime('now') WHERE id = ?").run(orderId)
        throw e
      }
    }
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId)
    log.info(`order ${publicId} created (${body.paymentMethod}, ₹${total / 100})`)
    res.status(201).json({ order: orderView(db, order), payment })
  })

  r.post('/orders/:publicId/verify-payment', writeLimit, (req, res) => {
    const body = parse(verifySchema, req.body)
    const order = db.prepare('SELECT * FROM orders WHERE public_id = ?').get(req.params.publicId)
    if (!order || order.razorpay_order_id !== body.razorpay_order_id) throw notFound('Order not found.')
    if (order.payment_status === 'paid') return res.json({ order: orderView(db, order) })
    const ok = razorpay.verifyPaymentSignature({
      orderId: body.razorpay_order_id,
      paymentId: body.razorpay_payment_id,
      signature: body.razorpay_signature,
    })
    if (!ok) throw new HttpError(400, 'We could not verify this payment. If money was deducted, contact us with your order number.')
    markPaid(db, order.razorpay_order_id, body.razorpay_payment_id)
    log.info(`order ${order.public_id} paid (${body.razorpay_payment_id})`)
    res.json({ order: orderView(db, db.prepare('SELECT * FROM orders WHERE id = ?').get(order.id)) })
  })

  r.get('/orders/:publicId', lookupLimit, (req, res) => {
    const order = db.prepare('SELECT * FROM orders WHERE public_id = ?').get(String(req.params.publicId).toUpperCase())
    // The phone number acts as a second factor, so order ids alone reveal nothing.
    if (!order || phoneKey(order.customer_phone) !== phoneKey(req.query.phone) || !phoneKey(req.query.phone)) throw notFound('No order matches that number and phone.')
    res.json({ order: orderView(db, order) })
  })

  // ---------- Reviews & enquiries ----------
  r.post('/reviews', writeLimit, (req, res) => {
    if (!getSetting(db, 'features').reviews) throw new HttpError(403, 'Reviews are closed.')
    const body = parse(reviewSchema, req.body)
    if (!body.website) db.prepare('INSERT INTO reviews (name, rating, message) VALUES (?, ?, ?)').run(body.name, body.rating, body.message)
    res.status(201).json({ ok: true, message: 'Thank you! Your review will appear once it has been approved.' })
  })

  r.post('/enquiries', writeLimit, (req, res) => {
    if (!getSetting(db, 'features').enquiries) throw new HttpError(403, 'The contact form is closed. Please message us on WhatsApp.')
    const body = parse(enquirySchema, req.body)
    if (!body.website) db.prepare('INSERT INTO enquiries (name, phone, message) VALUES (?, ?, ?)').run(body.name, body.phone, body.message)
    res.status(201).json({ ok: true, message: 'Thanks! We will get back to you shortly.' })
  })

  return r
}

/** Idempotently mark an order paid (used by checkout verification and the webhook). */
export function markPaid(db, razorpayOrderId, paymentId) {
  return db
    .prepare(`UPDATE orders SET payment_status = 'paid', razorpay_payment_id = COALESCE(razorpay_payment_id, ?),
      status = CASE WHEN status IN ('pending_payment', 'expired', 'cancelled') THEN 'placed' ELSE status END,
      paid_at = COALESCE(paid_at, datetime('now')), updated_at = datetime('now')
      WHERE razorpay_order_id = ? AND payment_status != 'paid'`)
    .run(paymentId, razorpayOrderId).changes
}
