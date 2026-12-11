import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, RefreshCw } from 'lucide-react'
import { api } from '../lib/api'
import { menu } from '../data/menu'
import { categories } from '../data/categories'
import { basePricing } from '../data/applyCatalog'
import { branchById } from '../data/locations'
import { rupees } from '../lib/format'

/**
 * The bakery's back office. Only someone signed in with the admin email and password
 * can see or change anything: every request is checked again on the server.
 * Not linked from the site, not in the sitemap, and marked noindex.
 */
export default function Admin() {
  const [me, setMe] = useState(undefined) // undefined = checking, null = signed out
  const [tab, setTab] = useState('orders')

  useEffect(() => {
    document.title = 'Admin | Brownie Bakers'
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    api('/admin/me').then((r) => setMe(r.email), () => setMe(null))
    return () => meta.remove()
  }, [])

  async function signOut() {
    await api('/admin/logout', { method: 'POST' }).catch(() => {})
    setMe(null)
  }

  if (me === undefined) return <p className="admin-loading">Loading…</p>
  if (!me) return <Login onIn={setMe} />

  const tabs = [
    ['orders', 'Orders'],
    ['menu', 'Menu & prices'],
    ['settings', 'Payments & branches'],
    ['account', 'Account'],
  ]

  return (
    <div className="admin">
      <header className="admin__bar">
        <p className="admin__brand">Brownie Bakers <span className="hand">back office</span></p>
        <nav className="admin__tabs" aria-label="Admin sections">
          {tabs.map(([id, label]) => (
            <button key={id} type="button" className={tab === id ? 'is-on' : ''} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </nav>
        <div className="admin__who">
          <span>{me}</span>
          <button type="button" className="btn btn--secondary btn--sm" onClick={signOut}><LogOut size={16} /> Sign out</button>
        </div>
      </header>
      <main className="admin__main" id="main">
        {tab === 'orders' && <Orders onAuthLost={() => setMe(null)} />}
        {tab === 'menu' && <MenuEditor />}
        {tab === 'settings' && <Settings />}
        {tab === 'account' && <Account />}
      </main>
    </div>
  )
}

function Field({ id, label, hint, children }) {
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>{label}</label>
      {children}
      {hint && <p className="form__fine">{hint}</p>}
    </div>
  )
}

function Status({ msg }) {
  if (!msg) return null
  return <p className={`admin__msg ${msg.ok ? 'is-ok' : 'is-err'}`} role={msg.ok ? 'status' : 'alert'}>{msg.text}</p>
}

// ---------------------------------------------------------------- sign in
function Login({ onIn }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const r = await api('/admin/login', { method: 'POST', body: { email: email.trim(), password } })
      onIn(r.email)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="admin-login" id="main">
      <form className="form admin-login__card" onSubmit={submit}>
        <p className="eyebrow">Brownie Bakers</p>
        <h1 className="h3">Admin sign in</h1>
        <Field id="a-email" label="Email">
          <input id="a-email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field id="a-pass" label="Password">
          <input id="a-pass" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        {error && <p className="field__error" role="alert">{error}</p>}
        <button className="btn btn--primary btn--block" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="form__fine">For the bakery owner only. <Link to="/" className="text-link">Back to the website</Link></p>
      </form>
    </main>
  )
}

// ---------------------------------------------------------------- orders
const STATUSES = ['new', 'confirmed', 'ready', 'completed', 'cancelled']
const when = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

function Orders({ onAuthLost }) {
  const [orders, setOrders] = useState(null)
  const [filter, setFilter] = useState('open')
  const [msg, setMsg] = useState(null)

  const load = useCallback(() => {
    setMsg(null)
    api('/admin/orders').then(
      (r) => setOrders(r.orders),
      (e) => (e.status === 401 ? onAuthLost() : setMsg({ ok: false, text: e.message }))
    )
  }, [onAuthLost])
  useEffect(load, [load])

  async function patch(o, change) {
    try {
      const r = await api(`/admin/orders/${o.key}`, { method: 'PATCH', body: change })
      setOrders((list) => list.map((x) => (x.key === o.key ? r.order : x)))
    } catch (e) {
      setMsg({ ok: false, text: e.message })
    }
  }

  const list = (orders || []).filter((o) =>
    filter === 'all' ? true : filter === 'open' ? !['completed', 'cancelled'].includes(o.status) : o.status === filter
  )

  return (
    <section aria-labelledby="orders-title">
      <div className="admin__head">
        <h1 id="orders-title" className="h3">Orders &amp; cake enquiries</h1>
        <label className="admin__inline">
          Show
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="open">Open</option>
            <option value="all">All</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s[0].toUpperCase() + s.slice(1)}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn--secondary btn--sm" onClick={load}><RefreshCw size={16} /> Refresh</button>
      </div>
      <p className="form__fine">Each order also arrives on the branch WhatsApp. Totals here are before GST.</p>
      <Status msg={msg} />
      {orders === null ? <p>Loading orders…</p> : list.length === 0 ? <p className="admin__empty">No orders here yet.</p> : (
        <ul className="admin__orders">
          {list.map((o) => (
            <li key={o.key} className={`aorder aorder--${o.status}`}>
              <div className="aorder__top">
                <strong>{o.ref}</strong>
                <span className="aorder__kind">{o.kind === 'enquiry' ? 'Cake enquiry' : 'Order'}</span>
                <span className="aorder__time">{when(o.createdAt)}</span>
              </div>
              <p className="aorder__who">
                {o.name}{o.phone ? <> · <a href={`tel:${o.phone.replace(/\s/g, '')}`}>{o.phone}</a></> : ''} · {branchById[o.branch]?.name || o.branch} · {o.method}
                {o.when ? ` · ${o.when}` : ''}
              </p>
              {o.kind === 'order' ? (
                <ul className="aorder__lines">
                  {o.lines.map((l, i) => <li key={i}>{l.qty} × {l.name}{l.size ? ` (${l.size})` : ''} <span>{rupees(l.total)}</span></li>)}
                  <li className="aorder__sum">Subtotal <span>{rupees(o.subtotal)}</span></li>
                </ul>
              ) : (
                <p className="aorder__lines">{o.type}, {o.flavour}, {o.weight}, for {o.date}{o.hasImage ? ' · design photo to follow on WhatsApp' : ''}</p>
              )}
              {(o.notes || o.message) && <p className="aorder__note">“{o.notes || o.message}”</p>}
              <div className="aorder__ctl">
                <label className="admin__inline">
                  Status
                  <select value={o.status} onChange={(e) => patch(o, { status: e.target.value })}>
                    {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </label>
                <label className="admin__check">
                  <input type="checkbox" checked={!!o.paid} onChange={(e) => patch(o, { paid: e.target.checked })} /> Paid
                </label>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

// ---------------------------------------------------------------- menu
function MenuEditor() {
  const [overrides, setOverrides] = useState(null)
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState(null)

  useEffect(() => {
    api('/admin/catalog').then((r) => setOverrides(r.catalog || {}), (e) => setMsg({ ok: false, text: e.message }))
  }, [])

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return categories
      .map((c) => ({ ...c, items: menu.filter((i) => i.category === c.id && (!needle || i.name.toLowerCase().includes(needle))) }))
      .filter((c) => c.items.length)
  }, [q])

  if (!overrides) return <><Status msg={msg} /><p>Loading menu…</p></>

  return (
    <section aria-labelledby="menu-title">
      <div className="admin__head">
        <h1 id="menu-title" className="h3">Menu &amp; prices</h1>
        <input className="admin__search" type="search" placeholder="Find an item" aria-label="Find an item" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <p className="form__fine">Prices from the printed menu card are shown as placeholders. Change a price, mark something sold out for today, or hide it from the website. Changes show on the site within a minute.</p>
      <Status msg={msg} />
      {groups.map((g) => (
        <div key={g.id} className="admin__group">
          <h2 className="admin__gtitle">{g.label}</h2>
          <ul className="admin__items">
            {g.items.map((item) => (
              <ItemRow key={item.id} item={item} o={overrides[item.id] || {}} onSaved={(next) => setOverrides((all) => {
                const copy = { ...all }
                if (next) copy[item.id] = next
                else delete copy[item.id]
                return copy
              })} onMsg={setMsg} />
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}

function ItemRow({ item, o, onSaved, onMsg }) {
  const p = basePricing(item)
  const baseSingle = p.type === 'fixed' ? p.price : p.type === 'from' ? p.from : p.type === 'addon' && p.addon != null ? p.addon : null
  const [prices, setPrices] = useState(() => Object.fromEntries((p.sizes || []).map((s) => [s.label, o.prices?.[s.label] ?? ''])))
  const [price, setPrice] = useState(o.price ?? '')
  const [soldOut, setSoldOut] = useState(!!o.soldOut)
  const [hidden, setHidden] = useState(!!o.hidden)
  const [busy, setBusy] = useState(false)

  const changed = o.prices || o.price != null || o.soldOut || o.hidden

  async function save() {
    const body = { soldOut, hidden }
    const sized = Object.fromEntries(Object.entries(prices).filter(([, v]) => v !== '').map(([k, v]) => [k, Number(v)]))
    if (Object.keys(sized).length) body.prices = sized
    if (price !== '' && baseSingle != null) body.price = Number(price)
    if ([...Object.values(sized), body.price].some((n) => n != null && (!Number.isInteger(n) || n < 0 || n > 100000))) {
      return onMsg({ ok: false, text: `${item.name}: prices must be whole rupees between 0 and 1,00,000.` })
    }
    setBusy(true)
    try {
      if (!body.prices && body.price == null && !soldOut && !hidden) {
        await api(`/admin/catalog/${item.id}`, { method: 'DELETE' })
        onSaved(null)
      } else {
        const r = await api(`/admin/catalog/${item.id}`, { method: 'PUT', body })
        onSaved(r.item)
      }
      onMsg({ ok: true, text: `${item.name} saved.` })
    } catch (e) {
      onMsg({ ok: false, text: e.message })
    } finally {
      setBusy(false)
    }
  }

  async function reset() {
    setBusy(true)
    try {
      await api(`/admin/catalog/${item.id}`, { method: 'DELETE' })
      setPrices(Object.fromEntries(Object.keys(prices).map((k) => [k, ''])))
      setPrice('')
      setSoldOut(false)
      setHidden(false)
      onSaved(null)
      onMsg({ ok: true, text: `${item.name} is back to the menu card price.` })
    } catch (e) {
      onMsg({ ok: false, text: e.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className={`aitem ${changed ? 'is-changed' : ''}`}>
      <p className="aitem__name">{item.name}{item.enquiry && <small> enquiry only</small>}</p>
      <div className="aitem__prices">
        {(p.sizes || []).map((s) => (
          <label key={s.label} className="aitem__price">
            <span>{s.label}</span>
            <input type="number" inputMode="numeric" min="0" max="100000" step="1" placeholder={String(s.price)} value={prices[s.label]} onChange={(e) => setPrices({ ...prices, [s.label]: e.target.value })} />
          </label>
        ))}
        {baseSingle != null && (
          <label className="aitem__price">
            <span>{p.type === 'from' ? 'From' : p.type === 'addon' ? 'Extra' : 'Price'}</span>
            <input type="number" inputMode="numeric" min="0" max="100000" step="1" placeholder={String(baseSingle)} value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
        )}
      </div>
      <div className="aitem__flags">
        <label className="admin__check"><input type="checkbox" checked={soldOut} onChange={(e) => setSoldOut(e.target.checked)} /> Sold out</label>
        <label className="admin__check"><input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} /> Hide</label>
        <button type="button" className="btn btn--primary btn--sm" onClick={save} disabled={busy}>Save</button>
        {changed && <button type="button" className="link-btn" onClick={reset} disabled={busy}>Reset</button>}
      </div>
    </li>
  )
}

// ---------------------------------------------------------------- settings
function Settings() {
  const [data, setData] = useState(null)
  const [pay, setPay] = useState(null)
  const [brs, setBrs] = useState(null)
  const [notice, setNotice] = useState('')
  const [msg, setMsg] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api('/admin/settings').then((r) => {
      const s = r.settings || {}
      const d = r.defaults
      setData(r)
      setPay({ enabled: d.payment.enabled, testMode: d.payment.testMode, upiId: d.payment.upiId, payeeName: d.payment.payeeName, ...(s.payment || {}) })
      setBrs(Object.fromEntries(d.branches.map((b) => [b.id, {
        whatsapp: s.branches?.[b.id]?.whatsapp || b.whatsapp,
        phones: (s.branches?.[b.id]?.phones || b.phones).join(', '),
      }])))
      setNotice(s.notice || '')
    }, (e) => setMsg({ ok: false, text: e.message }))
  }, [])

  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    try {
      const branches = Object.fromEntries(Object.entries(brs).map(([id, b]) => [id, { whatsapp: b.whatsapp.replace(/\D/g, ''), phones: b.phones.split(',').map((x) => x.trim()).filter(Boolean) }]))
      const { qrVersion, ...payment } = pay
      await api('/admin/settings', { method: 'PUT', body: { payment, branches, notice: notice.trim() } })
      setMsg({ ok: true, text: 'Saved. The website shows the new details within a minute.' })
    } catch (err) {
      setMsg({ ok: false, text: err.message })
    } finally {
      setBusy(false)
    }
  }

  async function uploadQr(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setMsg(null)
    try {
      const r = await api('/admin/qr', { method: 'POST', raw: file, type: file.type })
      setPay((p) => ({ ...p, qrVersion: r.qrVersion }))
      setMsg({ ok: true, text: 'New QR code uploaded and live.' })
    } catch (err) {
      setMsg({ ok: false, text: err.message })
    }
  }

  if (!data) return <><Status msg={msg} /><p>Loading settings…</p></>
  const qrSrc = pay.qrVersion ? `/api/qr?v=${pay.qrVersion}` : data.defaults.payment.qr

  return (
    <form className="admin__settings" onSubmit={save} aria-labelledby="set-title">
      <h1 id="set-title" className="h3">Payments &amp; branches</h1>
      <Status msg={msg} />

      <fieldset className="form">
        <legend className="admin__gtitle">UPI payments (the Pay Online page)</legend>
        <label className="admin__check"><input type="checkbox" checked={pay.enabled} onChange={(e) => setPay({ ...pay, enabled: e.target.checked })} /> Show “pay by UPI” to customers</label>
        <label className="admin__check"><input type="checkbox" checked={pay.testMode} onChange={(e) => setPay({ ...pay, testMode: e.target.checked })} /> Test mode (shows a “test payments” note)</label>
        <Field id="s-upi" label="UPI ID" hint="The bakery's own UPI ID, for example browniebakers@okaxis.">
          <input id="s-upi" value={pay.upiId} onChange={(e) => setPay({ ...pay, upiId: e.target.value })} required />
        </Field>
        <Field id="s-payee" label="Payee name (as the UPI app shows it)">
          <input id="s-payee" value={pay.payeeName} onChange={(e) => setPay({ ...pay, payeeName: e.target.value })} required />
        </Field>
        <div className="admin__qr">
          <img src={qrSrc} alt="Current UPI QR code" width="140" height="140" />
          <Field id="s-qr" label="Upload a new QR code" hint="PNG, JPG or WebP, under 1.5 MB. Uploading makes it live straight away.">
            <input id="s-qr" type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadQr} />
          </Field>
        </div>
      </fieldset>

      <fieldset className="form">
        <legend className="admin__gtitle">Branches</legend>
        {data.defaults.branches.map((b) => (
          <div key={b.id} className="admin__branch">
            <p className="aitem__name">{b.name}</p>
            <Field id={`s-wa-${b.id}`} label="WhatsApp number for orders" hint="91 followed by the 10-digit number, e.g. 917397701009">
              <input id={`s-wa-${b.id}`} inputMode="numeric" value={brs[b.id].whatsapp} onChange={(e) => setBrs({ ...brs, [b.id]: { ...brs[b.id], whatsapp: e.target.value } })} />
            </Field>
            <Field id={`s-ph-${b.id}`} label="Phone numbers shown on the site" hint="Format 73977 01009; separate two numbers with a comma">
              <input id={`s-ph-${b.id}`} value={brs[b.id].phones} onChange={(e) => setBrs({ ...brs, [b.id]: { ...brs[b.id], phones: e.target.value } })} />
            </Field>
          </div>
        ))}
      </fieldset>

      <fieldset className="form">
        <legend className="admin__gtitle">Notice on the website</legend>
        <Field id="s-notice" label="Short message at the top of every page (leave empty for none)" hint="e.g. Closed on 25 December. Up to 160 characters.">
          <input id="s-notice" maxLength={160} value={notice} onChange={(e) => setNotice(e.target.value)} />
        </Field>
      </fieldset>

      <button className="btn btn--primary" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
    </form>
  )
}

// ---------------------------------------------------------------- account
function Account() {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [msg, setMsg] = useState(null)

  async function submit(e) {
    e.preventDefault()
    if (next !== again) return setMsg({ ok: false, text: 'The two new passwords do not match.' })
    try {
      await api('/admin/password', { method: 'POST', body: { current, next } })
      setCurrent('')
      setNext('')
      setAgain('')
      setMsg({ ok: true, text: 'Password changed. Other devices are signed out.' })
    } catch (err) {
      setMsg({ ok: false, text: err.message })
    }
  }

  return (
    <form className="form admin__narrow" onSubmit={submit} aria-labelledby="acc-title">
      <h1 id="acc-title" className="h3">Change password</h1>
      <Status msg={msg} />
      <Field id="p-cur" label="Current password">
        <input id="p-cur" type="password" autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
      </Field>
      <Field id="p-new" label="New password" hint="At least 10 characters. A short sentence is easy to remember.">
        <input id="p-new" type="password" autoComplete="new-password" minLength={10} required value={next} onChange={(e) => setNext(e.target.value)} />
      </Field>
      <Field id="p-again" label="New password again">
        <input id="p-again" type="password" autoComplete="new-password" minLength={10} required value={again} onChange={(e) => setAgain(e.target.value)} />
      </Field>
      <button className="btn btn--primary">Change password</button>
    </form>
  )
}
