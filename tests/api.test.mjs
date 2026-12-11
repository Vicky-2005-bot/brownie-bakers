// API tests. Run against `netlify dev` (default http://localhost:8888) or any deploy:
//   API_BASE=https://example.netlify.app ADMIN_EMAIL=... ADMIN_PASSWORD=... npm test
// Locally, ADMIN_EMAIL / ADMIN_PASSWORD are read from .env.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'

const env = Object.fromEntries(
  existsSync('.env')
    ? readFileSync('.env', 'utf8').split('\n').filter((l) => /^[A-Z_]+=/.test(l)).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()])
    : []
)
const BASE = process.env.API_BASE || 'http://localhost:8888'
const EMAIL = process.env.ADMIN_EMAIL || env.ADMIN_EMAIL
const PASSWORD = process.env.ADMIN_PASSWORD || env.ADMIN_PASSWORD
const H = { 'content-type': 'application/json', 'x-bb': '1' }
const ref = () => `BB-T${Math.random().toString(36).slice(2, 8).toUpperCase()}`

const api = (path, opts = {}) => fetch(BASE + '/api' + path, opts)
const post = (path, body, headers = H) => api(path, { method: 'POST', headers, body: JSON.stringify(body) })

let cookie = ''
const authed = (path, opts = {}) => api(path, { ...opts, headers: { ...H, cookie, ...(opts.headers || {}) } })

test('health and public catalog', async () => {
  assert.equal((await api('/health')).status, 200)
  const r = await api('/catalog')
  assert.equal(r.status, 200)
  const body = await r.json()
  assert.ok('catalog' in body && 'settings' in body)
})

test('writes without the site header are blocked', async () => {
  const r = await post('/orders', {}, { 'content-type': 'application/json' })
  assert.equal(r.status, 403)
})

test('writes from another origin are blocked', async () => {
  const r = await post('/orders', {}, { ...H, origin: 'https://evil.example' })
  assert.equal(r.status, 403)
})

test('order is priced by the server, not the browser', async () => {
  const myRef = ref()
  const r = await post('/orders', {
    kind: 'order', ref: myRef, name: 'API Test', branch: 'cumbum', method: 'Pickup from the branch',
    lines: [{ id: 'french-fries', size: null, qty: 2, price: 1 }, { id: 'margherita-pizza', size: 'Large 12"', qty: 1 }],
  })
  assert.equal(r.status, 201, await r.clone().text())
  assert.equal((await r.json()).ref, myRef)
})

test('bad orders are rejected', async () => {
  const base = { kind: 'order', ref: ref(), name: 'API Test', branch: 'cumbum', method: 'Pickup' }
  assert.equal((await post('/orders', { ...base, branch: 'mars', lines: [{ id: 'french-fries', size: null, qty: 1 }] })).status, 400)
  assert.equal((await post('/orders', { ...base, lines: [{ id: 'no-such-item', size: null, qty: 1 }] })).status, 400)
  assert.equal((await post('/orders', { ...base, lines: [{ id: 'margherita-pizza', size: 'Huge', qty: 1 }] })).status, 400)
  assert.equal((await post('/orders', { ...base, lines: [{ id: 'photo-cake', size: null, qty: 1 }] })).status, 400)
  assert.equal((await post('/orders', { ...base, lines: [] })).status, 400)
})

test('empty or junk bodies get a clean 400, not a crash', async () => {
  for (const path of ['/orders', '/admin/login']) {
    const r = await api(path, { method: 'POST', headers: H, body: 'null' })
    assert.equal(r.status, 400, path)
  }
})

test('honeypot: a filled hidden field is accepted but not stored', async () => {
  const r = await post('/orders', { website: 'http://spam.example', kind: 'order', ref: ref(), name: 'Spam Bot', branch: 'cumbum', method: 'Pickup', lines: [{ id: 'french-fries', size: null, qty: 1 }] })
  assert.equal(r.status, 201)
})

test('custom cake enquiry is stored', async () => {
  const r = await post('/orders', {
    kind: 'enquiry', ref: ref(), name: 'API Test', phone: '98765 43210', type: 'Barbie cake', flavour: 'Red Velvet',
    weight: '1 kg', date: '2030-01-01', branch: 'bodinayakkanur', method: 'Pickup from the branch', hasImage: true,
  })
  assert.equal(r.status, 201)
})

