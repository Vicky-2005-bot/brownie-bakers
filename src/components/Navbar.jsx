import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { generalOrder } from '../utils/whatsapp'
import { useStore } from '../state/StoreContext'
import OrderLink from './OrderLink'
import Logo from './Logo'
import { InstagramIcon } from './icons'
import { ease } from './motion/variants'

const links = [
  { href: '/#home', label: 'Home' },
  { href: '/#story', label: 'Our Story' },
  { href: '/#menu', label: 'Menu' },
  { href: '/#gallery', label: 'Gallery' },
  { href: '/#contact', label: 'Contact' },
]

export default function Navbar({ alwaysSolid = false }) {
  const { business, features, cart } = useStore()
  const { scrollY } = useScroll()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const firstLink = useRef(null)
  const toggleRef = useRef(null)
  const solid = alwaysSolid || scrolled

  useMotionValueEvent(scrollY, 'change', (y) => {
    const next = y > 40
    setScrolled((prev) => (prev === next ? prev : next))
  })

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    firstLink.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      toggleRef.current?.focus()
    }
  }, [open])

  const orderHref = generalOrder(business.whatsappNumber, business.name)

  return (
    <>
      <motion.header
        className={`nav ${solid && !open ? 'nav--solid' : ''} ${open ? 'nav--open' : ''}`}
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease, delay: alwaysSolid ? 0 : 0.2 }}
      >
        <div className="container nav__inner">
          <Logo href="/#home" />

          <nav aria-label="Main" className="nav__links">
            <ul>
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="nav__link">{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav__actions">
            {features.onlineOrdering ? (
              <button className="cart-btn" onClick={() => cart.setOpen(true)} aria-label={`Open cart, ${cart.count} item${cart.count === 1 ? '' : 's'}`}>
                <ShoppingBag size={21} aria-hidden="true" />
                {cart.count > 0 && (
                  <motion.span key={cart.count} className="cart-btn__count" initial={{ scale: 0.4 }} animate={{ scale: 1 }}>
                    {cart.count}
                  </motion.span>
                )}
              </button>
            ) : null}
            <OrderLink href={orderHref} className="btn btn--gold btn--sm nav__cta">Order Now</OrderLink>
            <button
              ref={toggleRef}
              className="nav__toggle"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
          >
            <motion.ul
              className="drawer__links"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } }}
            >
              {[...links, { href: '/track', label: 'Track Order' }].map((l, i) => (
                <motion.li key={l.href} variants={{ hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease } } }}>
                  <a ref={i === 0 ? firstLink : undefined} href={l.href} onClick={() => setOpen(false)}>
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </motion.ul>
            <div className="drawer__foot">
              <OrderLink href={orderHref} className="btn btn--gold btn--block">Order on WhatsApp</OrderLink>
              {business.instagramUrl && (
                <a className="drawer__social" href={business.instagramUrl} target="_blank" rel="noopener noreferrer">
                  <InstagramIcon size={18} /> {business.instagramHandle}
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
