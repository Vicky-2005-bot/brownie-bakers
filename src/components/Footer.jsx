import { Link } from 'react-router-dom'
import { InstagramIcon } from './icons'
import { branches, business, tel } from '../data/locations'
import { waLink, branchHello } from '../lib/whatsapp'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__top">
          <div className="footer__brand">
            <Link className="nav__logo" to="/">
              <img src="/brand/logo-96.webp" width="40" height="40" alt="" />
              <span>Brownie Bakers</span>
            </Link>
            <p>Cakes, brownies and desserts from three shops in Theni district, baking since {business.established}.</p>
            <a className="footer__social" href={business.instagram} target="_blank" rel="noopener noreferrer">
              <InstagramIcon size={18} /> {business.instagramHandle}
            </a>
          </div>
          <div>
            <h3>Order</h3>
            <ul className="footer__list">
              <li><Link to="/menu">Full menu</Link></li>
              <li><Link to="/menu#signature-cakes">Signature cakes</Link></li>
              <li><Link to="/custom-cakes">Custom cakes</Link></li>
              <li><Link to="/order">Your order</Link></li>
              <li><Link to="/pay">Pay online</Link></li>
            </ul>
          </div>
          <div className="footer__shops">
            <h3>Shops</h3>
            {branches.map((b) => (
              <div key={b.id} className="footer__shop">
                <strong>{b.name}</strong>
                <span>{b.lines.slice(0, 2).join(' ').replace(/,$/, '')}</span>
                <span className="footer__phones">{b.phones.map((p) => <a key={p} href={tel(p)}>{p}</a>)}</span>
              </div>
            ))}
          </div>
          <div>
            <h3>WhatsApp</h3>
            <ul className="footer__list">
              {branches.map((b) => (
                <li key={b.id}><a href={waLink(b.whatsapp, branchHello(b))} target="_blank" rel="noopener noreferrer">Message {b.name.replace('Bodinayakkanur', 'Bodi')}</a></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer__legal">
          <p>© {year} Brownie Bakers, {business.region}</p>
          <nav aria-label="Legal">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms and refunds</Link>
          </nav>
        </div>
      </div>
      <p className="footer__mark" aria-hidden="true">Brownie <em>Bakers</em></p>
    </footer>
  )
}
