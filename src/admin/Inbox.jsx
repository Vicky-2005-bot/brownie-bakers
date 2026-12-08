import { useState } from 'react'
import { Check, Phone, Trash2, Undo2, X } from 'lucide-react'
import { whatsappLink } from '../utils/whatsapp'
import { WhatsAppIcon } from '../components/icons'
import { useApi, mutate, PageHead, Loading, ErrorNote, fmtDate, Toast } from './ui'

export function Reviews() {
  const [filter, setFilter] = useState('pending')
  const { data, loading, error, reload } = useApi(`/admin/reviews${filter ? `?status=${filter}` : ''}`)
  const [toast, setToast] = useState('')
  const act = async (id, status) => {
    await mutate(`/admin/reviews/${id}`, { method: 'PATCH', body: { status } })
    setToast(status === 'approved' ? 'Review published' : status === 'rejected' ? 'Review hidden' : 'Moved back to pending')
    reload()
  }
  const del = async (id) => {
    if (!confirm('Delete this review permanently?')) return
    await mutate(`/admin/reviews/${id}`, { method: 'DELETE' })
    reload()
  }
  return (
    <>
      <PageHead title="Reviews" />
      <p className="a-muted a-intro">Customers submit reviews on the website. Only approved reviews are shown publicly.</p>
      <div className="a-tabs" role="tablist">
        {[['pending', 'Waiting'], ['approved', 'Published'], ['rejected', 'Hidden'], ['', 'All']].map(([v, l]) => (
          <button key={v} role="tab" aria-selected={filter === v} className={filter === v ? 'is-on' : ''} onClick={() => setFilter(v)}>{l}</button>
        ))}
      </div>
      {loading && !data ? <Loading /> : error ? <ErrorNote>{error}</ErrorNote> : data.reviews.length === 0 ? (
        <p className="a-card a-muted">Nothing here.</p>
      ) : (
        <ul className="a-list">
          {data.reviews.map((r) => (
            <li key={r.id} className="a-card">
              <div className="a-row a-row--between">
                <strong>{r.name} · {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</strong>
                <span className="a-muted a-small">{fmtDate(r.createdAt)}</span>
              </div>
              <p className="a-pre">{r.message}</p>
              <div className="a-row">
                {r.status !== 'approved' && <button className="btn btn--dark btn--sm" onClick={() => act(r.id, 'approved')}><Check size={15} aria-hidden="true" /> Publish</button>}
                {r.status !== 'rejected' && <button className="btn btn--outline btn--sm" onClick={() => act(r.id, 'rejected')}><X size={15} aria-hidden="true" /> Hide</button>}
                {r.status !== 'pending' && <button className="btn btn--outline btn--sm" onClick={() => act(r.id, 'pending')}><Undo2 size={15} aria-hidden="true" /> Back to waiting</button>}
                <button className="icon-btn" onClick={() => del(r.id)} aria-label="Delete review"><Trash2 size={16} /></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Toast message={toast} onDone={() => setToast('')} />
    </>
  )
}

export function Enquiries() {
  const { data, loading, error, reload } = useApi('/admin/enquiries')
  const toggle = async (e) => {
    await mutate(`/admin/enquiries/${e.id}`, { method: 'PATCH', body: { handled: !e.handled } })
    reload()
  }
  const del = async (id) => {
    if (!confirm('Delete this enquiry?')) return
    await mutate(`/admin/enquiries/${id}`, { method: 'DELETE' })
    reload()
  }
  return (
    <>
      <PageHead title="Enquiries" />
      <p className="a-muted a-intro">Messages sent through the contact form on the website.</p>
      {loading && !data ? <Loading /> : error ? <ErrorNote>{error}</ErrorNote> : data.enquiries.length === 0 ? (
        <p className="a-card a-muted">No enquiries yet.</p>
      ) : (
        <ul className="a-list">
          {data.enquiries.map((e) => {
            const wa = whatsappLink(`Hi ${e.name}, thanks for your message: `, '91' + e.phone.replace(/\D/g, '').slice(-10))
            return (
              <li key={e.id} className={`a-card ${e.handled ? 'is-done' : ''}`}>
                <div className="a-row a-row--between">
                  <strong>{e.name}</strong>
                  <span className="a-muted a-small">{fmtDate(e.createdAt)}</span>
                </div>
                <p className="a-pre">{e.message}</p>
                <div className="a-row">
                  <a className="btn btn--outline btn--sm" href={`tel:${e.phone.replace(/[^\d+]/g, '')}`}><Phone size={15} aria-hidden="true" /> {e.phone}</a>
                  <a className="btn btn--outline btn--sm" href={wa} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={15} /> Reply</a>
                  <button className="btn btn--dark btn--sm" onClick={() => toggle(e)}>{e.handled ? 'Mark unanswered' : <><Check size={15} aria-hidden="true" /> Mark answered</>}</button>
                  <button className="icon-btn" onClick={() => del(e.id)} aria-label="Delete enquiry"><Trash2 size={16} /></button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
