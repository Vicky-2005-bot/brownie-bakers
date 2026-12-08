import { useStore } from '../state/StoreContext'
import Logo from './Logo'
import { InstagramIcon } from './icons'

const nav = [
  { href: '/#home', label: 'Home' },
  { href: '/#story', label: 'Our Story' },
  { href: '/#menu', label: 'Menu' },
  { href: '/#contact', label: 'Contact' },
  { href: '/track', label: 'Track your order' },
]
const legal = [
  { href: '/legal/terms', label: 'Terms & Conditions' },
  { href: '/legal/privacy', label: 'Privacy Policy' },
  { href: '/legal/refunds', label: 'Refunds & Cancellations' },
  { href: '/legal/shipping', label: 'Pickup & Delivery' },
]

export default function Footer() {
  const { business } = useStore()
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          <Logo light size={64} href="/#home" />
          <p>{business.description}</p>
          {business.instagramUrl && (
            <a className="footer__social" href={business.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`${business.name} on Instagram`}>
              <InstagramIcon size={20} />
            </a>
          )}
        </div>

        <nav aria-label="Footer">
          <h3 className="footer__h">Explore</h3>
          <ul>{nav.map((n) => <li key={n.href}><a href={n.href}>{n.label}</a></li>)}</ul>
        </nav>

        <div>
          <h3 className="footer__h">Branches</h3>
          <ul>
            {business.branches.map((b) => (
              <li key={b.id}>
                {b.phone ? <a href={`tel:${b.phone.replace(/[^\d+]/g, '')}`}>{b.name}: {b.phone}</a> : <span>{b.name}</span>}
              </li>
            ))}
          </ul>
        </div>

        <nav aria-label="Legal">
          <h3 className="footer__h">Policies</h3>
          <ul>{legal.map((n) => <li key={n.href}><a href={n.href}>{n.label}</a></li>)}</ul>
        </nav>
      </div>
      <div className="container footer__base">
        <p>© {new Date().getFullYear()} {business.legalName || business.name}. All rights reserved.{business.gstin ? ` GSTIN ${business.gstin}` : ''}</p>
        <p>{business.region}</p>
      </div>
    </footer>
  )
}
