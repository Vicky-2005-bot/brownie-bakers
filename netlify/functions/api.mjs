// Brownie Bakers API (Netlify Function). Public: catalog, QR image, order/enquiry log.
// Admin (signed-in only): orders, menu prices and availability, settings, QR upload, password.
import { z } from 'zod'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { menu as baseMenu } from '../../src/data/menu.js'
import { branches as baseBranches } from '../../src/data/locations.js'
import { payment as basePayment } from '../../src/data/payment.js'
import { applyOverrides, validPrice } from '../../src/data/applyCatalog.js'
import { json, fail, sameOrigin, readJSON, HttpError } from '../lib/http.mjs'
import { getJSON, setJSON, listKeys, getBinary, setBinary } from '../lib/store.mjs'
import { limited, clearLimit } from '../lib/ratelimit.mjs'
import { pruneOrders } from '../lib/cleanup.mjs'
import { verifyLogin, sessionCookie, clearCookie, currentAdmin, changePassword, MIN_PASSWORD } from '../lib/auth.mjs'

export const config = { path: '/api/*' }

const branchIds = baseBranches.map((b) => b.id)
// Orders per connection per hour (raise locally with ORDER_RATE_LIMIT for tests).
const ORDER_LIMIT = Number(process.env.ORDER_RATE_LIMIT) || 15
// Orders for the whole site per hour: stops a flood of fake orders from many connections.
const ORDER_GLOBAL_LIMIT = Math.max(300, ORDER_LIMIT)
const STATUSES = ['new', 'confirmed', 'ready', 'completed', 'cancelled']

const text = (max) => z.string().trim().max(max)
const phone = z.string().trim().max(20).regex(/^[+\d\s()-]*$/, 'Invalid phone')
const ref = z.string().regex(/^BB-[A-Z0-9]{4,10}$/)

const orderSchema = z.object({
  kind: z.literal('order'),
  ref,
  name: text(80).min(2),
  phone: phone.optional().default(''),
  branch: z.enum(branchIds),
  method: text(60),
  when: text(80).optional().default(''),
  notes: text(600).optional().default(''),
  lines: z.array(z.object({ id: z.string().max(80), size: z.string().max(30).nullable(), qty: z.number().int().min(1).max(50) })).min(1).max(40),
})

const enquirySchema = z.object({
  kind: z.literal('enquiry'),
  ref,
  name: text(80).min(2),
  phone: phone.min(10),
  type: text(60).min(2),
  flavour: text(80).min(2),
  weight: text(30),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  branch: z.enum(branchIds),
  method: text(60),
  message: text(600).optional().default(''),
  hasImage: z.boolean().optional().default(false),
})

const itemPatch = z.object({
  prices: z.record(z.string().max(30), z.number().int().min(0).max(100000)).optional(),
  price: z.number().int().min(0).max(100000).optional(),
  soldOut: z.boolean().optional(),
  hidden: z.boolean().optional(),
})

const settingsSchema = z.object({
  notice: text(160).optional(),
  payment: z
    .object({
      enabled: z.boolean(),
      testMode: z.boolean(),
      upiId: z.string().trim().regex(/^[\w.\-]{2,64}@[a-zA-Z][\w]{1,40}$/, 'Invalid UPI ID'),
      payeeName: text(60).min(2),
      qrVersion: z.string().max(30).optional(),
    })
    .optional(),
  branches: z
    .record(
      z.enum(branchIds),
      z.object({
        whatsapp: z.string().regex(/^91\d{10}$/, 'WhatsApp number: 91 followed by 10 digits'),
        phones: z.array(z.string().trim().regex(/^\d{5} \d{5}$/, 'Phone format: 12345 67890')).min(1).max(3),
      })
    )
    .optional(),
})

const loginSchema = z.object({ email: z.string().trim().max(200), password: z.string().max(200) })
const passwordSchema = z.object({ current: z.string().max(200), next: z.string().min(MIN_PASSWORD, `New password must be at least ${MIN_PASSWORD} characters`).max(200) })

