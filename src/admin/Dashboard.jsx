import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import { rupees } from '../lib/api'
import { statusLabel } from '../pages/Track'
import { useApi, PageHead, Loading, ErrorNote, fmtDate } from './ui'

export default function Dashboard() {
  const { data, loading, error, reload } = useApi('/admin/stats')
  useEffect(() => {
    const t = setInterval(reload, 60_000)
    return () => clearInterval(t)
  }, [reload])
  if (loading && !data) return <Loading />
  if (error) return <ErrorNote>{error}</ErrorNote>
  const d = data
  const maxRev = Math.max(1, ...d.daily.map((x) => x.revenuePaise))
  return (
    <>
      <PageHead title="Dashboard"><button className="btn btn--outline btn--sm" onClick={reload}>Refresh</button></PageHead>
      <div className="a-stats">
        <Stat label="Today" value={rupees(d.today.revenuePaise) || '₹0'} sub={`${d.today.orders} orders`} />
        <Stat label="Last 7 days" value={rupees(d.week.revenuePaise) || '₹0'} sub={`${d.week.orders} orders`} />
        <Stat label="Last 30 days" value={rupees(d.month.revenuePaise) || '₹0'} sub={`${rupees(d.paidOnlineMonthPaise) || '₹0'} paid online`} />
        <Stat label="Open orders" value={d.openOrders} sub={`${d.newOrders} new`} to="/admin/orders" highlight={d.newOrders > 0} />
      </div>

      {(d.products.unpriced > 0 || d.pendingReviews > 0 || d.openEnquiries > 0) && (
        <div className="a-card a-todo">
          <h2 className="a-card__title">To do</h2>
          <ul>
            {d.newOrders > 0 && <li><Link to="/admin/orders">{d.newOrders} new order{d.newOrders > 1 ? 's' : ''} to confirm</Link></li>}
            {d.products.unpriced > 0 && <li><Link to="/admin/products">{d.products.unpriced} menu item{d.products.unpriced > 1 ? 's have' : ' has'} no price</Link> (customers can only enquire on WhatsApp for these)</li>}
            {d.pendingReviews > 0 && <li><Link to="/admin/reviews">{d.pendingReviews} review{d.pendingReviews > 1 ? 's' : ''} waiting for approval</Link></li>}
            {d.openEnquiries > 0 && <li><Link to="/admin/enquiries">{d.openEnquiries} unanswered enquir{d.openEnquiries > 1 ? 'ies' : 'y'}</Link></li>}
          </ul>
        </div>
      )}

      <div className="a-grid2">
        <section className="a-card">
          <h2 className="a-card__title">Revenue, last 14 days</h2>
          {d.daily.length === 0 ? (
            <p className="a-muted">No orders yet.</p>
          ) : (
            <ul className="a-bars" aria-label="Daily revenue">
              {d.daily.map((x) => (
                <li key={x.day} title={`${x.day}: ${rupees(x.revenuePaise)} from ${x.orders} orders`}>
                  <span className="a-bars__bar" style={{ height: `${Math.max(4, (x.revenuePaise / maxRev) * 100)}%` }} />
                  <span className="a-bars__label">{x.day.slice(8)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="a-card">
          <h2 className="a-card__title">Top items, last 30 days</h2>
          {d.topProducts.length === 0 ? (
            <p className="a-muted">No sales yet.</p>
          ) : (
            <table className="a-table a-table--compact">
              <tbody>
                {d.topProducts.map((p) => (
                  <tr key={p.name}><td>{p.name}</td><td className="num">{p.qty} sold</td><td className="num">{rupees(p.revenuePaise)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <section className="a-card">
        <h2 className="a-card__title">Recent orders</h2>
        {d.recent.length === 0 ? (
          <p className="a-muted">No orders yet. When customers order on the website they appear here.</p>
        ) : (
          <div className="a-table-wrap">
            <table className="a-table">
              <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th className="num">Total</th><th>Placed</th></tr></thead>
              <tbody>
                {d.recent.map((o) => (
                  <tr key={o.id}>
                    <td><Link to={`/admin/orders?open=${o.id}`} className="a-mono">{o.publicId}</Link></td>
                    <td>{o.customerName}</td>
                    <td><span className={`status status--${o.status}`}>{statusLabel(o.status, o.fulfilment)}</span></td>
                    <td className="num">{rupees(o.totalPaise)}</td>
                    <td>{fmtDate(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}

function Stat({ label, value, sub, to, highlight }) {
  const inner = (
    <>
      <span className="a-stat__label">{label}</span>
      <span className="a-stat__value">{value}</span>
      <span className="a-stat__sub">{sub}</span>
    </>
  )
  return to ? <Link to={to} className={`a-stat ${highlight ? 'is-hot' : ''}`}>{inner}</Link> : <div className="a-stat">{inner}</div>
}
