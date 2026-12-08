import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, Phone, X } from 'lucide-react'
import { rupees } from '../lib/api'
import { statusLabel } from '../pages/Track'
import { whatsappLink } from '../utils/whatsapp'
import { WhatsAppIcon } from '../components/icons'
import { useApi, mutate, PageHead, Loading, ErrorNote, fmtDate, Toast } from './ui'

const FILTERS = [
  ['open', 'Open'],
  ['placed', 'New'],
  ['', 'All'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
  ['pending_payment', 'Awaiting payment'],
]
const FLOW = ['placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed']

export default function Orders() {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') ?? 'open'
  const q = params.get('q') || ''
  const page = Number(params.get('page') || 1)
  const openId = params.get('open')
  const [search, setSearch] = useState(q)
  const query = new URLSearchParams({ status, q, page: String(page) }).toString()
  const { data, loading, error, reload } = useApi(`/admin/orders?${query}`)
  const [toast, setToast] = useState('')

  useEffect(() => {
    const t = setInterval(reload, 30_000)
    return () => clearInterval(t)
  }, [reload])

  const update = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) v === null || v === undefined ? next.delete(k) : next.set(k, v)
    setParams(next)
  }

  return (
    <>
      <PageHead title="Orders">
        <a className="btn btn--outline btn--sm" href={`/api/admin/orders.csv?${new URLSearchParams({ status, q })}`}>
          <Download size={16} aria-hidden="true" /> Export CSV
        </a>
      </PageHead>
      <div className="a-filters">
        <div className="a-tabs" role="tablist">
          {FILTERS.map(([v, l]) => (
            <button key={v} role="tab" aria-selected={status === v} className={status === v ? 'is-on' : ''} onClick={() => update({ status: v, page: null })}>{l}</button>
          ))}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); update({ q: search || null, page: null }) }} className="a-search">
          <input type="search" placeholder="Search order no., name or phone" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search orders" />
        </form>
      </div>

      {loading && !data ? <Loading /> : error ? <ErrorNote>{error}</ErrorNote> : (
        <>
          {data.orders.length === 0 ? <p className="a-card a-muted">No orders here.</p> : (
            <div className="a-table-wrap a-card a-card--flush">
              <table className="a-table">
                <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Fulfilment</th><th>Status</th><th>Payment</th><th className="num">Total</th><th>Placed</th></tr></thead>
                <tbody>
                  {data.orders.map((o) => (
                    <tr key={o.id} className="is-clickable" onClick={() => update({ open: String(o.id) })}>
                      <td><button className="a-link a-mono" onClick={(e) => { e.stopPropagation(); update({ open: String(o.id) }) }}>{o.publicId}</button></td>
                      <td>{o.customerName}<br /><span className="a-muted">{o.customerPhone}</span></td>
                      <td>{o.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</td>
                      <td>{o.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'} · {o.branchId}{o.scheduledDate ? <><br /><span className="a-muted">{o.scheduledDate} {o.scheduledTime || ''}</span></> : null}</td>
                      <td><span className={`status status--${o.status}`}>{statusLabel(o.status, o.fulfilment)}</span></td>
                      <td>{payLabel(o)}</td>
                      <td className="num">{rupees(o.totalPaise)}</td>
                      <td>{fmtDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {data.pages > 1 && (
            <div className="a-pager">
              <button className="btn btn--outline btn--sm" disabled={page <= 1} onClick={() => update({ page: String(page - 1) })}>Previous</button>
              <span>Page {page} of {data.pages}</span>
              <button className="btn btn--outline btn--sm" disabled={page >= data.pages} onClick={() => update({ page: String(page + 1) })}>Next</button>
            </div>
          )}
        </>
      )}
      {openId && <OrderPanel id={openId} onClose={() => update({ open: null })} onChanged={(msg) => { setToast(msg); reload() }} />}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  )
}

const payLabel = (o) =>
  o.paymentStatus === 'paid' ? (o.paymentMethod === 'online' ? 'Paid online' : 'Paid') : o.paymentStatus === 'refunded' ? 'Refunded' : o.paymentStatus === 'failed' ? 'Failed' : o.paymentMethod === 'online' ? 'Unpaid (online)' : 'Pay at store'

function OrderPanel({ id, onClose, onChanged }) {
  const { data, loading, error, setData } = useApi(`/admin/orders/${id}`)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState(null)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const patch = async (body, msg) => {
    if (body.status === 'cancelled' && !confirm('Cancel this order? The customer will see it as cancelled.')) return
    setBusy(true)
    setErr(null)
    try {
      const r = await mutate(`/admin/orders/${id}`, { method: 'PATCH', body })
      setData({ order: r.order })
      onChanged(msg)
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  const o = data?.order
  const steps = o ? FLOW.filter((s) => s !== 'out_for_delivery' || o.fulfilment === 'delivery') : []
  const nextStep = o ? steps[steps.indexOf(o.status) + 1] : null
  const wa = o && whatsappLink(`Hi ${o.customerName}, this is about your order ${o.publicId}: `, '91' + o.customerPhone.replace(/\D/g, '').slice(-10))

  return (
    <div className="a-drawer-scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="a-drawer" role="dialog" aria-modal="true" aria-label="Order details">
        <header className="a-drawer__head">
          <h2 className="a-mono">{o?.publicId || 'Order'}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </header>
        {loading && !o ? <Loading /> : error ? <ErrorNote>{error}</ErrorNote> : (
          <div className="a-drawer__body stack">
            <div className="a-row">
              <span className={`status status--${o.status}`}>{statusLabel(o.status, o.fulfilment)}</span>
              <span className="a-muted">{payLabel(o)}</span>
            </div>
            {nextStep && !['cancelled', 'expired', 'pending_payment'].includes(o.status) && (
              <button className="btn btn--gold" disabled={busy} onClick={() => patch({ status: nextStep }, `Marked ${statusLabel(nextStep, o.fulfilment).toLowerCase()}`)}>
                Mark as “{statusLabel(nextStep, o.fulfilment)}”
              </button>
            )}
            <ErrorNote>{err}</ErrorNote>

            <section>
              <h3 className="a-h3">Customer</h3>
              <p><strong>{o.customerName}</strong></p>
              <p className="a-row">
                <a className="btn btn--outline btn--sm" href={`tel:${o.customerPhone.replace(/[^\d+]/g, '')}`}><Phone size={15} aria-hidden="true" /> {o.customerPhone}</a>
                {wa && <a className="btn btn--outline btn--sm" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={15} /> WhatsApp</a>}
              </p>
              {o.customerEmail && <p><a href={`mailto:${o.customerEmail}`}>{o.customerEmail}</a></p>}
            </section>

            <section>
              <h3 className="a-h3">{o.fulfilment === 'delivery' ? 'Delivery' : 'Pickup'}</h3>
              <p>Branch: {o.branchId}</p>
              {o.address && <p className="a-pre">{o.address}</p>}
              {(o.scheduledDate || o.scheduledTime) && <p>Requested: {[o.scheduledDate, o.scheduledTime].filter(Boolean).join(' at ')}</p>}
              {o.notes && <p className="a-note">“{o.notes}”</p>}
            </section>

            <section>
              <h3 className="a-h3">Items</h3>
              <table className="a-table a-table--compact">
                <tbody>
                  {o.items.map((i, k) => <tr key={k}><td>{i.qty} × {i.name}</td><td className="num">{rupees(i.lineTotalPaise)}</td></tr>)}
                  {o.deliveryFeePaise > 0 && <tr><td>Delivery</td><td className="num">{rupees(o.deliveryFeePaise)}</td></tr>}
                  <tr className="a-total"><td>Total</td><td className="num">{rupees(o.totalPaise)}</td></tr>
                </tbody>
              </table>
            </section>

            <section>
              <h3 className="a-h3">Update</h3>
              <div className="a-row">
                <label className="a-inline">
                  Status
                  <select value={o.status} disabled={busy} onChange={(e) => patch({ status: e.target.value }, 'Status updated')}>
                    {['placed', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'completed', 'cancelled', ...(o.status === 'pending_payment' || o.status === 'expired' ? [o.status] : [])].map((s) => (
                      <option key={s} value={s}>{statusLabel(s, o.fulfilment)}</option>
                    ))}
                  </select>
                </label>
                {o.paymentMethod === 'store' && o.paymentStatus !== 'paid' && (
                  <button className="btn btn--outline btn--sm" disabled={busy} onClick={() => patch({ paymentStatus: 'paid' }, 'Marked as paid')}>Mark paid</button>
                )}
                {o.paymentStatus === 'paid' && (
                  <button className="btn btn--outline btn--sm" disabled={busy} onClick={() => confirm(o.paymentMethod === 'online' ? 'Only mark refunded after issuing the refund in your Razorpay dashboard. Continue?' : 'Mark this order as refunded?') && patch({ paymentStatus: 'refunded' }, 'Marked refunded')}>Mark refunded</button>
                )}
              </div>
            </section>

            <section className="a-muted a-small">
              <p>Placed {fmtDate(o.createdAt)} · Updated {fmtDate(o.updatedAt)}</p>
              {o.razorpayPaymentId && <p>Razorpay payment: <span className="a-mono">{o.razorpayPaymentId}</span></p>}
              {o.razorpayOrderId && <p>Razorpay order: <span className="a-mono">{o.razorpayOrderId}</span></p>}
            </section>
          </div>
        )}
      </aside>
    </div>
  )
}
