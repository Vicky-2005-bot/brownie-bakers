import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, MapPin, Phone } from 'lucide-react'
import { byId, signatureIds } from '../data/menu'
import { categoryById, exploreTiles } from '../data/categories'
import { branches, business, tel } from '../data/locations'
import { waLink, branchHello } from '../lib/whatsapp'
import useSeo from '../lib/useSeo'
import ProductCard from '../components/ProductCard'
import ProductSheet from '../components/ProductSheet'
import { Reveal } from '../components/Bits'
import { Arrow, Sprig, Star, Underline } from '../components/Doodles'
import { WhatsAppIcon } from '../components/icons'

export default function Home() {
  const [open, setOpen] = useState(null)
  useSeo({
    title: 'Brownie Bakers | Cakes, Brownies & Desserts in Bodi, Chinnamanur & Cumbum',
    description:
      'Brownie Bakers, Theni district since 2021: signature cakes, brownies, desserts, pizzas and burgers. See the full menu with prices and order on WhatsApp from Bodinayakkanur, Chinnamanur or Cumbum.',
    path: '/',
  })

  return (
    <>
      <Hero />
      <Signature onOpen={setOpen} />
      <Story />
      <Explore />
      <CustomShowcase />
      <Locations />
      <ProductSheet item={open} onClose={() => setOpen(null)} />
    </>
  )
}

