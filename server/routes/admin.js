import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import express from 'express'
import { z } from 'zod'
import { COOKIE, audit } from '../auth.js'
import { getSetting, setSetting, tx } from '../db.js'
import { parse, HttpError, notFound, badRequest } from '../lib/http.js'
import { listCategories, orderView, productRow, ORDER_STATUSES, PAYMENT_STATUSES } from '../lib/catalog.js'
import { rateLimiter, sniffImage } from '../lib/security.js'

const rupeesToPaise = z.union([z.number().min(0).max(10_000_000), z.null()]).transform((v) => (v == null ? null : Math.round(v * 100)))

const httpUrl = (max) => z.url({ protocol: /^https?$/ }).max(max)

const productSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().max(500).default(''),
  category: z.string().trim().min(1).max(40).nullable().default(null),
  price: rupeesToPaise.default(null),
  image: z
    .string()
    .trim()
    .max(300)
    .refine((v) => v === '' || /^\/(images|uploads)\/[\w./-]+$/.test(v), 'Use an uploaded image')
    .nullable()
    .default(null),
  available: z.boolean().default(true),
  featured: z.boolean().default(false),
  sort: z.number().int().min(0).max(10_000).default(0),
})

const branchSchema = z.object({
  id: z.string().trim().regex(/^[a-z0-9-]{2,30}$/, 'lowercase letters, numbers and dashes'),
  name: z.string().trim().min(2).max(60),
  phone: z.string().trim().max(30).nullable().default(null),
  whatsapp: z.string().trim().regex(/^\d{10,15}$/, 'digits only, with country code (e.g. 9198xxxxxxxx)').nullable().or(z.literal('').transform(() => null)).default(null),
  address: z.string().trim().max(300).nullable().default(null),
  mapsUrl: httpUrl(500).nullable().or(z.literal('').transform(() => null)).default(null),
  hours: z.string().trim().max(120).nullable().default(null),
})

const optUrl = httpUrl(300).nullable().or(z.literal('').transform(() => null))
const settingsSchema = z.object({
  business: z
    .object({
      name: z.string().trim().min(2).max(80),
      legalName: z.string().trim().max(120).nullable(),
      tagline: z.string().trim().max(140),
      description: z.string().trim().max(400),
      email: z.email().max(120).nullable().or(z.literal('').transform(() => null)),
      whatsappNumber: z.string().trim().regex(/^\d{10,15}$/, 'digits only, with country code').nullable().or(z.literal('').transform(() => null)),
      instagramUrl: optUrl,
      instagramHandle: z.string().trim().max(60).nullable(),
      region: z.string().trim().max(120),
      gstin: z.string().trim().max(20).nullable().or(z.literal('').transform(() => null)),
      branches: z.array(branchSchema).min(1).max(20),
    })
    .optional(),
  features: z
    .object({
      onlineOrdering: z.boolean(),
      onlinePayments: z.boolean(),
      payAtStore: z.boolean(),
      delivery: z.boolean(),
      reviews: z.boolean(),
      enquiries: z.boolean(),
    })
    .optional(),
  ordering: z
    .object({
      deliveryFeePaise: z.number().int().min(0).max(1_000_000),
      freeDeliveryAbovePaise: z.number().int().min(0).max(100_000_000).nullable(),
      minOrderPaise: z.number().int().min(0).max(100_000_000),
      leadTimeHours: z.number().int().min(0).max(24 * 30),
      deliveryNote: z.string().trim().max(300),
      maxQtyPerItem: z.number().int().min(1).max(1000),
    })
    .optional(),
})

const categorySchema = z.array(z.object({ id: z.string().trim().regex(/^[a-z0-9-]{2,30}$/), label: z.string().trim().min(2).max(40) })).max(30)

