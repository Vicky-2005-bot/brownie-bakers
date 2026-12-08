import { useState } from 'react'
import { Clock, MapPin, Phone, Send } from 'lucide-react'
import { generalOrder, mapsLink, whatsappLink } from '../utils/whatsapp'
import { useStore } from '../state/StoreContext'
import { api } from '../lib/api'
import OrderLink from './OrderLink'
import Field, { Honeypot } from './Field'
import { InstagramIcon, WhatsAppIcon } from './icons'
import { SlideUp, StaggerContainer, StaggerItem } from './motion/Reveal'

const countWords = ['', 'One branch', 'Two branches', 'Three branches', 'Four branches', 'Five branches']

export default function Contact() {
  const { business, features } = useStore()
  const n = business.branches.length
  return (
    <section id="contact" className="section section--cream" aria-labelledby="contact-title">
      <div className="container contact">
        <SlideUp className="contact__intro">
          <p className="eyebrow">Visit or Order</p>
          <h2 id="contact-title" className="display-2">Find your nearest {business.name}</h2>
          <p className="lead">
            {countWords[n] || `${n} branches`} across {business.region}. Call, message us on WhatsApp, or drop in.
          </p>
          <div className="contact__ctas">
            <OrderLink href={generalOrder(business.whatsappNumber, business.name)} className="btn btn--gold btn--lg" icon={<WhatsAppIcon size={18} />}>
              Order on WhatsApp
            </OrderLink>
            {business.instagramUrl && (
              <a className="btn btn--outline btn--lg" href={business.instagramUrl} target="_blank" rel="noopener noreferrer">
                <InstagramIcon size={18} /> Instagram
              </a>
            )}
          </div>
          {features.enquiries && <EnquiryForm />}
        </SlideUp>

        <StaggerContainer as="ul" className="branches">
          {business.branches.map((b) => (
            <StaggerItem as="li" key={b.id} className="branch">
              <h3 className="branch__name">{b.name}</h3>
              <p className="branch__addr">
                <MapPin size={16} aria-hidden="true" />
                {b.address ?? <span className="muted">Full address to be added</span>}
              </p>
              {b.hours && (
                <p className="branch__addr">
                  <Clock size={16} aria-hidden="true" /> {b.hours}
                </p>
              )}
              {b.phone && (
                <a className="branch__phone" href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>
                  <Phone size={16} aria-hidden="true" /> {b.phone}
                </a>
              )}
              <div className="branch__actions">
                <OrderLink
                  href={whatsappLink(`Hi ${business.name} ${b.name}! I'd like to place an order.`, b.whatsapp || business.whatsappNumber)}
                  className="btn btn--dark btn--sm"
                  icon={<WhatsAppIcon size={15} />}
                  ariaLabel={`WhatsApp the ${b.name} branch`}
                >
                  WhatsApp
                </OrderLink>
                <a className="btn btn--outline btn--sm" href={mapsLink(b, business.name)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${b.name} in Google Maps`}>
                  {b.mapsUrl ? 'Directions' : 'Find on Maps'}
                </a>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  )
}

function EnquiryForm() {
  const [form, setForm] = useState({ name: '', phone: '', message: '', website: '' })
  const [state, setState] = useState({ status: 'idle', error: null, fields: {}, message: '' })
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setState({ status: 'sending', error: null, fields: {} })
    try {
      const r = await api('/enquiries', { method: 'POST', body: form })
      setState({ status: 'sent', message: r.message, fields: {} })
      setForm({ name: '', phone: '', message: '', website: '' })
    } catch (err) {
      setState({ status: 'idle', error: err.message, fields: err.fields || {} })
    }
  }

  if (state.status === 'sent') return <p className="form-success" role="status">{state.message}</p>

  return (
    <form className="enquiry" onSubmit={submit} noValidate>
      <h3 className="enquiry__title">Send us a message</h3>
      <div className="form-row">
        <Field label="Your name" value={form.name} onChange={set('name')} autoComplete="name" required error={state.fields.name} />
        <Field label="Mobile number" type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" required error={state.fields.phone} />
      </div>
      <Field as="textarea" rows={3} label="Message" value={form.message} onChange={set('message')} required error={state.fields.message} />
      <Honeypot value={form.website} onChange={(v) => setForm((f) => ({ ...f, website: v }))} />
      {state.error && !Object.keys(state.fields).length && <p className="form-error" role="alert">{state.error}</p>}
      <button className="btn btn--dark" disabled={state.status === 'sending'}>
        <Send size={16} aria-hidden="true" /> {state.status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  )
}
