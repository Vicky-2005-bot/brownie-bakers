export class HttpError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export const badRequest = (msg, details) => new HttpError(400, msg, details)
export const notFound = (msg = 'Not found') => new HttpError(404, msg)

/** Validate req[part] against a zod schema; throws a 400 with field errors. */
export function parse(schema, data) {
  const r = schema.safeParse(data)
  if (!r.success) {
    const fields = {}
    for (const issue of r.error.issues) {
      const k = issue.path.join('.') || '_'
      if (!fields[k]) fields[k] = issue.message
    }
    throw badRequest('Please check the highlighted fields.', fields)
  }
  return r.data
}

export function errorHandler(log) {
  // eslint-disable-next-line no-unused-vars
  return (err, req, res, next) => {
    if (err?.type === 'entity.too.large') err = new HttpError(413, 'Upload is too large.')
    else if (err?.type === 'entity.parse.failed') err = new HttpError(400, 'Malformed request body.')
    const status = err instanceof HttpError ? err.status : err?.status && err.status < 500 ? err.status : 500
    if (status >= 500) log.error(err)
    res.status(status).json({
      error: status >= 500 ? 'Something went wrong on our side. Please try again.' : err.message,
      ...(err.details ? { fields: err.details } : {}),
    })
  }
}
