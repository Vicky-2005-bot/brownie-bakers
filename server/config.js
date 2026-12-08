import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** All runtime configuration comes from environment variables (see .env.example). */
export function loadConfig(overrides = {}) {
  const env = { ...process.env, ...overrides }
  const isProd = env.NODE_ENV === 'production' || process.argv.includes('--production')
  const cfg = {
    root,
    isProd,
    port: Number(env.PORT || 3000),
    dataDir: path.resolve(root, env.DATA_DIR || 'data'),
    distDir: path.resolve(root, env.DIST_DIR || 'dist'),
    siteUrl: (env.SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
    trustProxy: env.TRUST_PROXY ? Number(env.TRUST_PROXY) || env.TRUST_PROXY : isProd ? 1 : false,
    sessionHours: Number(env.SESSION_HOURS || 12),
    admin: {
      email: env.ADMIN_EMAIL || null,
      password: env.ADMIN_PASSWORD || null,
      name: env.ADMIN_NAME || 'Owner',
    },
    razorpay: {
      keyId: env.RAZORPAY_KEY_ID || null,
      keySecret: env.RAZORPAY_KEY_SECRET || null,
      webhookSecret: env.RAZORPAY_WEBHOOK_SECRET || null,
      apiBase: (env.RAZORPAY_API_BASE || 'https://api.razorpay.com').replace(/\/$/, ''),
    },
    pendingPaymentTtlMinutes: Number(env.PENDING_PAYMENT_TTL_MINUTES || 120),
    dbFile: env.DB_FILE || null,
  }
  cfg.razorpay.enabled = Boolean(cfg.razorpay.keyId && cfg.razorpay.keySecret)
  cfg.https = cfg.siteUrl.startsWith('https://')
  return cfg
}
