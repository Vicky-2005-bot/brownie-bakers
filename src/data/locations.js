/**
 * Branch details exactly as printed on pages 24–25 of the official menu.
 * Opening hours and map coordinates are not in the menu, so none are shown.
 * Map links search Google Maps for the printed address.
 *
 * whatsapp: the number orders are sent to. PENDING OWNER CONFIRMATION that each of
 * these numbers is on WhatsApp (see docs/MENU_VERIFICATION.md).
 */
const maps = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`

export const branches = [
  {
    id: 'bodinayakkanur',
    name: 'Bodinayakkanur',
    lines: ['Savari Complex,', 'Near ZKM School,', 'Bodinayakkanur, Theni'],
    phones: ['73977 01009', '88074 47004'],
    whatsapp: '917397701009',
    mapsUrl: maps('Brownie Bakers, Savari Complex, Near ZKM School, Bodinayakkanur, Theni'),
  },
  {
    id: 'chinnamanur',
    name: 'Chinnamanur',
    lines: ['At Merina Cake Shop,', 'Opposite Bharath Theater,', 'Chinnamanur'],
    phones: ['73974 61009'],
    whatsapp: '917397461009',
    mapsUrl: maps('Merina Cake Shop, Opposite Bharath Theater, Chinnamanur'),
  },
  {
    id: 'cumbum',
    name: 'Cumbum',
    lines: ['Opposite Vasanth & Co,', 'Way to Bus Stand,', 'Cumbum'],
    phones: ['73971 91009'],
    whatsapp: '917397191009',
    mapsUrl: maps('Brownie Bakers, Opposite Vasanth & Co, Cumbum'),
  },
]

export const branchById = Object.fromEntries(branches.map((b) => [b.id, b]))

export const business = {
  name: 'Brownie Bakers',
  established: 2021,
  instagram: 'https://www.instagram.com/browniebakers_official/',
  instagramHandle: '@browniebakers_official',
  gstin: '33BIKPT0679M1ZL',
  franchisePhone: '95789 09434',
  region: 'Theni district, Tamil Nadu',
  vision:
    'To build Brownie Bakers into a trusted and loved bakery brand, known for great taste, consistent quality, and memorable celebrations.',
  mission:
    'To make high-quality cakes, brownies, and desserts accessible to everyone while creating a consistent and enjoyable experience at every Brownie Bakers outlet.',
}

export const tel = (phone) => `tel:+91${phone.replace(/\D/g, '')}`
