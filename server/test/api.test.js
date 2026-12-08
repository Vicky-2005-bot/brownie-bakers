import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'
import { loadConfig } from '../config.js'
import { createApp } from '../app.js'

process.removeAllListeners('warning')
const KEY_SECRET = 'test_secret_key'
const WEBHOOK_SECRET = 'whsec_test'
let server, mock, base, app, dataDir
let cookie = ''
const rzpOrders = []

const quiet = { info() {}, warn() {}, error: (e) => console.error(e) }

before(async () => {
  // Mock Razorpay Orders API
  mock = http.createServer((req, res) => {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      const auth = Buffer.from(String(req.headers.authorization).split(' ')[1] || '', 'base64').toString()
      if (req.url !== '/v1/orders' || auth !== `rzp_test_key:${KEY_SECRET}`) {
        res.writeHead(401).end('{}')
        return
      }
      const b = JSON.parse(body)
      const o = { id: 'order_' + crypto.randomBytes(6).toString('hex'), amount: b.amount, currency: b.currency, receipt: b.receipt }
      rzpOrders.push(o)
      res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify(o))
    })
  })
  await new Promise((r) => mock.listen(0, r))
  dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bb-test-'))
  const cfg = loadConfig({
    DATA_DIR: dataDir,
    DIST_DIR: path.join(dataDir, 'nodist'),
    ADMIN_EMAIL: 'owner@test.local',
    ADMIN_PASSWORD: 'correct-horse-battery',
    RAZORPAY_KEY_ID: 'rzp_test_key',
    RAZORPAY_KEY_SECRET: KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET: WEBHOOK_SECRET,
    RAZORPAY_API_BASE: `http://127.0.0.1:${mock.address().port}`,
    NODE_ENV: 'test',
  })
  app = createApp(cfg, { log: quiet })
  server = app.listen(0)
  await new Promise((r) => server.on('listening', r))
  base = `http://127.0.0.1:${server.address().port}`
})

after(() => {
  server.close()
  mock.close()
  app.locals.close()
  fs.rmSync(dataDir, { recursive: true, force: true })
})

async function api(method, url, body, { headers = {}, raw } = {}) {
  const res = await fetch(base + url, {
    method,
    headers: {
      ...(body !== undefined && !raw ? { 'content-type': 'application/json' } : {}),
      'x-requested-with': 'fetch',
      ...(cookie ? { cookie } : {}),
      ...headers,
    },
    body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
  })
  const set = res.headers.get('set-cookie')
  if (set) cookie = set.split(';')[0]
  const text = await res.text()
  let json
  try { json = JSON.parse(text) } catch { json = text }
  return { status: res.status, body: json, headers: res.headers }
}

const customer = { name: 'Test Customer', phone: '+91 98765 43210', email: '' }

test('public catalogue and settings', async () => {
  const s = await api('GET', '/api/settings')
  assert.equal(s.status, 200)
  assert.equal(s.body.business.name, 'Brownie Bakers')
  assert.equal(s.body.features.onlinePayments, true)
  assert.equal(s.body.razorpayKeyId, 'rzp_test_key')
  const p = await api('GET', '/api/products')
  assert.equal(p.body.products.length, 10)
  assert.ok(p.body.products.every((x) => x.price === null), 'seeded prices must be null')
  assert.equal(p.body.categories.length, 4)
})

test('security headers present', async () => {
  const r = await api('GET', '/api/health')
  assert.match(r.headers.get('content-security-policy'), /checkout\.razorpay\.com/)
  assert.equal(r.headers.get('x-powered-by'), null)
  assert.equal(r.headers.get('cache-control'), 'no-store')
})

test('admin routes require auth', async () => {
  cookie = ''
  for (const [m, u] of [['GET', '/api/admin/orders'], ['GET', '/api/admin/stats'], ['PUT', '/api/admin/settings'], ['POST', '/api/admin/uploads']]) {
    const r = await api(m, u, m === 'GET' ? undefined : {})
    assert.equal(r.status, 401, `${m} ${u}`)
  }
})

