import { Link } from 'react-router-dom'
import { branches, business, tel } from '../data/locations'
import { InstagramIcon } from './icons'

export default function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="wrap footer__grid">
        <div className="footer__brand">
          <img src="/brand/logo-192.png" width="88" height="88" alt="Brownie Baker's logo" loading="lazy" />
          <p className="footer__line">Bringing affordable delights to Tamil Nadu since {business.established}.</p>
          <a className="footer__ig" href={business.instagram} target="_blank" rel="noopener noreferrer">
            <InstagramIcon size={18} /> {business.instagramHandle}
          </a>
        </div>

        <nav className="footer__col" aria-label="Footer">
          <h2 className="footer__title">Visit</h2>
          <Link to="/">Home</Link>
          <Link to="/#story">Our Story</Link>
          <Link to="/menu">Explore Menu</Link>
          <Link to="/menu?view=card">Menu card</Link>
          <Link to="/custom-cakes">Custom Cakes</Link>
          <Link to="/order">Your order</Link>
          <Link to="/pay">Pay online</Link>
        </nav>

        <div className="footer__col">
          <h2 className="footer__title">Call a branch</h2>
          {branches.map((b) => (
            <p key={b.id} className="footer__branch">
              <span>{b.name}</span>
              {b.phones.map((p) => (
                <a key={p} href={tel(p)}>{p}</a>
              ))}
            </p>
          ))}
        </div>

        <div className="footer__col">
          <h2 className="footer__title">Franchise</h2>
          <p>For franchise enquiries call <a href={tel(business.franchisePhone)}>{business.franchisePhone}</a></p>
          <h2 className="footer__title footer__title--gap">Business</h2>
          <p>GSTIN {business.gstin}</p>
          <p>{business.region}</p>
        </div>
      </div>
      <div className="wrap footer__base">
        <p>© {new Date().getFullYear()} Brownie Bakers. Estd {business.established}.</p>
        <Link to="/privacy">Privacy</Link>
      </div>
    </footer>
  )
}
