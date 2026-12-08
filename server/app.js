import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import helmet from 'helmet'
import compression from 'compression'
import cookieParser from 'cookie-parser'
import { openDb } from './db.js'
import { createAuth, upsertAdminPassword } from './auth.js'
import { createRazorpay } from './payments/razorpay.js'
import { publicRoutes } from './routes/public.js'
import { adminRoutes } from './routes/admin.js'
import { webhookRoutes } from './routes/webhooks.js'
import { errorHandler } from './lib/http.js'
import { randomToken } from './lib/security.js'

export function createApp(cfg, { log = console } = {}) {
  const db = openDb(cfg)
  const auth = createAuth(db, cfg)
  const razorpay = createRazorpay(cfg)
  ensureAdmin(db, cfg, log)

  const app = express()
  app.disable('x-powered-by')
  app.set('trust proxy', cfg.trustProxy)

  app.use(
    helmet({
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'default-src': ["'self'"],
          'script-src': ["'self'", 'https://checkout.razorpay.com'],
          'style-src': ["'self'", "'unsafe-inline'"],
          'img-src': ["'self'", 'data:', 'blob:', 'https://*.razorpay.com'],
          'font-src': ["'self'", 'data:'],
          'connect-src': ["'self'", 'https://*.razorpay.com', 'https://lumberjack.razorpay.com'],
          'frame-src': ["'self'", 'https://api.razorpay.com', 'https://checkout.razorpay.com'],
          'form-action': ["'self'", 'https://*.razorpay.com'],
          'object-src': ["'none'"],
          'base-uri': ["'self'"],
          'frame-ancestors': ["'none'"],
          'upgrade-insecure-requests': cfg.https ? [] : null,
        },
      },
      crossOriginEmbedderPolicy: false,
      strictTransportSecurity: cfg.https ? { maxAge: 31536000, includeSubDomains: true } : false,
    })
  )
  app.use(compression())
  app.use(cookieParser())

  // Webhooks need the raw body and come from Razorpay, so mount before JSON parsing and CSRF checks.
  app.use('/api/webhooks', webhookRoutes({ db, razorpay, log }))

  app.use('/api', express.json({ limit: '100kb' }))
  app.use('/api', csrfGuard(cfg))
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store')
    next()
  })
  app.use('/api/admin', adminRoutes({ db, cfg, auth, razorpay }))
  app.use('/api', publicRoutes({ db, cfg, razorpay, log }))
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }))

  // Uploaded product photos.
  app.use(
    '/uploads',
    express.static(path.join(cfg.dataDir, 'uploads'), {
      maxAge: '30d',
      immutable: true,
      setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
    })
  )

  // Built storefront + admin (single-page app).
  if (fs.existsSync(path.join(cfg.distDir, 'index.html'))) {
    app.use(
      express.static(cfg.distDir, {
        index: false,
        setHeaders: (res, file) => {
          if (file.includes(`${path.sep}assets${path.sep}`)) res.set('Cache-Control', 'public, max-age=31536000, immutable')
        },
      })
    )
    const indexHtml = fs.readFileSync(path.join(cfg.distDir, 'index.html'), 'utf8')
    app.get(/^\/(?!api\/|uploads\/).*/, (req, res) => {
      if (path.extname(req.path)) return res.status(404).type('text').send('Not found')
      res.set('Cache-Control', 'no-cache')
      if (req.path.startsWith('/admin')) res.set('X-Robots-Tag', 'noindex, nofollow')
      res.type('html').send(indexHtml)
    })
  }

  app.use(errorHandler(log))

  // Housekeeping: expire unpaid online orders and old sessions.
  const housekeeping = () => {
    try {
      auth.purgeExpired()
      db.prepare(`UPDATE orders SET status = 'expired', updated_at = datetime('now')
        WHERE status = 'pending_payment' AND created_at < datetime('now', ?)`).run(`-${cfg.pendingPaymentTtlMinutes} minutes`)
    } catch (e) {
      log.error(e)
    }
  }
  housekeeping()
  const timer = setInterval(housekeeping, 10 * 60_000)
  timer.unref()

  app.locals.db = db
  app.locals.close = () => {
    clearInterval(timer)
    db.close()
  }
  return app
}

/**
 * CSRF defence for cookie-authenticated requests: state-changing API calls must carry
 * a custom header (which cross-site forms cannot set) and, when present, a same-origin Origin.
 */
function csrfGuard(cfg) {
  const allowed = new Set([cfg.siteUrl])
  return (req, res, next) => {
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next()
    if (req.get('x-requested-with') !== 'fetch') return res.status(403).json({ error: 'Request blocked.' })
    const origin = req.get('origin')
    if (origin) {
      const self = `${req.protocol}://${req.get('host')}`
      if (origin !== self && !allowed.has(origin)) return res.status(403).json({ error: 'Request blocked.' })
    }
    next()
  }
}

function ensureAdmin(db, cfg, log) {
  const count = db.prepare('SELECT COUNT(*) c FROM admins').get().c
  if (cfg.admin.email && cfg.admin.password) {
    if (count === 0) {
      if (cfg.admin.password.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters.')
      upsertAdminPassword(db, cfg.admin)
      log.info(`admin account created for ${cfg.admin.email}`)
    }
    return
  }
  if (count === 0) {
    if (cfg.isProd) {
      log.warn('No admin account exists. Set ADMIN_EMAIL and ADMIN_PASSWORD, or run: npm run admin -- you@example.com')
      return
    }
    const password = randomToken(9)
    upsertAdminPassword(db, { email: 'admin@localhost', password, name: 'Owner' })
    log.info(`\n  Dev admin created → email: admin@localhost  password: ${password}\n  (change it in Admin → Account)\n`)
  }
}
