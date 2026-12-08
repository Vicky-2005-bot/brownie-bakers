/**
 * Menu sections, in the order they appear in the official menu PDF.
 * `group` drives the menu page tabs; `cover` is a photo from the menu PDF (or null).
 */
export const groups = [
  { id: 'cakes', label: 'Cakes' },
  { id: 'desserts', label: 'Desserts & drinks' },
  { id: 'savoury', label: 'Pizza, burgers & more' },
]

export const categories = [
  { id: 'signature-cakes', label: 'Signature Cakes', group: 'cakes', pages: '3–4', cover: '/assets/products/biscoff-cake.webp' },
  { id: 'nuts-cakes', label: 'Nuts Cakes', group: 'cakes', pages: '4', cover: '/assets/products/butterscotch-cake.webp' },
  { id: 'chocolate-cakes', label: 'Chocolate Cakes', group: 'cakes', pages: '5', cover: '/assets/products/chocolate-truffle-cake.webp' },
  { id: 'special-flavour-cakes', label: 'Special Flavour Cakes', group: 'cakes', pages: '5', cover: '/assets/products/red-velvet-cake.webp' },
  { id: 'fresh-cream-cakes', label: 'Fresh Cream Cakes', group: 'cakes', pages: '6', cover: '/assets/products/black-forest-cake.webp' },
  { id: 'custom-cakes', label: 'Custom Cakes', group: 'cakes', pages: '7', cover: '/assets/products/pull-me-up-cake.webp' },
  { id: 'cheesecakes', label: 'Cheesecakes', group: 'desserts', pages: '8', cover: null },
  { id: 'mousse', label: 'Mousse', group: 'desserts', pages: '8', cover: '/assets/products/mousse.webp' },
  { id: 'brownies', label: 'Brownies', group: 'desserts', pages: '8', cover: '/assets/products/brownie-truffle-cake.webp' },
  { id: 'pana-cotta', label: 'Pana Cotta', group: 'desserts', pages: '8', cover: null },
  { id: 'pastries', label: 'Pastries & Bakes', group: 'desserts', pages: '8', cover: '/assets/products/dessert-pastry-slice.webp' },
  { id: 'milkshakes', label: 'Milkshakes', group: 'desserts', pages: '8', cover: '/assets/products/milkshake.webp' },
  { id: 'mojito', label: 'Mojito', group: 'desserts', pages: '8', cover: '/assets/products/mojito.webp' },
  { id: 'pasta', label: 'Pasta', group: 'savoury', pages: '9', cover: '/assets/menu/pasta-penne-arrabbiata.webp' },
  { id: 'burgers', label: 'Burgers', group: 'savoury', pages: '10', cover: '/assets/menu/burger.webp' },
  { id: 'veg-pizzas', label: 'Veg Pizzas', group: 'savoury', pages: '11', cover: null },
  { id: 'non-veg-pizzas', label: 'Non-Veg Pizzas', group: 'savoury', pages: '12', cover: null },
  { id: 'veg-sandwiches', label: 'Veg Sandwiches', group: 'savoury', pages: '13', cover: '/assets/menu/sandwich.webp' },
  { id: 'non-veg-sandwiches', label: 'Non-Veg Sandwiches', group: 'savoury', pages: '14', cover: '/assets/menu/sandwich-sub.webp' },
  { id: 'fries', label: 'Fries & Loaded Fries', group: 'savoury', pages: '15', cover: '/assets/menu/fries.webp' },
]

export const categoryById = Object.fromEntries(categories.map((c) => [c.id, c]))

/** The home page "Explore" tiles: label shown, and which menu section it opens. */
export const exploreTiles = [
  { label: 'Signature Cakes', to: 'signature-cakes' },
  { label: 'Chocolate Cakes', to: 'chocolate-cakes' },
  { label: 'Fresh Cream Cakes', to: 'fresh-cream-cakes' },
  { label: 'Custom Cakes', to: 'custom-cakes' },
  { label: 'Brownies', to: 'brownies' },
  { label: 'Cheesecakes', to: 'cheesecakes' },
  { label: 'Pastries', to: 'pastries' },
  { label: 'Pizzas', to: 'veg-pizzas' },
  { label: 'Burgers', to: 'burgers' },
  { label: 'Sandwiches', to: 'veg-sandwiches' },
  { label: 'Fries', to: 'fries' },
  { label: 'Milkshakes', to: 'milkshakes' },
]
