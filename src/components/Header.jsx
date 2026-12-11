import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '../lib/cart'
import { ORDER } from '../lib/primary'
import { branches, tel } from '../data/locations'
import { menu, startingPrice } from '../data/menu'
import { rupees } from '../lib/format'
import Arrow from './Arrow'

const signatureFrom = Math.min(...menu.filter((i) => i.category === 'signature-cakes').map(startingPrice))
const links = [
  { to: '/menu', label: 'Menu', note: 'full list' },
  { to: '/#signature', label: 'Signature cakes', note: `from ${rupees(signatureFrom)}` },
  { to: '/custom-cakes', label: 'Custom cakes', note: 'your design' },
  { to: '/#shops', label: 'Our shops', note: '3 in Theni' },
  { to: '/pay', label: 'Pay online', note: 'UPI' },
]

/** Fixed bar at the top of every page: logo, page links, cart and the main action. On phones the
 *  links move into a full sheet opened by the round toggle. */
export default function Header() {
  const { count, setOpen } = useCart()
  const { pathname, hash } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [menu, setMenu] = useState(false)

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  // close the phone sheet on navigation; lock the page while it is open
  useEffect(() => setMenu(false), [pathname, hash])
  useEffect(() => {
    document.body.classList.toggle('nav-locked', menu)
    document.documentElement.classList.toggle('nav-open', menu)
    if (menu) window.__lenis?.stop(); else window.__lenis?.start()
    const esc = (e) => e.key === 'Escape' && setMenu(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [menu])

  const current = (to) => (to === pathname ? 'page' : undefined)

  return (
    <>
      <header className={`nav ${scrolled ? 'is-scrolled' : ''} ${pathname !== '/' ? 'is-solid' : ''}`}>
        <div className="wrap nav__bar">
          <a className="skip-link" href="#top">Skip to content</a>
          <Link className="nav__logo" to="/" aria-label="Brownie Bakers, home">
            <img src="/brand/logo-96.webp" srcSet="/brand/logo-96.webp 1x, /brand/logo-192.webp 2x" width="40" height="40" alt="" />
            <span>Brownie Bakers</span>
          </Link>
          <nav className="nav__links" aria-label="Main">
            {links.map((l) => (
              <Link key={l.to} className="nav__link" to={l.to} aria-current={current(l.to)}>{l.label}</Link>
            ))}
          </nav>
          <div className="nav__actions">
            <button type="button" className="nav__cart" onClick={() => setOpen(true)} aria-label={`Your order, ${count} item${count === 1 ? '' : 's'}`}>
              <ShoppingBag size={20} strokeWidth={1.8} aria-hidden="true" />
              {count > 0 && <span className="nav__count">{count}</span>}
            </button>
            <Link className="btn btn--primary nav__order" to={ORDER.to}>{ORDER.label}<Arrow /></Link>
            <button className="nav__toggle" type="button" aria-expanded={menu} aria-controls="nav-sheet" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu((m) => !m)}>
              <span aria-hidden="true"><span /><span /></span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <motion.div id="nav-sheet" className="nav-sheet" initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ clipPath: 'inset(0 0 100% 0)' }} transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}>
            <nav className="nav-sheet__links" aria-label="Main">
              {links.map((l, i) => (
                <motion.div key={l.to} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
                  <Link to={l.to} aria-current={current(l.to)} onClick={() => setMenu(false)}>{l.label} <small aria-hidden="true">{l.note}</small></Link>
                </motion.div>
              ))}
            </nav>
            <div className="nav-sheet__foot">
              <Link className="btn btn--primary btn--block" to={ORDER.to} onClick={() => setMenu(false)}>{ORDER.label}<Arrow /></Link>
              <p>Call {branches.map((b, i) => <span key={b.id}>{i ? ' · ' : ''}{b.name.replace('Bodinayakkanur', 'Bodi')} <a href={tel(b.phones[0])}>{b.phones[0]}</a></span>)}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
