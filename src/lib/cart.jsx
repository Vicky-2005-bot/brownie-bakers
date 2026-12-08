import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { byId } from '../data/menu'
import { useCatalog } from './catalog'

/**
 * Cart kept in the visitor's browser (localStorage). Nothing is sent anywhere until the
 * visitor sends their order on WhatsApp from the Order page (a copy is then logged for the bakery).
 * A line is one product in one size; prices are looked up from menu.js, never stored.
 */
const KEY = 'bb-cart-v1'
const CartContext = createContext(null)

const lineKey = (id, size) => `${id}::${size || ''}`

function reducer(lines, action) {
  switch (action.type) {
    case 'add': {
      const key = lineKey(action.id, action.size)
      const found = lines.find((l) => l.key === key)
      if (found) return lines.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + action.qty, 50) } : l))
      return [...lines, { key, id: action.id, size: action.size || null, qty: action.qty }]
    }
    case 'qty':
      return lines.map((l) => (l.key === action.key ? { ...l, qty: Math.max(1, Math.min(action.qty, 50)) } : l))
    case 'remove':
      return lines.filter((l) => l.key !== action.key)
    case 'clear':
      return []
    default:
      return lines
  }
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]')
    // Drop anything that no longer exists on the menu (a renamed or removed product).
    return Array.isArray(saved) ? saved.filter((l) => byId[l.id] && unitPrice(byId[l.id], l.size) != null) : []
  } catch {
    return []
  }
}

/** Price of one unit of a product in the chosen size, or null if that size does not exist. */
export function unitPrice(item, size) {
  const p = item.pricing
  if (p.type === 'fixed') return p.price
  if (p.type === 'sizes') return p.sizes.find((s) => s.label === size)?.price ?? null
  return null
}

export function CartProvider({ children }) {
  const [lines, dispatch] = useReducer(reducer, undefined, load)
  const [open, setOpen] = useState(false)
  const { version } = useCatalog() // live prices / sold out from the admin

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(lines))
  }, [lines])

  const value = useMemo(() => {
    // Items the bakery marked sold out or hidden drop out of the order; the rest use live prices.
    const usable = lines.filter((l) => byId[l.id]?.available && !byId[l.id].hidden && unitPrice(byId[l.id], l.size) != null)
    const detailed = usable.map((l) => {
      const item = byId[l.id]
      const unit = unitPrice(item, l.size)
      return { ...l, item, unit, total: unit * l.qty }
    })
    return {
      lines: detailed,
      count: detailed.reduce((n, l) => n + l.qty, 0),
      subtotal: detailed.reduce((n, l) => n + l.total, 0),
      gstExtra: detailed.some((l) => l.item.gst === 'extra'),
      gstUnconfirmed: detailed.some((l) => l.item.gst === 'unconfirmed'),
      add: (id, size, qty = 1) => {
        dispatch({ type: 'add', id, size, qty })
        setOpen(true)
      },
      setQty: (key, qty) => dispatch({ type: 'qty', key, qty }),
      remove: (key) => dispatch({ type: 'remove', key }),
      clear: () => dispatch({ type: 'clear' }),
      open,
      setOpen,
    }
  }, [lines, open, version])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used inside CartProvider')
  return ctx
}