test('CSRF guard blocks requests without header or with foreign origin', async () => {
  const r1 = await fetch(base + '/api/enquiries', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
  assert.equal(r1.status, 403)
  const r2 = await api('POST', '/api/enquiries', {}, { headers: { origin: 'https://evil.example' } })
  assert.equal(r2.status, 403)
})

test('login: wrong password rejected, right one sets httpOnly cookie', async () => {
  cookie = ''
  const bad = await api('POST', '/api/admin/login', { email: 'owner@test.local', password: 'nope' })
  assert.equal(bad.status, 401)
  assert.equal(cookie, '')
  const res = await fetch(base + '/api/admin/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-requested-with': 'fetch' },
    body: JSON.stringify({ email: 'OWNER@test.local', password: 'correct-horse-battery' }),
  })
  assert.equal(res.status, 200)
  const sc = res.headers.get('set-cookie')
  assert.match(sc, /HttpOnly/i)
  assert.match(sc, /SameSite=Strict/i)
  cookie = sc.split(';')[0]
  const me = await api('GET', '/api/admin/me')
  assert.equal(me.body.admin.email, 'owner@test.local')
  assert.equal(me.body.system.paymentsConfigured, true)
})

let priced
test('admin: set prices, create product, categories', async () => {
  const list = await api('GET', '/api/admin/products')
  priced = list.body.products[0]
  const upd = await api('PUT', `/api/admin/products/${priced.id}`, { ...priced, price: 120 })
  assert.equal(upd.status, 200)
  assert.equal(upd.body.product.pricePaise, 12000)
  const created = await api('POST', '/api/admin/products', { name: 'Brownie Jar', description: 'Layers in a jar', category: 'special', price: 249.5, featured: true })
  assert.equal(created.status, 201)
  assert.equal(created.body.product.slug, 'brownie-jar')
  assert.equal(created.body.product.pricePaise, 24950)
  const bad = await api('POST', '/api/admin/products', { name: 'X', price: -5, image: 'https://evil.example/x.png' })
  assert.equal(bad.status, 400)
  assert.ok(bad.body.fields.name && bad.body.fields.price && bad.body.fields.image)
  const badCat = await api('POST', '/api/admin/products', { name: 'Thing', category: 'nope' })
  assert.equal(badCat.status, 400)
})

test('orders: unpriced items cannot be bought; client prices ignored', async () => {
  const products = (await api('GET', '/api/products')).body.products
  const unpriced = products.find((p) => p.price === null)
  const r = await api('POST', '/api/orders', { items: [{ productId: unpriced.id, qty: 1 }], customer, branchId: 'bodi', fulfilment: 'pickup', paymentMethod: 'store' })
  assert.equal(r.status, 400)
  assert.match(r.body.error, /priced on request/)

  const ok = await api('POST', '/api/orders', {
    items: [{ productId: priced.id, qty: 2, price: 1 }, { productId: priced.id, qty: 1 }],
    customer,
    branchId: 'bodi',
    fulfilment: 'pickup',
    paymentMethod: 'store',
  })
  assert.equal(ok.status, 201)
  assert.equal(ok.body.order.totalPaise, 36000)
  assert.equal(ok.body.order.items[0].qty, 3)
  assert.equal(ok.body.order.status, 'placed')
  assert.equal(ok.body.payment, null)
  assert.match(ok.body.order.publicId, /^BB-[A-Z2-9]{5}-[A-Z2-9]{5}$/)
})

test('orders: validation errors, delivery off, bad branch, honeypot', async () => {
  const v = await api('POST', '/api/orders', { items: [], customer: { name: 'A', phone: '123' }, branchId: '', fulfilment: 'pickup', paymentMethod: 'store' })
  assert.equal(v.status, 400)
  assert.ok(v.body.fields.items && v.body.fields['customer.phone'] && v.body.fields['customer.name'])
  const d = await api('POST', '/api/orders', { items: [{ productId: priced.id, qty: 1 }], customer, branchId: 'bodi', fulfilment: 'delivery', address: '12 Main Road, Bodi', paymentMethod: 'store' })
  assert.equal(d.status, 400)
  const b = await api('POST', '/api/orders', { items: [{ productId: priced.id, qty: 1 }], customer, branchId: 'mars', fulfilment: 'pickup', paymentMethod: 'store' })
  assert.equal(b.status, 400)
  const h = await api('POST', '/api/orders', { items: [{ productId: priced.id, qty: 1 }], customer, branchId: 'bodi', fulfilment: 'pickup', paymentMethod: 'store', website: 'spam' })
  assert.equal(h.status, 400)
})

