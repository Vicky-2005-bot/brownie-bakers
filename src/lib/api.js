/** Fetch wrapper for the admin pages. Throws ApiError with the server's message on failure. */
export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

export async function api(path, { method = 'GET', body, raw, type } = {}) {
  let res
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: {
        'x-bb': '1',
        ...(raw ? { 'content-type': type } : body !== undefined ? { 'content-type': 'application/json' } : {}),
      },
      body: raw ?? (body !== undefined ? JSON.stringify(body) : undefined),
    })
  } catch {
    throw new ApiError('You appear to be offline. Check your connection and try again.', 0)
  }
  const data = (res.headers.get('content-type') || '').includes('application/json') ? await res.json().catch(() => ({})) : null
  if (!res.ok) throw new ApiError(data?.error || `Request failed (${res.status})`, res.status)
  return data
}
