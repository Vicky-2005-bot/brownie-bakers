import { createHmac } from 'node:crypto'
import { getJSON, setJSON, remove, listKeys } from './store.mjs'

// Callers are stored only as a keyed hash (HMAC with the session secret), so the
// stored value can't be turned back into an IP address or email.
const pepper = () => process.env.SESSION_SECRET || 'local-dev-pepper'
const id = (s) => createHmac('sha256', pepper()).update(String(s)).digest('hex').slice(0, 24)

/** Fixed-window limit. Counts this request, then returns true when the caller is over the limit. */
export async function limited(bucket, who, max, windowMs) {
  const key = `rl/${bucket}/${id(who)}`
  const now = Date.now()
  const cur = await getJSON(key)
  const entry = cur && cur.reset > now ? cur : { count: 0, reset: now + windowMs }
  entry.count += 1
  await setJSON(key, entry)
  return entry.count > max
}

export const clearLimit = (bucket, who) => remove(`rl/${bucket}/${id(who)}`)

/** Deletes expired rate-limit entries (run by the daily cleanup). */
export async function pruneLimits() {
  const now = Date.now()
  let n = 0
  for (const key of await listKeys('rl/')) {
    const cur = await getJSON(key)
    if (!cur || cur.reset <= now) {
      await remove(key)
      n++
    }
  }
  return n
}
