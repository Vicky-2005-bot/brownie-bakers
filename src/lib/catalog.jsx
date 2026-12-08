import { createContext, useContext, useEffect, useState } from 'react'
import { menu } from '../data/menu'
import { branches } from '../data/locations'
import { payment } from '../data/payment'
import { applyOverrides, applySettings } from '../data/applyCatalog'

/**
 * Loads the admin's live changes (prices, sold out, hidden items, UPI and WhatsApp settings)
 * from /api/catalog and applies them on top of the menu card data. If the API can't be reached,
 * the site keeps working with the printed menu card prices.
 */
const CatalogContext = createContext({ version: 0, notice: '' })

export function CatalogProvider({ children }) {
  const [state, setState] = useState({ version: 0, notice: '' })

  useEffect(() => {
    const ctrl = new AbortController()
    fetch('/api/catalog', { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(({ catalog, settings }) => {
        applyOverrides(menu, catalog || {})
        applySettings({ branches, payment }, settings || {})
        setState((s) => ({ version: s.version + 1, notice: typeof settings?.notice === 'string' ? settings.notice : '' }))
      })
      .catch(() => {})
    return () => ctrl.abort()
  }, [])

  return <CatalogContext.Provider value={state}>{children}</CatalogContext.Provider>
}

export const useCatalog = () => useContext(CatalogContext)

/** Items customers may see (the admin can hide an item without deleting it). */
export const shown = (item) => item && !item.hidden

/** Order reference shared by the WhatsApp message and the server log. */
export const newRef = () => `BB-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`

/**
 * Saves an order or enquiry for the bakery's admin page. Fire-and-forget: the customer's
 * WhatsApp message is the real order, so a failed log never blocks them.
 */
export function logToServer(payload) {
  try {
    fetch('/api/orders', {
      method: 'POST',
      keepalive: true,
      headers: { 'content-type': 'application/json', 'x-bb': '1' },
      body: JSON.stringify(payload),
    }).catch(() => {})
  } catch {
    /* ignore */
  }
}
