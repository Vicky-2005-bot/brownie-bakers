import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import { getJSON, setJSON } from './store.mjs'
import { getCookie } from './http.mjs'

const scrypt = promisify(scryptCb)
const COOKIE = 'bb_admin'
const SESSION_HOURS = 12
export const MIN_PASSWORD = 10

function secret() {
  const s = process.env.SESSION_SECRET
  if (s && s.length >= 32) return s
  if (process.env.NETLIFY_DEV === 'true') return 'local-dev-only-secret-not-for-production-use'
  throw new Error('SESSION_SECRET is not set (32+ characters)')
}

export async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = (await scrypt(password, salt, 64)).toString('hex')
  return { salt, hash }
}

async function checkPassword(password, { salt, hash }) {
  const got = await scrypt(password, salt, 64)
  const want = Buffer.from(hash, 'hex')
  return got.length === want.length && timingSafeEqual(got, want)
}

const normEmail = (e) => String(e || '').trim().toLowerCase()

/**
 * Admin accounts live in the store. The first admin is created from the ADMIN_EMAIL and
 * ADMIN_PASSWORD environment variables the first time anyone tries to sign in; after that
 * the password is changed in the admin panel and the env password is no longer used.
 */
export async function getAdmins() {
  const admins = await getJSON('admins', {})
  if (Object.keys(admins).length) return admins
  const email = normEmail(process.env.ADMIN_EMAIL)
  const password = process.env.ADMIN_PASSWORD || ''
  if (!email || password.length < MIN_PASSWORD) return {}
  const fresh = { [email]: { ...(await hashPassword(password)), ver: 1, createdAt: new Date().toISOString() } }
  await setJSON('admins', fresh)
  return fresh
}

export async function verifyLogin(email, password) {
  const admins = await getAdmins()
  const rec = admins[normEmail(email)]
  // Always run scrypt so a wrong email takes as long as a wrong password.
  const ok = await checkPassword(String(password || ''), rec || { salt: '00', hash: '00'.repeat(64) })
  return ok && rec ? { email: normEmail(email), ver: rec.ver } : null
}

export async function changePassword(email, current, next) {
  const admins = await getAdmins()
  const rec = admins[email]
  if (!rec || !(await checkPassword(current, rec))) return false
  admins[email] = { ...rec, ...(await hashPassword(next)), ver: (rec.ver || 1) + 1, changedAt: new Date().toISOString() }
  await setJSON('admins', admins)
  return admins[email].ver
}

const b64 = (s) => Buffer.from(s).toString('base64url')
const sign = (payload) => createHmac('sha256', secret()).update(payload).digest('base64url')

export function sessionCookie(req, { email, ver }) {
  const payload = b64(JSON.stringify({ e: email, v: ver, exp: Date.now() + SESSION_HOURS * 3600_000 }))
  const token = `${payload}.${sign(payload)}`
  return cookie(req, token, SESSION_HOURS * 3600)
}

export const clearCookie = (req) => cookie(req, '', 0)

function cookie(req, value, maxAge) {
  const secure = new URL(req.url).protocol === 'https:' ? '; Secure' : ''
  return `${COOKIE}=${value}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure}`
}

/** Returns the signed-in admin's email, or null. Old sessions die when the password changes. */
export async function currentAdmin(req) {
  const token = getCookie(req, COOKIE)
  if (!token || !token.includes('.')) return null
  const [payload, mac] = token.split('.')
  const want = sign(payload)
  if (mac.length !== want.length || !timingSafeEqual(Buffer.from(mac), Buffer.from(want))) return null
  let data
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString())
  } catch {
    return null
  }
  if (!data.exp || data.exp < Date.now()) return null
  const admins = await getAdmins()
  const rec = admins[data.e]
  return rec && rec.ver === data.v ? data.e : null
}