export function adminRoutes({ db, cfg, auth, razorpay }) {
  const r = express.Router()
  const loginLimitIp = rateLimiter({ windowMs: 15 * 60_000, max: 20, message: 'Too many sign-in attempts. Please wait 15 minutes.' })
  const loginLimitEmail = rateLimiter({
    windowMs: 15 * 60_000,
    max: 6,
    key: (req) => String(req.body?.email || '').toLowerCase(),
    message: 'Too many sign-in attempts. Please wait 15 minutes.',
  })

  r.post('/login', loginLimitIp, express.json({ limit: '10kb' }), loginLimitEmail, (req, res) => {
    const { email, password } = parse(z.object({ email: z.string().trim().min(3).max(120), password: z.string().min(1).max(200) }), req.body)
    const { sid, admin } = auth.login(email, password, req)
    loginLimitEmail.reset(email.toLowerCase())
    res.cookie(COOKIE, sid, auth.cookieOpts)
    res.json({ admin })
  })

  r.use(auth.requireAdmin)

  r.post('/logout', (req, res) => {
    auth.logout(req.sid)
    res.clearCookie(COOKIE, { ...auth.cookieOpts, maxAge: undefined })
    res.json({ ok: true })
  })

  r.get('/me', (req, res) =>
    res.json({
      admin: req.admin,
      system: { paymentsConfigured: razorpay.enabled, webhookConfigured: razorpay.webhookConfigured, siteUrl: cfg.siteUrl },
    })
  )

  r.post('/password', (req, res) => {
    const body = parse(
      z
        .object({ current: z.string().min(1), next: z.string().min(10, 'Use at least 10 characters').max(200), confirm: z.string() })
        .refine((v) => v.next === v.confirm, { message: 'Passwords do not match', path: ['confirm'] }),
      req.body
    )
    auth.changePassword(req.admin.id, body.current, body.next, req.sid)
    res.json({ ok: true })
  })

  // ---------- Dashboard ----------
  r.get('/stats', (req, res) => {
    const one = (sql, ...p) => db.prepare(sql).get(...p)
    const live = "status NOT IN ('pending_payment', 'cancelled', 'expired')"
    res.json({
      today: one(`SELECT COUNT(*) orders, COALESCE(SUM(total_paise),0) revenuePaise FROM orders WHERE ${live} AND date(created_at, '+330 minutes') = date('now', '+330 minutes')`),
      week: one(`SELECT COUNT(*) orders, COALESCE(SUM(total_paise),0) revenuePaise FROM orders WHERE ${live} AND created_at >= datetime('now', '-7 days')`),
      month: one(`SELECT COUNT(*) orders, COALESCE(SUM(total_paise),0) revenuePaise FROM orders WHERE ${live} AND created_at >= datetime('now', '-30 days')`),
      paidOnlineMonthPaise: one(`SELECT COALESCE(SUM(total_paise),0) v FROM orders WHERE payment_status = 'paid' AND created_at >= datetime('now', '-30 days')`).v,
      openOrders: one("SELECT COUNT(*) c FROM orders WHERE status IN ('placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery')").c,
      newOrders: one("SELECT COUNT(*) c FROM orders WHERE status = 'placed'").c,
      pendingReviews: one("SELECT COUNT(*) c FROM reviews WHERE status = 'pending'").c,
      openEnquiries: one('SELECT COUNT(*) c FROM enquiries WHERE handled = 0').c,
      products: one('SELECT COUNT(*) c, SUM(price_paise IS NULL) unpriced FROM products WHERE archived = 0'),
      topProducts: db
        .prepare(`SELECT oi.name, SUM(oi.qty) qty, SUM(oi.line_total_paise) revenuePaise FROM order_items oi JOIN orders o ON o.id = oi.order_id
          WHERE o.status NOT IN ('pending_payment', 'cancelled', 'expired') AND o.created_at >= datetime('now', '-30 days') GROUP BY oi.name ORDER BY qty DESC LIMIT 5`)
        .all(),
      daily: db
        .prepare(`SELECT date(created_at, '+330 minutes') day, COUNT(*) orders, SUM(total_paise) revenuePaise FROM orders
          WHERE ${live} AND created_at >= datetime('now', '-14 days') GROUP BY day ORDER BY day`)
        .all(),
      recent: db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 6').all().map((o) => orderView(db, o, { admin: true })),
    })
  })

  // ---------- Orders ----------
  function findOrders({ status, q, from, to }) {
    const where = []
    const params = []
    if (status === 'open') where.push("status IN ('placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery')")
    else if (status && ORDER_STATUSES.includes(status)) where.push('status = ?') && params.push(status)
    if (q) {
      where.push('(public_id LIKE ? OR customer_name LIKE ? OR customer_phone LIKE ?)')
      const like = `%${String(q).slice(0, 60)}%`
      params.push(like, like, like)
    }
    if (from) where.push("date(created_at, '+330 minutes') >= ?") && params.push(String(from))
    if (to) where.push("date(created_at, '+330 minutes') <= ?") && params.push(String(to))
    return { sql: where.length ? 'WHERE ' + where.join(' AND ') : '', params }
  }

  r.get('/orders', (req, res) => {
    const page = Math.max(1, Number(req.query.page) || 1)
    const size = 25
    const { sql, params } = findOrders(req.query)
    const total = db.prepare(`SELECT COUNT(*) c FROM orders ${sql}`).get(...params).c
    const rows = db.prepare(`SELECT * FROM orders ${sql} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...params, size, (page - 1) * size)
    res.json({ orders: rows.map((o) => orderView(db, o, { admin: true })), total, page, pages: Math.max(1, Math.ceil(total / size)) })
  })

  r.get('/orders.csv', (req, res) => {
    const { sql, params } = findOrders(req.query)
    const rows = db.prepare(`SELECT * FROM orders ${sql} ORDER BY id DESC LIMIT 10000`).all(...params)
    const esc = (v) => {
      let s = v == null ? '' : String(v)
      if (/^[=+\-@\t\r]/.test(s)) s = "'" + s // block spreadsheet formula injection
      return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
    }
    const head = ['Order', 'Created', 'Status', 'Payment', 'Payment status', 'Customer', 'Phone', 'Email', 'Branch', 'Fulfilment', 'Address', 'Date', 'Time', 'Items', 'Total (INR)', 'Notes']
    const items = db.prepare('SELECT name, qty FROM order_items WHERE order_id = ?')
    const lines = [head.join(',')]
    for (const o of rows) {
      const its = items.all(o.id).map((i) => `${i.qty} x ${i.name}`).join('; ')
      lines.push(
        [o.public_id, o.created_at, o.status, o.payment_method, o.payment_status, o.customer_name, o.customer_phone, o.customer_email, o.branch_id, o.fulfilment, o.address, o.scheduled_date, o.scheduled_time, its, (o.total_paise / 100).toFixed(2), o.notes]
          .map(esc)
          .join(',')
      )
    }
    res.set('Content-Type', 'text/csv; charset=utf-8')
    res.set('Content-Disposition', `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"`)
    res.send('﻿' + lines.join('\r\n'))
  })

  r.get('/orders/:id', (req, res) => {
    const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id))
    if (!o) throw notFound()
    res.json({ order: orderView(db, o, { admin: true }) })
  })

  r.patch('/orders/:id', (req, res) => {
    const body = parse(z.object({ status: z.enum(ORDER_STATUSES).optional(), paymentStatus: z.enum(PAYMENT_STATUSES).optional() }), req.body)
    const o = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(req.params.id))
    if (!o) throw notFound()
    if (body.paymentStatus && o.payment_method === 'online' && body.paymentStatus !== 'refunded' && body.paymentStatus !== o.payment_status)
      throw badRequest('Online payment status is set by Razorpay. You can only mark it refunded.')
    db.prepare(`UPDATE orders SET status = COALESCE(?, status), payment_status = COALESCE(?, payment_status),
      paid_at = CASE WHEN ? = 'paid' THEN COALESCE(paid_at, datetime('now')) ELSE paid_at END, updated_at = datetime('now') WHERE id = ?`).run(
      body.status ?? null,
      body.paymentStatus ?? null,
      body.paymentStatus ?? null,
      o.id
    )
    audit(db, req.admin.id, 'order_update', { order: o.public_id, ...body })
    res.json({ order: orderView(db, db.prepare('SELECT * FROM orders WHERE id = ?').get(o.id), { admin: true }) })
  })

  // ---------- Products & categories ----------
  r.get('/products', (req, res) => {
    const products = db.prepare('SELECT * FROM products WHERE archived = 0 ORDER BY sort, id').all().map(productRow)
    res.json({ products, categories: listCategories(db) })
  })

  const slugify = (s) => s.toLowerCase().normalize('NFKD').replace(/[^\w\s-]/g, '').trim().replace(/[\s_]+/g, '-').slice(0, 60) || 'item'
  function uniqueSlug(name, excludeId = 0) {
    const base = slugify(name)
    let slug = base
    for (let i = 2; db.prepare('SELECT 1 FROM products WHERE slug = ? AND id != ?').get(slug, excludeId); i++) slug = `${base}-${i}`
    return slug
  }
  function checkCategory(id) {
    if (id && !db.prepare('SELECT 1 FROM categories WHERE id = ?').get(id)) throw badRequest('Unknown category.', { category: 'Choose a category' })
  }

  r.post('/products', (req, res) => {
    const b = parse(productSchema, req.body)
    checkCategory(b.category)
    if (!req.body.sort) b.sort = (db.prepare('SELECT MAX(sort) m FROM products WHERE archived = 0').get().m ?? -1) + 1
    const info = db
      .prepare(`INSERT INTO products (slug, name, description, category_id, price_paise, image, available, featured, verified, sort)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`)
      .run(uniqueSlug(b.name), b.name, b.description, b.category, b.price, b.image || null, b.available ? 1 : 0, b.featured ? 1 : 0, b.sort)
    audit(db, req.admin.id, 'product_create', b.name)
    res.status(201).json({ product: productRow(db.prepare('SELECT * FROM products WHERE id = ?').get(info.lastInsertRowid)) })
  })

  r.put('/products/:id', (req, res) => {
    const id = Number(req.params.id)
    const existing = db.prepare('SELECT * FROM products WHERE id = ? AND archived = 0').get(id)
    if (!existing) throw notFound()
    const b = parse(productSchema, req.body)
    checkCategory(b.category)
    db.prepare(`UPDATE products SET slug = ?, name = ?, description = ?, category_id = ?, price_paise = ?, image = ?, available = ?, featured = ?,
      verified = 1, sort = ?, updated_at = datetime('now') WHERE id = ?`).run(
      existing.name === b.name ? existing.slug : uniqueSlug(b.name, id),
      b.name,
      b.description,
      b.category,
      b.price,
      b.image || null,
      b.available ? 1 : 0,
      b.featured ? 1 : 0,
      b.sort,
      id
    )
    audit(db, req.admin.id, 'product_update', b.name)
    res.json({ product: productRow(db.prepare('SELECT * FROM products WHERE id = ?').get(id)) })
  })

  // Soft delete keeps past orders intact.
  r.delete('/products/:id', (req, res) => {
    const info = db.prepare("UPDATE products SET archived = 1, featured = 0, updated_at = datetime('now') WHERE id = ? AND archived = 0").run(Number(req.params.id))
    if (!info.changes) throw notFound()
    audit(db, req.admin.id, 'product_delete', req.params.id)
    res.json({ ok: true })
  })

  r.put('/categories', (req, res) => {
    const cats = parse(categorySchema, req.body)
    const ids = new Set(cats.map((c) => c.id))
    if (ids.size !== cats.length) throw badRequest('Category ids must be unique.')
    tx(db, () => {
      const existing = db.prepare('SELECT id FROM categories').all().map((c) => c.id)
      for (const id of existing) if (!ids.has(id)) db.prepare('DELETE FROM categories WHERE id = ?').run(id)
      const up = db.prepare('INSERT INTO categories (id, label, sort) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET label = excluded.label, sort = excluded.sort')
      cats.forEach((c, i) => up.run(c.id, c.label, i))
    })
    audit(db, req.admin.id, 'categories_update')
    res.json({ categories: listCategories(db) })
  })

  // ---------- Image upload (raw body, 5 MB, verified by magic bytes) ----------
  r.post(
    '/uploads',
    express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '5mb' }),
    (req, res) => {
      if (!Buffer.isBuffer(req.body) || !req.body.length) throw badRequest('Choose a JPG, PNG or WebP image.')
      const ext = sniffImage(req.body)
      if (!ext) throw badRequest('That file is not a JPG, PNG or WebP image.')
      const name = `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}.${ext}`
      fs.writeFileSync(path.join(cfg.dataDir, 'uploads', name), req.body)
      audit(db, req.admin.id, 'upload', name)
      res.status(201).json({ url: `/uploads/${name}` })
    }
  )

  // ---------- Reviews ----------
  r.get('/reviews', (req, res) => {
    const status = ['pending', 'approved', 'rejected'].includes(req.query.status) ? req.query.status : null
    const rows = db
      .prepare(`SELECT id, name, rating, message, status, created_at AS createdAt FROM reviews ${status ? 'WHERE status = ?' : ''} ORDER BY id DESC LIMIT 200`)
      .all(...(status ? [status] : []))
    res.json({ reviews: rows })
  })
  r.patch('/reviews/:id', (req, res) => {
    const { status } = parse(z.object({ status: z.enum(['pending', 'approved', 'rejected']) }), req.body)
    const info = db.prepare('UPDATE reviews SET status = ? WHERE id = ?').run(status, Number(req.params.id))
    if (!info.changes) throw notFound()
    audit(db, req.admin.id, 'review_' + status, req.params.id)
    res.json({ ok: true })
  })
  r.delete('/reviews/:id', (req, res) => {
    if (!db.prepare('DELETE FROM reviews WHERE id = ?').run(Number(req.params.id)).changes) throw notFound()
    res.json({ ok: true })
  })

  // ---------- Enquiries ----------
  r.get('/enquiries', (req, res) => {
    res.json({ enquiries: db.prepare('SELECT id, name, phone, message, handled, created_at AS createdAt FROM enquiries ORDER BY handled, id DESC LIMIT 300').all().map((e) => ({ ...e, handled: Boolean(e.handled) })) })
  })
  r.patch('/enquiries/:id', (req, res) => {
    const { handled } = parse(z.object({ handled: z.boolean() }), req.body)
    if (!db.prepare('UPDATE enquiries SET handled = ? WHERE id = ?').run(handled ? 1 : 0, Number(req.params.id)).changes) throw notFound()
    res.json({ ok: true })
  })
  r.delete('/enquiries/:id', (req, res) => {
    if (!db.prepare('DELETE FROM enquiries WHERE id = ?').run(Number(req.params.id)).changes) throw notFound()
    res.json({ ok: true })
  })

  // ---------- Settings ----------
  r.get('/settings', (req, res) => {
    res.json({ business: getSetting(db, 'business'), features: getSetting(db, 'features'), ordering: getSetting(db, 'ordering') })
  })
  r.put('/settings', (req, res) => {
    const b = parse(settingsSchema, req.body)
    if (b.business) {
      const ids = b.business.branches.map((x) => x.id)
      if (new Set(ids).size !== ids.length) throw badRequest('Each branch needs a unique id.')
    }
    tx(db, () => {
      for (const key of ['business', 'features', 'ordering']) if (b[key]) setSetting(db, key, b[key])
    })
    audit(db, req.admin.id, 'settings_update', Object.keys(b).join(','))
    res.json({ business: getSetting(db, 'business'), features: getSetting(db, 'features'), ordering: getSetting(db, 'ordering') })
  })

  r.get('/audit', (req, res) => {
    res.json({
      entries: db
        .prepare('SELECT l.id, l.action, l.detail, l.created_at AS createdAt, a.email FROM audit_log l LEFT JOIN admins a ON a.id = l.admin_id ORDER BY l.id DESC LIMIT 100')
        .all(),
    })
  })

  return r
}
