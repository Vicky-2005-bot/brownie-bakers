import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useCart } from '../lib/cart'
import { canAddToCart } from '../data/menu'
import { categoryById } from '../data/categories'
import { gstNote, priceLabel, rupees } from '../lib/format'
import { Qty, SizePicker } from './Bits'
import { DietMark } from './icons'

/** Product detail view: photo, sizes, quantity, add to order (or enquire for custom work). */
export default function ProductSheet({ item, onClose }) {
  return (
    <AnimatePresence>
      {item && <Sheet key={item.id} item={item} onClose={onClose} />}
    </AnimatePresence>
  )
}

function Sheet({ item, onClose }) {
  const { add } = useCart()
  const sizes = item.pricing.type === 'sizes' || (item.pricing.type === 'addon' && item.pricing.sizes) ? item.pricing.sizes : null
  const [size, setSize] = useState(sizes ? sizes[0].label : null)
  const [qty, setQty] = useState(1)
  const closeRef = useRef(null)
  const cat = categoryById[item.category]
  const unit = item.pricing.type === 'fixed' ? item.pricing.price : item.pricing.type === 'sizes' ? sizes.find((s) => s.label === size).price : null

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 30, opacity: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="sheet__close" onClick={onClose} aria-label="Close">
          <X size={22} />
        </button>
        <div className="sheet__photo">
          {item.image ? <img src={item.image} alt={item.name} /> : <span className="pcard__nophoto">Photo coming soon</span>}
        </div>
        <div className="sheet__body">
          <p className="eyebrow">{cat.label}</p>
          <h2 id="sheet-title" className="sheet__title"><DietMark diet={item.diet} /> {item.name}</h2>
          {item.description && <p className="sheet__desc">{item.description}</p>}

          {sizes && (sizes.length > 1 || item.pricing.type === 'addon') ? (
            <>
              <p className="sheet__label">{item.pricing.type === 'addon' ? 'Extra charge by cake weight' : 'Choose a size'}</p>
              <SizePicker sizes={sizes} value={size} onChange={setSize} name={item.name} addon={item.pricing.type === 'addon'} />
            </>
          ) : (
            <p className="sheet__price">
              {sizes ? <><span className="pcard__unit">{sizes[0].label}</span> {rupees(sizes[0].price)}</> : priceLabel(item)}
            </p>
          )}
          {item.pricing.type === 'addon' && <p className="sheet__fine">This is an extra charge added to the price of the cake you choose.</p>}
          {item.pricing.type === 'from' && <p className="sheet__fine">Starting price. The branch quotes the final price for your design.</p>}

          <p className="sheet__fine">{gstNote(item)}</p>
          {item.note && <p className="sheet__fine sheet__fine--note">{item.note}</p>}

          {!item.available && !item.enquiry ? (
            <p className="sheet__buy"><span className="soldout">Sold out today</span> Please check again tomorrow or ask the branch on WhatsApp.</p>
          ) : canAddToCart(item) ? (
            <div className="sheet__buy">
              <Qty value={qty} onChange={setQty} label={`Quantity of ${item.name}`} />
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => {
                  add(item.id, size, qty)
                  onClose()
                }}
              >
                Add to order · {rupees(unit * qty)}
              </button>
            </div>
          ) : (
            <div className="sheet__buy">
              <Link to={`/custom-cakes?type=${encodeURIComponent(item.name)}#enquiry`} className="btn btn--primary" onClick={onClose}>
                Send a cake enquiry
              </Link>
            </div>
          )}
          <p className="sheet__src">From page {item.page} of our menu card.</p>
        </div>
      </motion.div>
    </motion.div>
  )
}
