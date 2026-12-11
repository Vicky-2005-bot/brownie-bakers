import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { byId, menu, signatureIds, startingPrice } from '../data/menu'
import { shown, useCatalog } from '../lib/catalog'
import { branches, business, tel } from '../data/locations'
import { waLink, branchHello } from '../lib/whatsapp'
import { rupees } from '../lib/format'
import { ORDER } from '../lib/primary'
import useSeo from '../lib/useSeo'
import { pages as seo } from '../data/seo'
import ProductSheet from '../components/ProductSheet'
import Arrow from '../components/Arrow'

/*
  Place page (taste kit 2.5). Kind: place · bakery with three shops and an order-on-WhatsApp web shop.
  Deal: brand colours via start.mjs brand (the client's cream, roast and tomato), Source Serif 4 +
  Libre Franklin, square, buttons block, nav-split, footer-visit, close-type, rhythm space,
  type moment name (the close sets Brownie Bakers across the wrap), offer strip, moment word-highlight.
  Hero: statement (the client's photographs are all under 450px wide: none can fill a hero frame).
*/
const fromOf = (cat) => Math.min(...menu.filter((i) => i.category === cat).map(startingPrice))

export default function Home() {
  const [open, setOpen] = useState(null)
  useSeo(seo.home)

  return (
    <>
      <Hero />
      <Visit />
      <Cakes onOpen={setOpen} />
      <Statement />
      <Custom />
      <ProductSheet item={open} onClose={() => setOpen(null)} />
    </>
  )
}

function Hero() {
  return (
    <section className="hero hero--statement" data-enter aria-labelledby="hero-h">
      <div className="wrap"><div className="hero-text hero__in">
        <div>
          <h1 id="hero-h">Cakes and brownies in Theni district</h1>
          <p className="hero__lead">
            Fresh cream cakes from {rupees(fromOf('fresh-cream-cakes'))} for half a kilo, baked at our three shops in Bodi,
            Chinnamanur and Cumbum. Order on WhatsApp, collect from the counter.
          </p>
          <div className="btn-row"><Link className="btn btn--primary" to={ORDER.to}>{ORDER.label}<Arrow /></Link></div>
        </div>
        <dl className="hero__facts">
          <div><dt>Baking since</dt><dd>{business.established}</dd></div>
          <div><dt>Shops</dt><dd>Bodi, Chinnamanur, Cumbum</dd></div>
          <div><dt>On the menu</dt><dd>{menu.length} cakes, desserts and snacks</dd></div>
          <div><dt>Pay</dt><dd>At the counter or by UPI</dd></div>
        </dl>
      </div></div>
    </section>
  )
}

function Visit() {
  return (
    <section className="section" id="visit" style={{ '--hm': 2 }} data-place="visit" aria-labelledby="visit-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="visit-h">Three shops in Theni district</h2>
          <p>Walk in, or send your order on WhatsApp and collect it from the counter.</p>
        </div>
        <div className="grid grid--top">
        <div className="visit visit--cols span-6">
          <div className="visit__cols">
            {branches.map((b) => (
              <div key={b.id} className="visit__col stack-4">
                <p className="t-label">{b.name}</p>
                <address className="visit__address">{b.lines.slice(0, 2).join(' ').replace(/,$/, '')}</address>
                <p className="visit__phones">
                  {b.phones.map((p) => <a key={p} className="link" href={tel(p)}>{p}</a>)}
                </p>
                <p><a className="link" href={waLink(b.whatsapp, branchHello(b))} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a></p>
              </div>
            ))}
          </div>
        </div>
        <figure className="pl-photo pl-photo--end span-6 start-7" style={{ '--pl-r': 0.75 }}>
          <Link to="/menu#pastries"><img loading="lazy" src="/assets/products/dessert-pastry-slice.webp" alt="A layered chocolate mousse pastry slice topped with a halved strawberry" width="948" height="560" /></Link>
        </figure>
        </div>
      </div>
    </section>
  )
}

const cakeRows = ['chocolate-cakes', 'fresh-cream-cakes', 'nuts-cakes', 'special-flavour-cakes']
const rowName = { 'chocolate-cakes': 'Chocolate cakes', 'fresh-cream-cakes': 'Fresh cream cakes', 'nuts-cakes': 'Nut cakes', 'special-flavour-cakes': 'Red velvet and special flavours' }

