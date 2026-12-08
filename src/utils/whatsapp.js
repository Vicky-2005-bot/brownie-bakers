import { site } from '../config/site'

/** Build a wa.me link, or null when no number is configured. */
export function whatsappLink(message, number = site.whatsappNumber) {
  if (!number) return null
  const digits = String(number).replace(/\D/g, '')
  const text = message ? `?text=${encodeURIComponent(message)}` : ''
  return `https://wa.me/${digits}${text}`
}

export const productEnquiry = (productName, number, businessName = site.name) =>
  whatsappLink(`Hi ${businessName}, I'm interested in ${productName}. Could you share more details?`, number)

export const generalOrder = (number, businessName = site.name) =>
  whatsappLink(`Hi ${businessName}! I'd like to place an order.`, number)

export function mapsLink(branch, businessName = site.name) {
  if (branch.mapsUrl) return branch.mapsUrl
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${businessName} ${branch.name}`)}`
}
