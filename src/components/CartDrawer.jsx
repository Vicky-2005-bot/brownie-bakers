import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useStore } from '../state/StoreContext'
import { rupees } from '../lib/api'
import SmartImage from './SmartImage'
import { ease } from './motion/variants'

export default function CartDrawer() {
  const { cart, ordering } = useStore()
  const closeRef = useRef(null)

  useEffect(() => {
    if (!cart.open) return
    const onKey = (e) => e.key === 'Escape' && cart.setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [cart.open]) // eslint-disable-line react-hooks/exhaustive-deps

  const belowMin = ordering.minOrderPaise > 0 && cart.subtotalPaise < ordering.minOrderPaise

  return (
    <AnimatePresence>
      {cart.open && (
        <motion.div className="cart-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && cart.setOpen(false)}>
          <motion.aside
            className="cart"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.45, ease }}
          >
            <header className="cart__head">
              <h2 id="cart-title">Your cart</h2>
              <button ref={closeRef} className="icon-btn" onClick={() => cart.setOpen(false)} aria-label="Close cart"><X size={20} /></button>
            </header>

            {cart.lines.length === 0 ? (
              <div className="cart__empty">
                <ShoppingBag size={40} aria-hidden="true" />
                <p>Your cart is empty.</p>
                <a href="/#menu" className="btn btn--dark" onClick={() => cart.setOpen(false)}>Browse the menu</a>
              </div>
            ) : (
              <>
                <ul className="cart__lines">
                  {cart.lines.map((l) => (
                    <li key={l.id} className="cart-line">
                      <div className="cart-line__img"><SmartImage src={l.product.image} alt="" width={120} height={120} /></div>
                      <div className="cart-line__info">
                        <p className="cart-line__name">{l.product.name}</p>
                        <p className="cart-line__price">{rupees(l.product.pricePaise)} each</p>
                        <div className="qty" role="group" aria-label={`Quantity of ${l.product.name}`}>
                          <button onClick={() => cart.setQty(l.id, l.qty - 1)} aria-label="Decrease quantity">{l.qty === 1 ? <Trash2 size={15} /> : <Minus size={15} />}</button>
                          <span aria-live="polite">{l.qty}</span>
                          <button onClick={() => cart.setQty(l.id, l.qty + 1)} aria-label="Increase quantity" disabled={l.qty >= ordering.maxQtyPerItem}><Plus size={15} /></button>
                        </div>
                      </div>
                      <p className="cart-line__total">{rupees(l.product.pricePaise * l.qty)}</p>
                    </li>
                  ))}
                </ul>
                <footer className="cart__foot">
                  <div className="cart__sum"><span>Subtotal</span><strong>{rupees(cart.subtotalPaise)}</strong></div>
                  {belowMin && <p className="form-error">Minimum order is {rupees(ordering.minOrderPaise)}.</p>}
                  <Link to="/checkout" className={`btn btn--gold btn--block btn--lg ${belowMin ? 'is-disabled' : ''}`} aria-disabled={belowMin} onClick={(e) => (belowMin ? e.preventDefault() : cart.setOpen(false))}>
                    Checkout
                  </Link>
                </footer>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
