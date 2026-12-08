import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useStore } from '../state/StoreContext'
import ProductCard from './ProductCard'
import { SlideUp } from './motion/Reveal'
import { ease } from './motion/variants'

export default function ProductMenu() {
  const { categories: cats, products, features } = useStore()
  const [active, setActive] = useState('all')
  const categories = useMemo(
    () => [{ id: 'all', label: 'All' }, ...cats.filter((c) => products.some((p) => p.category === c.id))],
    [cats, products]
  )
  const list = useMemo(
    () => (active === 'all' ? products : products.filter((p) => p.category === active)),
    [active, products]
  )

  return (
    <section id="menu" className="section section--beige" aria-labelledby="menu-title">
      <div className="container">
        <SlideUp className="section-head section-head--center">
          <p className="eyebrow">The Menu</p>
          <h2 id="menu-title" className="display-2">Something for every craving</h2>
          <p className="lead">
            {features.onlineOrdering
              ? 'Add your favourites to the cart and order online, or ask us anything on WhatsApp.'
              : "Browse our bakes and send an enquiry on WhatsApp. We'll reply with today's availability and prices."}
          </p>
        </SlideUp>

        <div className="filters" role="tablist" aria-label="Filter menu by category">
          {categories.map((c) => {
            const selected = active === c.id
            return (
              <button
                key={c.id}
                role="tab"
                aria-selected={selected}
                aria-controls="menu-grid"
                className={`filter ${selected ? 'is-active' : ''}`}
                onClick={() => setActive(c.id)}
              >
                {selected && <motion.span layoutId="filter-pill" className="filter__pill" transition={{ duration: 0.4, ease }} />}
                <span className="filter__label">{c.label}</span>
              </button>
            )
          })}
        </div>

        <motion.ul id="menu-grid" className="menu-grid" layout aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            {list.map((p) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.45, ease }}
              >
                <ProductCard product={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        <p className="footnote">Items marked “Price on request” are made to order. Message us on WhatsApp for sizes and prices.</p>
      </div>
    </section>
  )
}
