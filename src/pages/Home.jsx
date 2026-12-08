import { useEffect } from 'react'
import Hero from '../components/Hero'
import FeaturedProducts from '../components/FeaturedProducts'
import BrandStory from '../components/BrandStory'
import ArtOfIndulgence from '../components/ArtOfIndulgence'
import ProductMenu from '../components/ProductMenu'
import WhyChooseUs from '../components/WhyChooseUs'
import Gallery from '../components/Gallery'
import Testimonials from '../components/Testimonials'
import Contact from '../components/Contact'

export default function Home() {
  // Restore hash scroll when arriving from another route (e.g. /#menu from the checkout page).
  useEffect(() => {
    if (!location.hash) return
    const t = setTimeout(() => document.getElementById(location.hash.slice(1))?.scrollIntoView(), 120)
    return () => clearTimeout(t)
  }, [])
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <BrandStory />
      <ArtOfIndulgence />
      <ProductMenu />
      <WhyChooseUs />
      <Gallery />
      <Testimonials />
      <Contact />
    </>
  )
}
