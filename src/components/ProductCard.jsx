import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { canAddToCart } from '../data/menu'
import { priceLabel, rupees } from '../lib/format'
import { SizePicker } from './Bits'
import { DietMark } from './icons'

/**
 * Photo card for cakes. Picking ½ kg or 1 kg updates the price straight away.
 * Custom work (enquiry: true) links to the custom cake form instead of the cart.
 */
export default function ProductCard({ item, onOpen, feature = false }) {
  const { add } = useCart()
  const sizes = item.pricing.type === 'sizes' ? item.pricing.sizes : null
  const [size, setSize] = useState(sizes ? sizes[0].label : null)
  const current = sizes ? sizes.find((s) => s.label === size).price : null

  return (
    <article className={`pcard ${feature ? 'pcard--feature' : ''}`}>
      <button type="button" className="pcard__photo" onClick={() => onOpen(item)} aria-label={`View ${item.name}`}>
        {item.image ? (
          <img loading="lazy" src={item.image} alt={item.name} width="400" height="400" />
        ) : (
          <span className="pcard__nophoto">Photo coming soon</span>
        )}
        {item.badge && <span className="pcard__badge">{item.badge}</span>}
      </button>

      <div className="pcard__body">
        <h3 className="pcard__name">
          <DietMark diet={item.diet} />
          <button type="button" onClick={() => onOpen(item)}>{item.name}</button>
        </h3>

        {sizes && sizes.length > 1 && !item.enquiry ? (
          <SizePicker sizes={sizes} value={size} onChange={setSize} name={item.name} />
        ) : (
          <p className="pcard__price">
            {sizes && sizes.length === 1 && <span className="pcard__unit">{sizes[0].label}</span>}
            {item.enquiry && item.pricing.type === 'sizes' ? priceLabel(item) : sizes ? rupees(sizes[0].price) : priceLabel(item)}
            {item.pricing.type === 'addon' && <span className="pcard__unit"> added to the cake price</span>}
          </p>
        )}

        <div className="pcard__actions">
          {!item.available && !item.enquiry ? (
            <span className="soldout">Sold out today</span>
          ) : canAddToCart(item) ? (
            <button type="button" className="btn btn--primary btn--sm" onClick={() => add(item.id, size)}>
              Add{current ? ` · ${rupees(current)}` : ''}
            </button>
          ) : (
            <Link to={`/custom-cakes?type=${encodeURIComponent(item.name)}#enquiry`} className="btn btn--secondary btn--sm">
              Enquire
            </Link>
          )}
          <button type="button" className="link-btn" onClick={() => onOpen(item)}>View product</button>
        </div>
      </div>
    </article>
  )
}