function Cakes({ onOpen }) {
  useCatalog()
  const items = signatureIds.map((id) => byId[id]).filter((i) => shown(i) && i.image).slice(0, 3)
  return (
    <section className="section" id="cakes" style={{ '--hm': 2 }} aria-labelledby="cakes-h">
      <div className="wrap">
        <div className="section-head section-head--split">
          <div>
            <h2 id="cakes-h">Signature cakes from {rupees(fromOf('signature-cakes'))}</h2>
            <p>Half a kilo or one, priced as on the menu card in the shop.</p>
          </div>
          <Link className="link" to="/menu#signature-cakes">See every cake<Arrow /></Link>
        </div>
        <div className="grid">
          {items.map((item) => (
            <a key={item.id} className="tile span-4" href={`/menu#${item.category}`}
              onClick={(e) => { e.preventDefault(); onOpen(item) }}>
              <div className="tile__media"><img loading="lazy" src={item.image} alt={item.name} width="384" height="288" /></div>
              <div className="tile__head"><h3>{item.name}</h3><span className="tile__price">{rupees(startingPrice(item))}</span></div>
            </a>
          ))}
        </div>
        <ul className="rows rows--two">
          {cakeRows.map((id) => (
            <li key={id}>
              <Link className="rows__name" to={`/menu#${id}`}>{rowName[id]}</Link>
              <span className="rows__value">from {rupees(fromOf(id))}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* word-highlight: the one dealt moment. moments.js mounts it; on a later visit to this page it is
   mounted again here (mount() is idempotent per element). */
function Statement() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    import(/* @vite-ignore */ '/kit/moments/moments.js').then((m) => m.mount(el)).catch(() => el?.classList.add('mo-safe'))
    return () => el?.__moment?.destroy?.()
  }, [])
  return (
    <section ref={ref} className="section statement" id="promise" data-moment="word-highlight" aria-label="What we bake for">
      <div className="wrap">
        <p className="t-label">Since {business.established}</p>
        <p className="mo-wh__text">
          Good cakes, brownies and desserts at prices <strong>everyone</strong> can afford, made the same way at every Brownie Bakers counter, for the birthdays and anniversaries you remember.
        </p>
      </div>
    </section>
  )
}

const wall = [
  { type: 'Photo cake', img: '/assets/gallery/photo-1.webp', alt: 'A heart-shaped photo cake ringed with red cream roses' },
  { type: 'Barbie cake', img: '/assets/gallery/barbie-1.webp', alt: 'A doll cake with a yellow petal-layered gown' },
  { type: 'Cartoon cake', img: '/assets/gallery/cartoon-1.webp', alt: 'A yellow lion-face cake with a chocolate cream mane' },
  { type: 'Unicorn cake', img: '/assets/gallery/unicorn-2.webp', alt: 'A white unicorn cake with a gold horn and a pink and blue cream mane' },
  { type: 'Tiered cake', img: '/assets/gallery/tiered-1.webp', alt: 'A two-tier pink first-birthday cake with a tiger, an elephant and bunting' },
  { type: 'Pinata cake', img: '/assets/gallery/pinata-1.webp', alt: 'A red heart pinata cake lettered Happy Birthday' },
]
const charges = ['photo-cake', 'barbie-cake', 'car-cake', 'pinata-cake']

function Custom() {
  return (
    <section className="section" id="custom" style={{ '--hm': 2 }} aria-labelledby="custom-h">
      <div className="wrap">
        <div className="section-head section-head--split">
          <div>
            <h2 id="custom-h">Custom cakes from your own photo</h2>
            <p>Send us a picture or pick a design. The design charge is added to the cake price, and we reply on WhatsApp.</p>
          </div>
          <Link className="link" to="/custom-cakes">Plan a custom cake<Arrow /></Link>
        </div>
        <div className="grid">
          {wall.filter((w) => ['Photo cake', 'Unicorn cake', 'Tiered cake'].includes(w.type)).map((w) => (
            <Link key={w.type} className="tile span-4" style={{ '--tile-ratio': '1 / 1' }} to={`/custom-cakes?type=${encodeURIComponent(w.type)}#enquiry`}>
              <div className="tile__media"><img loading="lazy" src={w.img} alt={w.alt} width="384" height="384" /></div>
              <div className="tile__head"><h3>{w.type}</h3></div>
            </Link>
          ))}
        </div>
        <ul className="rows rows--two">
          {charges.map((id) => (
            <li key={id}>
              <Link className="rows__name" to={`/custom-cakes?type=${encodeURIComponent(byId[id].name)}#enquiry`}>{byId[id].name}</Link>
              <span className="rows__value">+{rupees(startingPrice(byId[id]))}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
