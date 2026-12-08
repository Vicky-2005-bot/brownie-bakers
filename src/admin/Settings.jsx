import { useEffect, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import Field from '../components/Field'
import { useApi, mutate, PageHead, Loading, ErrorNote, Toggle, Toast } from './ui'

const paise = (v) => (v === '' || v == null ? null : Math.round(Number(v) * 100))
const toRs = (p) => (p == null ? '' : p / 100)

export default function Settings({ system }) {
  const { data, loading, error } = useApi('/admin/settings')
  const [s, setS] = useState(null)
  const [state, setState] = useState({ busy: false, error: null, fields: {} })
  const [toast, setToast] = useState('')

  useEffect(() => {
    if (data) setS(toForm(structuredClone(data)))
  }, [data])

  if (loading || !s) return error ? <ErrorNote>{error}</ErrorNote> : <Loading />

  const b = s.business
  const setB = (k, v) => setS({ ...s, business: { ...b, [k]: v } })
  const setF = (k, v) => setS({ ...s, features: { ...s.features, [k]: v } })
  const setO = (k, v) => setS({ ...s, ordering: { ...s.ordering, [k]: v } })
  const setBranch = (i, k, v) => setB('branches', b.branches.map((x, j) => (j === i ? { ...x, [k]: v } : x)))
  const nul = (v) => (v === '' ? null : v)

  const save = async (e) => {
    e.preventDefault()
    setState({ busy: true, error: null, fields: {} })
    try {
      const body = {
        business: {
          ...b,
          legalName: nul(b.legalName),
          instagramHandle: nul(b.instagramHandle),
          email: b.email || '',
          whatsappNumber: b.whatsappNumber || '',
          instagramUrl: b.instagramUrl || '',
          gstin: b.gstin || '',
          branches: b.branches.map((x) => ({ ...x, phone: nul(x.phone), whatsapp: x.whatsapp || '', address: nul(x.address), mapsUrl: x.mapsUrl || '', hours: nul(x.hours) })),
        },
        features: s.features,
        ordering: {
          ...s.ordering,
          deliveryFeePaise: paise(s.ordering.deliveryFeePaise) ?? 0,
          minOrderPaise: paise(s.ordering.minOrderPaise) ?? 0,
          freeDeliveryAbovePaise: paise(s.ordering.freeDeliveryAbovePaise),
          leadTimeHours: Number(s.ordering.leadTimeHours) || 0,
          maxQtyPerItem: Number(s.ordering.maxQtyPerItem) || 1,
        },
      }
      const r = await mutate('/admin/settings', { method: 'PUT', body })
      setS(toForm(r))
      setState({ busy: false, error: null, fields: {} })
      setToast('Settings saved. The website updates immediately.')
    } catch (err) {
      setState({ busy: false, error: err.message, fields: err.fields || {} })
    }
  }
  const fe = (k) => state.fields[k]

  return (
    <form onSubmit={save} noValidate>
      <PageHead title="Settings">
        <button className="btn btn--dark btn--sm" disabled={state.busy}>{state.busy ? 'Saving…' : 'Save changes'}</button>
      </PageHead>
      {state.error && <ErrorNote>{state.error}</ErrorNote>}

      <section className="a-card">
        <h2 className="a-card__title">Website features</h2>
        <p className="a-muted a-intro">Switch off anything this business doesn't need. The website adapts automatically.</p>
        <div className="a-toggles">
          <Toggle checked={s.features.onlineOrdering} onChange={(v) => setF('onlineOrdering', v)} label="Online ordering (cart & checkout)" hint="Off = WhatsApp-only website." />
          <Toggle checked={s.features.onlinePayments} onChange={(v) => setF('onlinePayments', v)} disabled={!s.features.onlineOrdering} label="Online payments (Razorpay)" hint={system.paymentsConfigured ? 'UPI, cards, netbanking.' : 'Needs Razorpay keys on the server first.'} />
          <Toggle checked={s.features.payAtStore} onChange={(v) => setF('payAtStore', v)} disabled={!s.features.onlineOrdering} label="Pay at pickup / on delivery" />
          <Toggle checked={s.features.delivery} onChange={(v) => setF('delivery', v)} disabled={!s.features.onlineOrdering} label="Home delivery" hint="Otherwise pickup only." />
          <Toggle checked={s.features.reviews} onChange={(v) => setF('reviews', v)} label="Customer reviews" hint="Shown after you approve them." />
          <Toggle checked={s.features.enquiries} onChange={(v) => setF('enquiries', v)} label="Contact form" />
        </div>
      </section>

      <section className="a-card">
        <h2 className="a-card__title">Ordering</h2>
        <div className="a-grid3">
          <Field label="Delivery fee (₹)" type="number" min="0" value={s.ordering.deliveryFeePaise} onChange={(e) => setO('deliveryFeePaise', e.target.value)} error={fe('ordering.deliveryFeePaise')} />
          <Field label="Free delivery above (₹)" type="number" min="0" value={s.ordering.freeDeliveryAbovePaise} onChange={(e) => setO('freeDeliveryAbovePaise', e.target.value)} hint="Empty = never free." />
          <Field label="Minimum order (₹)" type="number" min="0" value={s.ordering.minOrderPaise} onChange={(e) => setO('minOrderPaise', e.target.value)} />
          <Field label="Notice needed (hours)" type="number" min="0" value={s.ordering.leadTimeHours} onChange={(e) => setO('leadTimeHours', e.target.value)} />
          <Field label="Max quantity per item" type="number" min="1" value={s.ordering.maxQtyPerItem} onChange={(e) => setO('maxQtyPerItem', e.target.value)} />
        </div>
        <Field label="Delivery note shown at checkout" value={s.ordering.deliveryNote} onChange={(e) => setO('deliveryNote', e.target.value)} placeholder="e.g. We deliver within 5 km of each branch." />
      </section>

      <section className="a-card">
        <h2 className="a-card__title">Business details</h2>
        <div className="a-grid2">
          <Field label="Business name" value={b.name} onChange={(e) => setB('name', e.target.value)} error={fe('business.name')} />
          <Field label="Legal / registered name" value={b.legalName || ''} onChange={(e) => setB('legalName', e.target.value)} hint="Shown in the footer and policies." />
          <Field label="Tagline" value={b.tagline} onChange={(e) => setB('tagline', e.target.value)} />
          <Field label="Region" value={b.region} onChange={(e) => setB('region', e.target.value)} />
          <Field label="Main WhatsApp number" value={b.whatsappNumber || ''} onChange={(e) => setB('whatsappNumber', e.target.value)} error={fe('business.whatsappNumber')} hint="Digits with country code, e.g. 919876543210" />
          <Field label="Email" type="email" value={b.email || ''} onChange={(e) => setB('email', e.target.value)} error={fe('business.email')} />
          <Field label="Instagram URL" value={b.instagramUrl || ''} onChange={(e) => setB('instagramUrl', e.target.value)} error={fe('business.instagramUrl')} />
          <Field label="Instagram handle" value={b.instagramHandle || ''} onChange={(e) => setB('instagramHandle', e.target.value)} />
          <Field label="GSTIN (optional)" value={b.gstin || ''} onChange={(e) => setB('gstin', e.target.value)} />
        </div>
        <Field as="textarea" rows={2} label="Short description" value={b.description} onChange={(e) => setB('description', e.target.value)} />
      </section>

      <section className="a-card">
        <div className="a-row a-row--between">
          <h2 className="a-card__title">Branches</h2>
          <button type="button" className="btn btn--outline btn--sm" onClick={() => setB('branches', [...b.branches, { id: `branch-${b.branches.length + 1}`, name: '', phone: '', whatsapp: '', address: '', mapsUrl: '', hours: '' }])}>
            <Plus size={15} aria-hidden="true" /> Add branch
          </button>
        </div>
        {b.branches.map((br, i) => (
          <fieldset key={i} className="a-branch">
            <legend>{br.name || `Branch ${i + 1}`}</legend>
            <div className="a-grid3">
              <Field label="Name" value={br.name} onChange={(e) => setBranch(i, 'name', e.target.value)} error={fe(`business.branches.${i}.name`)} />
              <Field label="ID (used in orders)" value={br.id} onChange={(e) => setBranch(i, 'id', e.target.value)} error={fe(`business.branches.${i}.id`)} hint="lowercase, no spaces" />
              <Field label="Phone" value={br.phone || ''} onChange={(e) => setBranch(i, 'phone', e.target.value)} />
              <Field label="WhatsApp (digits)" value={br.whatsapp || ''} onChange={(e) => setBranch(i, 'whatsapp', e.target.value)} error={fe(`business.branches.${i}.whatsapp`)} />
              <Field label="Opening hours" value={br.hours || ''} onChange={(e) => setBranch(i, 'hours', e.target.value)} placeholder="Mon–Sun, 10am–10pm" />
              <Field label="Google Maps link" value={br.mapsUrl || ''} onChange={(e) => setBranch(i, 'mapsUrl', e.target.value)} error={fe(`business.branches.${i}.mapsUrl`)} />
            </div>
            <Field label="Address" value={br.address || ''} onChange={(e) => setBranch(i, 'address', e.target.value)} />
            {b.branches.length > 1 && (
              <button type="button" className="btn btn--outline btn--sm" onClick={() => confirm(`Remove ${br.name || 'this branch'}?`) && setB('branches', b.branches.filter((_, j) => j !== i))}>
                <Trash2 size={15} aria-hidden="true" /> Remove branch
              </button>
            )}
          </fieldset>
        ))}
      </section>

      <div className="a-row a-row--end">
        <button className="btn btn--dark" disabled={state.busy}>{state.busy ? 'Saving…' : 'Save changes'}</button>
      </div>
      <Toast message={toast} onDone={() => setToast('')} />
    </form>
  )
}

function toForm(r) {
  return {
    ...r,
    ordering: {
      ...r.ordering,
      deliveryFeePaise: toRs(r.ordering.deliveryFeePaise),
      minOrderPaise: toRs(r.ordering.minOrderPaise),
      freeDeliveryAbovePaise: toRs(r.ordering.freeDeliveryAbovePaise),
    },
  }
}
