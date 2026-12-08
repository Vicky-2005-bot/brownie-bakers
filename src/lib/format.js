/** ₹1,999 style prices (Indian digit grouping). */
export const rupees = (n) => `₹${Number(n).toLocaleString('en-IN')}`

/** Short price label for a product: "₹549", "₹549 – ₹1,099", "from ₹3,499", "+₹450". */
export function priceLabel(item) {
  const p = item.pricing
  if (p.type === 'fixed') return rupees(p.price)
  if (p.type === 'from') return `from ${rupees(p.from)}`
  if (p.type === 'addon') {
    if (p.addon != null) return `+${rupees(p.addon)}`
    return p.sizes.map((s) => `+${rupees(s.price)}`).join(' / ')
  }
  if (p.sizes.length === 1) return rupees(p.sizes[0].price)
  return `${rupees(p.sizes[0].price)} – ${rupees(p.sizes[p.sizes.length - 1].price)}`
}

export const gstNote = (item) =>
  item.gst === 'extra' ? 'GST extra, as printed on the menu' : 'GST: to be confirmed by the branch'
