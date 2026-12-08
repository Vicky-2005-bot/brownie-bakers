import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import { CartProvider } from './lib/cart'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import Menu from './pages/Menu'
import CustomCakes from './pages/CustomCakes'
import Order from './pages/Order'
import Pay from './pages/Pay'
import Privacy from './pages/Privacy'
import NotFound from './pages/NotFound'

/**
 * Storefront only. Orders go to the branch on WhatsApp; customers can pay by UPI on /pay.
 * The old server, admin panel and Razorpay checkout are parked (phase 2, owner approval needed).
 */
export default function App() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
      return () => clearTimeout(t)
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <Header />
        <main id="main">
          <Routes>
            <Route index element={<Home />} />
            <Route path="menu" element={<Menu />} />
            <Route path="custom-cakes" element={<CustomCakes />} />
            <Route path="order" element={<Order />} />
            <Route path="pay" element={<Pay />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <CartDrawer />
      </CartProvider>
    </MotionConfig>
  )
}
