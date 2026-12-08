import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDown, ArrowRight } from 'lucide-react'
import SmartImage from './SmartImage'
import OrderLink from './OrderLink'
import { generalOrder } from '../utils/whatsapp'
import { useStore } from '../state/StoreContext'
import { useRichMotion, useReducedMotionPref } from '../hooks/useMediaQuery'
import { ease } from './motion/variants'

const lines = ['Crafted with Love.', 'Baked to Perfection.']

export default function Hero() {
  const { business, features } = useStore()
  const ref = useRef(null)
  const rich = useRichMotion()
  const reduced = useReducedMotionPref()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })

  // Scroll-out: image settles and frame tightens; copy drifts up and fades.
  const frameScale = useTransform(scrollYProgress, [0, 1], [1, rich ? 0.92 : 0.97])
  const frameRadius = useTransform(scrollYProgress, [0, 1], [0, rich ? 36 : 18])
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, rich ? 1.12 : 1.04])
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', rich ? '8%' : '3%'])
  const copyY = useTransform(scrollYProgress, [0, 0.7], [0, rich ? -90 : -30])
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0])

  const still = reduced
  return (
    <section id="home" ref={ref} className="hero" aria-label="Welcome">
      <motion.div
        className="hero__frame"
        style={still ? undefined : { scale: frameScale, borderRadius: frameRadius }}
      >
        <motion.div
          className="hero__media"
          initial={still ? false : { scale: 1.14, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease }}
        >
          <motion.div className="hero__img" style={still ? undefined : { scale: imgScale, y: imgY }}>
            <SmartImage
              src="/images/hero-brownie.jpg"
              alt="Freshly baked chocolate brownies with a glossy crackled top"
              priority
              width={1920}
              height={1280}
              sizes="100vw"
            />
          </motion.div>
          <div className="hero__shade" aria-hidden="true" />
        </motion.div>

        <motion.div className="container hero__content" style={still ? undefined : { y: copyY, opacity: copyOpacity }}>
          <motion.p
            className="eyebrow eyebrow--light"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.5 }}
          >
            Artisan Bakery · Theni
          </motion.p>

          <h1 className="hero__title">
            {lines.map((line, i) => (
              <span className="line-mask" key={line}>
                <motion.span
                  className={`hero__line ${i === 1 ? 'hero__line--accent' : ''}`}
                  initial={still ? { opacity: 0 } : { y: '110%' }}
                  animate={still ? { opacity: 1 } : { y: '0%' }}
                  transition={{ duration: 1, ease, delay: 0.65 + i * 0.16 }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="hero__lead"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 1.1 }}
          >
            Discover the irresistible world of handcrafted brownies and indulgent treats, made to turn every
            moment into something special.
          </motion.p>

          <motion.div
            className="hero__ctas"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 1.25 }}
          >
            {features.onlineOrdering ? (
              <>
                <a href="#menu" className="btn btn--gold btn--lg">
                  Order Online <ArrowRight size={18} aria-hidden="true" />
                </a>
                <OrderLink href={generalOrder(business.whatsappNumber, business.name)} className="btn btn--ghost-light btn--lg">
                  WhatsApp Us
                </OrderLink>
              </>
            ) : (
              <>
                <OrderLink href={generalOrder(business.whatsappNumber, business.name)} className="btn btn--gold btn--lg">
                  Order Now <ArrowRight size={18} aria-hidden="true" />
                </OrderLink>
                <a href="#menu" className="btn btn--ghost-light btn--lg">Explore Menu</a>
              </>
            )}
          </motion.div>
        </motion.div>

        <motion.a
          href="#bestsellers"
          className="hero__scroll"
          aria-label="Scroll to bestsellers"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.8 }}
        >
          <span>Scroll</span>
          <ArrowDown size={16} aria-hidden="true" />
        </motion.a>
      </motion.div>
    </section>
  )
}
