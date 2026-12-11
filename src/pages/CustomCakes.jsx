import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ImagePlus, X } from 'lucide-react'
import { menu } from '../data/menu'
import { logToServer, newRef, shown, useCatalog } from '../lib/catalog'
import { branches, branchById } from '../data/locations'
import { priceLabel } from '../lib/format'
import { customCakeMessage, waLink } from '../lib/whatsapp'
import useSeo from '../lib/useSeo'
import { pages as seo } from '../data/seo'
import { WhatsAppIcon } from '../components/icons'
import { Field } from './Order'

const gallery = [
  { type: 'Photo cake', title: 'Photo cakes', note: 'your photo printed on the cake', imgs: ['photo-1', 'photo-2', 'photo-3'] },
  { type: 'Barbie cake', title: 'Barbie cakes', note: 'doll cakes for birthdays', imgs: ['barbie-1', 'barbie-2', 'barbie-3'] },
  { type: 'Cartoon cake', title: 'Cartoon & theme cakes', note: 'jungle, dinosaurs, under the sea', imgs: ['cartoon-1', 'cartoon-2', 'cartoon-3'] },
  { type: 'Unicorn cake', title: 'Unicorn cakes', note: 'pastels, horns and stars', imgs: ['unicorn-1', 'unicorn-2', 'unicorn-3'] },
  { type: 'Tiered cake', title: 'Tiered cakes', note: 'two and three tiers', imgs: ['tiered-1', 'tiered-2', 'tiered-3'] },
  { type: 'Pinata cake', title: 'Pinata cakes', note: 'break it open, sweets inside', imgs: ['pinata-1', 'pinata-2', 'pinata-3'] },
]

const types = ['Photo cake', 'Barbie cake', 'Cartoon cake', 'Unicorn cake', 'Tiered cake', 'Pinata cake', 'Fondant cake', 'Bento cake', 'Car cake', 'Fire theme cake', 'Pull me up cake', 'Other / my own design']
const flavours = menu
  .filter((i) => ['signature-cakes', 'nuts-cakes', 'chocolate-cakes', 'special-flavour-cakes', 'fresh-cream-cakes'].includes(i.category) && i.pricing.type === 'sizes' && i.pricing.sizes.length > 1)
  .map((i) => i.name.replace(/ Cake$/, ''))
const weights = ['½ kg', '1 kg', '1½ kg', '2 kg', '3 kg or more', 'Not sure yet']

function matchType(raw) {
  if (!raw) return ''
  const t = raw.toLowerCase().replace(/s$/, '')
  return types.find((x) => x.toLowerCase() === t || x.toLowerCase().startsWith(t.split(' ')[0])) || ''
}

