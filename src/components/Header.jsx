import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu as MenuIcon, ShoppingBag, X } from 'lucide-react'
import { useCart } from '../lib/cart'
import { business } from '../data/locations'
import { InstagramIcon } from './icons'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/#story', label: 'Our Story' },
  { to: '/menu', label: 'Explore Menu' },
  { to: '/custom-cakes', label: 'Custom Cakes' },
  { to: '/#locations', label: 'Our Locations' },
  { to: '/pay', label: 'Pay Online' },
  { to: '/#contact', label: 'Contact' },
]

export default function Header() {
  const { count, setOpen } = useCart()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => setMenuOpen(false), [pathname, hash])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    if (menuOpen) document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <header className={`header ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="header__inner wrap">
        <Link to="/" className="brand" aria-label="Brownie Bakers, home">
          <img src="/brand/logo-96.png" srcSet="/brand/logo-96.png 1x, /brand/logo-192.png 2x" width="46" height="46" alt="" />
          <span className="brand__name">Brownie Bakers</span>
        </Link>

        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.label} to={l.to} end={l.end} className={({ isActive }) => (isActive && !l.to.includes('#') ? 'is-active' : '')}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="header__actions">
          <button type="button" className="cart-btn" onClick={() => setOpen(true)} aria-label={`Open your order, ${count} item${count === 1 ? '' : 's'}`}>
            <ShoppingBag size={20} strokeWidth={1.8} />
            {count > 0 && <span className="cart-btn__count">{count}</span>}
          </button>
          <Link to="/order" className="btn btn--accent btn--sm header__cta">Order Now</Link>
          <button type="button" className="burger" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
            <MenuIcon size={24} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.45, ease: [0.65, 0, 0.35, 1] }}
          >
            <div className="mobile-nav__top wrap">
              <span className="brand__name">Brownie Bakers</span>
              <button type="button" className="burger" onClick={() => setMenuOpen(false)} aria-label="Close menu" autoFocus>
                <X size={26} strokeWidth={1.8} />
              </button>
            </div>
            <nav className="mobile-nav__links wrap" aria-label="Main">
              {links.map((l, i) => (
                <motion.div key={l.label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.05 }}>
                  <Link to={l.to}>{l.label}</Link>
                </motion.div>
              ))}
              <Link to="/order" className="btn btn--accent mobile-nav__cta">Order Now</Link>
            </nav>
            <a className="mobile-nav__ig wrap" href={business.instagram} target="_blank" rel="noopener noreferrer">
              <InstagramIcon size={18} /> {business.instagramHandle}
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
