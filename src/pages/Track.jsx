import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Circle, PartyPopper, RefreshCw, XCircle } from 'lucide-react'
import { api, rupees } from '../lib/api'
import { useStore } from '../state/StoreContext'
import { whatsappLink } from '../utils/whatsapp'
import Field from '../components/Field'
import OrderLink from '../components/OrderLink'
import { WhatsAppIcon } from '../components/icons'

const LAST = 'bb-last-order'
export const saveLastOrder = (publicId, phone) => {
  try { localStorage.setItem(LAST, JSON.stringify({ publicId, phone })) } catch { /* ignore */ }
}
const readLastOrder = () => {
  try { return JSON.parse(localStorage.getItem(LAST) || 'null') } catch { return null }
}

const LABELS = {
  pending_payment: 'Awaiting payment',
  placed: 'Order received',
  confirmed: 'Confirmed',
  preparing: 'Being prepared',
  ready: 'Ready for pickup',
  out_for_delivery: 'Out for delivery',
  completed: 'Completed',
  cancelled: 'Cancelled',
  expired: 'Payment not completed',
}
export const statusLabel = (s, fulfilment) => (s === 'ready' && fulfilment === 'delivery' ? 'Ready to dispatch' : LABELS[s] || s)

export function TrackLookup() {
  const navigate = useNavigate()
  const last = readLastOrder()
  const [form, setForm] = useState({ id: last?.publicId || '', phone: last?.phone || '' })
  useEffect(() => { document.title = 'Track your order' }, [])
  return (
    <section className="page">
      <div className="container narrow">
        <p className="eyebrow">Orders</p>
        <h1 className="display-2 page__title">Track your order</h1>
        <form
          className="panel stack"
          onSubmit={(e) => {
            e.preventDefault()
            navigate(`/order/${encodeURIComponent(form.id.trim().toUpperCase())}?phone=${encodeURIComponent(form.phone.trim())}`)
          }}
        >
          <Field label="Order number" placeholder="BB-XXXXX-XXXXX" value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} required />
          <Field label="Mobile number used for the order" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
          <button className="btn btn--dark">Find my order</button>
        </form>
      </div>
    </section>
  )
}

export function OrderStatus() {
  const { publicId } = useParams()
  const [params] = useSearchParams()
  const phone = params.get('phone') || ''
  const isNew = params.get('new') === '1'
  const { business } = useStore()
  const [state, setState] = useState({ loading: true, order: null, error: null })

  useEffect(() => {
    let alive = true
    const load = () =>
      api(`/orders/${encodeURIComponent(publicId)}?phone=${encodeURIComponent(phone)}`)
        .then((r) => alive && setState({ loading: false, order: r.order, error: null }))
        .catch((e) => alive && setState((s) => ({ loading: false, order: s.order, error: s.order ? null : e.message })))
    load()
    const t = setInterval(load, 30_000)
    document.title = `Order ${publicId}`
    return () => { alive = false; clearInterval(t) }
  }, [publicId, phone])

  if (state.loading) return <section className="page"><div className="container narrow"><p className="lead">Loading your order…</p></div></section>
  if (state.error)
    return (
      <section className="page">
        <div className="container narrow">
          <h1 className="display-2 page__title">Order not found</h1>
          <p className="lead">{state.error}</p>
          <Link to="/track" className="btn btn--dark" style={{ marginTop: 24 }}>Try again</Link>
        </div>
      </section>
    )

  const o = state.order
  const branch = business.branches.find((b) => b.id === o.branchId)
  const steps = ['placed', 'confirmed', 'preparing', 'ready', ...(o.fulfilment === 'delivery' ? ['out_for_delivery'] : []), 'completed']
  const reached = steps.indexOf(o.status)
  const stopped = ['cancelled', 'expired'].includes(o.status)
  const contact = whatsappLink(`Hi ${business.name}, about my order ${o.publicId}:`, branch?.whatsapp || business.whatsappNumber)

  return (
    <section className="page">
      <div className="container narrow">
        {isNew && !stopped && (
          <div className="thanks">
            <PartyPopper size={28} aria-hidden="true" />
            <div>
              <h1 className="display-2">Thank you, {o.customerName.split(' ')[0]}!</h1>
              <p className="lead">Your order is in. We'll contact you on your phone to confirm. Save your order number to track it.</p>
            </div>
          </div>
        )}
        {!isNew && <h1 className="display-2 page__title">Order status</h1>}

        <div className="panel order-card">
          <div className="order-card__head">
            <div>
              <p className="field__label">Order number</p>
              <p className="order-card__id">{o.publicId}</p>
            </div>
            <span className={`status status--${o.status}`}>{statusLabel(o.status, o.fulfilment)}</span>
          </div>

          {stopped ? (
            <p className="order-card__stopped"><XCircle size={18} aria-hidden="true" /> {o.status === 'expired' ? 'Payment was not completed, so this order was not placed.' : 'This order was cancelled.'}</p>
          ) : (
            <ol className="timeline">
              {steps.map((s, i) => (
                <li key={s} className={i <= reached ? 'is-done' : ''}>
                  {i <= reached ? <CheckCircle2 size={20} aria-hidden="true" /> : <Circle size={20} aria-hidden="true" />}
                  <span>{statusLabel(s, o.fulfilment)}</span>
                </li>
              ))}
            </ol>
          )}

          <dl className="order-meta">
            <div><dt>{o.fulfilment === 'delivery' ? 'Delivery from' : 'Pickup at'}</dt><dd>{branch?.name || o.branchId}</dd></div>
            {(o.scheduledDate || o.scheduledTime) && <div><dt>Requested for</dt><dd>{[o.scheduledDate, o.scheduledTime].filter(Boolean).join(' at ')}</dd></div>}
            <div><dt>Payment</dt><dd>{o.paymentStatus === 'paid' ? 'Paid online' : o.paymentStatus === 'refunded' ? 'Refunded' : o.paymentMethod === 'online' ? 'Not paid' : 'Pay at ' + (o.fulfilment === 'delivery' ? 'delivery' : 'pickup')}</dd></div>
          </dl>

          <ul className="summary-lines">
            {o.items.map((i, k) => <li key={k}><span>{i.qty} × {i.name}</span><span>{rupees(i.lineTotalPaise)}</span></li>)}
          </ul>
          {o.deliveryFeePaise > 0 && <div className="summary-row"><span>Delivery</span><span>{rupees(o.deliveryFeePaise)}</span></div>}
          <div className="summary-row summary-row--total"><span>Total</span><span>{rupees(o.totalPaise)}</span></div>
        </div>

        <div className="row-actions">
          <OrderLink href={contact} className="btn btn--dark" icon={<WhatsAppIcon size={16} />}>Message the bakery</OrderLink>
          <button className="btn btn--outline" onClick={() => location.reload()}><RefreshCw size={16} aria-hidden="true" /> Refresh</button>
          <a href="/" className="btn btn--outline">Back to home</a>
        </div>
      </div>
    </section>
  )
}