test('admin routes need a login', async () => {
  assert.equal((await api('/admin/me')).status, 401)
  assert.equal((await api('/admin/orders')).status, 401)
  assert.equal((await api('/admin/settings', { method: 'PUT', headers: H, body: '{}' })).status, 401)
  assert.equal((await api('/admin/me', { headers: { cookie: 'bb_admin=forged.token' } })).status, 401)
})

test('wrong password is refused', async () => {
  const r = await post('/admin/login', { email: EMAIL, password: 'definitely-wrong-password' })
  assert.equal(r.status, 401)
})

test('admin can sign in and manage the bakery', { skip: !EMAIL || !PASSWORD }, async (t) => {
  const r = await post('/admin/login', { email: EMAIL, password: PASSWORD })
  assert.equal(r.status, 200, await r.clone().text())
  const set = r.headers.get('set-cookie')
  assert.match(set, /HttpOnly/)
  assert.match(set, /SameSite=Strict/)
  cookie = set.split(';')[0]

  await t.test('me', async () => assert.equal((await (await authed('/admin/me')).json()).email, EMAIL.toLowerCase()))

  await t.test('orders list shows the priced test order', async () => {
    const { orders } = await (await authed('/admin/orders')).json()
    assert.ok(!orders.some((x) => x.name === 'Spam Bot'), 'honeypot order must not be stored')
    const o = orders.find((x) => x.name === 'API Test' && x.kind === 'order')
    assert.ok(o)
    assert.equal(o.subtotal, 79 * 2 + 320)
    const p = await authed('/admin/orders/' + o.key, { method: 'PATCH', body: JSON.stringify({ status: 'confirmed', paid: true }) })
    assert.equal(p.status, 200)
    assert.equal((await p.json()).order.status, 'confirmed')
  })

  await t.test('price change and sold out reach the public catalog and order pricing', async () => {
    let p = await authed('/admin/catalog/french-fries', { method: 'PUT', body: JSON.stringify({ price: 85 }) })
    assert.equal(p.status, 200)
    const { catalog } = await (await api('/catalog')).json()
    assert.equal(catalog['french-fries'].price, 85)
    p = await authed('/admin/catalog/french-fries', { method: 'PUT', body: JSON.stringify({ soldOut: true }) })
    const sold = await post('/orders', { kind: 'order', ref: ref(), name: 'API Test', branch: 'cumbum', method: 'Pickup', lines: [{ id: 'french-fries', size: null, qty: 1 }] })
    assert.equal(sold.status, 400)
    assert.equal((await authed('/admin/catalog/french-fries', { method: 'DELETE' })).status, 200)
    assert.equal((await authed('/admin/catalog/margherita-pizza', { method: 'PUT', body: JSON.stringify({ prices: { Giant: 1 } }) })).status, 400)
  })

  await t.test('settings validate input', async () => {
    const bad = await authed('/admin/settings', { method: 'PUT', body: JSON.stringify({ payment: { enabled: true, testMode: true, upiId: 'not a upi', payeeName: 'X Y' } }) })
    assert.equal(bad.status, 400)
    const ok = await authed('/admin/settings', { method: 'PUT', body: JSON.stringify({ notice: '' }) })
    assert.equal(ok.status, 200)
  })

  await t.test('logout ends the session cookie', async () => {
    const out = await authed('/admin/logout', { method: 'POST' })
    assert.match(out.headers.get('set-cookie'), /Max-Age=0/)
  })
})

// Razorpay. Without keys on the server: config says disabled and order is refused.
// With keys: order creation works; a forged signature is always rejected.
test('razorpay config is public and never exposes the secret', async () => {
  const r = await api('/pay/config')
  assert.equal(r.status, 200)
  const body = await r.json()
  assert.equal(typeof body.enabled, 'boolean')
  assert.ok(!JSON.stringify(body).includes('secret'))
})

test('razorpay order: validated, and refused without keys', async () => {
  const cfg = await (await api('/pay/config')).json()
  const bad = await post('/pay/order', { amount: 0, branch: 'nowhere' })
  assert.ok([400, 503].includes(bad.status))
  if (!cfg.enabled) assert.equal((await post('/pay/order', { amount: 10, branch: 'cumbum' })).status, 503)
})

test('razorpay verify rejects forged or unknown payments', async () => {
  const r = await post('/pay/verify', { razorpay_order_id: 'order_FAKE123456', razorpay_payment_id: 'pay_FAKE123456', razorpay_signature: 'a'.repeat(64) })
  assert.ok([400, 503].includes(r.status))
  assert.equal((await post('/pay/verify', {}, { 'content-type': 'application/json' })).status, 403)
})
