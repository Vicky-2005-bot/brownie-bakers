import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, Check, Plus } from 'lucide-react'
import SmartImage from './SmartImage'
import OrderLink from './OrderLink'
import { productEnquiry } from '../utils/whatsapp'
import { isDev, isDemo } from '../config/site'
import { useStore } from '../state/StoreContext'
import { rupees } from '../lib/api'
import { WhatsAppIcon } from './icons'

export default function ProductCard({ product, variant = 'grid' }) {
  const { business, canBuy, cart } = useStore()
  const [added, setAdded] = useState(false)
  const buyable = canBuy(product)
  const soldOut = !product.available

  const addToCart = () => {
    cart.add(product.id)
    setAdded(true)
    setTimeout(() => setAdded(false), 1400)
  }

  return (
    <motion.article className={`pcard pcard--${variant}`} whileHover={{ y: -6 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}>
      <div className="pcard__media">
        <SmartImage
          src={product.image}
          alt={product.name}
          label={product.name}
          width={900}
          height={1125}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 85vw"
        />
        {soldOut && <span className="pcard__badge">Sold out today</span>}
        {isDev && !product.verified && <span className="pcard__flag">Placeholder: confirm</span>}
      </div>
      <div className="pcard__body">
        <h3 className="pcard__name">{product.name}</h3>
        <p className="pcard__desc">{product.description}</p>
        <div className="pcard__foot">
          <span className="pcard__price">{product.pricePaise != null ? rupees(product.pricePaise) : 'Price on request'}{isDemo && product.pricePaise != null && <small className="pcard__sample"> sample</small>}</span>
          {buyable ? (
            <motion.button type="button" className="btn btn--dark btn--sm" onClick={addToCart} whileTap={{ scale: 0.96 }} aria-label={`Add ${product.name} to cart`}>
              {added ? <Check size={16} aria-hidden="true" /> : <Plus size={16} aria-hidden="true" />}
              {added ? 'Added' : 'Add'}
            </motion.button>
          ) : (
            <OrderLink
              href={productEnquiry(product.name, business.whatsappNumber, business.name)}
              className="btn btn--dark btn--sm"
              ariaLabel={`Ask about ${product.name} on WhatsApp`}
              icon={variant === 'grid' ? <WhatsAppIcon size={16} /> : null}
            >
              {variant === 'grid' ? 'Enquire' : 'Order'}
              {variant !== 'grid' && <ArrowUpRight size={16} aria-hidden="true" />}
            </OrderLink>
          )}
        </div>
      </div>
    </motion.article>
  )
}