let onlineOrder
test('online payment: create, reject forged signature, accept valid signature', async () => {
  const r = await api('POST', '/api/orders', { items: [{ productId: priced.id, qty: 1 }], customer, branchId: 'cumbum', fulfilment: 'pickup', paymentMethod: 'online' })
  assert.equal(r.status, 201)
  assert.equal(r.body.order.status, 'pending_payment')
  assert.equal(r.body.payment.amount, 12000)
  assert.equal(rzpOrders.at(-1).amount, 12000)
  assert.equal(rzpOrders.at(-1).receipt, r.body.order.publicId)
  onlineOrder = r.body
  const pid = 'pay_' + crypto.randomBytes(5).toString('hex')
  const forged = await api('POST', `/api/orders/${r.body.order.publicId}/verify-payment`, {
    razorpay_order_id: r.body.payment.razorpayOrderId,
    razorpay_payment_id: pid,
    razorpay_signature: 'a'.repeat(64),
  })
  assert.equal(forged.status, 400)
  const sig = crypto.createHmac('sha256', KEY_SECRET).update(`${r.body.payment.razorpayOrderId}|${pid}`).digest('hex')
  const good = await api('POST', `/api/orders/${r.body.order.publicId}/verify-payment`, { razorpay_order_id: r.body.payment.razorpayOrderId, razorpay_payment_id: pid, razorpay_signature: sig })
  assert.equal(good.status, 200)
  assert.equal(good.body.order.paymentStatus, 'paid')
  assert.equal(good.body.order.status, 'placed')
})

test('webhook: signature required, marks paid, idempotent', async () => {
  const r = await api('POST', '/api/orders', { items: [{ productId: priced.id, qty: 2 }], customer, branchId: 'bodi', fulfilment: 'pickup', paymentMethod: 'online' })
  const rzpId = r.body.payment.razorpayOrderId
  const payload = JSON.stringify({ event: 'payment.captured', payload: { payment: { entity: { id: 'pay_hook1', order_id: rzpId, amount: 24000 } } } })
  const send = (sig, id = 'evt_1') =>
    fetch(base + '/api/webhooks/razorpay', { method: 'POST', headers: { 'content-type': 'application/json', 'x-razorpay-signature': sig, 'x-razorpay-event-id': id }, body: payload })
  assert.equal((await send('bad')).status, 400)
  const sig = crypto.createHmac('sha256', WEBHOOK_SECRET).update(payload).digest('hex')
  assert.equal((await send(sig)).status, 200)
  const dup = await (await send(sig)).json()
  assert.equal(dup.duplicate, true)
  const look = await api('GET', `/api/orders/${r.body.order.publicId}?phone=9876543210`)
  assert.equal(look.body.order.paymentStatus, 'paid')
})

test('order lookup needs matching phone', async () => {
  const id = onlineOrder.order.publicId
  assert.equal((await api('GET', `/api/orders/${id}`)).status, 404)
  assert.equal((await api('GET', `/api/orders/${id}?phone=9999999999`)).status, 404)
  const ok = await api('GET', `/api/orders/${id.toLowerCase()}?phone=%2B919876543210`)
  assert.equal(ok.status, 200)
  assert.equal(ok.body.order.customerPhone, undefined, 'public view must not leak phone')
})

test('admin: orders list, status update, CSV export, stats', async () => {
  const list = await api('GET', '/api/admin/orders?status=open')
  assert.ok(list.body.orders.length >= 3)
  const o = list.body.orders[0]
  const upd = await api('PATCH', `/api/admin/orders/${o.id}`, { status: 'ready' })
  assert.equal(upd.body.order.status, 'ready')
  const badPay = await api('PATCH', `/api/admin/orders/${o.id}`, { paymentStatus: 'unpaid' })
  assert.equal(badPay.status, 400, 'cannot un-pay an online order')
  const csv = await api('GET', '/api/admin/orders.csv')
  assert.match(csv.headers.get('content-type'), /text\/csv/)
  assert.match(csv.body, /Test Customer/)
  const stats = await api('GET', '/api/admin/stats')
  assert.ok(stats.body.today.orders >= 3)
  assert.equal(stats.body.newOrders >= 1, true)
})

test('admin: settings + feature toggles affect public API', async () => {
  const s = (await api('GET', '/api/admin/settings')).body
  const off = await api('PUT', '/api/admin/settings', { features: { ...s.features, onlineOrdering: false, reviews: false } })
  assert.equal(off.status, 200)
  const pub = (await api('GET', '/api/settings')).body
  assert.equal(pub.features.onlineOrdering, false)
  assert.equal(pub.razorpayKeyId, null)
  const r = await api('POST', '/api/orders', { items: [{ productId: priced.id, qty: 1 }], customer, branchId: 'bodi', fulfilment: 'pickup', paymentMethod: 'store' })
  assert.equal(r.status, 403)
  assert.equal((await api('POST', '/api/reviews', { name: 'Ann', rating: 5, message: 'Lovely brownies!' })).status, 403)
  await api('PUT', '/api/admin/settings', { features: { ...s.features, delivery: true }, ordering: { ...s.ordering, deliveryFeePaise: 4000 } })
  const d = await api('POST', '/api/orders', { items: [{ productId: priced.id, qty: 1 }], customer, branchId: 'bodi', fulfilment: 'delivery', address: '12 Main Road, Bodinayakanur', paymentMethod: 'store' })
  assert.equal(d.status, 201)
  assert.equal(d.body.order.totalPaise, 16000)
  const bad = await api('PUT', '/api/admin/settings', { business: { ...s.business, branches: [] } })
  assert.equal(bad.status, 400)
})

