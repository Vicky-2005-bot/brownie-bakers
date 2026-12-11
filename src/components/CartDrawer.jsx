import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Trash2, X } from 'lucide-react'
import { useCart } from '../lib/cart'
import { rupees } from '../lib/format'
import { Qty } from './Bits'

export default function CartDrawer() {
  const { open, setOpen, lines, subtotal, setQty, remove, gstExtra } = useCart()

  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, setOpen])

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="overlay overlay--side" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Your order"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="drawer__head">
              <h2>Your order</h2>
              <button type="button" className="sheet__close" onClick={() => setOpen(false)} aria-label="Close" autoFocus>
                <X size={22} />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="drawer__empty">
                <p>Nothing here yet.</p>
                <Link to="/menu" className="btn btn--secondary" onClick={() => setOpen(false)}>Browse the menu</Link>
              </div>
            ) : (
              <>
                <ul className="drawer__lines">
                  {lines.map((l) => (
                    <li key={l.key} className="line">
                      {l.item.image ? <img src={l.item.image} alt="" width="64" height="64" /> : <span className="line__ph" aria-hidden="true" />}
                      <div className="line__info">
                        <p className="line__name">{l.item.name}</p>
                        <p className="line__meta">{l.size ? `${l.size} · ` : ''}{rupees(l.unit)} each</p>
                        <div className="line__row">
                          <Qty value={l.qty} onChange={(q) => setQty(l.key, q)} label={`Quantity of ${l.item.name}`} />
                          <span className="line__total">{rupees(l.total)}</span>
                          <button type="button" className="icon-btn" onClick={() => remove(l.key)} aria-label={`Remove ${l.item.name}`}>
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="drawer__foot">
                  <p className="drawer__sub"><span>Subtotal</span><strong>{rupees(subtotal)}</strong></p>
                  <p className="drawer__fine">{gstExtra ? 'GST is extra on some items. ' : ''}The branch confirms the final amount on WhatsApp.</p>
                  <Link to="/order" className="btn btn--primary btn--block" onClick={() => setOpen(false)}>Review & send order</Link>
                </div>
              </>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
