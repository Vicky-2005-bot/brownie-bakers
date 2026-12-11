/**
 * Title, description and path of every public page. Used by the pages (useSeo) and by
 * scripts/postbuild.mjs, which writes a static HTML file per page plus sitemap.xml.
 * Titles use the words customers search for.
 */
export const pages = {
  home: {
    path: '/',
    title: 'Brownie Bakers | Cakes, Brownies & Desserts in Bodi, Chinnamanur & Cumbum',
    description:
      'Brownie Bakers, Theni district since 2021: signature cakes, brownies, desserts, pizzas and burgers. See the full menu with prices and order on WhatsApp from Bodinayakkanur, Chinnamanur or Cumbum.',
  },
  menu: {
    path: '/menu',
    title: 'Menu & Prices | Brownie Bakers Cakes, Desserts, Pizza & Burgers',
    description:
      'The full Brownie Bakers menu with prices: signature, chocolate and fresh cream cakes in ½ kg and 1 kg, custom cakes, brownies, cheesecakes, milkshakes, pizzas, burgers, sandwiches and fries.',
  },
  customCakes: {
    path: '/custom-cakes',
    title: 'Custom Cakes | Photo, Barbie, Theme & Tiered Cakes | Brownie Bakers',
    description:
      'Order a custom birthday or celebration cake from Brownie Bakers in Bodinayakkanur, Chinnamanur and Cumbum: photo cakes, Barbie, cartoon, unicorn, tiered, pinata, fondant and bento cakes.',
  },
  pay: {
    path: '/pay',
    title: 'Pay Online: UPI, Cards & Net Banking | Brownie Bakers',
    description: 'Pay for your Brownie Bakers order online: UPI, cards, net banking or wallets, or scan the shop UPI QR. Pay the amount your branch confirmed.',
  },
  order: {
    path: '/order',
    title: 'Your order | Brownie Bakers',
    description: 'Review your Brownie Bakers order and send it to your branch on WhatsApp.',
    noindex: true,
  },
  privacy: {
    path: '/privacy',
    title: 'Privacy Policy | Brownie Bakers',
    description: 'How the Brownie Bakers website handles your name, phone number and order details.',
  },
  terms: {
    path: '/terms',
    title: 'Terms, Orders & Refunds | Brownie Bakers',
    description: 'How ordering, custom cake enquiries, UPI payments, cancellations and refunds work at Brownie Bakers.',
  },
}
