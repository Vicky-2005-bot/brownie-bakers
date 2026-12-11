import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ChevronLeft, ChevronRight, MapPin, Phone } from 'lucide-react'
import { WhatsAppIcon } from '../components/icons'
import { byId, menu, signatureIds, startingPrice } from '../data/menu'
import { categoryById } from '../data/categories'
import { shown, useCatalog } from '../lib/catalog'
import { branches, business, tel } from '../data/locations'
import { waLink, branchHello } from '../lib/whatsapp'
import { rupees } from '../lib/format'
import { ORDER } from '../lib/primary'
import useSeo from '../lib/useSeo'
import { pages as seo } from '../data/seo'
import ProductSheet from '../components/ProductSheet'
import ProductCard from '../components/ProductCard'
import Arrow from '../components/Arrow'
import '../styles/home.css'

const fromOf = (cat) => Math.min(...menu.filter((i) => i.category === cat).map(startingPrice))
const ease = [0.22, 1, 0.36, 1]

export default function Home() {
  const [open, setOpen] = useState(null)
  useSeo(seo.home)
  return (
    <>
      <Hero onOpen={setOpen} />
      <Marquee />
      <Explore />
      <Signature onOpen={setOpen} />
      <Statement />
      <Custom />
      <Shops />
      <Closing />
      <ProductSheet item={open} onClose={() => setOpen(null)} />
    </>
  )
}

/* ---------- hero: headline left, a turning stage of signature cakes right ---------- */
const slides = [
  { id: 'chocolate-biscoff-cake-gold-leaf', word: 'Biscoff' },
  { id: 'bar45-dark-couverture-belgium-chocolate-cake', word: 'BAR45' },
  { id: 'red-velvet-cake', word: 'Velvet' },
  { id: 'special-rasamalai-cake', word: 'Rasamalai' },
  { id: 'black-forest-cake', word: 'Forest' },
]
const DWELL = 4800

