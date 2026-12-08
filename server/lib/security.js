import crypto from 'node:crypto'

const SCRYPT = { N: 16384, r: 8, p: 1, keylen: 64 }

export function hashPassword(password) {
  const salt = crypto.randomBytes(16)
  const hash = crypto.scryptSync(password, salt, SCRYPT.keylen, { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p })
  return `scrypt$${SCRYPT.N}$${SCRYPT.r}$${SCRYPT.p}$${salt.toString('base64')}$${hash.toString('base64')}`
}

export function verifyPassword(password, stored) {
  try {
    const [algo, N, r, p, saltB64, hashB64] = stored.split('$')
    if (algo !== 'scrypt') return false
    const expected = Buffer.from(hashB64, 'base64')
    const actual = crypto.scryptSync(password, Buffer.from(saltB64, 'base64'), expected.length, { N: +N, r: +r, p: +p })
    return crypto.timingSafeEqual(actual, expected)
  } catch {
    return false
  }
}

// A real hash to compare against when the email is unknown, so timing doesn't leak which emails exist.
export const DUMMY_HASH = hashPassword(crypto.randomBytes(12).toString('hex'))

export const randomToken = (bytes = 32) => crypto.randomBytes(bytes).toString('base64url')

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ' // no 0/O/1/I
export function publicOrderId(prefix = 'BB') {
  const bytes = crypto.randomBytes(10)
  let s = ''
  for (const b of bytes) s += ALPHABET[b % 32]
  return `${prefix}-${s.slice(0, 5)}-${s.slice(5)}`
}

export function safeEqualHex(a, b) {
  const x = Buffer.from(String(a), 'utf8')
  const y = Buffer.from(String(b), 'utf8')
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

export const hmacHex = (secret, data) => crypto.createHmac('sha256', secret).update(data).digest('hex')

/** Simple fixed-window in-memory rate limiter (single instance deployments). */
export function rateLimiter({ windowMs, max, key = (req) => req.ip, message = 'Too many requests. Please wait a moment and try again.' }) {
  const hits = new Map()
  const timer = setInterval(() => {
    const now = Date.now()
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k)
  }, Math.min(windowMs, 60_000))
  timer.unref()
  const mw = (req, res, next) => {
    const k = key(req)
    const now = Date.now()
    let e = hits.get(k)
    if (!e || e.reset <= now) {
      e = { count: 0, reset: now + windowMs }
      hits.set(k, e)
    }
    e.count++
    if (e.count > max) {
      res.set('Retry-After', String(Math.ceil((e.reset - now) / 1000)))
      return res.status(429).json({ error: message })
    }
    next()
  }
  mw.reset = (k) => hits.delete(k)
  return mw
}

/** Normalise an Indian phone number to its last 10 digits for comparison. */
export const phoneKey = (phone) => String(phone || '').replace(/\D/g, '').slice(-10)

/** Detect real image type from magic bytes. */
export function sniffImage(buf) {
  if (!buf || buf.length < 12) return null
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg'
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buf.subarray(0, 4).toString('ascii') === 'RIFF' && buf.subarray(8, 12).toString('ascii') === 'WEBP') return 'webp'
  return null
}
