import { useCallback, useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useStore } from '../state/StoreContext'
import ProductCard from './ProductCard'
import { SlideUp, StaggerContainer, StaggerItem } from './motion/Reveal'

export default function FeaturedProducts() {
  const { products } = useStore()
  const featuredProducts = products.filter((p) => p.featured)
  const track = useRef(null)
  const [edge, setEdge] = useState({ start: true, end: false })

  const update = useCallback(() => {
    const el = track.current
    if (!el) return
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 })
  }, [])

  useEffect(() => {
    update()
    const el = track.current
    el?.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      el?.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [update, featuredProducts.length])

  const go = (dir) => {
    const el = track.current
    const card = el?.querySelector('.carousel__item')
    if (!el || !card) return
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 24), behavior: 'smooth' })
  }

  const onKey = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
  }

  if (!featuredProducts.length) return null

  return (
    <section id="bestsellers" className="section section--cream" aria-labelledby="bestsellers-title">
      <div className="container">
        <div className="section-head section-head--row">
          <SlideUp>
            <p className="eyebrow">Bestsellers</p>
            <h2 id="bestsellers-title" className="display-2">Our most-loved bakes</h2>
          </SlideUp>
          <div className="carousel__controls" role="group" aria-label="Carousel controls">
            <button className="icon-btn" onClick={() => go(-1)} disabled={edge.start} aria-label="Previous products">
              <ChevronLeft size={20} />
            </button>
            <button className="icon-btn" onClick={() => go(1)} disabled={edge.end} aria-label="Next products">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      <StaggerContainer
        as="ul"
        className="carousel"
        ref={track}
        tabIndex={0}
        onKeyDown={onKey}
        aria-label="Bestselling products, scroll sideways"
      >
        {featuredProducts.map((p) => (
          <StaggerItem as="li" key={p.id} className="carousel__item">
            <ProductCard product={p} variant="feature" />
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  )
}
