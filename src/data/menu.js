/**
 * Brownie Bakers menu, transcribed by hand from the official 25-page menu PDF
 * (kept outside the repo; not published). Page numbers are noted per section so
 * every price can be checked against the source. See docs/MENU_VERIFICATION.md.
 *
 * Rules:
 * - Prices are whole rupees, exactly as printed. Nothing is rounded or estimated.
 * - pricing.type:
 *     'fixed'  one price                      { price }
 *     'sizes'  price per size                 { sizes: [{ label, price }] }
 *     'from'   starting price, quoted per order { from }
 *     'addon'  extra charge on top of the cake { addon } or { sizes } of add-on charges
 * - gst: 'extra' when the page says "EXT +GST" / "EXTRA +GST"; 'unconfirmed' when the
 *   page says nothing. No GST rate is assumed anywhere.
 * - diet: 'veg' / 'non-veg' only where the menu marks it. Cakes and desserts are not
 *   marked in the menu, so they carry no diet tag.
 * - image: photo taken from the menu PDF itself; null where the menu has no photo.
 * - Product names keep the menu's wording; obvious spelling slips (Panner, Mashroom,
 *   Cheey, Franch) are corrected and listed in the verification report for the owner.
 */

const HALF = '½ kg'
const ONE = '1 kg'
const cake = (half, one) => ({ type: 'sizes', sizes: [{ label: HALF, price: half }, { label: ONE, price: one }] })
const kgOnly = (one) => ({ type: 'sizes', sizes: [{ label: ONE, price: one }] })
const fixed = (price) => ({ type: 'fixed', price })
const pizza = (r, m, l) => ({
  type: 'sizes',
  sizes: [
    { label: 'Regular 6"', price: r },
    { label: 'Medium 10"', price: m },
    { label: 'Large 12"', price: l },
  ],
})
const img = (slug) => `/assets/products/${slug}.webp`

