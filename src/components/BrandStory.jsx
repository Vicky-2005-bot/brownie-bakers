import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import SmartImage from './SmartImage'
import { useRichMotion } from '../hooks/useMediaQuery'
import { SlideLeft, SlideRight, SlideUp } from './motion/Reveal'

// Facts below come from the bakery's own Instagram (branches, community meals).
// Founding year, founder and history are intentionally left out until confirmed.
export default function BrandStory() {
  const ref = useRef(null)
  const rich = useRichMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], rich ? ['-6%', '6%'] : ['0%', '0%'])

  return (
    <section id="story" ref={ref} className="section section--cream story" aria-labelledby="story-title">
      <div className="container story__grid">
        <SlideRight className="story__media">
          <div className="story__frame">
            <motion.div className="story__parallax" style={{ y }}>
              <SmartImage src="/images/bakery-interior.jpg" alt="Inside the Brownie Bakers shop" label="Our bakery" width={1200} height={1500} />
            </motion.div>
          </div>
          <div className="story__stamp" aria-hidden="true">
            <span>Baked in</span>
            <strong>Theni</strong>
          </div>
        </SlideRight>

        <SlideLeft className="story__copy">
          <p className="eyebrow">Our Story</p>
          <h2 id="story-title" className="display-2">Every Bite Tells a Story.</h2>
          <p className="lead">
            At Brownie Bakers, every treat begins with a simple belief: good things are made to be shared.
          </p>
          <p>
            From fudgy brownies to celebration cakes, our kitchens bake for the moments that matter: birthdays,
            festivals, weddings and quiet evenings at home. We take care with every batch, so that whatever you
            order feels just as special as the occasion it's made for.
          </p>
          <SlideUp as="dl" className="story__facts">
            <div><dt>3</dt><dd>branches across Theni district</dd></div>
            <div><dt>25</dt><dd>free meals shared every day with Nallullam Annadhana Arakattalai</dd></div>
          </SlideUp>
        </SlideLeft>
      </div>
    </section>
  )
}
