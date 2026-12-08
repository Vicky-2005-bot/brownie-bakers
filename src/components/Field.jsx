import { useId } from 'react'

/** Labelled form control with error text wired up for screen readers. */
export default function Field({ label, error, hint, as = 'input', children, className = '', ...props }) {
  const id = useId()
  const Tag = as
  const describedBy = [error ? `${id}-err` : null, hint ? `${id}-hint` : null].filter(Boolean).join(' ') || undefined
  return (
    <div className={`field ${error ? 'field--error' : ''} ${className}`}>
      <label htmlFor={id} className="field__label">{label}</label>
      {children ? (
        children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': describedBy })
      ) : (
        <Tag id={id} className="field__control" aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props} />
      )}
      {hint && !error && <p id={`${id}-hint`} className="field__hint">{hint}</p>}
      {error && <p id={`${id}-err`} className="field__error" role="alert">{error}</p>}
    </div>
  )
}

/** Hidden field bots tend to fill in. */
export const Honeypot = ({ value, onChange }) => (
  <div className="hp" aria-hidden="true">
    <label>
      Website
      <input tabIndex={-1} autoComplete="off" name="website" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  </div>
)
