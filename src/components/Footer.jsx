import { Link } from 'react-router-dom'
import { branches, business, tel } from '../data/locations'
import { ORDER } from '../lib/primary'
import Arrow from './Arrow'

/* footer.closing footer--visit (taste kit): the close in type, then the three shops set large, the
   nav row and the legal row. No opening hours: the menu card prints none. */
export default function Footer() {
  return (
    <footer className="footer closing footer--visit" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head">
            <h2 id="close-h">{ORDER.label}</h2>
            <p className="t-lead">Pick a cake on the menu and send the order to your nearest shop on WhatsApp.</p>
          </div>
          <div className="btn-row"><Link className="btn btn--primary" to={ORDER.to}>{ORDER.label}<Arrow /></Link></div>
          <p className="close__word" aria-hidden="true">Brownie Bakers</p>
        </div>
        <div className="closing__links">
          <div className="grid">
            {branches.map((b) => (
              <div key={b.id} className="span-4 stack-4">
                <address className="footer__address">{b.name}</address>
                <p className="t-small muted">{b.lines.slice(0, 2).join(' ').replace(/,$/, '')}</p>
                <p className="footer__phones">
                  {b.phones.map((p) => <a key={p} className="link" href={tel(p)}>{p}</a>)}
                </p>
              </div>
            ))}
          </div>
          <nav className="footer__nav" aria-label="Footer">
            <Link to="/menu">Menu</Link>
            <Link to="/custom-cakes">Custom cakes</Link>
            <Link to="/order">Your order</Link>
            <Link to="/pay">Pay online</Link>
            <a href={business.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
          </nav>
          <div className="footer__legal">
            <span>&copy; {new Date().getFullYear()} Brownie Bakers, Theni district</span>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms and refunds</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
