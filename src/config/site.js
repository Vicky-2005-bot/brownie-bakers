/**
 * Central business configuration.
 *
 * SOURCE: public Instagram profile @browniebakers_official (bio, read Dec 2026).
 * Anything marked TODO must be confirmed with the owner before launch.
 */

export const site = {
  name: 'Brownie Bakers',
  legalName: "Brownie Baker's TN60",
  tagline: 'Crafted with Love. Baked to Perfection.',
  description:
    'Handcrafted brownies, celebration cakes and indulgent treats, baked fresh in Theni district.',

  // TODO: confirm which number takes WhatsApp orders. Currently the Bodi number from the Instagram bio.
  // Format: country code + number, digits only (no +, spaces or dashes). Set to null to show demo CTAs.
  whatsappNumber: '917397701009',

  instagramUrl: 'https://www.instagram.com/browniebakers_official/',
  instagramHandle: '@browniebakers_official',

  // Branch phone numbers come from the Instagram bio. Street addresses are NOT confirmed yet.
  branches: [
    {
      id: 'bodi',
      name: 'Bodinayakanur',
      phone: '+91 73977 01009',
      whatsapp: '917397701009',
      address: null, // TODO: full street address
      mapsUrl: null, // TODO: Google Maps share link for the exact shop
    },
    {
      id: 'chinnamanur',
      name: 'Chinnamanur',
      phone: '+91 73974 61009',
      whatsapp: '917397461009',
      address: null,
      mapsUrl: null,
    },
    {
      id: 'cumbum',
      name: 'Cumbum',
      phone: '+91 73971 91009',
      whatsapp: '917397191009',
      address: null,
      mapsUrl: null,
    },
  ],

  region: 'Theni district, Tamil Nadu',

  // Testimonials stay hidden in the client-facing build until real reviews are supplied.
  showTestimonials: false,
}

export const isDev = import.meta.env.DEV

// Demo build (npm run build:demo): static preview for the owner, no backend.
// Sample prices and stock photos, orders are not sent. Never use for the live site.
export const isDemo = import.meta.env.VITE_DEMO === '1'
