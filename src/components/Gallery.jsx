import { motion } from 'framer-motion'
import SmartImage from './SmartImage'
import { useStore } from '../state/StoreContext'
import { InstagramIcon } from './icons'
import { SlideUp, StaggerContainer, StaggerItem } from './motion/Reveal'

const shots = [
  { src: '/images/gallery-01.jpg', alt: 'Brownie Bakers creation', span: 'tall' },
  { src: '/images/brownie-box.jpg', alt: 'A box of assorted brownies' },
  { src: '/images/gallery-02.jpg', alt: 'Celebration cake by Brownie Bakers' },
  { src: '/images/classic-brownie.jpg', alt: 'Classic chocolate brownie', span: 'wide' },
  { src: '/images/gallery-03.jpg', alt: 'Fresh bakes from Brownie Bakers' },
  { src: '/images/bakery-interior.jpg', alt: 'Inside a Brownie Bakers branch' },
]

export default function Gallery() {
  const { business: site } = useStore()
  return (
    <section id="gallery" className="section section--dark" aria-labelledby="gallery-title">
      <div className="container">
        <div className="section-head section-head--row">
          <SlideUp>
            <p className="eyebrow eyebrow--gold">Gallery</p>
            <h2 id="gallery-title" className="display-2 text-cream">Fresh from our kitchen</h2>
          </SlideUp>
          <SlideUp>
            <a className="btn btn--ghost-light" href={site.instagramUrl} target="_blank" rel="noopener noreferrer">
              <InstagramIcon size={18} /> Follow {site.instagramHandle}
            </a>
          </SlideUp>
        </div>

        <StaggerContainer as="ul" className="gallery" gap={0.07}>
          {shots.map((s) => (
            <StaggerItem as="li" key={s.src} className={`gallery__item ${s.span ? `gallery__item--${s.span}` : ''}`}>
              <motion.div className="gallery__inner" whileHover="hover" initial="rest" animate="rest">
                <motion.div className="gallery__img" variants={{ rest: { scale: 1 }, hover: { scale: 1.06 } }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
                  <SmartImage src={s.src} alt={s.alt} width={900} height={900} sizes="(min-width: 900px) 33vw, 50vw" />
                </motion.div>
                <motion.span className="gallery__veil" variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }} aria-hidden="true">
                  <InstagramIcon size={26} />
                </motion.span>
              </motion.div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  )
}
