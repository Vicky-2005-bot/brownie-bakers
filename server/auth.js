import { randomToken, verifyPassword, hashPassword, DUMMY_HASH } from './lib/security.js'
import { HttpError } from './lib/http.js'

export const COOKIE = 'bb_admin'
const MAX_FAILED = 8
const LOCK_MINUTES = 15

export function createAuth(db, cfg) {
  const cookieOpts = {
    httpOnly: true,
    sameSite: 'strict',
    secure: cfg.https,
    path: '/',
    maxAge: cfg.sessionHours * 3600_000,
  }

  function login(email, password, req) {
    const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(String(email).trim())
    if (admin?.locked_until && new Date(admin.locked_until + 'Z') > new Date()) {
      throw new HttpError(423, 'Too many failed attempts. This account is locked for a few minutes.')
    }
    const ok = verifyPassword(password, admin?.password_hash || DUMMY_HASH)
    if (!admin || !ok) {
      if (admin) {
        const fails = admin.failed_attempts + 1
        const lock = fails >= MAX_FAILED ? `datetime('now', '+${LOCK_MINUTES} minutes')` : 'NULL'
        db.prepare(`UPDATE admins SET failed_attempts = ?, locked_until = ${lock} WHERE id = ?`).run(fails >= MAX_FAILED ? 0 : fails, admin.id)
      }
      throw new HttpError(401, 'Email or password is incorrect.')
    }
    db.prepare("UPDATE admins SET failed_attempts = 0, locked_until = NULL, last_login_at = datetime('now') WHERE id = ?").run(admin.id)
    const sid = randomToken(32)
    db.prepare(`INSERT INTO sessions (id, admin_id, ip, user_agent, expires_at) VALUES (?, ?, ?, ?, datetime('now', ?))`).run(
      sid,
      admin.id,
      req.ip,
      String(req.get('user-agent') || '').slice(0, 200),
      `+${cfg.sessionHours} hours`
    )
    audit(db, admin.id, 'login', req.ip)
    return { sid, admin: publicAdmin(admin) }
  }

  function logout(sid) {
    if (sid) db.prepare('DELETE FROM sessions WHERE id = ?').run(sid)
  }

  /** Middleware: attaches req.admin or responds 401. */
  function requireAdmin(req, res, next) {
    const sid = req.cookies?.[COOKIE]
    if (!sid) return res.status(401).json({ error: 'Please sign in.' })
    const row = db
      .prepare(`SELECT a.id, a.email, a.name FROM sessions s JOIN admins a ON a.id = s.admin_id
                WHERE s.id = ? AND s.expires_at > datetime('now')`)
      .get(sid)
    if (!row) {
      res.clearCookie(COOKIE, { ...cookieOpts, maxAge: undefined })
      return res.status(401).json({ error: 'Your session has expired. Please sign in again.' })
    }
    req.admin = row
    req.sid = sid
    next()
  }

  function changePassword(adminId, current, next, keepSid) {
    const admin = db.prepare('SELECT * FROM admins WHERE id = ?').get(adminId)
    if (!verifyPassword(current, admin.password_hash)) throw new HttpError(400, 'Current password is incorrect.', { current: 'Incorrect password' })
    db.prepare('UPDATE admins SET password_hash = ? WHERE id = ?').run(hashPassword(next), adminId)
    // Sign out every other session.
    db.prepare('DELETE FROM sessions WHERE admin_id = ? AND id != ?').run(adminId, keepSid)
    audit(db, adminId, 'password_changed')
  }

  function purgeExpired() {
    db.prepare("DELETE FROM sessions WHERE expires_at <= datetime('now')").run()
  }

  return { login, logout, requireAdmin, changePassword, purgeExpired, cookieOpts }
}

export function createAdmin(db, { email, password, name = 'Owner' }) {
  return db.prepare('INSERT INTO admins (email, name, password_hash) VALUES (?, ?, ?)').run(email.trim(), name, hashPassword(password))
}

export function upsertAdminPassword(db, { email, password, name = 'Owner' }) {
  const existing = db.prepare('SELECT id FROM admins WHERE email = ?').get(email.trim())
  if (existing) {
    db.prepare('UPDATE admins SET password_hash = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?').run(hashPassword(password), existing.id)
    db.prepare('DELETE FROM sessions WHERE admin_id = ?').run(existing.id)
    return 'updated'
  }
  createAdmin(db, { email, password, name })
  return 'created'
}

export function audit(db, adminId, action, detail) {
  db.prepare('INSERT INTO audit_log (admin_id, action, detail) VALUES (?, ?, ?)').run(adminId ?? null, action, detail == null ? null : typeof detail === 'string' ? detail : JSON.stringify(detail))
}

const publicAdmin = (a) => ({ id: a.id, email: a.email, name: a.name })
