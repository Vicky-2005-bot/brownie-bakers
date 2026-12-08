import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import SmartImage from './SmartImage'
import OrderLink from './OrderLink'
import { productEnquiry } from '../utils/whatsapp'
import { useStore } from '../state/StoreContext'
import { useRichMotion } from '../hooks/useMediaQuery'
import { SlideUp, StaggerContainer, StaggerItem } from './motion/Reveal'

const notes = [
  { k: 'Texture', v: 'A crackled, glossy top that gives way to a dense, fudgy centre.' },
  { k: 'Depth', v: 'Layered chocolate flavour, rich without being heavy.' },
  { k: 'Moment', v: 'Made to be shared, gifted, or kept entirely to yourself.' },
]

/** Desktop: short sticky, scroll-driven sequence. Mobile / reduced motion: simple reveals. */
export default function ArtOfIndulgence() {
  const rich = useRichMotion()
  return (
    <section className="indulge" aria-labelledby="indulge-title">
      {rich ? <Cinematic /> : <Simple />}
    </section>
  )
}

function Cinematic() {
  const { business } = useStore()
  const ref = useRef(null)
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end end'] })

  // Stage 1: background warms from cream into espresso
  const bg = useTransform(p, [0, 0.28], ['#F7F0E5', '#24130F'])
  // Stage 2: hero brownie grows 0.85 → 1.05
  const scale = useTransform(p, [0.15, 0.85], [0.85, 1.05])
  const imgY = useTransform(p, [0.15, 1], [40, -20])
  // Stage 3: copy reveals
  const titleO = useTransform(p, [0.3, 0.45], [0, 1])
  const titleY = useTransform(p, [0.3, 0.45], [30, 0])
  const n1 = useTransform(p, [0.45, 0.55], [0, 1])
  const n2 = useTransform(p, [0.52, 0.62], [0, 1])
  const n3 = useTransform(p, [0.59, 0.69], [0, 1])
  // Stage 4: detail close-up slides in
  const detailO = useTransform(p, [0.55, 0.72], [0, 1])
  const detailY = useTransform(p, [0.55, 0.8], [80, 0])
  // Stage 5: CTA
  const ctaO = useTransform(p, [0.75, 0.88], [0, 1])
  const ctaY = useTransform(p, [0.75, 0.88], [20, 0])
  const noteO = [n1, n2, n3]

  return (
    <motion.div ref={ref} className="indulge__track" style={{ backgroundColor: bg }}>
      <div className="indulge__sticky">
        <div className="container indulge__grid">
          <div className="indulge__visual">
            <motion.div className="indulge__main" style={{ scale, y: imgY }}>
              <SmartImage src="/images/chocolate-brownie.jpg" alt="Close-up of a rich chocolate brownie" label="The Art of Indulgence" width={1200} height={1500} />
            </motion.div>
            <motion.div className="indulge__detail" style={{ opacity: detailO, y: detailY }}>
              <SmartImage src="/images/walnut-brownie.jpg" alt="Detail of brownie texture" label="Detail" width={600} height={750} />
            </motion.div>
          </div>

          <div className="indulge__copy">
            <motion.p className="eyebrow eyebrow--gold" style={{ opacity: titleO }}>Signature Experience</motion.p>
            <motion.h2 id="indulge-title" className="display-1 indulge__title" style={{ opacity: titleO, y: titleY }}>
              The Art of <em>Indulgence</em>
            </motion.h2>
            <dl className="indulge__notes">
              {notes.map((n, i) => (
                <motion.div key={n.k} style={{ opacity: noteO[i] }}>
                  <dt>{n.k}</dt>
                  <dd>{n.v}</dd>
                </motion.div>
              ))}
            </dl>
            <motion.div style={{ opacity: ctaO, y: ctaY }}>
              <OrderLink href={productEnquiry('your signature brownies', business.whatsappNumber, business.name)} className="btn btn--gold btn--lg">
                Enquire about our signature bakes <ArrowRight size={18} aria-hidden="true" />
              </OrderLink>
            </motion.div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function Simple() {
  const { business } = useStore()
  return (
    <div className="indulge__simple">
      <div className="container indulge__grid">
        <SlideUp className="indulge__visual">
          <div className="indulge__main">
            <SmartImage src="/images/chocolate-brownie.jpg" alt="Close-up of a rich chocolate brownie" label="The Art of Indulgence" width={1200} height={1500} />
          </div>
          <div className="indulge__detail">
            <SmartImage src="/images/walnut-brownie.jpg" alt="Detail of brownie texture" label="Detail" width={600} height={750} />
          </div>
        </SlideUp>
        <div className="indulge__copy">
          <SlideUp>
            <p className="eyebrow eyebrow--gold">Signature Experience</p>
            <h2 id="indulge-title" className="display-1 indulge__title">The Art of <em>Indulgence</em></h2>
          </SlideUp>
          <StaggerContainer as="dl" className="indulge__notes">
            {notes.map((n) => (
              <StaggerItem key={n.k}>
                <dt>{n.k}</dt>
                <dd>{n.v}</dd>
              </StaggerItem>
            ))}
          </StaggerContainer>
          <SlideUp>
            <OrderLink href={productEnquiry('your signature brownies', business.whatsappNumber, business.name)} className="btn btn--gold btn--lg">
              Enquire about our signature bakes <ArrowRight size={18} aria-hidden="true" />
            </OrderLink>
          </SlideUp>
        </div>
      </div>
    </div>
  )
}
