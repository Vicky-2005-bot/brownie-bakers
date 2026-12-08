import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/api'
import { site, isDemo } from '../config/site'
import { demoStore } from '../data/demo'
import { categories as staticCategories, products as staticProducts } from '../data/products'

const StoreContext = createContext(null)
const CART_KEY = 'bb-cart-v1'

// Used when the backend is unreachable (e.g. static hosting): WhatsApp-only mode.
const fallback = {
  business: { ...site, email: null, gstin: null },
  features: { onlineOrdering: false, onlinePayments: false, payAtStore: false, delivery: false, reviews: false, enquiries: false },
  ordering: { deliveryFeePaise: 0, freeDeliveryAbovePaise: null, minOrderPaise: 0, leadTimeHours: 4, deliveryNote: '', maxQtyPerItem: 50 },
  razorpayKeyId: null,
  categories: staticCategories.filter((c) => c.id !== 'all'),
  products: staticProducts.map((p, i) => ({ ...p, id: p.id, slug: p.id, pricePaise: null, available: true, sort: i })),
}

function readCart() {
  try {
    const v = JSON.parse(localStorage.getItem(CART_KEY) || '[]')
    return Array.isArray(v) ? v.filter((l) => l && Number.isInteger(l.id) && Number.isInteger(l.qty) && l.qty > 0) : []
  } catch {
    return []
  }
}

const CACHE_KEY = 'bb-store-cache-v1'
const readCache = () => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null')
  } catch {
    return null
  }
}

export function StoreProvider({ children }) {
  // Last known settings render instantly; fresh data replaces them a moment later.
  // Demo build: fixed sample data, no server calls.
  const [data, setData] = useState(() => (isDemo ? demoStore : readCache()))
  const [status, setStatus] = useState(isDemo ? 'ready' : 'loading') // loading | ready | offline
  const [cart, setCart] = useState(readCart)
  const [cartOpen, setCartOpen] = useState(false)

  const load = useCallback(async () => {
    if (isDemo) return
    try {
      const [settings, catalogue] = await Promise.all([api('/settings'), api('/products')])
      const next = { ...settings, ...catalogue }
      setData(next)
      setStatus('ready')
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify(next))
      } catch {
        /* ignore */
      }
    } catch {
      setData((cur) => cur || fallback)
      setStatus('offline')
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      /* storage full or blocked */
    }
  }, [cart])

  const d = data || fallback
  const productsById = useMemo(() => new Map(d.products.map((p) => [p.id, p])), [d.products])

  // Cart lines joined with live product data; drops items that vanished or lost their price.
  const lines = useMemo(
    () =>
      cart
        .map((l) => ({ ...l, product: productsById.get(l.id) }))
        .filter((l) => l.product && l.product.pricePaise != null && l.product.available),
    [cart, productsById]
  )
  const subtotalPaise = lines.reduce((s, l) => s + l.product.pricePaise * l.qty, 0)
  const count = lines.reduce((s, l) => s + l.qty, 0)
  const max = d.ordering.maxQtyPerItem || 50

  const add = useCallback(
    (id, qty = 1) => {
      setCart((c) => {
        const found = c.find((l) => l.id === id)
        if (found) return c.map((l) => (l.id === id ? { ...l, qty: Math.min(max, l.qty + qty) } : l))
        return [...c, { id, qty: Math.min(max, qty) }]
      })
    },
    [max]
  )
  const setQty = useCallback(
    (id, qty) => setCart((c) => (qty <= 0 ? c.filter((l) => l.id !== id) : c.map((l) => (l.id === id ? { ...l, qty: Math.min(max, qty) } : l)))),
    [max]
  )
  const clear = useCallback(() => setCart([]), [])

  const canBuy = (p) => d.features.onlineOrdering && p.pricePaise != null && p.pricePaise > 0 && p.available

  const value = {
    status,
    ready: status !== 'loading',
    reload: load,
    business: d.business,
    features: d.features,
    ordering: d.ordering,
    razorpayKeyId: d.razorpayKeyId,
    categories: d.categories,
    products: d.products,
    canBuy,
    cart: { lines, count, subtotalPaise, add, setQty, clear, open: cartOpen, setOpen: setCartOpen },
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