const payOrderSchema = z.object({
  amount: z.number().min(1).max(100000),
  branch: z.enum(branchIds),
  ref: ref.optional().or(z.literal('')),
})
const payVerifySchema = z.object({
  razorpay_order_id: z.string().regex(/^order_[A-Za-z0-9]{6,40}$/),
  razorpay_payment_id: z.string().regex(/^pay_[A-Za-z0-9]{6,40}$/),
  razorpay_signature: z.string().regex(/^[a-f0-9]{64}$/),
})
const rzpKeys = () => ({ id: process.env.RAZORPAY_KEY_ID || '', secret: process.env.RAZORPAY_KEY_SECRET || '' })

const parse = (schema, data) => {
  const r = schema.safeParse(data)
  if (!r.success) throw new HttpError(400, r.error.issues[0]?.message || 'Invalid data')
  return r.data
}

async function pricedMenu() {
  const items = structuredClone(baseMenu)
  applyOverrides(items, await getJSON('catalog', {}))
  return Object.fromEntries(items.map((i) => [i.id, i]))
}

function unitPrice(item, size) {
  const p = item.pricing
  if (p.type === 'fixed') return p.price
  if (p.type === 'sizes') return p.sizes.find((s) => s.label === size)?.price ?? null
  return null
}

const ipOf = (context, req) => context.ip || req.headers.get('x-nf-client-connection-ip') || 'unknown'

