import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2 } from 'lucide-react'
import { useCart } from '../lib/cart'
import { branches, branchById } from '../data/locations'
import { rupees } from '../lib/format'
import { orderMessage, waLink, branchHello } from '../lib/whatsapp'
import { logToServer, newRef } from '../lib/catalog'
import useSeo from '../lib/useSeo'
import { pages as seo } from '../data/seo'
import { Qty } from '../components/Bits'
import { WhatsAppIcon } from '../components/icons'
import { payment } from '../data/payment'

/**
 * Order review and WhatsApp hand-off. No payment is taken here (UPI is on /pay): the order
 * goes to the chosen branch on WhatsApp, and the branch confirms the total and payment.
 */
export default function Order() {
  useSeo(seo.order)
  const cart = useCart()
  const [f, setF] = useState({ name: '', phone: '', branch: '', method: 'Pickup from the branch', when: '', notes: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  if (sent) {
    return (
      <div className="page wrap page--narrow">
        <p className="eyebrow">Order sent to WhatsApp</p>
        <h1 className="h1">Almost done: press send in WhatsApp</h1>
        <p className="lead">
          We opened WhatsApp with your order for <strong>{sent.branch.name}</strong>. Press send there.
          Your order is confirmed once the branch replies with the final amount.
          Your order reference is <strong>{sent.ref}</strong>.
        </p>
        <div className="stack-actions">
          <a className="btn btn--primary" href={sent.link} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} /> Open WhatsApp again</a>
          {payment.enabled && (
            <Link to={`/pay?branch=${sent.branch.id}&ref=${sent.ref}`} className="btn btn--secondary">Pay online by UPI</Link>
          )}
          <button type="button" className="btn btn--secondary" onClick={() => { cart.clear(); setSent(null) }}>Start a new order</button>
        </div>
      </div>
    )
  }

  if (cart.lines.length === 0) {
    return (
      <div className="page wrap page--narrow">
        <p className="eyebrow">Order now</p>
        <h1 className="h1">Your order is empty</h1>
        <p className="lead">Add cakes, desserts or snacks from the menu, then send the order to your nearest branch on WhatsApp. Or message a branch directly:</p>
        <div className="quick-branches">
          {branches.map((b) => (
            <a key={b.id} className="btn btn--secondary" href={waLink(b.whatsapp, branchHello(b))} target="_blank" rel="noopener noreferrer">
              <WhatsAppIcon size={18} /> {b.name}
            </a>
          ))}
        </div>
        <Link to="/menu" className="btn btn--primary">Browse the menu</Link>
      </div>
    )
  }

  function submit(e) {
    e.preventDefault()
    const errs = {}
    if (f.name.trim().length < 2) errs.name = 'Please enter your name.'
    if (!f.branch) errs.branch = 'Please choose a branch.'
    if (f.phone && f.phone.replace(/\D/g, '').length < 10) errs.phone = 'Please check the phone number.'
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(`o-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    const branch = branchById[f.branch]
    const ref = newRef()
    const text = orderMessage({ ...f, ref, payByUpi: payment.enabled, name: f.name.trim(), branch, lines: cart.lines, subtotal: cart.subtotal, gstExtra: cart.gstExtra, gstUnconfirmed: cart.gstUnconfirmed })
    const link = waLink(branch.whatsapp, text)
    window.open(link, '_blank', 'noopener')
    logToServer({ website: e.currentTarget.website?.value || '', kind: 'order', ref, name: f.name.trim(), phone: f.phone || '', branch: f.branch, method: f.method || '', when: f.when || '', notes: f.notes || '', lines: cart.lines.map((l) => ({ id: l.id, size: l.size, qty: l.qty })) })
    setSent({ branch, link, ref, subtotal: cart.subtotal, gstPending: cart.gstExtra || cart.gstUnconfirmed })
    window.scrollTo(0, 0)
  }

  return (
    <div className="page wrap">
      <p className="eyebrow">Order now</p>
      <h1 className="h1">Review your order</h1>
      <div className="order">
        <section className="order__items" aria-label="Items">
          <ul className="drawer__lines">
            {cart.lines.map((l) => (
              <li key={l.key} className="line">
                {l.item.image ? <img src={l.item.image} alt="" width="64" height="64" /> : <span className="line__ph" aria-hidden="true" />}
                <div className="line__info">
                  <p className="line__name">{l.item.name}</p>
                  <p className="line__meta">{l.size ? `${l.size} · ` : ''}{rupees(l.unit)} each{l.item.gst === 'extra' ? ' · GST extra' : ''}</p>
                  <div className="line__row">
                    <Qty value={l.qty} onChange={(q) => cart.setQty(l.key, q)} label={`Quantity of ${l.item.name}`} />
                    <span className="line__total">{rupees(l.total)}</span>
                    <button type="button" className="icon-btn" onClick={() => cart.remove(l.key)} aria-label={`Remove ${l.item.name}`}><Trash2 size={17} /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="order__sum">
            <p className="drawer__sub"><span>Subtotal</span><strong>{rupees(cart.subtotal)}</strong></p>
            <p className="drawer__fine">
              {cart.gstExtra ? 'GST is extra on items marked “GST extra”. ' : ''}
              The branch confirms the final amount and delivery on WhatsApp.{payment.enabled ? ' Then pay on our Pay Online page or at the branch.' : ' Pay at the branch.'}
            </p>
            <Link to="/menu" className="text-link">Add more from the menu</Link>
          </div>
        </section>

        <form className="form order__form" onSubmit={submit} noValidate>
          <input type="text" name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <h2 className="h3">Your details</h2>
          <Field id="o-name" label="Your name" error={errors.name}>
            <input id="o-name" value={f.name} onChange={set('name')} autoComplete="name" required aria-invalid={!!errors.name} />
          </Field>
          <Field id="o-phone" label="Phone number (optional)" error={errors.phone}>
            <input id="o-phone" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" aria-invalid={!!errors.phone} />
          </Field>
          <Field id="o-branch" label="Branch" error={errors.branch}>
            <select id="o-branch" value={f.branch} onChange={set('branch')} required aria-invalid={!!errors.branch}>
              <option value="">Choose your branch</option>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </Field>
          <fieldset className="field">
            <legend className="field__label">Pickup or delivery</legend>
            <div className="radios">
              {['Pickup from the branch', 'Delivery (please confirm availability)'].map((m) => (
                <label key={m} className="radio"><input type="radio" name="method" value={m} checked={f.method === m} onChange={set('method')} /> {m}</label>
              ))}
            </div>
          </fieldset>
          <Field id="o-when" label="When do you need it? (optional)">
            <input id="o-when" value={f.when} onChange={set('when')} placeholder="e.g. Saturday 6 pm" />
          </Field>
          <Field id="o-notes" label="Notes for the bakery (optional)">
            <textarea id="o-notes" rows="3" value={f.notes} onChange={set('notes')} placeholder="Message on the cake, eggless request, delivery address…" />
          </Field>
          <button type="submit" className="btn btn--primary btn--block"><WhatsAppIcon size={18} /> Send order on WhatsApp</button>
          <p className="form__fine">This opens WhatsApp with your order typed out. Nothing is sent until you press send there.</p>
        </form>
      </div>
    </div>
  )
}

export function Field({ id, label, error, children }) {
  return (
    <div className={`field ${error ? 'has-error' : ''}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      {children}
      {error && <p className="field__error" role="alert">{error}</p>}
    </div>
  )
}
