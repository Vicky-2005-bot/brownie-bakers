import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'

/** The printed menu card, page by page, as images (no PDF download). */
export const cardPages = [
  'Cover',
  'About us',
  'Signature cakes',
  'Signature & nuts cakes',
  'Chocolate & special flavour cakes',
  'Fresh cream cakes',
  'Custom cakes',
  'Desserts & drinks',
  'Pasta',
  'Burgers',
  'Veg pizzas',
  'Non-veg pizzas',
  'Veg sandwiches',
  'Non-veg sandwiches',
  'Fries',
  'Photo cakes',
  'Barbie cakes',
  'Tiered cakes',
  'Unicorn cakes',
  'Cartoon cakes',
  'Cartoon cakes',
  'Cartoon cakes',
  'Pinata cakes',
  'Our branches',
  'Our branches',
].map((label, i) => {
  const n = String(i + 1).padStart(2, '0')
  return { n: i + 1, label, src: `/assets/menu-card/page-${n}.webp`, thumb: `/assets/menu-card/thumb-${n}.webp` }
})

export default function MenuCard() {
  const [open, setOpen] = useState(null)
  return (
    <section className="wrap mcard" aria-labelledby="mcard-title">
      <div className="mcard__head">
        <h2 id="mcard-title" className="h2">Our menu card</h2>
        <p className="hand">tap a page to read it</p>
      </div>
      <ol className="mcard__grid">
        {cardPages.map((p, i) => (
          <li key={p.n}>
            <button type="button" className="mcard__page" onClick={() => setOpen(i)} aria-label={`Open page ${p.n}: ${p.label}`}>
              <img src={p.thumb} alt="" loading={i < 8 ? 'eager' : 'lazy'} width="360" height="509" />
            </button>
            <p className="mcard__cap"><span>{p.n}</span> {p.label}</p>
          </li>
        ))}
      </ol>
      <AnimatePresence>{open !== null && <Viewer index={open} setIndex={setOpen} />}</AnimatePresence>
    </section>
  )
}

function Viewer({ index, setIndex }) {
  const page = cardPages[index]
  const last = cardPages.length - 1
  const close = useCallback(() => setIndex(null), [setIndex])
  const go = useCallback((d) => setIndex((i) => Math.min(last, Math.max(0, i + d))), [setIndex, last])
  const closeRef = useRef(null)
  const startX = useRef(null)

  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [close, go])

  // Preload the next page so flipping feels instant.
  useEffect(() => {
    if (index < last) new Image().src = cardPages[index + 1].src
  }, [index, last])

  return (
    <motion.div
      className="viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`Menu card, page ${page.n} of ${cardPages.length}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={close}
    >
      <div className="viewer__bar" onClick={(e) => e.stopPropagation()}>
        <p><strong>{page.label}</strong> · page {page.n} of {cardPages.length}</p>
        <button ref={closeRef} type="button" className="viewer__btn" onClick={close} aria-label="Close menu card"><X size={22} /></button>
      </div>
      <div
        className="viewer__stage"
        onPointerDown={(e) => { startX.current = e.clientX }}
        onPointerUp={(e) => {
          if (startX.current == null) return
          const dx = e.clientX - startX.current
          startX.current = null
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1)
        }}
      >
        <img key={page.src} src={page.src} alt={`Brownie Bakers menu card, page ${page.n}: ${page.label}`} width="1400" height="1981" onClick={(e) => e.stopPropagation()} draggable="false" />
      </div>
      <button type="button" className="viewer__btn viewer__prev" onClick={(e) => { e.stopPropagation(); go(-1) }} disabled={index === 0} aria-label="Previous page"><ChevronLeft size={26} /></button>
      <button type="button" className="viewer__btn viewer__next" onClick={(e) => { e.stopPropagation(); go(1) }} disabled={index === last} aria-label="Next page"><ChevronRight size={26} /></button>
    </motion.div>
  )
}
