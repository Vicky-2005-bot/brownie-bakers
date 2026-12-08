/**
 * Applies the admin's changes (stored on the server) on top of the menu card data.
 * Used by the website (in the browser) and by the API (to price orders), so both
 * always agree on prices.
 *
 * catalog: { [itemId]: { prices?: { [sizeLabel]: number }, price?: number, soldOut?: bool, hidden?: bool } }
 * settings: { payment?: {...}, branches?: { [branchId]: { whatsapp?, phones? } }, notice? }
 */

const base = new WeakMap()

function remember(obj, pick) {
  if (!base.has(obj)) base.set(obj, structuredClone(pick(obj)))
  return base.get(obj)
}

export function applyOverrides(menu, catalog = {}) {
  for (const item of menu) {
    const b = remember(item, (i) => ({ pricing: i.pricing, available: i.available }))
    const o = catalog[item.id] || {}
    const pricing = structuredClone(b.pricing)
    if (o.prices && pricing.sizes) {
      pricing.sizes = pricing.sizes.map((s) => (validPrice(o.prices[s.label]) ? { ...s, price: o.prices[s.label] } : s))
    }
    if (validPrice(o.price)) {
      if (pricing.type === 'fixed') pricing.price = o.price
      else if (pricing.type === 'from') pricing.from = o.price
      else if (pricing.type === 'addon' && pricing.addon != null) pricing.addon = o.price
    }
    item.pricing = pricing
    item.available = o.soldOut ? false : b.available
    item.hidden = !!o.hidden
  }
  return menu
}

export function applySettings({ branches, payment }, settings = {}) {
  for (const br of branches) {
    const b = remember(br, (x) => ({ whatsapp: x.whatsapp, phones: x.phones }))
    const o = settings.branches?.[br.id] || {}
    br.whatsapp = /^91\d{10}$/.test(o.whatsapp || '') ? o.whatsapp : b.whatsapp
    br.phones = Array.isArray(o.phones) && o.phones.length ? o.phones : b.phones
  }
  if (payment) {
    const b = remember(payment, (p) => ({ ...p }))
    Object.assign(payment, b, pickPayment(settings.payment))
  }
}

function pickPayment(p) {
  if (!p) return {}
  const out = {}
  if (typeof p.enabled === 'boolean') out.enabled = p.enabled
  if (typeof p.testMode === 'boolean') out.testMode = p.testMode
  if (typeof p.upiId === 'string' && /^[\w.\-]{2,64}@[a-zA-Z][\w]{1,40}$/.test(p.upiId)) out.upiId = p.upiId
  if (typeof p.payeeName === 'string' && p.payeeName.trim()) out.payeeName = p.payeeName.trim().slice(0, 60)
  if (p.qrVersion) out.qr = `/api/qr?v=${encodeURIComponent(p.qrVersion)}`
  return out
}

/** The menu card pricing of an item, before any admin change. */
export const basePricing = (item) => base.get(item)?.pricing ?? item.pricing

export const validPrice = (n) => Number.isInteger(n) && n >= 0 && n <= 100000