export default function CustomCakes() {
  useSeo(seo.customCakes)
  const [params] = useSearchParams()
  const today = new Date().toISOString().slice(0, 10)
  const [f, setF] = useState({ name: '', phone: '', type: matchType(params.get('type')), flavour: '', weight: '1 kg', date: '', method: 'Pickup from the branch', branch: '', message: '' })
  const [image, setImage] = useState(null)
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const { version } = useCatalog()
  const customItems = useMemo(() => menu.filter((i) => i.category === 'custom-cakes' && shown(i)), [version])

  useEffect(() => {
    const t = matchType(params.get('type'))
    if (t) setF((p) => ({ ...p, type: t }))
  }, [params])
  useEffect(() => () => image && URL.revokeObjectURL(image.url), [image])

  function pickImage(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return setErrors({ ...errors, image: 'Please choose a photo (JPG or PNG).' })
    if (file.size > 10 * 1024 * 1024) return setErrors({ ...errors, image: 'That photo is over 10 MB. Please choose a smaller one.' })
    setErrors({ ...errors, image: undefined })
    setImage({ name: file.name, url: URL.createObjectURL(file) })
  }

  function submit(e) {
    e.preventDefault()
    const errs = {}
    if (f.name.trim().length < 2) errs.name = 'Please enter your name.'
    if (f.phone.replace(/\D/g, '').length < 10) errs.phone = 'Please enter a 10-digit phone number.'
    if (!f.type) errs.type = 'Please choose a cake type.'
    if (!f.flavour) errs.flavour = 'Please choose a flavour.'
    if (!f.date) errs.date = 'Please choose a date.'
    else if (f.date < today) errs.date = 'Please choose today or a later date.'
    if (!f.branch) errs.branch = 'Please choose a branch.'
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) return document.getElementById(`c-${first}`)?.focus()
    const branch = branchById[f.branch]
    const link = waLink(branch.whatsapp, customCakeMessage({ ...f, name: f.name.trim(), branch, hasImage: !!image }))
    window.open(link, '_blank', 'noopener')
    logToServer({ website: e.currentTarget.website?.value || '', kind: 'enquiry', ref: newRef(), name: f.name.trim(), phone: f.phone, type: f.type, flavour: f.flavour, weight: f.weight || '', date: f.date, branch: f.branch, method: f.method || '', message: f.message || '', hasImage: !!image })
    setSent({ branch, link })
    document.getElementById('enquiry')?.scrollIntoView({ block: 'start' })
  }

  return (
    <div className="custom-page">
      <header className="menu-hero">
        <div className="wrap">
          <div className="menu-hero__art" aria-hidden="true">
            <img src="/assets/gallery/unicorn-2.webp" alt="" width="320" height="320" />
            <img src="/assets/gallery/photo-1.webp" alt="" width="320" height="320" />
            <img src="/assets/gallery/tiered-1.webp" alt="" width="320" height="320" />
          </div>
          <p className="eyebrow">Custom cakes</p>
          <h1 className="h1">A cake made for one day</h1>
          <p className="menu-hero__lead">
            Pick a design from the photos below or bring your own idea. Tell us the flavour, weight and date, and the branch replies on WhatsApp with the price.
          </p>
          <a href="#enquiry" className="btn btn--primary">Start your enquiry</a>
        </div>
      </header>

      <section className="wrap section" aria-labelledby="g-title">
        <h2 id="g-title" className="sr-only">Designs from our menu card</h2>
        <div className="albums">
          {gallery.map((g) => (
            <article key={g.type} className="album">
              <div className="album__head">
                <h3 className="h3">{g.title}</h3>
                <p className="hand">{g.note}</p>
              </div>
              <div className="album__photos">
                {g.imgs.map((src, i) => (
                  <img loading="lazy" key={src} src={`/assets/gallery/${src}.webp`} alt={`${g.title.replace(/s$/, '')}, example ${i + 1}`} width="300" height="300" />
                ))}
              </div>
              <Link to={`?type=${encodeURIComponent(g.type)}#enquiry`} className="text-link">Ask for a {g.type.toLowerCase()}</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap section charges" aria-labelledby="ch-title">
        <div className="charges__intro">
          <p className="eyebrow">Design charges</p>
          <h2 id="ch-title" className="h2">From our menu card</h2>
          <p>Most designs are an extra charge on top of the cake you choose. For example, a 1 kg Chocolate Truffle with a photo print is the cake price plus the photo charge. The branch confirms the total.</p>
        </div>
        <ul className="rows charges__rows">
          {customItems.map((i) => (
            <li key={i.id} className="row">
              <span className="row__name"><span>{i.name}</span></span>
              <span className="row__dots" aria-hidden="true" />
              <span className="row__price">{priceLabel(i)}{i.pricing.type === 'addon' && i.pricing.sizes ? ' (½ kg / 1 kg)' : ''}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="enquiry" className="enquiry" aria-labelledby="e-title">
        <div className="wrap enquiry__grid">
          <div className="enquiry__side">
            <p className="eyebrow eyebrow--light">Cake enquiry</p>
            <h2 id="e-title" className="h2 h2--light">Tell us about your cake</h2>
            <p>Your details go to the branch you choose as a WhatsApp message. Nothing is saved on this website.</p>
            <p className="hand enquiry__hand">order a few days early for big designs</p>
          </div>

          {sent ? (
            <div className="form enquiry__done" role="status">
              <h3 className="h3">Your enquiry is ready in WhatsApp</h3>
              <p>Press send in WhatsApp to reach <strong>{sent.branch.name}</strong>. The branch replies with the price and confirms the date.</p>
              {image && <p><strong>Please attach your reference photo in the same WhatsApp chat.</strong> Photos cannot be sent from a link.</p>}
              <div className="stack-actions">
                <a className="btn btn--primary" href={sent.link} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={18} /> Open WhatsApp again</a>
                <button type="button" className="btn btn--secondary" onClick={() => setSent(null)}>Edit the enquiry</button>
              </div>
            </div>
          ) : (
            <form className="form" onSubmit={submit} noValidate>
              <input type="text" name="website" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <div className="form__two">
                <Field id="c-name" label="Your name" error={errors.name}>
                  <input id="c-name" value={f.name} onChange={set('name')} autoComplete="name" aria-invalid={!!errors.name} />
                </Field>
                <Field id="c-phone" label="Phone number" error={errors.phone}>
                  <input id="c-phone" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" aria-invalid={!!errors.phone} />
                </Field>
              </div>
              <div className="form__two">
                <Field id="c-type" label="Cake type" error={errors.type}>
                  <select id="c-type" value={f.type} onChange={set('type')} aria-invalid={!!errors.type}>
                    <option value="">Choose a type</option>
                    {types.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Field>
                <Field id="c-flavour" label="Flavour" error={errors.flavour}>
                  <select id="c-flavour" value={f.flavour} onChange={set('flavour')} aria-invalid={!!errors.flavour}>
                    <option value="">Choose a flavour</option>
                    {flavours.map((t) => <option key={t}>{t}</option>)}
                    <option>Not sure, please suggest</option>
                  </select>
                </Field>
              </div>
              <div className="form__two">
                <Field id="c-weight" label="Weight">
                  <select id="c-weight" value={f.weight} onChange={set('weight')}>
                    {weights.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </Field>
                <Field id="c-date" label="Date needed" error={errors.date}>
                  <input id="c-date" type="date" min={today} value={f.date} onChange={set('date')} aria-invalid={!!errors.date} />
                </Field>
              </div>
              <div className="form__two">
                <Field id="c-branch" label="Branch" error={errors.branch}>
                  <select id="c-branch" value={f.branch} onChange={set('branch')} aria-invalid={!!errors.branch}>
                    <option value="">Choose your branch</option>
                    {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </Field>
                <Field id="c-method" label="Pickup or delivery">
                  <select id="c-method" value={f.method} onChange={set('method')}>
                    <option>Pickup from the branch</option>
                    <option>Delivery (please confirm availability)</option>
                  </select>
                </Field>
              </div>
              <Field id="c-message" label="Name on the cake, colours, theme (optional)">
                <textarea id="c-message" rows="3" value={f.message} onChange={set('message')} placeholder="e.g. Happy 5th Birthday Aadhya, pink and gold" />
              </Field>
              <div className={`field ${errors.image ? 'has-error' : ''}`}>
                <span className="field__label">Reference photo (optional)</span>
                {image ? (
                  <div className="upload__preview">
                    <img src={image.url} alt="Your reference" width="88" height="88" />
                    <span>{image.name}</span>
                    <button type="button" className="icon-btn" onClick={() => setImage(null)} aria-label="Remove photo"><X size={18} /></button>
                  </div>
                ) : (
                  <label className="upload">
                    <ImagePlus size={20} aria-hidden="true" />
                    <span>Choose a photo</span>
                    <input type="file" accept="image/*" onChange={pickImage} className="sr-only" />
                  </label>
                )}
                <p className="form__fine">You will attach it in the WhatsApp chat after sending. It stays on your phone until then.</p>
                {errors.image && <p className="field__error" role="alert">{errors.image}</p>}
              </div>
              <button type="submit" className="btn btn--primary btn--block"><WhatsAppIcon size={18} /> Send enquiry on WhatsApp</button>
            </form>
          )}
        </div>
      </section>
    </div>
  )
}
