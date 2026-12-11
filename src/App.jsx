import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import { CartProvider } from './lib/cart'
import { useCatalog } from './lib/catalog'
import useModalFocus from './lib/useModalFocus'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import useSmoothScroll from './lib/useSmoothScroll'
import useReveal from './lib/useReveal'


// Home loads with the site; every other page loads its own code when visited.
const Menu = lazy(() => import('./pages/Menu'))
const CustomCakes = lazy(() => import('./pages/CustomCakes'))
const Order = lazy(() => import('./pages/Order'))
const Pay = lazy(() => import('./pages/Pay'))
const Privacy = lazy(() => import('./pages/Privacy'))
const Terms = lazy(() => import('./pages/Terms'))
const NotFound = lazy(() => import('./pages/NotFound'))

const Admin = lazy(() => import('./admin/Admin'))

/**
 * Storefront: orders go to the branch on WhatsApp (and are logged for the admin page);
 * customers can pay by UPI on /pay. /admin is the bakery's sign-in-only back office.
 */
export default function App() {
  const { pathname, hash } = useLocation()
  useModalFocus()
  useSmoothScroll()
  useReveal()
  const { notice } = useCatalog() // re-renders the site when the admin's live changes arrive

  useEffect(() => {
    if (hash) {
      // Pages load on demand, so wait (up to ~2 s) for the section to exist before scrolling.
      let tries = 0
      const t = setInterval(() => {
        const el = document.getElementById(hash.slice(1))
        if (el || ++tries > 40) {
          clearInterval(t)
          if (el) {
            const lenis = window.__lenis
            // Lenis applies scroll-padding and scroll-margin itself; resize first so it sees pages loaded on demand
            if (lenis) { lenis.resize(); requestAnimationFrame(() => lenis.scrollTo(el)) }
            else el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        }
      }, 50)
      return () => clearInterval(t)
    }
    window.__lenis ? window.__lenis.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0)
  }, [pathname, hash])

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return (
      <Suspense fallback={<p className="admin-loading">Loading…</p>}>
        <Admin />
      </Suspense>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        {notice && <p className="notice-bar" role="status">{notice}</p>}
        <Header />
        <main id="top">
          <Suspense fallback={<div className="page-loading" aria-busy="true" />}>
          <Routes>
            <Route index element={<Home />} />
            <Route path="index.html" element={<Home />} />
            <Route path="menu" element={<Menu />} />
            <Route path="custom-cakes" element={<CustomCakes />} />
            <Route path="order" element={<Order />} />
            <Route path="pay" element={<Pay />} />
            <Route path="privacy" element={<Privacy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </main>
        <Footer />
        <CartDrawer />
      </CartProvider>
    </MotionConfig>
  )
}
