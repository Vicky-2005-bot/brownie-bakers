# Brownie Bakers website

Website for **Brownie Bakers**, Theni district, Tamil Nadu (since 2021), with three outlets:
Bodinayakkanur, Chinnamanur and Cumbum.

**Goal:** let a customer find a cake or snack, see the real price, and send an order or a custom cake enquiry
to their nearest branch on WhatsApp.

**Stack:** React 18 · Vite · Framer Motion · React Router · Lucide icons. Static site: no server needed for the storefront.

## Pages

| Path | What it is |
|---|---|
| `/` | Home: hero, signature collection, our story (vision and mission from the menu card), explore the menu, custom cake showcase, locations |
| `/menu` | Full menu with prices: search, veg / non-veg filter, section links, ½ kg / 1 kg and pizza size choice, product detail, add to order |
| `/custom-cakes` | Custom cake designs from the menu card, design charges, enquiry form (sent on WhatsApp) |
| `/order` | Review the order, choose a branch, send it on WhatsApp |
| `/privacy` | Privacy draft (based on what the site actually collects; owner to review) |
| anything else | 404 page |

## Where things live

- **Menu and prices:** `src/data/menu.js` (one line per item, copied from the official menu card). `src/data/categories.js` for sections.
- **Branches, phones, WhatsApp numbers, vision and mission:** `src/data/locations.js`.
- **Open questions for the owner:** `docs/MENU_VERIFICATION.md` (read this before launch).
- **Styles:** `src/styles/site.css`, all colours as CSS variables.

## Colours (Restaurants & Food palette, 60 / 25 / 10 / 5)

| Role | Colour |
|---|---|
| Background 60% | Cream `#FFF8F0` |
| Text 25% | Roast brown `#2B1A12` |
| Accent 10% (buttons, key links) | Tomato red `#C0391B`, white button text |
| Support 5% (highlights, badges) | Mustard `#F2C14E` |
| Brand shades | Cocoa `#3B2318` (dark sections), oat `#F4E9DA` (paper sections), tan `#E3B37C` (on dark only) |

Fonts (self-hosted): Young Serif (headings), Instrument Sans (body), Caveat (handwritten notes).

## Ordering

There is **no online payment**. The cart is kept in the browser. "Send on WhatsApp" opens WhatsApp with the order
typed out, addressed to the chosen branch. The branch confirms the final amount, GST and payment.
GST is never calculated on the site because the menu card gives no rate.

## Run it

Needs Node.js 22.13 or newer.

```bash
npm install
npm run dev:web
```

Open http://localhost:5173.

```bash
npm run build
```

Owner-review preview for Netlify (adds SPA redirects and keeps it out of search results):

```bash
npm run build:preview
```

Before launch, set `VITE_SITE_URL` to the real domain and replace `browniebakers.example` in `public/robots.txt` and `public/sitemap.xml`.

## Parked: phase 2 (needs owner approval)

The earlier Express server, admin panel, order tracking and Razorpay checkout are still in `server/`, `src/admin/`,
`src/pages/Track.jsx` and `src/state/`, but they are **not routed or built** into the storefront.
They come back only if the owner wants online payment and staff order management.
Server commands (`npm run dev`, `npm start`, `npm test`) are still in `package.json`.

**Deploying the storefront:** use a static host (Netlify or Vercel) with build command `npm run build` and output `dist/`.
`public/_redirects` (Netlify) and `vercel.json` send every route to the app. Set `VITE_SITE_URL` in the host's environment.
Do **not** use `render.yaml` or the `Dockerfile` for the storefront: they start the parked phase-2 server.
