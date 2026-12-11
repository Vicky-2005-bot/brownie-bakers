import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { categoryById } from '../data/categories'
import { menu, startingPrice } from '../data/menu'
import { rupees } from '../lib/format'
import { ORDER } from '../lib/primary'

/* nav-split (taste kit): three words left, the logo on the centre line, the cart and the main action
   right. system.js wires the phone sheet, Esc and aria-expanded once, after the first render, so the
   toggle's icon is set as HTML that React leaves alone. */
const menuCards = ['signature-cakes', 'chocolate-cakes', 'fresh-cream-cakes', 'brownies']
const fromPrice = (cat) => Math.min(...menu.filter((i) => i.category === cat).map(startingPrice))
const cross = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4L4 14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
const bars = '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 5h14M2 13h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'

/* system.js opens the sheet on its own click listener; if that listener has not run (the kit not
   loaded yet), this does the same, so the button always says its state. */
function toggleFallback(btn) {
  if (btn.getAttribute('aria-expanded') !== btn.dataset.was) return
  const nav = btn.closest('.nav')
  const open = !nav.classList.contains('is-open')
  nav.classList.toggle('is-open', open)
  document.body.classList.toggle('nav-locked', open)
  btn.setAttribute('aria-expanded', String(open))
  btn.innerHTML = open ? cross : bars
}

export default function Header() {
  const { count, setOpen } = useCart()
  const { pathname } = useLocation()
  const here = (p) => (pathname === p ? 'page' : undefined)
  // the menu panel's photographs load the first time the Menu word is hovered or focused, not with the page
  const [warm, setWarm] = useState(false)
  const warmUp = () => setWarm(true)

  return (
    <header className="nav nav--split">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">Skip to content</a>
        <nav className="nav__links" aria-label="Main">
          <div className="nav__item" onMouseEnter={warmUp} onFocus={warmUp}>
            <Link className="nav__link" to="/menu" aria-current={here('/menu')}>Menu</Link>
            <div className="nav__menu">
              <div className="wrap grid">
                {menuCards.map((id) => {
                  const c = categoryById[id]
                  return (
                    <Link key={id} className="menu-card span-3" to={`/menu#${id}`}>
                      <div className="panel">{warm && <img className="frame__img" src={c.cover} alt="" width="282" height="212" />}</div>
                      <span className="t-card">{c.label}</span>
                      <span className="t-small muted">From {rupees(fromPrice(id))}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
          <div className="nav__item"><Link className="nav__link" to="/custom-cakes" aria-current={here('/custom-cakes')}>Custom cakes</Link></div>
          <div className="nav__item"><Link className="nav__link" to="/#visit">Shops</Link></div>
        </nav>
        <Link className="nav__logo" to="/" aria-label="Brownie Bakers, home">
          <img src="/brand/logo-96.webp" srcSet="/brand/logo-96.webp 1x, /brand/logo-192.webp 2x" width="32" height="32" alt="" />
          <span>Brownie Bakers</span>
        </Link>
        <div className="nav__actions">
          <button type="button" className="nav__link nav__cart" onClick={() => setOpen(true)} aria-label={`Your order, ${count} item${count === 1 ? '' : 's'}`}>
            Your order{count > 0 && <span className="nav__count">{count}</span>}
          </button>
          <Link className="btn btn--primary" to={ORDER.to}>{ORDER.label}</Link>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu" dangerouslySetInnerHTML={{ __html: bars }}
          onClickCapture={(e) => { e.currentTarget.dataset.was = e.currentTarget.getAttribute('aria-expanded') }}
          onClick={(e) => toggleFallback(e.currentTarget)} />
      </div>
    </header>
  )
}
