export function json(status, body, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  })
}

export const fail = (status, error) => json(status, { error })

/**
 * Cross-site request guard for every request that changes data: the browser must send
 * our custom header (a cross-site form cannot), and if an Origin is sent it must be ours.
 */
export function sameOrigin(req) {
  if (req.headers.get('x-bb') !== '1') return false
  const origin = req.headers.get('origin')
  if (!origin) return true
  return origin === new URL(req.url).origin
}

export async function readJSON(req, maxBytes = 20_000) {
  const len = Number(req.headers.get('content-length') || 0)
  if (len > maxBytes) throw new HttpError(413, 'Request too large')
  if (!(req.headers.get('content-type') || '').includes('application/json')) throw new HttpError(415, 'Send JSON')
  const text = await req.text()
  if (text.length > maxBytes) throw new HttpError(413, 'Request too large')
  try {
    return JSON.parse(text)
  } catch {
    throw new HttpError(400, 'Invalid JSON')
  }
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export function getCookie(req, name) {
  const raw = req.headers.get('cookie') || ''
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=')
    if (k === name) return decodeURIComponent(v.join('='))
  }
  return null
}
