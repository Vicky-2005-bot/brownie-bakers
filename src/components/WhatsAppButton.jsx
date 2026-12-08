import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { useState } from 'react'
import { generalOrder } from '../utils/whatsapp'
import { WhatsAppIcon } from './icons'
import { useStore } from '../state/StoreContext'

/** Floating order button, appears after the hero. Hidden when no number is configured. */
export default function WhatsAppButton() {
  const { business } = useStore()
  const href = generalOrder(business.whatsappNumber, business.name)
  const { scrollY } = useScroll()
  const [show, setShow] = useState(false)
  useMotionValueEvent(scrollY, 'change', (y) => {
    const next = y > window.innerHeight * 0.7
    setShow((s) => (s === next ? s : next))
  })
  if (!href) return null
  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="fab"
          aria-label="Order on WhatsApp"
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ duration: 0.35 }}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.95 }}
        >
          <WhatsAppIcon size={28} />
        </motion.a>
      )}
    </AnimatePresence>
  )
}