function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yBack = useTransform(scrollYProgress, [0, 1], [0, 90])
  const yFront = useTransform(scrollYProgress, [0, 1], [0, -60])
  const spin = useTransform(scrollYProgress, [0, 1], [-8, 40])

  return (
    <section className="hero" ref={ref}>
      <div className="wrap hero__grid">
        <div className="hero__copy">
          <p className="hand hero__towns">Bodi · Chinnamanur · Cumbum</p>
          <h1 className="hero__title">
            Made to be <span className="hl">remembered<Underline /></span>.
          </h1>
          <p className="hero__lead">
            Cakes, brownies, desserts, pizzas and more from Brownie Bakers, baking in Theni district since {business.established}.
            Every price on this site comes straight from our menu card.
          </p>
          <div className="hero__ctas">
            <Link to="/menu" className="btn btn--accent">Explore Menu <ArrowRight size={18} /></Link>
            <Link to="/order" className="btn btn--outline">Order Now</Link>
          </div>
        </div>

        <div className="hero__art" aria-label="Cakes from the Brownie Bakers menu">
          <motion.figure className="print print--a" style={{ y: yBack }}>
            <img src="/assets/products/24k-gold-cake.webp" alt="24K Gold Cake" width="328" height="332" fetchpriority="high" />
            <figcaption className="hand">24K Gold Cake</figcaption>
          </motion.figure>
          <motion.figure className="print print--b" style={{ y: yFront }}>
            <img src="/assets/products/biscoff-cake.webp" alt="A slice of Biscoff Cake" width="400" height="267" />
            <figcaption className="hand">Biscoff Cake</figcaption>
          </motion.figure>
          <motion.figure className="print print--c" style={{ y: yBack }}>
            <img src="/assets/products/brownie-truffle-cake.webp" alt="Brownie Truffle" width="400" height="267" />
            <figcaption className="hand">Brownie Truffle</figcaption>
          </motion.figure>
          <motion.div className="stamp" style={{ rotate: spin }} aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <defs><path id="ring" d="M60 60m-44 0a44 44 0 1 1 88 0a44 44 0 1 1-88 0" /></defs>
              <text><textPath href="#ring">BROWNIE BAKERS · THENI · ESTD 2021 ·</textPath></text>
            </svg>
            <span>2021</span>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

function Signature({ onOpen }) {
  const items = signatureIds.map((id) => byId[id])
  return (
    <section className="section signature" aria-labelledby="sig-title">
      <div className="wrap">
        <Reveal className="section__head">
          <p className="eyebrow">Signature collection</p>
          <h2 id="sig-title" className="h2">The cakes on the first page of our menu</h2>
          <Link to="/menu#signature-cakes" className="text-link">All signature cakes <ArrowRight size={16} /></Link>
        </Reveal>
        <div className="signature__grid">
          {items.map((item, i) => (
            <Reveal key={item.id} delay={i * 0.06} className={i === 0 ? 'signature__lead' : ''}>
              <ProductCard item={item} onOpen={onOpen} feature={i === 0} />
            </Reveal>
          ))}
          <Arrow className="signature__arrow" />
          <p className="hand signature__note">pick ½ kg or 1 kg,<br />the price changes with it</p>
        </div>
      </div>
    </section>
  )
}

function Story() {
  return (
    <section className="story" id="story" aria-labelledby="story-title">
      <div className="wrap story__grid">
        <Reveal className="story__year">
          <span className="story__since">since</span>
          <span className="story__num">2021</span>
          <img src="/brand/logo-192.png" width="120" height="120" alt="Brownie Baker's logo" loading="lazy" />
        </Reveal>
        <div className="story__text">
          <Reveal>
            <p className="eyebrow eyebrow--light">Our story</p>
            <h2 id="story-title" className="h2 h2--light">Bringing affordable delights to Tamil Nadu</h2>
            <p className="story__lead">
              Brownie Bakers opened in {business.established} and now bakes from three outlets in Theni district:
              Bodinayakkanur, Chinnamanur and Cumbum. Cakes and brownies sit next to pizzas, burgers,
              sandwiches and shakes, so there is something on the counter for every visit.
            </p>
          </Reveal>
          <div className="story__pair">
            <Reveal as="blockquote" className="story__quote" delay={0.05}>
              <p className="story__label">Our vision</p>
              <p>{business.vision}</p>
            </Reveal>
            <Reveal as="blockquote" className="story__quote" delay={0.12}>
              <p className="story__label">Our mission</p>
              <p>{business.mission}</p>
            </Reveal>
          </div>
        </div>
        <Sprig className="story__sprig" />
      </div>
    </section>
  )
}

function Explore() {
  return (
    <section className="section explore" aria-labelledby="explore-title">
      <div className="wrap">
        <Reveal className="section__head">
          <p className="eyebrow">Explore the menu</p>
          <h2 id="explore-title" className="h2">What are you in the mood for?</h2>
        </Reveal>
        <ul className="tiles">
          {exploreTiles.map((t, i) => {
            const cover = categoryById[t.to].cover
            return (
              <Reveal as="li" key={t.label} delay={(i % 4) * 0.05} className={`tile ${cover ? '' : 'tile--type'}`}>
                <Link to={`/menu#${t.to}`}>
                  {cover && <img src={cover} alt="" loading="lazy" width="300" height="300" />}
                  <span className="tile__label">{t.label}</span>
                  {!cover && <Star className="tile__star" />}
                </Link>
              </Reveal>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

const showcase = [
  { label: 'Photo cakes', img: '/assets/gallery/photo-1.webp', tilt: -3 },
  { label: 'Barbie cakes', img: '/assets/gallery/barbie-1.webp', tilt: 2 },
  { label: 'Cartoon cakes', img: '/assets/gallery/cartoon-1.webp', tilt: -1.5 },
  { label: 'Unicorn cakes', img: '/assets/gallery/unicorn-1.webp', tilt: 3 },
  { label: 'Tiered cakes', img: '/assets/gallery/tiered-1.webp', tilt: -2.5 },
  { label: 'Pinata cakes', img: '/assets/gallery/pinata-1.webp', tilt: 1.5 },
  { label: 'Fondant cakes', img: '/assets/products/fondant-toys.webp', tilt: -2 },
  { label: 'Bento cakes', img: '/assets/products/bento-cake.webp', tilt: 2.5 },
]

function CustomShowcase() {
  return (
    <section className="section board" aria-labelledby="custom-title">
      <div className="wrap">
        <Reveal className="section__head section__head--split">
          <div>
            <p className="eyebrow">Custom cakes</p>
            <h2 id="custom-title" className="h2">Birthdays, anniversaries, the little ones' big day</h2>
          </div>
          <p className="section__aside">
            Choose a design from our menu card or send us your own picture. We reply on WhatsApp with the price for your cake.
          </p>
        </Reveal>
        <ul className="pins">
          {showcase.map((s, i) => (
            <Reveal as="li" key={s.label} delay={(i % 4) * 0.06} className="pin" style={{ '--tilt': `${s.tilt}deg` }}>
              <Link to={`/custom-cakes?type=${encodeURIComponent(s.label.replace(/s$/, ''))}#enquiry`}>
                <span className="pin__tape" aria-hidden="true" />
                <img src={s.img} alt={s.label} loading="lazy" width="280" height="280" />
                <span className="hand pin__cap">{s.label}</span>
              </Link>
            </Reveal>
          ))}
        </ul>
        <div className="board__cta">
          <Link to="/custom-cakes" className="btn btn--accent">Plan a custom cake</Link>
          <Link to="/menu#custom-cakes" className="text-link">See design charges <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  )
}

function Locations() {
  return (
    <section className="section locations" id="locations" aria-labelledby="loc-title">
      <div className="wrap">
        <Reveal className="section__head">
          <p className="eyebrow">Our locations</p>
          <h2 id="loc-title" className="h2">Three counters in Theni district</h2>
        </Reveal>
        <div className="branches">
          {branches.map((b, i) => (
            <Reveal key={b.id} delay={i * 0.08} as="article" className="branch">
              <p className="branch__no">0{i + 1}</p>
              <h3 className="branch__name">{b.name}</h3>
              <address className="branch__addr">
                {b.lines.map((l) => <span key={l}>{l}</span>)}
              </address>
              <p className="branch__phones">
                {b.phones.map((p) => (
                  <a key={p} href={tel(p)}><Phone size={15} /> {p}</a>
                ))}
              </p>
              <div className="branch__actions">
                <a className="btn btn--outline btn--sm" href={b.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <MapPin size={16} /> Directions
                </a>
                <a className="btn btn--ghost btn--sm" href={waLink(b.whatsapp, branchHello(b))} target="_blank" rel="noopener noreferrer">
                  <WhatsAppIcon size={16} /> WhatsApp
                </a>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
