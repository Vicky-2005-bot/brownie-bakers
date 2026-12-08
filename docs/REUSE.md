# Reusing this template for a new client

Roughly half a day for a new small business: bakery, café, restaurant, gift shop, florist, salon products, and similar.

## 1. Copy and reset
- Copy the folder (or use the repo as a template). Delete `data/`, so the new install starts with an empty database.
- `package.json` → `name`. `public/site.webmanifest` → name.

## 2. Brand
- Logo: put the client's square logo at `public/brand/logo-512.png`, `logo-192.png` and `logo-96.png`, plus `public/favicon/*` and the 1200×630 `public/brand/og-image.jpg`.
  (The Brownie Bakers versions were generated from one PNG; any image tool works.)
- Colours: change the tokens at the top of `src/styles/global.css`. Use `docs/COLOURS.md` (industry palettes, 60·30·10 rule).
  Keep text-on-button contrast at 4.5:1 or more.
- Fonts: swap the `@fontsource` imports in `src/main.jsx` and `--serif` / `--sans` in `global.css`.

## 3. Content
- `server/seed.js`: business details, branches, categories and starter products. Used only on first start; after that, edit everything in the admin panel.
- Page copy: `src/components/Hero.jsx`, `BrandStory.jsx`, `ArtOfIndulgence.jsx`, `WhyChooseUs.jsx`, `Gallery.jsx`. Edit the text and image paths.
- `index.html`: title, description and OG tags. `src/pages/Legal.jsx`: check the policies fit the business (allergens, custom orders, delivery).
- Photos go in `public/images/`; product photos can be uploaded in the admin panel.
- **Never invent prices, reviews or business facts.** Leave prices empty ("Price on request") until the client confirms them.

## 4. Switch features to what the client needs (Admin → Settings)
| Client wants | Turn on | Turn off |
|---|---|---|
| Brochure site + WhatsApp only | — | Online ordering, Reviews and Contact form as needed |
| Orders, pay in store | Online ordering, Pay at pickup | Online payments |
| Full e-commerce | Online ordering, Online payments (+ Razorpay keys), Delivery | — |

The storefront hides cart, checkout buttons, review and contact sections automatically.

## 5. Order id prefix
Orders are numbered `BB-XXXXX-XXXXX`. Change the default prefix in `publicOrderId()` in `server/lib/security.js`.

## 6. Test and launch
Run `npm test`, place a test order, then follow `docs/LAUNCH.md`.