function Hero({ onOpen }) {
  useCatalog()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const items = slides.map((s) => ({ ...s, item: byId[s.id] })).filter((s) => s.item)
  const s = items[i % items.length]
  const size = s.item.pricing.type === 'sizes' ? s.item.pricing.sizes[0] : null

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setTimeout(() => setI((n) => (n + 1) % items.length), DWELL)
    return () => clearTimeout(t)
  }, [i, paused, items.length])

  const words = ['Fresh', 'cakes', '&']
  return (
    <section className="hero" aria-labelledby="hero-h" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div className="hero__glow" aria-hidden="true" />
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <motion.p className="hero__pill" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease }}>
            <span className="hero__dot" aria-hidden="true" /> Bodi · Chinnamanur · Cumbum
          </motion.p>
          <h1 id="hero-h" className="hero__title">
            {words.map((w, n) => (
              <span key={n} className="hero__line"><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.1 + n * 0.08, ease }}>{w}</motion.span>{' '}</span>
            ))}
            <span className="hero__line"><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.34, ease }}><em>brownies,</em></motion.span>{' '}</span>
            <span className="hero__line"><motion.span initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.9, delay: 0.42, ease }}>baked in Theni.</motion.span></span>
          </h1>
          <motion.p className="hero__lead" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.55, ease }}>
            Signature, chocolate and fresh cream cakes from {rupees(fromOf('fresh-cream-cakes'))} for half a kilo. Order on WhatsApp from any of our three shops and collect it at the counter.
          </motion.p>
          <motion.div className="btn-row" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.65, ease }}>
            <Link className="btn btn--primary" to={ORDER.to}>{ORDER.label}<Arrow /></Link>
            <Link className="btn btn--secondary" to="/custom-cakes">Design a custom cake</Link>
          </motion.div>
          <motion.dl className="hero__facts" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.8 }}>
            <div><dt>Since</dt><dd>{business.established}</dd></div>
            <div><dt>On the menu</dt><dd>{menu.length} items</dd></div>
            <div><dt>Shops</dt><dd>{branches.length}</dd></div>
          </motion.dl>
        </div>

        <div className="hero__stage" aria-roledescription="carousel" aria-label="Signature cakes">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.p key={s.word} className="hero__ghost" aria-hidden="true" initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ duration: 0.8, ease }}>{s.word}</motion.p>
          </AnimatePresence>
          <div className="hero__plate" aria-hidden="true" />
          <svg className="hero__stamp" viewBox="0 0 120 120" aria-hidden="true">
            <defs><path id="stamp-c" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
            <text><textPath href="#stamp-c">BROWNIE BAKERS · SINCE {business.established} · THENI · </textPath></text>
            <circle cx="60" cy="60" r="18" />
          </svg>
          <div className="hero__cake">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={s.id}
                className="cutout"
                src={s.item.image}
                alt={s.item.name}
                width="440" height="330"
                fetchpriority={i === 0 ? 'high' : undefined}
                initial={{ opacity: 0, scale: 0.82, rotate: -14, y: 30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, rotate: 10, y: -20 }}
                transition={{ duration: 0.9, ease }}
              />
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.button key={s.id} type="button" className="hero__card" onClick={() => onOpen(s.item)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.5, ease, delay: 0.15 }}>
              <span className="hero__card-name">{s.item.name}</span>
              <span className="hero__card-price">{size ? <><small>{size.label}</small> {rupees(size.price)}</> : rupees(startingPrice(s.item))}</span>
              <span className="hero__card-go" aria-hidden="true"><Arrow /></span>
            </motion.button>
          </AnimatePresence>
          <div className="hero__thumbs" role="tablist" aria-label="Choose a cake">
            {items.map((t, n) => (
              <button key={t.id} type="button" role="tab" aria-selected={n === i} aria-label={t.item.name} className={`hero__thumb ${n === i ? 'is-on' : ''}`} onClick={() => setI(n)}>
                <img className="cutout" src={t.item.image} alt="" width="64" height="48" />
                {n === i && !paused && <span className="hero__bar" style={{ animationDuration: `${DWELL}ms` }} />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- category ticker ---------- */
const ticker = ['Signature cakes', 'Brownies', 'Fresh cream cakes', 'Cheesecakes', 'Custom cakes', 'Milkshakes', 'Pizzas', 'Burgers', 'Mousse', 'Pastries']
function Marquee() {
  const row = ticker.map((t) => <span key={t}>{t}<i aria-hidden="true">✦</i></span>)
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">{row}{row}</div>
    </div>
  )
}

/* ---------- explore: bento of menu sections ---------- */
const bento = [
  { cat: 'signature-cakes', img: '/assets/products/dessert-pastry-slice.webp', w: 948, h: 560, cls: 'bento__tile--big', title: 'Signature cakes', copy: 'Biscoff, BAR45 dark chocolate, rasamalai and gold-leaf specials.' },
  { cat: 'chocolate-cakes', img: '/assets/products/chocolate-truffle-cake.webp', title: 'Chocolate cakes' },
  { cat: 'fresh-cream-cakes', img: '/assets/products/pineapple-fresh-cream-cake.webp', title: 'Fresh cream cakes' },
  { cat: 'brownies', img: '/assets/products/brownie-truffle-cake.webp', cls: 'bento__tile--dark', title: 'Brownies' },
  { cat: 'milkshakes', img: '/assets/products/milkshake.webp', title: 'Shakes & mojitos' },
  { cat: 'burgers', img: '/assets/menu/burger.webp', w: 655, h: 595, cls: 'bento__tile--wide', title: 'Pizzas, burgers & fries', copy: 'Hot food at the counter, veg and non-veg.' },
  { cat: 'custom-cakes', img: '/assets/gallery/unicorn-2.webp', w: 360, h: 360, cls: 'bento__tile--wide bento__tile--tomato', title: 'Custom cakes', copy: 'Photo, Barbie, car and pinata cakes made to your design.', to: '/custom-cakes' },
]
function Explore() {
  return (
    <section className="section explore" id="explore" aria-labelledby="explore-h">
      <div className="wrap">
        <div className="head-row">
          <div className="reveal">
            <p className="eyebrow">The menu</p>
            <h2 id="explore-h" className="display">Something for every <em>table.</em></h2>
          </div>
          <Link className="btn btn--secondary reveal" to="/menu" style={{ '--d': '0.1s' }}>See the full menu<Arrow /></Link>
        </div>
        <div className="bento">
          {bento.map((b, n) => (
            <Link key={b.cat} to={b.to || `/menu#${b.cat}`} className={`bento__tile reveal ${b.cls}`} style={{ '--d': `${n * 0.07}s` }}>
              <div className="bento__text">
                <h3>{b.title}</h3>
                {b.copy && <p>{b.copy}</p>}
                {!b.to && <span className="bento__from">from <strong>{rupees(fromOf(b.cat))}</strong></span>}
              </div>
              <img loading="lazy" src={b.img} alt="" width={b.w || 400} height={b.h || 300} />
              <span className="bento__go" aria-hidden="true"><Arrow /></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- signature cakes: a sideways rail of product cards ---------- */
function Signature({ onOpen }) {
  useCatalog()
  const rail = useRef(null)
  const items = [...signatureIds, 'biscoff-cake', 'special-rasamalai-cake', 'honey-almond-cake', 'special-fudge-nuts-cake']
    .map((id) => byId[id]).filter((i) => i && shown(i) && i.image)
  const by = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: 'smooth' })
  return (
    <section className="section signature" id="signature" aria-labelledby="sig-h">
      <div className="wrap">
        <div className="head-row">
          <div className="reveal">
            <p className="eyebrow">Signature cakes</p>
            <h2 id="sig-h" className="display">Made to be <em>remembered.</em></h2>
            <p className="lead">Our most-ordered cakes, from {rupees(fromOf('signature-cakes'))}. Pick half a kilo or one, add it to your order and send it to your shop.</p>
          </div>
          <div className="rail-ctl reveal">
            <button type="button" onClick={() => by(-1)} aria-label="Previous cakes"><ChevronLeft size={22} /></button>
            <button type="button" onClick={() => by(1)} aria-label="More cakes"><ChevronRight size={22} /></button>
          </div>
        </div>
      </div>
      <div className="rail" ref={rail}>
        {items.map((item, n) => (
          <div key={item.id} className="rail__item reveal" style={{ '--d': `${Math.min(n, 4) * 0.06}s` }}>
            <ProductCard item={item} onOpen={onOpen} />
          </div>
        ))}
      </div>
    </section>
  )
}

/* ---------- statement: words light up as the section scrolls past ---------- */
const promise = 'Good cakes, brownies and desserts at prices everyone can afford, made the same way at every Brownie Bakers counter.'
function Statement() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] })
  const words = promise.split(' ')
  return (
    <section ref={ref} className="statement" aria-label="What we bake for">
      <div className="wrap">
        <p className="eyebrow eyebrow--light">Since {business.established}</p>
        <p className="statement__text">
          {words.map((w, n) => <Word key={n} w={w} n={n} total={words.length} progress={scrollYProgress} />)}
        </p>
        <div className="statement__sign">
          <img src="/brand/logo-96.webp" width="48" height="48" alt="" loading="lazy" />
          <span>Brownie Bakers, Theni district</span>
        </div>
      </div>
    </section>
  )
}
function Word({ w, n, total, progress }) {
  const start = n / total
  const opacity = useTransform(progress, [start, start + 1 / total], [0.16, 1])
  const hi = w.startsWith('everyone')
  return <><motion.span style={{ opacity }} className={hi ? 'statement__hi' : undefined}>{w}</motion.span>{' '}</>
}

/* ---------- custom cakes: a fan of real designs and three steps ---------- */
const fan = [
  { img: '/assets/gallery/photo-1.webp', alt: 'A heart-shaped photo cake ringed with red cream roses', type: 'Photo cake' },
  { img: '/assets/gallery/unicorn-2.webp', alt: 'A white unicorn cake with a gold horn and a pink and blue cream mane', type: 'Unicorn cake' },
  { img: '/assets/gallery/tiered-1.webp', alt: 'A two-tier pink first-birthday cake with a tiger, an elephant and bunting', type: 'Tiered cake' },
  { img: '/assets/gallery/barbie-3.webp', alt: 'A doll cake with a layered cream gown', type: 'Barbie cake' },
]
const steps = [
  ['Pick a design', 'Send a photo or choose a photo, Barbie, car or pinata cake.'],
  ['Tell us the details', 'Flavour, weight, the message and the day you need it.'],
  ['Collect it fresh', 'Your shop confirms the price on WhatsApp; collect at the counter.'],
]
function Custom() {
  return (
    <section className="section custom" id="custom" aria-labelledby="custom-h">
      <div className="wrap custom__grid">
        <div className="custom__fan" aria-label="Custom cakes we have made">
          {fan.map((f, n) => (
            <motion.figure key={f.img} className="custom__card" style={{ zIndex: n }}
              initial={{ opacity: 0, rotate: 0, x: 0, y: 40 }}
              whileInView={{ opacity: 1, rotate: [-10, -3, 4, 11][n], x: [-78, -26, 26, 78][n].toString() + '%', y: [20, -6, -6, 20][n] }}
              viewport={{ once: true, margin: '-15%' }}
              transition={{ duration: 1, delay: n * 0.08, ease }}>
              <Link to={`/custom-cakes?type=${encodeURIComponent(f.type)}#enquiry`}>
                <img loading="lazy" src={f.img} alt={f.alt} width="300" height="300" />
                <figcaption>{f.type}</figcaption>
              </Link>
            </motion.figure>
          ))}
        </div>
        <div className="custom__copy">
          <p className="eyebrow reveal">Custom cakes</p>
          <h2 id="custom-h" className="display reveal">Your idea, <em>in cake.</em></h2>
          <ol className="steps">
            {steps.map(([t, c], n) => (
              <li key={t} className="reveal" style={{ '--d': `${0.1 + n * 0.08}s` }}>
                <span className="steps__n">0{n + 1}</span>
                <div><h3>{t}</h3><p>{c}</p></div>
              </li>
            ))}
          </ol>
          <ul className="charges-pills reveal">
            {['photo-cake', 'barbie-cake', 'car-cake', 'pinata-cake'].map((id) => byId[id] && (
              <li key={id}>{byId[id].name.replace(' Cake', '')} <strong>+{rupees(startingPrice(byId[id]))}</strong></li>
            ))}
          </ul>
          <div className="btn-row reveal">
            <Link className="btn btn--primary" to="/custom-cakes#enquiry">Plan a custom cake<Arrow /></Link>
            <Link className="btn btn--secondary" to="/custom-cakes">See the designs</Link>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- shops ---------- */
function Shops() {
  return (
    <section className="section shops" id="shops" aria-labelledby="shops-h">
      <div className="wrap">
        <div className="head-row">
          <div className="reveal">
            <p className="eyebrow">Visit us</p>
            <h2 id="shops-h" className="display">Three shops, <em>one recipe.</em></h2>
          </div>
          <p className="lead reveal">Walk in, or send your order on WhatsApp and collect it from the counter. Pay there or by UPI.</p>
        </div>
        <div className="shops__grid">
          {branches.map((b, n) => (
            <article key={b.id} className="shop reveal" style={{ '--d': `${n * 0.08}s` }}>
              <span className="shop__n">0{n + 1}</span>
              <h3>{b.name}</h3>
              <address><MapPin size={16} aria-hidden="true" />{b.lines.join(' ').replace(/,\s*$/, '')}</address>
              <p className="shop__phones"><Phone size={16} aria-hidden="true" />{b.phones.map((p) => <a key={p} href={tel(p)}>{p}</a>)}</p>
              <div className="shop__actions">
                <a className="btn btn--primary btn--sm" href={waLink(b.whatsapp, branchHello(b))} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={17} />WhatsApp</a>
                <a className="btn btn--secondary btn--sm" href={b.mapsUrl} target="_blank" rel="noopener noreferrer">Directions</a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ---------- closing call to action ---------- */
function Closing() {
  return (
    <section className="closing-cta" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing-cta__card reveal">
          <div>
            <h2 id="close-h" className="display">Planning a <em>celebration?</em></h2>
            <p>Choose your cake from the menu, send the order on WhatsApp and collect it fresh from your nearest shop.</p>
          </div>
          <div className="btn-row">
            <Link className="btn btn--light" to={ORDER.to}>{ORDER.label}<Arrow /></Link>
            <Link className="btn btn--ghost-light" to="/menu#signature-cakes">{categoryById['signature-cakes'].label}</Link>
          </div>
          <img className="closing-cta__cake" loading="lazy" src="/brand/logo-512.png" alt="" width="220" height="220" />
        </div>
      </div>
    </section>
  )
}
