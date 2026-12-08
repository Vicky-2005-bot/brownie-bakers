import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import { StoreProvider, useStore } from './state/StoreContext'
import { isDemo } from './config/site'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import WhatsAppButton from './components/WhatsAppButton'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

const Checkout = lazy(() => import('./pages/Checkout'))
const Legal = lazy(() => import('./pages/Legal'))
const TrackLookup = lazy(() => import('./pages/Track').then((m) => ({ default: m.TrackLookup })))
const OrderStatus = lazy(() => import('./pages/Track').then((m) => ({ default: m.OrderStatus })))
const Admin = lazy(() => import('./admin/AdminApp'))

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <Routes>
        <Route path="/admin/*" element={isDemo ? <DemoAdmin /> : <Suspense fallback={<div className="admin-loading">Loading…</div>}><Admin /></Suspense>} />
        <Route path="*" element={<StoreProvider><Storefront /></StoreProvider>} />
      </Routes>
    </MotionConfig>
  )
}

function Storefront() {
  const { pathname } = useLocation()
  const { business } = useStore()
  const isHome = pathname === '/'

  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0)
    if (isHome) document.title = `${business.name} | ${business.tagline}`
  }, [pathname, isHome, business.name, business.tagline])

  return (
    <>
      {isDemo && (
        <div className="demo-banner" role="note">
          Demo preview: sample photos and prices. Orders are not sent.
        </div>
      )}
      <Navbar alwaysSolid={!isHome} />
      <main id="main" className={isHome ? '' : 'main--page'}>
        <Suspense fallback={<div className="page"><div className="container"><p className="lead">Loading…</p></div></div>}>
          <Routes>
            <Route index element={<Home />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="track" element={<TrackLookup />} />
            <Route path="order/:publicId" element={<OrderStatus />} />
            <Route path="legal/:doc" element={<Legal />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
      <CartDrawer />
    </>
  )
}

function DemoAdmin() {
  return (
    <div className="page"><div className="container">
      <h1>Admin panel</h1>
      <p className="lead">The staff admin panel (orders, menu and prices, photos, reviews, settings) runs on the live server and is not part of this demo.</p>
      <a href="/" className="btn btn--dark">Back to the website</a>
    </div></div>
  )
}