export default async function handler(req, context) {
  const url = new URL(req.url)
  const path = url.pathname.replace(/^\/api/, '').replace(/\/+$/, '') || '/'
  const method = req.method
  try {
    if (method !== 'GET' && method !== 'HEAD' && !sameOrigin(req)) return fail(403, 'Blocked')

    // ---------- public ----------
    if (method === 'GET' && path === '/health') return json(200, { ok: true, time: new Date().toISOString() })

    if (method === 'GET' && path === '/catalog') {
      const [catalog, settings] = await Promise.all([getJSON('catalog', {}), getJSON('settings', {})])
      return json(200, { catalog, settings }, { 'cache-control': 'public, max-age=30' })
    }

    if (method === 'GET' && path === '/qr') {
      const qr = await getBinary('qr')
      if (!qr) return fail(404, 'No QR uploaded')
      return new Response(qr.data, { headers: { 'content-type': qr.metadata?.type || 'image/png', 'cache-control': 'public, max-age=300' } })
    }

    if (method === 'POST' && path === '/orders') {
      if (await limited('orders', ipOf(context, req), ORDER_LIMIT, 3600_000)) return fail(429, 'Too many orders from this connection. Please try again later.')
      if (await limited('orders-all', 'site', ORDER_GLOBAL_LIMIT, 3600_000)) return fail(429, 'We are receiving a lot of orders right now. Please send yours on WhatsApp.')
      const body = await readJSON(req)
      if (!body || typeof body !== 'object') return fail(400, 'Invalid data')
      // Honeypot: a hidden field people never fill in; bots often do. Pretend it worked.
      if (body.website) return json(201, { ok: true, ref: String(body.ref || '') })
      delete body.website
      const record = body.kind === 'enquiry' ? parse(enquirySchema, body) : await priceOrder(parse(orderSchema, body))
      const now = new Date()
      const key = `orders/${now.getTime()}-${record.ref}`
      await setJSON(key, { ...record, key, createdAt: now.toISOString(), status: 'new', paid: false })
      return json(201, { ok: true, ref: record.ref })
    }

    // ---------- Razorpay (pay the amount the branch confirmed) ----------
    if (method === 'GET' && path === '/pay/config') {
      const { id, secret } = rzpKeys()
      return json(200, { enabled: !!(id && secret), keyId: id && secret ? id : null, testMode: !!id && id.startsWith('rzp_test_') })
    }

    if (method === 'POST' && path === '/pay/order') {
      const { id, secret } = rzpKeys()
      if (!id || !secret) return fail(503, 'Card and UPI checkout is not set up yet. Please pay by UPI below.')
      if (await limited('payorder', ipOf(context, req), 20, 3600_000)) return fail(429, 'Too many payment attempts. Please try again later.')
      const p = parse(payOrderSchema, await readJSON(req, 2000))
      const amount = Math.round(p.amount * 100)
      const r = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64') },
        body: JSON.stringify({ amount, currency: 'INR', receipt: (p.ref || 'BB-' + Date.now().toString(36)).slice(0, 40), notes: { branch: p.branch, ref: p.ref || '' } }),
      })
      const o = await r.json().catch(() => null)
      if (!r.ok || !o?.id) {
        console.error('razorpay order failed', r.status, o?.error?.description)
        return fail(502, 'Could not start the payment. Please try again or pay by UPI below.')
      }
      await setJSON('payorders/' + o.id, { amount, branch: p.branch, ref: p.ref || '', createdAt: new Date().toISOString() })
      return json(201, { orderId: o.id, amount, currency: 'INR', keyId: id })
    }

    if (method === 'POST' && path === '/pay/verify') {
      const { secret } = rzpKeys()
      if (!secret) return fail(503, 'Not set up')
      const v = parse(payVerifySchema, await readJSON(req, 2000))
      const expected = createHmac('sha256', secret).update(v.razorpay_order_id + '|' + v.razorpay_payment_id).digest('hex')
      const a = Buffer.from(expected), b = Buffer.from(v.razorpay_signature)
      if (a.length !== b.length || !timingSafeEqual(a, b)) return fail(400, 'Payment could not be verified')
      const po = await getJSON('payorders/' + v.razorpay_order_id)
      if (!po) return fail(400, 'Unknown payment')
      const now = new Date()
      await setJSON(`payments/${now.getTime()}-${v.razorpay_payment_id}`, { ...po, orderId: v.razorpay_order_id, paymentId: v.razorpay_payment_id, paidAt: now.toISOString() })
      if (po.ref) {
        const key = (await listKeys('orders/')).find((k) => k.endsWith('-' + po.ref))
        if (key) {
          const order = await getJSON(key)
          if (order) await setJSON(key, { ...order, paid: true, paymentId: v.razorpay_payment_id, paidAmount: po.amount / 100 })
        }
      }
      return json(200, { ok: true, paymentId: v.razorpay_payment_id, amount: po.amount / 100 })
    }

    // ---------- admin ----------
    if (method === 'POST' && path === '/admin/login') {
      const ip = ipOf(context, req)
      const { email, password } = parse(loginSchema, await readJSON(req, 2000))
      // Count the attempt before checking the password, per connection, per email and for the whole site.
      const over = await Promise.all([
        limited('login', ip, 8, 15 * 60_000),
        limited('login-email', email.toLowerCase(), 10, 15 * 60_000),
        limited('login-all', 'site', 100, 15 * 60_000),
      ])
      if (over.some(Boolean)) return fail(429, 'Too many attempts. Wait 15 minutes and try again.')
      const admin = await verifyLogin(email, password)
      if (!admin) return fail(401, 'Wrong email or password')
      await Promise.all([clearLimit('login', ip), clearLimit('login-email', email.toLowerCase())])
      return json(200, { email: admin.email }, { 'set-cookie': sessionCookie(req, admin) })
    }

    if (method === 'POST' && path === '/admin/logout') return json(200, { ok: true }, { 'set-cookie': clearCookie(req) })

    if (!path.startsWith('/admin/')) return fail(404, 'Not found')

    const admin = await currentAdmin(req)
    if (!admin) return fail(401, 'Please sign in')

    if (method === 'GET' && path === '/admin/me') return json(200, { email: admin })

    if (method === 'GET' && path === '/admin/orders') {
      await pruneOrders()
      const keys = (await listKeys('orders/')).sort().reverse().slice(0, 300)
      const orders = (await Promise.all(keys.map((k) => getJSON(k)))).filter(Boolean)
      return json(200, { orders })
    }

    const orderMatch = path.match(/^\/admin\/orders\/(orders\/\d+-BB-[A-Z0-9]+)$/)
    if (method === 'PATCH' && orderMatch) {
      const key = orderMatch[1]
      const patch = parse(z.object({ status: z.enum(STATUSES).optional(), paid: z.boolean().optional() }), await readJSON(req, 500))
      const cur = await getJSON(key)
      if (!cur) return fail(404, 'Order not found')
      const next = { ...cur, ...patch, updatedAt: new Date().toISOString(), updatedBy: admin }
      await setJSON(key, next)
      return json(200, { order: next })
    }

    if (method === 'GET' && path === '/admin/catalog') return json(200, { catalog: await getJSON('catalog', {}) })

    const itemMatch = path.match(/^\/admin\/catalog\/([a-z0-9-]{2,80})$/)
    if (method === 'PUT' && itemMatch) {
      const id = itemMatch[1]
      const item = baseMenu.find((i) => i.id === id)
      if (!item) return fail(404, 'No such item')
      const patch = parse(itemPatch, await readJSON(req, 2000))
      if (patch.prices) {
        const labels = new Set((item.pricing.sizes || []).map((s) => s.label))
        for (const label of Object.keys(patch.prices)) if (!labels.has(label)) return fail(400, `Unknown size: ${label}`)
      }
      if (patch.price != null && !validPrice(patch.price)) return fail(400, 'Invalid price')
      const catalog = await getJSON('catalog', {})
      catalog[id] = { ...catalog[id], ...patch }
      await setJSON('catalog', catalog)
      return json(200, { item: catalog[id] })
    }
    if (method === 'DELETE' && itemMatch) {
      const catalog = await getJSON('catalog', {})
      delete catalog[itemMatch[1]]
      await setJSON('catalog', catalog)
      return json(200, { ok: true })
    }

    if (method === 'GET' && path === '/admin/settings') {
      return json(200, { settings: await getJSON('settings', {}), defaults: { payment: basePayment, branches: baseBranches } })
    }
    if (method === 'PUT' && path === '/admin/settings') {
      const patch = parse(settingsSchema, await readJSON(req, 5000))
      const cur = await getJSON('settings', {})
      const next = { ...cur, ...patch, payment: patch.payment ? { ...cur.payment, ...patch.payment } : cur.payment }
      await setJSON('settings', next)
      return json(200, { settings: next })
    }

    if (method === 'POST' && path === '/admin/qr') {
      const type = req.headers.get('content-type') || ''
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(type)) return fail(415, 'Upload a PNG, JPG or WebP image')
      const buf = new Uint8Array(await req.arrayBuffer())
      if (buf.length > 1_500_000) return fail(413, 'Image must be under 1.5 MB')
      if (!looksLikeImage(buf, type)) return fail(400, 'That file is not a valid image')
      await setBinary('qr', buf, { type })
      const settings = await getJSON('settings', {})
      const qrVersion = String(Date.now())
      await setJSON('settings', { ...settings, payment: { ...(settings.payment || basePaymentSettings()), qrVersion } })
      return json(200, { qrVersion })
    }

    if (method === 'POST' && path === '/admin/password') {
      const { current, next } = parse(passwordSchema, await readJSON(req, 1000))
      const ver = await changePassword(admin, current, next)
      if (!ver) return fail(400, 'Current password is wrong')
      return json(200, { ok: true }, { 'set-cookie': sessionCookie(req, { email: admin, ver }) })
    }

    return fail(404, 'Not found')
  } catch (err) {
    if (err instanceof HttpError) return fail(err.status, err.message)
    console.error('api error', path, err)
    return fail(500, 'Something went wrong')
  }
}

function basePaymentSettings() {
  const { enabled, testMode, upiId, payeeName } = basePayment
  return { enabled, testMode, upiId, payeeName }
}

async function priceOrder(order) {
  const items = await pricedMenu()
  let subtotal = 0
  const lines = order.lines.map((l) => {
    const item = items[l.id]
    if (!item || item.hidden || item.enquiry || !item.available) throw new HttpError(400, `Not available: ${l.id}`)
    const unit = unitPrice(item, l.size)
    if (unit == null) throw new HttpError(400, `Unknown size for ${item.name}`)
    subtotal += unit * l.qty
    return { id: l.id, name: item.name, size: l.size, qty: l.qty, unit, total: unit * l.qty, gst: item.gst }
  })
  return { ...order, lines, subtotal }
}

function looksLikeImage(b, type) {
  if (type === 'image/png') return b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47
  if (type === 'image/jpeg') return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff
  if (type === 'image/webp') return String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP'
  return false
}
