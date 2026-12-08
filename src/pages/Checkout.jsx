import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CreditCard, Lock, Store, Truck } from 'lucide-react'
import { useStore } from '../state/StoreContext'
import { isDemo } from '../config/site'
import { api, rupees } from '../lib/api'
import { payWithRazorpay } from '../lib/razorpay'
import Field, { Honeypot } from '../components/Field'
import { saveLastOrder } from './Track'

const todayIST = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10)

export default function Checkout() {
  const { business, features, ordering, cart, ready } = useStore()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    name: '',
    phone: '',
    email: '',
    branchId: business.branches[0]?.id || '',
    fulfilment: 'pickup',
    address: '',
    scheduledDate: '',
    scheduledTime: '',
    notes: '',
    paymentMethod: features.onlinePayments ? 'online' : 'store',
    website: '',
  }))
  const [state, setState] = useState({ busy: false, error: null, fields: {} })
  const [demoOrder, setDemoOrder] = useState(null)

  useEffect(() => {
    document.title = `Checkout | ${business.name}`
  }, [business.name])
  useEffect(() => {
    setForm((f) => ({
      ...f,
      branchId: business.branches.some((b) => b.id === f.branchId) ? f.branchId : business.branches[0]?.id || '',
      paymentMethod: features.onlinePayments ? f.paymentMethod : 'store',
    }))
  }, [business.branches, features.onlinePayments])

  const errKey = { name: 'customer.name', phone: 'customer.phone', email: 'customer.email' }
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    const fk = errKey[k] || k
    if (state.fields[fk]) setState((st) => ({ ...st, fields: { ...st.fields, [fk]: undefined } }))
  }
  const deliveryFee = useMemo(() => {
    if (form.fulfilment !== 'delivery') return 0
    const free = ordering.freeDeliveryAbovePaise
    return free != null && cart.subtotalPaise >= free ? 0 : ordering.deliveryFeePaise || 0
  }, [form.fulfilment, ordering, cart.subtotalPaise])
  const total = cart.subtotalPaise + deliveryFee

  if (ready && !features.onlineOrdering) {
    return (
      <Shell>
        <p className="lead">Online ordering is not available right now. Please order on WhatsApp.</p>
        <Link to="/" className="btn btn--dark">Back to home</Link>
      </Shell>
    )
  }
  if (demoOrder) {
    return (
      <Shell>
        <p className="lead">This is a demo, so no order was sent.</p>
        <p>
          On the live site, {demoOrder.name || 'the customer'} would now get an order number and a tracking page, and the bakery would see the
          order ({demoOrder.count} item{demoOrder.count === 1 ? '' : 's'}, {rupees(demoOrder.total)}) in its admin panel, with an option to pay online by UPI or card.
        </p>
        <a href="/#menu" className="btn btn--dark">Back to the menu</a>
      </Shell>
    )
  }
  if (ready && cart.lines.length === 0 && !state.busy) {
    return (
      <Shell>
        <p className="lead">Your cart is empty.</p>
        <a href="/#menu" className="btn btn--dark">Browse the menu</a>
      </Shell>
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    if (isDemo) {
      setDemoOrder({ name: form.name.trim().split(' ')[0], count: cart.count, total })
      cart.clear()
      window.scrollTo(0, 0)
      return
    }
    setState({ busy: true, error: null, fields: {} })
    let created
    try {
      created = await api('/orders', {
        method: 'POST',
        body: {
          items: cart.lines.map((l) => ({ productId: l.id, qty: l.qty })),
          customer: { name: form.name, phone: form.phone, email: form.email },
          branchId: form.branchId,
          fulfilment: form.fulfilment,
          address: form.fulfilment === 'delivery' ? form.address : undefined,
          scheduledDate: form.scheduledDate,
          scheduledTime: form.scheduledTime,
          notes: form.notes,
          paymentMethod: form.paymentMethod,
          website: form.website,
        },
      })
    } catch (err) {
      setState({ busy: false, error: err.message, fields: err.fields || {} })
      requestAnimationFrame(() => document.querySelector('.field--error input, .field--error textarea, .field--error select, .form-error')?.focus?.())
      return
    }

    const { order, payment } = created
    saveLastOrder(order.publicId, form.phone)
    if (!payment) {
      cart.clear()
      navigate(`/order/${order.publicId}?phone=${encodeURIComponent(form.phone)}&new=1`)
      return
    }
    try {
      const resp = await payWithRazorpay(payment, { description: `Order ${order.publicId}` })
      await api(`/orders/${order.publicId}/verify-payment`, { method: 'POST', body: resp })
      cart.clear()
      navigate(`/order/${order.publicId}?phone=${encodeURIComponent(form.phone)}&new=1`)
    } catch (err) {
      setState({
        busy: false,
        fields: {},
        error: err.dismissed
          ? 'Payment was not completed. Your cart is saved; you can try again or choose pay at store.'
          : `${err.message} If money was deducted, contact us with order number ${order.publicId}.`,
      })
    }
  }

  return (
    <Shell>
      <form className="checkout" onSubmit={submit} noValidate>
        <div className="checkout__main">
          <section className="panel">
            <h2 className="panel__title">Your details</h2>
            <div className="form-row">
              <Field label="Full name" value={form.name} onChange={set('name')} autoComplete="name" required error={state.fields['customer.name']} />
              <Field label="Mobile number" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" required placeholder="98765 43210" error={state.fields['customer.phone']} hint="We'll call or WhatsApp this number about your order." />
            </div>
            <Field label="Email (optional)" type="email" value={form.email} onChange={set('email')} autoComplete="email" error={state.fields['customer.email']} />
          </section>

          <section className="panel">
            <h2 className="panel__title">Pickup or delivery</h2>
            <div className="choice-grid" role="radiogroup" aria-label="Fulfilment">
              <Choice name="fulfilment" value="pickup" checked={form.fulfilment === 'pickup'} onChange={set('fulfilment')} icon={<Store size={20} />} title="Pickup" text="Collect from a branch" />
              {features.delivery && (
                <Choice name="fulfilment" value="delivery" checked={form.fulfilment === 'delivery'} onChange={set('fulfilment')} icon={<Truck size={20} />} title="Delivery" text={ordering.deliveryFeePaise ? `${rupees(ordering.deliveryFeePaise)} delivery fee` : 'To your door'} />
              )}
            </div>
            <Field label={form.fulfilment === 'pickup' ? 'Pickup branch' : 'Nearest branch'} as="select" value={form.branchId} onChange={set('branchId')} error={state.fields.branchId}>
              {(p) => (
                <select className="field__control" value={form.branchId} onChange={set('branchId')} {...p}>
                  {business.branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              )}
            </Field>
            {form.fulfilment === 'delivery' && (
              <Field as="textarea" rows={3} label="Delivery address" value={form.address} onChange={set('address')} autoComplete="street-address" error={state.fields.address} hint={ordering.deliveryNote || undefined} />
            )}
            <div className="form-row">
              <Field label="Preferred date (optional)" type="date" min={todayIST()} value={form.scheduledDate} onChange={set('scheduledDate')} error={state.fields.scheduledDate} />
              <Field label="Preferred time (optional)" type="time" value={form.scheduledTime} onChange={set('scheduledTime')} error={state.fields.scheduledTime} />
            </div>
            {ordering.leadTimeHours > 0 && <p className="field__hint">Please allow at least {ordering.leadTimeHours} hours. Custom cakes may need more notice; we'll confirm by phone.</p>}
            <Field as="textarea" rows={2} label="Notes (optional)" value={form.notes} onChange={set('notes')} placeholder="Eggless, message on cake, allergies…" error={state.fields.notes} />
          </section>

          <section className="panel">
            <h2 className="panel__title">Payment</h2>
            <div className="choice-grid" role="radiogroup" aria-label="Payment method">
              {features.onlinePayments && (
                <Choice name="paymentMethod" value="online" checked={form.paymentMethod === 'online'} onChange={set('paymentMethod')} icon={<CreditCard size={20} />} title="Pay online" text="UPI, cards, netbanking (Razorpay)" />
              )}
              {features.payAtStore && (
                <Choice name="paymentMethod" value="store" checked={form.paymentMethod === 'store'} onChange={set('paymentMethod')} icon={<Store size={20} />} title={form.fulfilment === 'delivery' ? 'Pay on delivery' : 'Pay at pickup'} text="Cash or UPI when you collect" />
              )}
            </div>
            {state.fields.paymentMethod && <p className="field__error">{state.fields.paymentMethod}</p>}
          </section>
          <Honeypot value={form.website} onChange={(v) => setForm((f) => ({ ...f, website: v }))} />
        </div>

        <aside className="checkout__summary panel">
          <h2 className="panel__title">Order summary</h2>
          <ul className="summary-lines">
            {cart.lines.map((l) => (
              <li key={l.id}><span>{l.qty} × {l.product.name}</span><span>{rupees(l.product.pricePaise * l.qty)}</span></li>
            ))}
          </ul>
          <div className="summary-row"><span>Subtotal</span><span>{rupees(cart.subtotalPaise)}</span></div>
          {form.fulfilment === 'delivery' && <div className="summary-row"><span>Delivery</span><span>{deliveryFee ? rupees(deliveryFee) : 'Free'}</span></div>}
          <div className="summary-row summary-row--total"><span>Total</span><span>{rupees(total)}</span></div>
          {state.error && <p className="form-error" role="alert" tabIndex={-1}>{state.error}</p>}
          <button className="btn btn--gold btn--lg btn--block" disabled={state.busy}>
            {state.busy ? 'Please wait…' : form.paymentMethod === 'online' ? <><Lock size={16} aria-hidden="true" /> Pay {rupees(total)}</> : 'Place order'}
          </button>
          <p className="fineprint">
            By placing this order you agree to our <Link to="/legal/terms">terms</Link> and <Link to="/legal/refunds">refund policy</Link>.
          </p>
        </aside>
      </form>
    </Shell>
  )
}

function Choice({ icon, title, text, ...input }) {
  return (
    <label className={`choice ${input.checked ? 'is-on' : ''}`}>
      <input type="radio" {...input} />
      <span className="choice__icon" aria-hidden="true">{icon}</span>
      <span>
        <span className="choice__title">{title}</span>
        <span className="choice__text">{text}</span>
      </span>
    </label>
  )
}

function Shell({ children }) {
  return (
    <section className="page">
      <div className="container">
        <p className="eyebrow">Checkout</p>
        <h1 className="display-2 page__title">Complete your order</h1>
        {children}
      </div>
    </section>
  )
}
