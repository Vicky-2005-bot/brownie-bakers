/**
 * First-boot content. Edit these (or change them later in the admin panel) when
 * reusing this template for another business. Seeding only happens on an empty DB.
 */
export const defaultSettings = {
  business: {
    name: 'Brownie Bakers',
    legalName: "Brownie Baker's TN60",
    tagline: 'Crafted with Love. Baked to Perfection.',
    description: 'Handcrafted brownies, celebration cakes and indulgent treats, baked fresh in Theni district.',
    email: null,
    whatsappNumber: '917397701009',
    instagramUrl: 'https://www.instagram.com/browniebakers_official/',
    instagramHandle: '@browniebakers_official',
    region: 'Theni district, Tamil Nadu',
    gstin: null,
    branches: [
      { id: 'bodi', name: 'Bodinayakanur', phone: '+91 73977 01009', whatsapp: '917397701009', address: null, mapsUrl: null, hours: null },
      { id: 'chinnamanur', name: 'Chinnamanur', phone: '+91 73974 61009', whatsapp: '917397461009', address: null, mapsUrl: null, hours: null },
      { id: 'cumbum', name: 'Cumbum', phone: '+91 73971 91009', whatsapp: '917397191009', address: null, mapsUrl: null, hours: null },
    ],
  },
  features: {
    onlineOrdering: true, // cart + checkout. Off = WhatsApp-only site.
    onlinePayments: true, // Razorpay. Only active when keys are configured on the server.
    payAtStore: true, // "pay on pickup / delivery" option
    delivery: false, // offer home delivery at checkout
    reviews: true, // customers can submit reviews (shown after approval)
    enquiries: true, // contact form
  },
  ordering: {
    deliveryFeePaise: 0,
    freeDeliveryAbovePaise: null,
    minOrderPaise: 0,
    leadTimeHours: 4,
    deliveryNote: '',
    maxQtyPerItem: 50,
  },
}

export const seedCategories = [
  { id: 'classic', label: 'Classic Brownies' },
  { id: 'signature', label: 'Signature Brownies' },
  { id: 'boxes', label: 'Brownie Boxes' },
  { id: 'special', label: 'Special Treats' },
]

// Prices are intentionally null: never invent prices. The owner sets them in the admin panel.
export const seedProducts = [
  { slug: 'classic-chocolate-brownie', name: 'Classic Chocolate Brownie', description: 'A rich, fudgy square with a crackled top: the brownie that started it all.', category: 'classic', image: '/images/classic-brownie.jpg', featured: true, verified: false },
  { slug: 'walnut-brownie', name: 'Walnut Brownie', description: 'Dense chocolate crumb folded with toasted walnuts for a gentle crunch.', category: 'classic', image: '/images/walnut-brownie.jpg', featured: true, verified: false },
  { slug: 'double-chocolate-brownie', name: 'Double Chocolate Brownie', description: 'Deep cocoa brownie layered with melting chocolate for twice the indulgence.', category: 'signature', image: '/images/chocolate-brownie.jpg', featured: true, verified: false },
  { slug: 'fudge-brownie', name: 'Fudge Brownie', description: 'Soft, gooey and intensely chocolatey from the first bite to the last.', category: 'classic', image: '/images/gallery-01.jpg', featured: true, verified: false },
  { slug: 'choco-overload', name: 'Choco Overload', description: 'Our most decadent creation, loaded with chocolate in every layer.', category: 'signature', image: '/images/hero-brownie.jpg', featured: true, verified: false },
  { slug: 'signature-brownie-box', name: 'Signature Brownie Box', description: 'An assortment of favourites, boxed beautifully for sharing or gifting.', category: 'boxes', image: '/images/brownie-box.jpg', featured: true, verified: false },
  { slug: 'celebration-cakes', name: 'Celebration Cakes', description: 'Custom cakes for birthdays, anniversaries and weddings, designed around your occasion.', category: 'special', image: '/images/gallery-02.jpg', featured: false, verified: true },
  { slug: 'eggless-cakes', name: 'Eggless Cakes', description: 'The same rich taste, made without eggs. Ask for eggless when you order.', category: 'special', image: '/images/gallery-03.jpg', featured: false, verified: true },
  { slug: 'korean-garlic-bun', name: 'Korean Garlic Bun', description: 'Soft, cream-filled and garlic-buttery, with an Indian masala twist.', category: 'special', image: null, featured: false, verified: true },
  { slug: 'rose-milk', name: 'Rose Milk', description: 'Chilled, fragrant and the perfect partner to something sweet.', category: 'special', image: null, featured: false, verified: true },
]