const raw = [
  // ── Page 3: "Made to be remembered" (prices printed with the 1 kg marker) ──
  { id: 'bar45-dark-couverture-belgium-chocolate-cake', name: 'BAR45 Dark Couverture Belgium Chocolate Cake', category: 'signature-cakes', pricing: kgOnly(1999), image: img('bar45-dark-couverture-belgium-chocolate-cake'), badge: 'Top seller', page: 3, gst: 'unconfirmed' },
  { id: 'chocolate-biscoff-cake-gold-leaf', name: 'Chocolate Biscoff Cake with Gold Leafs', category: 'signature-cakes', pricing: kgOnly(2999), image: img('chocolate-biscoff-cake-gold-leaf'), page: 3, gst: 'unconfirmed' },
  { id: '24k-gold-cake', name: '24K Gold Cake', category: 'signature-cakes', pricing: kgOnly(3999), image: img('24k-gold-cake'), badge: 'Top seller', page: 3, gst: 'unconfirmed' },
  { id: 'dummy-wedding-cake', name: 'Dummy Wedding Cake', category: 'signature-cakes', pricing: { type: 'from', from: 3499 }, image: img('dummy-wedding-cake'), enquiry: true, page: 3, gst: 'unconfirmed' },

  // ── Page 4: Signature ──
  { id: 'special-milky-nuts-cake', name: 'Special Milky Nuts Cake', category: 'signature-cakes', pricing: cake(649, 1298), image: img('special-milky-nuts-cake'), badge: 'Top seller', page: 4, gst: 'extra' },
  { id: 'brownie-truffle-cake', name: 'Brownie Truffle', category: 'signature-cakes', pricing: cake(599, 1099), image: img('brownie-truffle-cake'), page: 4, gst: 'extra', note: 'The menu prints the 1 kg price as "1099+".' },
  { id: 'biscoff-cake', name: 'Biscoff Cake', category: 'signature-cakes', pricing: cake(899, 1598), image: img('biscoff-cake'), badge: 'Top seller', page: 4, gst: 'extra' },
  { id: 'special-rasamalai-cake', name: 'Special Rasamalai Cake', category: 'signature-cakes', pricing: cake(799, 1598), image: img('special-rasamalai-cake'), badge: 'Top seller', page: 4, gst: 'extra' },
  { id: 'honey-almond-cake', name: 'Honey Almond Cake', category: 'signature-cakes', pricing: cake(729, 1458), image: img('honey-almond-cake'), page: 4, gst: 'extra' },
  { id: 'special-fudge-nuts-cake', name: 'Special Fudge Nuts Cake', category: 'signature-cakes', pricing: cake(649, 1298), image: img('special-fudge-nuts-cake'), badge: 'Top seller', page: 4, gst: 'extra' },

  // ── Page 4: Nuts cake ──
  { id: 'butterscotch-cake', name: 'Butterscotch Cake', category: 'nuts-cakes', pricing: cake(559, 1118), image: img('butterscotch-cake'), page: 4, gst: 'extra' },
  { id: 'dark-choco-chips-cake', name: 'Dark Choco Chips Cake', category: 'nuts-cakes', pricing: cake(749, 1199), image: img('dark-choco-chips-cake'), page: 4, gst: 'extra' },
  { id: 'milky-nuts-cake', name: 'Milky Nuts Cake', category: 'nuts-cakes', pricing: cake(729, 1458), image: img('milky-nuts-cake'), page: 4, gst: 'extra' },

  // ── Page 5: Chocolate cake ──
  { id: 'chocolate-truffle-cake', name: 'Chocolate Truffle', category: 'chocolate-cakes', pricing: cake(549, 1099), image: img('chocolate-truffle-cake'), page: 5, gst: 'extra' },
  { id: 'white-chocolate-cake', name: 'White Chocolate Cake', category: 'chocolate-cakes', pricing: cake(549, 1099), image: img('white-chocolate-cake'), page: 5, gst: 'extra' },
  { id: 'milky-chocolate-truffle-cake', name: 'Milky Chocolate Truffle Cake', category: 'chocolate-cakes', pricing: cake(599, 1199), image: img('milky-chocolate-truffle-cake'), badge: 'Top seller', page: 5, gst: 'extra' },
  { id: 'choco-vancho-cake', name: 'Choco Vancho Cake', category: 'chocolate-cakes', pricing: cake(559, 1260), image: img('choco-vancho-cake'), page: 5, gst: 'extra' },
  { id: 'belgium-chocolate-truffle-cake', name: 'Belgium Chocolate Truffle Cake', category: 'chocolate-cakes', pricing: cake(669, 1398), image: img('belgium-chocolate-truffle-cake'), page: 5, gst: 'extra' },
  { id: 'ferrero-rocher-cake', name: 'Ferrero Rocher Cake', category: 'chocolate-cakes', pricing: kgOnly(2199), image: img('ferrero-rocher-cake'), page: 5, gst: 'extra' },

  // ── Page 5: Special flavours ──
  { id: 'red-velvet-cake', name: 'Red Velvet', category: 'special-flavour-cakes', pricing: cake(549, 1099), image: img('red-velvet-cake'), page: 5, gst: 'unconfirmed' },
  { id: 'red-velvet-blueberry-cake', name: 'Red Velvet with Blueberry', category: 'special-flavour-cakes', pricing: cake(549, 1198), image: img('red-velvet-blueberry-cake'), page: 5, gst: 'unconfirmed' },
  { id: 'red-velvet-white-chocolate-cake', name: 'Red Velvet with White Chocolate', category: 'special-flavour-cakes', pricing: cake(549, 1299), image: img('red-velvet-white-chocolate-cake'), page: 5, gst: 'unconfirmed' },

  // ── Page 6: Fresh cream ──
  { id: 'vanilla-fresh-cream-cake', name: 'Vanilla Fresh Cream Cake', category: 'fresh-cream-cakes', pricing: cake(369, 699), image: img('vanilla-fresh-cream-cake'), page: 6, gst: 'extra' },
  { id: 'pineapple-fresh-cream-cake', name: 'Pineapple Fresh Cream Cake', category: 'fresh-cream-cakes', pricing: cake(369, 699), image: img('pineapple-fresh-cream-cake'), page: 6, gst: 'extra' },
  { id: 'strawberry-fresh-cream-cake', name: 'Strawberry Fresh Cream Cake', category: 'fresh-cream-cakes', pricing: cake(369, 699), image: img('strawberry-fresh-cream-cake'), page: 6, gst: 'extra' },
  { id: 'black-forest-cake', name: 'Black Forest', category: 'fresh-cream-cakes', pricing: cake(399, 799), image: img('black-forest-cake'), page: 6, gst: 'extra' },
  { id: 'white-forest-cake', name: 'White Forest', category: 'fresh-cream-cakes', pricing: cake(399, 799), image: img('white-forest-cake'), badge: 'Top seller', page: 6, gst: 'extra' },
  { id: 'blueberry-cake', name: 'Blueberry', category: 'fresh-cream-cakes', pricing: cake(449, 849), image: img('blueberry-cake'), page: 6, gst: 'extra' },
  { id: 'blackcurrant-cake', name: 'Blackcurrant', category: 'fresh-cream-cakes', pricing: cake(449, 849), image: img('blackcurrant-cake'), badge: 'Top seller', page: 6, gst: 'extra' },
  { id: 'german-forest-cake', name: 'German Forest', category: 'fresh-cream-cakes', pricing: cake(499, 999), image: img('german-forest-cake'), page: 6, gst: 'extra' },
  { id: 'gulab-jamun-cake', name: 'Gulab Jamun Cake', category: 'fresh-cream-cakes', pricing: cake(479, 999), image: img('gulab-jamun-cake'), badge: 'Top seller', page: 6, gst: 'extra' },

  // ── Page 7: Custom cake (enquiry only; most prices are add-on charges) ──
  { id: 'fondant-cake', name: 'Fondant Cake', category: 'custom-cakes', pricing: cake(799, 1399), image: img('fondant-cake'), enquiry: true, page: 7, gst: 'extra', note: 'Printed as 799 (½ kg) / 1399 (1 kg). Confirm whether this is the full cake price or a fondant charge.' },
  { id: 'fondant-toys', name: 'Fondant Toys', category: 'custom-cakes', pricing: { type: 'addon', addon: 249 }, image: img('fondant-toys'), enquiry: true, page: 7, gst: 'extra' },
  { id: 'photo-cake', name: 'Photo Cake', category: 'custom-cakes', pricing: { type: 'addon', sizes: [{ label: HALF, price: 299 }, { label: ONE, price: 399 }] }, image: img('photo-cake'), enquiry: true, page: 7, gst: 'extra' },
  { id: 'barbie-cake', name: 'Barbie Cake', category: 'custom-cakes', pricing: { type: 'addon', addon: 450 }, image: img('barbie-cake'), badge: 'Top seller', enquiry: true, page: 7, gst: 'extra' },
  { id: 'fire-theme-cake', name: 'Fire Theme Cake', category: 'custom-cakes', pricing: { type: 'addon', addon: 499 }, image: img('fire-theme-cake'), enquiry: true, page: 7, gst: 'extra' },
  { id: 'car-cake', name: 'Car Cake', category: 'custom-cakes', pricing: { type: 'addon', addon: 549 }, image: img('car-cake'), badge: 'Top seller', enquiry: true, page: 7, gst: 'extra' },
  { id: 'pull-me-up-cake', name: 'Pull Me Up Cake', category: 'custom-cakes', pricing: { type: 'addon', addon: 699 }, image: img('pull-me-up-cake'), badge: 'Top seller', enquiry: true, page: 7, gst: 'extra' },
  { id: 'pinata-cake', name: 'Pinata Cake', category: 'custom-cakes', pricing: { type: 'addon', addon: 999 }, image: img('pinata-cake'), enquiry: true, page: 7, gst: 'extra' },
  { id: 'bento-cake', name: 'Bento Cake', category: 'custom-cakes', pricing: { type: 'from', from: 399 }, image: img('bento-cake'), badge: 'Top seller', enquiry: true, page: 7, gst: 'unconfirmed' },

  // ── Page 8: Dessert menu ──
  ...['Oreo', 'Brownie', 'Blueberry', 'Rasamalai', 'Blueberry Basque', 'Baked'].map((f) => ({ id: `cheesecake-${slug(f)}`, name: `${f} Cheesecake`, category: 'cheesecakes', pricing: fixed(149), page: 8, gst: 'unconfirmed' })),
  ...['Blueberry', 'Mango', 'Strawberry', 'Chocolate'].map((f) => ({ id: `mousse-${slug(f)}`, name: `${f} Mousse`, category: 'mousse', pricing: fixed(79), page: 8, gst: 'unconfirmed' })),
  ...['White Chocolate', 'Red Velvet', 'Nutella', 'Karuppu Kavuni', 'Ragi'].map((f) => ({ id: `brownie-${slug(f)}`, name: `${f} Brownie`, category: 'brownies', pricing: fixed(89), page: 8, gst: 'unconfirmed' })),
  { id: 'brownie-dark-chocolate', name: 'Dark Chocolate Brownie', category: 'brownies', pricing: fixed(69), page: 8, gst: 'unconfirmed' },
  { id: 'sizzling-brownie', name: 'Sizzling Brownie', category: 'brownies', pricing: fixed(249), page: 8, gst: 'unconfirmed' },
  { id: 'brownie-with-ice-cream', name: 'Brownie with Ice Cream', category: 'brownies', pricing: fixed(149), page: 8, gst: 'unconfirmed', note: 'Printed on the menu as "Brownie with ice".' },
  ...['Choco Vanilla', 'Choco Mango', 'Choco Strawberry', 'Biscoff', 'Caramel Fudge'].map((f) => ({ id: `pana-cotta-${slug(f)}`, name: `${f} Pana Cotta`, category: 'pana-cotta', pricing: fixed(79), page: 8, gst: 'unconfirmed' })),
  ...['Chocolate Truffle', 'Red Velvet', 'Tres Leches'].map((f) => ({ id: `pastry-${slug(f)}`, name: `${f} Pastry`, category: 'pastries', pricing: fixed(99), page: 8, gst: 'unconfirmed' })),
  { id: 'korean-bun', name: 'Korean Bun', category: 'pastries', pricing: fixed(129), page: 8, gst: 'unconfirmed' },
  { id: 'doughnut', name: 'Doughnut', category: 'pastries', pricing: fixed(69), page: 8, gst: 'unconfirmed' },
  { id: 'cookies', name: 'Cookies', category: 'pastries', pricing: fixed(99), page: 8, gst: 'unconfirmed' },
  { id: 'jar-cake', name: 'Jar Cake', category: 'pastries', pricing: fixed(149), page: 8, gst: 'unconfirmed' },
  ...['Blueberry', 'Mango', 'Strawberry', 'Black Currant', 'Oreo', 'Chocolate'].map((f) => ({ id: `milkshake-${slug(f)}`, name: `${f} Milkshake`, category: 'milkshakes', pricing: fixed(70), page: 8, gst: 'unconfirmed' })),
  { id: 'milkshake-biscoff', name: 'Biscoff Milkshake', category: 'milkshakes', pricing: fixed(149), page: 8, gst: 'unconfirmed' },
  ...['Blue', 'Mint', 'Green Apple'].map((f) => ({ id: `mojito-${slug(f)}`, name: `${f} Mojito`, category: 'mojito', pricing: fixed(50), page: 8, gst: 'unconfirmed' })),

  // ── Page 9: Pasta (menu shows both veg and non-veg marks on each dish) ──
  { id: 'cheese-penne-pasta', name: 'Cheese Penne Pasta', category: 'pasta', pricing: fixed(220), description: 'Cheese flavour with cream sauce.', image: '/assets/menu/pasta-cheese-penne.webp', page: 9, gst: 'extra' },
  { id: 'penne-arrabbiata', name: 'Penne Arrabbiata', category: 'pasta', pricing: fixed(220), description: 'Spicy tomato sauce with garlic, chilli peppers and fresh basil, tossed with penne pasta.', image: '/assets/menu/pasta-penne-arrabbiata.webp', page: 9, gst: 'extra' },
  { id: 'red-sauce-pasta', name: 'Red Sauce Pasta', category: 'pasta', pricing: fixed(220), description: 'Spicy tomato sauce with garlic, chilli peppers and fresh basil, tossed with penne pasta.', image: '/assets/menu/pasta-red-sauce.webp', page: 9, gst: 'extra' },

  // ── Page 10: Burgers ──
  { id: 'egg-burger', name: 'Egg Burger', category: 'burgers', diet: 'non-veg', pricing: fixed(99), page: 10, gst: 'extra' },
  { id: 'chicken-burger', name: 'Chicken Burger', category: 'burgers', diet: 'non-veg', pricing: fixed(119), page: 10, gst: 'extra' },
  { id: 'tandoori-burger', name: 'Tandoori Burger', category: 'burgers', diet: 'non-veg', pricing: fixed(119), page: 10, gst: 'extra' },
  { id: 'bbq-burger', name: 'BBQ Burger', category: 'burgers', diet: 'non-veg', pricing: fixed(149), page: 10, gst: 'extra' },
  { id: 'crispy-chicken-burger', name: 'Crispy Chicken Burger', category: 'burgers', diet: 'non-veg', pricing: fixed(150), page: 10, gst: 'extra' },
  { id: 'double-decker-burger', name: 'Double Decker Burger', category: 'burgers', diet: 'non-veg', pricing: fixed(190), page: 10, gst: 'extra' },
  { id: 'no-bun-burger', name: 'No Bun Burger', category: 'burgers', diet: 'non-veg', pricing: fixed(199), page: 10, gst: 'extra' },
  { id: 'veggie-burger', name: 'Veggie Burger', category: 'burgers', diet: 'veg', pricing: fixed(80), page: 10, gst: 'extra' },
  { id: 'paneer-burger', name: 'Paneer Burger', category: 'burgers', diet: 'veg', pricing: fixed(119), page: 10, gst: 'extra' },

  // ── Page 11: Pure veg pizza ──
  { id: 'margherita-pizza', name: 'Margherita Pizza', category: 'veg-pizzas', diet: 'veg', pricing: pizza(129, 240, 320), page: 11, gst: 'extra' },
  { id: 'veg-delight-pizza', name: 'Veg Delight Pizza', category: 'veg-pizzas', diet: 'veg', pricing: pizza(149, 299, 399), page: 11, gst: 'extra' },
  { id: 'paneer-tikka-pizza', name: 'Paneer Tikka Pizza', category: 'veg-pizzas', diet: 'veg', pricing: pizza(209, 370, 490), page: 11, gst: 'extra' },
  { id: 'mushroom-tikka-pizza', name: 'Mushroom Tikka Pizza', category: 'veg-pizzas', diet: 'veg', pricing: pizza(209, 370, 490), page: 11, gst: 'extra' },
  { id: 'mushroom-peri-peri-pizza', name: 'Mushroom Peri Peri Pizza', category: 'veg-pizzas', diet: 'veg', pricing: pizza(209, 409, 509), page: 11, gst: 'extra' },
  { id: 'paneer-peri-peri-pizza', name: 'Paneer Peri Peri Pizza', category: 'veg-pizzas', diet: 'veg', pricing: pizza(209, 409, 509), page: 11, gst: 'extra' },
  { id: 'mushroom-paneer-combo-pizza', name: 'Mushroom Paneer Combo Pizza', category: 'veg-pizzas', diet: 'veg', pricing: pizza(209, 419, 519), page: 11, gst: 'extra' },

  // ── Page 12: Pure non-veg pizza ──
  { id: 'cheesy-chicken-pizza', name: 'Cheesy Chicken Pizza', category: 'non-veg-pizzas', diet: 'non-veg', pricing: pizza(159, 309, 409), page: 12, gst: 'extra' },
  { id: 'chicken-tikka-pizza', name: 'Chicken Tikka Pizza', category: 'non-veg-pizzas', diet: 'non-veg', pricing: pizza(220, 370, 499), page: 12, gst: 'extra' },
  { id: 'bbq-chicken-pizza', name: 'BBQ Chicken Pizza', category: 'non-veg-pizzas', diet: 'non-veg', pricing: pizza(210, 399, 499), page: 12, gst: 'extra' },
  { id: 'peri-peri-chicken-pizza', name: 'Peri Peri Chicken Pizza', category: 'non-veg-pizzas', diet: 'non-veg', pricing: pizza(220, 399, 499), page: 12, gst: 'extra' },
  { id: 'double-chicken-combo-pizza', name: 'Double Chicken Combo Pizza', category: 'non-veg-pizzas', diet: 'non-veg', pricing: pizza(220, 399, 499), page: 12, gst: 'extra' },
  { id: 'triple-chicken-pizza', name: 'Triple Chicken Pizza', category: 'non-veg-pizzas', diet: 'non-veg', pricing: pizza(229, 409, 509), page: 12, gst: 'extra' },

  // ── Page 13: Veg sandwich ──
  { id: 'veg-loaded-sandwich', name: 'Veg Loaded Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(89), page: 13, gst: 'extra' },
  { id: 'corn-sandwich', name: 'Corn Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(99), page: 13, gst: 'extra' },
  { id: 'veg-patty-sandwich', name: 'Veg Patty Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(109), page: 13, gst: 'extra' },
  { id: 'paneer-tikka-sandwich', name: 'Paneer Tikka Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(129), page: 13, gst: 'extra' },
  { id: 'mushroom-tikka-sandwich', name: 'Mushroom Tikka Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(129), page: 13, gst: 'extra' },
  { id: 'peri-peri-paneer-sandwich', name: 'Peri Peri Paneer Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(129), page: 13, gst: 'extra' },
  { id: 'peri-peri-mushroom-sandwich', name: 'Peri Peri Mushroom Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(139), page: 13, gst: 'extra' },
  { id: 'veg-mayo-sandwich', name: 'Veg Mayo Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(89), page: 13, gst: 'extra' },
  { id: 'paneer-mayo-sandwich', name: 'Paneer Mayo Sandwich', category: 'veg-sandwiches', diet: 'veg', pricing: fixed(109), page: 13, gst: 'extra' },

  // ── Page 14: Non-veg sandwich ──
  { id: 'crispy-chicken-sandwich', name: 'Crispy Chicken Sandwich', category: 'non-veg-sandwiches', diet: 'non-veg', pricing: fixed(149), page: 14, gst: 'extra' },
  { id: 'peri-peri-chicken-sandwich', name: 'Peri Peri Chicken Sandwich', category: 'non-veg-sandwiches', diet: 'non-veg', pricing: fixed(129), page: 14, gst: 'extra' },
  { id: 'chicken-tikka-sandwich', name: 'Chicken Tikka Sandwich', category: 'non-veg-sandwiches', diet: 'non-veg', pricing: fixed(129), page: 14, gst: 'extra' },
  { id: 'hot-spicy-chicken-sandwich', name: 'Hot & Spicy Chicken Sandwich', category: 'non-veg-sandwiches', diet: 'non-veg', pricing: fixed(129), page: 14, gst: 'extra' },
  { id: 'chicken-patty-sandwich', name: 'Chicken Patty Sandwich', category: 'non-veg-sandwiches', diet: 'non-veg', pricing: fixed(129), page: 14, gst: 'extra' },
  { id: 'chicken-egg-mixed-sandwich', name: 'Chicken & Egg Mixed Sandwich', category: 'non-veg-sandwiches', diet: 'non-veg', pricing: fixed(139), page: 14, gst: 'extra' },
  { id: 'egg-veg-mixed-sandwich', name: 'Egg with Veg Mixed Sandwich', category: 'non-veg-sandwiches', diet: 'non-veg', pricing: fixed(99), page: 14, gst: 'extra' },
  { id: 'mayo-chicken-sandwich', name: 'Mayo Chicken Sandwich', category: 'non-veg-sandwiches', diet: 'non-veg', pricing: fixed(119), page: 14, gst: 'extra' },

  // ── Page 15: Fries ──
  { id: 'french-fries', name: 'French Fries', category: 'fries', diet: 'veg', pricing: fixed(79), page: 15, gst: 'extra' },
  { id: 'peri-peri-fries', name: 'Peri Peri Fries', category: 'fries', diet: 'veg', pricing: fixed(99), page: 15, gst: 'extra' },
  { id: 'cheese-loaded-fries', name: 'Cheese Loaded Fries', category: 'fries', diet: 'veg', pricing: fixed(139), page: 15, gst: 'extra' },
  { id: 'peri-peri-chicken-loaded-fries', name: 'Peri Peri Chicken Loaded Fries', category: 'fries', diet: 'non-veg', pricing: fixed(159), page: 15, gst: 'extra' },
  { id: 'crispy-chicken-loaded-fries', name: 'Crispy Chicken Loaded Fries', category: 'fries', diet: 'non-veg', pricing: fixed(169), page: 15, gst: 'extra' },
  { id: 'paneer-peri-peri-loaded-fries', name: 'Paneer Peri Peri Loaded Fries', category: 'fries', diet: 'veg', pricing: fixed(159), page: 15, gst: 'extra' },
]

function slug(s) {
  return s.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export const menu = raw.map((item) => ({ description: null, image: null, diet: null, badge: null, enquiry: false, note: null, available: true, ...item }))

export const byId = Object.fromEntries(menu.map((i) => [i.id, i]))

/** Products shown on the home page "Signature collection", in this order. */
export const signatureIds = [
  'bar45-dark-couverture-belgium-chocolate-cake',
  'chocolate-biscoff-cake-gold-leaf',
  '24k-gold-cake',
  'brownie-truffle-cake',
  'special-milky-nuts-cake',
]

/** Lowest price a product can be bought for, used for "from ₹" labels. */
export function startingPrice(item) {
  const p = item.pricing
  if (p.type === 'fixed') return p.price
  if (p.type === 'from') return p.from
  if (p.type === 'addon') return p.addon ?? Math.min(...p.sizes.map((s) => s.price))
  return Math.min(...p.sizes.map((s) => s.price))
}

/** True when a product can go straight into the cart (custom work goes through an enquiry). */
export const canAddToCart = (item) => !item.enquiry && item.available
