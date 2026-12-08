import { useCallback, useEffect, useState } from 'react'
import { NavLink, Navigate, Route, Routes } from 'react-router-dom'
import { BarChart3, ClipboardList, Cake, LogOut, Menu, MessageSquare, Settings as SettingsIcon, Star, UserCog, X, ExternalLink } from 'lucide-react'
import { api } from '../lib/api'
import Field from '../components/Field'
import { mutate, PageHead, ErrorNote } from './ui'
import Dashboard from './Dashboard'
import Orders from './Orders'
import Products from './Products'
import { Reviews, Enquiries } from './Inbox'
import Settings from './Settings'
import './admin.css'

export default function AdminApp() {
  const [session, setSession] = useState({ loading: true, admin: null, system: null })

  const check = useCallback(() => {
    api('/admin/me')
      .then((r) => setSession({ loading: false, admin: r.admin, system: r.system }))
      .catch(() => setSession({ loading: false, admin: null, system: null }))
  }, [])

  useEffect(() => {
    document.title = 'Admin'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    check()
    const onUnauth = () => setSession({ loading: false, admin: null, system: null })
    window.addEventListener('admin:unauthorized', onUnauth)
    return () => {
      window.removeEventListener('admin:unauthorized', onUnauth)
      meta.remove()
    }
  }, [check])

  if (session.loading) return <div className="admin-loading">Loading…</div>
  if (!session.admin) return <Login onDone={check} />
  return <Shell session={session} onLogout={() => setSession({ loading: false, admin: null, system: null })} />
}

function Login({ onDone }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [state, setState] = useState({ busy: false, error: null })
  const submit = async (e) => {
    e.preventDefault()
    setState({ busy: true, error: null })
    try {
      await api('/admin/login', { method: 'POST', body: form })
      onDone()
    } catch (err) {
      setState({ busy: false, error: err.message })
    }
  }
  return (
    <div className="a-login">
      <form className="a-login__card" onSubmit={submit}>
        <img src="/brand/logo-192.png" width="88" height="88" alt="" className="a-login__logo" />
        <h1>Staff sign in</h1>
        <Field label="Email" type="email" autoComplete="username" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoFocus />
        <Field label="Password" type="password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <ErrorNote>{state.error}</ErrorNote>
        <button className="btn btn--dark btn--block" disabled={state.busy}>{state.busy ? 'Signing in…' : 'Sign in'}</button>
        <a href="/" className="a-login__back">← Back to website</a>
      </form>
    </div>
  )
}

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: BarChart3, end: true },
  { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { to: '/admin/products', label: 'Menu & prices', icon: Cake },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
  { to: '/admin/enquiries', label: 'Enquiries', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
  { to: '/admin/account', label: 'Account', icon: UserCog },
]

function Shell({ session, onLogout }) {
  const [open, setOpen] = useState(false)
  const logout = async () => {
    await mutate('/admin/logout', { method: 'POST', body: {} }).catch(() => {})
    onLogout()
  }
  return (
    <div className="admin">
      <aside className={`a-side ${open ? 'is-open' : ''}`}>
        <div className="a-side__brand">
          <img src="/brand/logo-96.png" width="40" height="40" alt="" />
          <span>Admin</span>
          <button className="a-side__close" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav aria-label="Admin">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className="a-nav" onClick={() => setOpen(false)}>
              <Icon size={18} aria-hidden="true" /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="a-side__foot">
          <a href="/" target="_blank" rel="noopener" className="a-nav"><ExternalLink size={18} aria-hidden="true" /> View website</a>
          <button className="a-nav" onClick={logout}><LogOut size={18} aria-hidden="true" /> Sign out</button>
          <p className="a-side__who">{session.admin.email}</p>
        </div>
      </aside>
      {open && <div className="a-scrim" onClick={() => setOpen(false)} />}
      <div className="a-main">
        <div className="a-topbar">
          <button onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={22} /></button>
          <span>Admin</span>
        </div>
        {!session.system.paymentsConfigured && (
          <p className="a-banner">Online payments are off: Razorpay keys are not set on the server. Customers can still order and pay at pickup. See README → Payments.</p>
        )}
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="products" element={<Products />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="enquiries" element={<Enquiries />} />
          <Route path="settings" element={<Settings system={session.system} />} />
          <Route path="account" element={<Account admin={session.admin} />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </div>
    </div>
  )
}

function Account({ admin }) {
  const [form, setForm] = useState({ current: '', next: '', confirm: '' })
  const [state, setState] = useState({ busy: false, error: null, fields: {}, done: false })
  const submit = async (e) => {
    e.preventDefault()
    setState({ busy: true, error: null, fields: {}, done: false })
    try {
      await mutate('/admin/password', { method: 'POST', body: form })
      setForm({ current: '', next: '', confirm: '' })
      setState({ busy: false, error: null, fields: {}, done: true })
    } catch (err) {
      setState({ busy: false, error: err.message, fields: err.fields || {}, done: false })
    }
  }
  return (
    <>
      <PageHead title="Account" />
      <form className="a-card a-narrow stack" onSubmit={submit}>
        <p>Signed in as <strong>{admin.email}</strong></p>
        <h2 className="a-card__title">Change password</h2>
        <Field label="Current password" type="password" autoComplete="current-password" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} error={state.fields.current} />
        <Field label="New password" type="password" autoComplete="new-password" value={form.next} onChange={(e) => setForm({ ...form, next: e.target.value })} error={state.fields.next} hint="At least 10 characters. A short sentence works well." />
        <Field label="Confirm new password" type="password" autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} error={state.fields.confirm} />
        {state.error && !Object.keys(state.fields).length && <ErrorNote>{state.error}</ErrorNote>}
        {state.done && <p className="form-success">Password changed. Other devices have been signed out.</p>}
        <button className="btn btn--dark" disabled={state.busy}>Update password</button>
      </form>
    </>
  )
}
