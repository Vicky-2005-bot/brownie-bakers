import { hmacHex, safeEqualHex } from '../lib/security.js'
import { HttpError } from '../lib/http.js'

/**
 * Minimal Razorpay client (Orders API + signature checks). No SDK needed.
 * Docs: https://razorpay.com/docs/payments/server-integration/nodejs/
 */
export function createRazorpay(cfg) {
  const { keyId, keySecret, webhookSecret, apiBase, enabled } = cfg.razorpay

  async function createOrder({ amountPaise, receipt, notes }) {
    if (!enabled) throw new HttpError(503, 'Online payment is not available right now.')
    const res = await fetch(`${apiBase}/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Basic ' + Buffer.from(`${keyId}:${keySecret}`).toString('base64'),
      },
      body: JSON.stringify({ amount: amountPaise, currency: 'INR', receipt, notes }),
      signal: AbortSignal.timeout(15_000),
    }).catch(() => {
      throw new HttpError(502, 'Could not reach the payment provider. Please try again.')
    })
    const body = await res.json().catch(() => ({}))
    if (!res.ok || !body.id) {
      throw new HttpError(502, 'The payment provider rejected the request. Please try again or choose pay at store.')
    }
    return body
  }

  /** Checkout handler signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret) */
  function verifyPaymentSignature({ orderId, paymentId, signature }) {
    if (!enabled || !orderId || !paymentId || !signature) return false
    return safeEqualHex(hmacHex(keySecret, `${orderId}|${paymentId}`), signature)
  }

  /** Webhook signature: HMAC_SHA256(raw_body, webhook_secret) */
  function verifyWebhookSignature(rawBody, signature) {
    if (!webhookSecret || !signature) return false
    return safeEqualHex(hmacHex(webhookSecret, rawBody), signature)
  }

  return { enabled, keyId, webhookConfigured: Boolean(webhookSecret), createOrder, verifyPaymentSignature, verifyWebhookSignature }
}
