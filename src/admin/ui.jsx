import { useCallback, useEffect, useState } from 'react'
import { api } from '../lib/api'

/** Fetch helper with loading/error state and a reload function. Redirects to login on 401. */
export function useApi(path, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null })
  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await api(path)
      setState({ data, loading: false, error: null })
    } catch (e) {
      if (e.status === 401) window.dispatchEvent(new Event('admin:unauthorized'))
      setState({ data: null, loading: false, error: e.message })
    }
  }, [path]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    load()
  }, [load, ...deps]) // eslint-disable-line react-hooks/exhaustive-deps
  return { ...state, reload: load, setData: (fn) => setState((s) => ({ ...s, data: typeof fn === 'function' ? fn(s.data) : fn })) }
}

export async function mutate(path, opts) {
  try {
    return await api(path, opts)
  } catch (e) {
    if (e.status === 401) window.dispatchEvent(new Event('admin:unauthorized'))
    throw e
  }
}

export const PageHead = ({ title, children }) => (
  <header className="a-head">
    <h1>{title}</h1>
    <div className="a-head__actions">{children}</div>
  </header>
)

export const Loading = () => <p className="a-muted">Loading…</p>
export const ErrorNote = ({ children }) => (children ? <p className="form-error" role="alert">{children}</p> : null)

export function Toggle({ checked, onChange, label, hint, disabled }) {
  return (
    <label className={`a-toggle ${disabled ? 'is-disabled' : ''}`}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} disabled={disabled} />
      <span className="a-toggle__track" aria-hidden="true"><span /></span>
      <span>
        <span className="a-toggle__label">{label}</span>
        {hint && <span className="a-toggle__hint">{hint}</span>}
      </span>
    </label>
  )
}

export const fmtDate = (s) => {
  if (!s) return ''
  const d = new Date(s.replace(' ', 'T') + 'Z')
  return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' })
}

export function Toast({ message, onDone }) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onDone, 2600)
    return () => clearTimeout(t)
  }, [message, onDone])
  return message ? <div className="a-toast" role="status">{message}</div> : null
}