test('reviews: submit → pending → approve → public', async () => {
  const r = await api('POST', '/api/reviews', { name: 'Ann', rating: 5, message: 'Lovely brownies, very fresh!' })
  assert.equal(r.status, 201)
  assert.equal((await api('GET', '/api/reviews')).body.reviews.length, 0)
  const pending = (await api('GET', '/api/admin/reviews?status=pending')).body.reviews
  await api('PATCH', `/api/admin/reviews/${pending[0].id}`, { status: 'approved' })
  const pub = (await api('GET', '/api/reviews')).body.reviews
  assert.equal(pub.length, 1)
  assert.equal(pub[0].name, 'Ann')
})

test('enquiries: submit and handle', async () => {
  const r = await api('POST', '/api/enquiries', { name: 'Bala', phone: '9876543210', message: 'Do you make wedding cakes?' })
  assert.equal(r.status, 201)
  const list = (await api('GET', '/api/admin/enquiries')).body.enquiries
  assert.equal(list[0].name, 'Bala')
  assert.equal((await api('PATCH', `/api/admin/enquiries/${list[0].id}`, { handled: true })).status, 200)
})

test('uploads: rejects non-images, accepts real PNG, serves it', async () => {
  const fake = await api('POST', '/api/admin/uploads', undefined, { raw: Buffer.from('<script>alert(1)</script>'), headers: { 'content-type': 'image/png' } })
  assert.equal(fake.status, 400)
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
  const ok = await api('POST', '/api/admin/uploads', undefined, { raw: png, headers: { 'content-type': 'image/png' } })
  assert.equal(ok.status, 201)
  const served = await fetch(base + ok.body.url)
  assert.equal(served.status, 200)
  assert.equal(served.headers.get('content-type'), 'image/png')
  const big = await api('POST', '/api/admin/uploads', undefined, { raw: Buffer.alloc(6 * 1024 * 1024), headers: { 'content-type': 'image/png' } })
  assert.equal(big.status, 413)
})

test('password change signs out other sessions; logout works', async () => {
  const mine = cookie
  const other = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'fetch' }, body: JSON.stringify({ email: 'owner@test.local', password: 'correct-horse-battery' }) })
  const otherCookie = other.headers.get('set-cookie').split(';')[0]
  cookie = mine
  const weak = await api('POST', '/api/admin/password', { current: 'correct-horse-battery', next: 'short', confirm: 'short' })
  assert.equal(weak.status, 400)
  const ch = await api('POST', '/api/admin/password', { current: 'correct-horse-battery', next: 'new-strong-password-1', confirm: 'new-strong-password-1' })
  assert.equal(ch.status, 200)
  assert.equal((await api('GET', '/api/admin/me')).status, 200)
  const o = await fetch(base + '/api/admin/me', { headers: { cookie: otherCookie } })
  assert.equal(o.status, 401)
  await api('POST', '/api/admin/logout', {})
  assert.equal((await api('GET', '/api/admin/me')).status, 401)
})

test('settings reject javascript: URLs', async () => {
  const login = await fetch(base + '/api/admin/login', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'fetch' }, body: JSON.stringify({ email: 'owner@test.local', password: 'new-strong-password-1' }) })
  cookie = login.headers.get('set-cookie').split(';')[0]
  const s = (await api('GET', '/api/admin/settings')).body
  const bad = await api('PUT', '/api/admin/settings', { business: { ...s.business, instagramUrl: 'javascript:alert(1)' } })
  assert.equal(bad.status, 400)
  const bad2 = await api('PUT', '/api/admin/settings', { business: { ...s.business, branches: [{ ...s.business.branches[0], mapsUrl: 'javascript:alert(1)' }] } })
  assert.equal(bad2.status, 400)
  const ok = await api('PUT', '/api/admin/settings', { business: { ...s.business, branches: [{ ...s.business.branches[0], mapsUrl: 'https://maps.app.goo.gl/abc' }] } })
  assert.equal(ok.status, 200)
})

test('login brute force is rate limited', async () => {
  cookie = ''
  let last
  for (let i = 0; i < 8; i++) last = await api('POST', '/api/admin/login', { email: 'brute@test.local', password: 'x' + i })
  assert.equal(last.status, 429)
})

