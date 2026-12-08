# Project rules

- Never invent business facts, prices, hours, ratings, testimonials or reviews. Unknown → leave it out or flag it in docs/MENU_VERIFICATION.md.
- The menu lives in `src/data/menu.js` (prices copied from the official menu card). Branches live in `src/data/locations.js`. Change prices there only.
- Never assume a GST rate. Show "GST extra" exactly where the menu card prints it; the branch confirms the total.
- Orders and cake enquiries go to the chosen branch as a WhatsApp message; a copy is logged to the backend for /admin. Online payment is UPI only (the /pay page); no card gateway.
- Colours (Restaurants & Food palette), 60 / 25 / 10 / 5: cream `#FFF8F0` background, roast brown `#2B1A12` text, tomato red `#C0391B` for buttons and key links only (white button text), mustard `#F2C14E` for highlights and badges. Cocoa `#3B2318`, oat `#F4E9DA` and tan `#E3B37C` are brand shades for dark/paper sections. No blue or purple. All colours are CSS variables in `src/styles/site.css`; add no others.
- Design voice: hand-made, printed-menu feel (Young Serif, Instrument Sans, Caveat notes, photo prints, dotted price leaders). No stock testimonials, stats rows, icon trios, gradients or glass effects.
- Every new page: `useSeo` title + description, an entry in `src/data/seo.js` (feeds the sitemap and static page tags), one H1. Titles use words customers search (cake, Bodi, Cumbum, Chinnamanur).
- No secrets in `VITE_*` vars or client code. Secrets only in env vars (`.env` is git-ignored; on Netlify in Site settings > Environment variables).
- Backend = one Netlify Function (`netlify/functions/api.mjs`) + Netlify Blobs. Every state-changing route: zod validation, the `sameOrigin` check, and `currentAdmin` for anything under /api/admin. Orders are priced on the server from `menu.js` + admin overrides (`src/data/applyCatalog.js`), never from browser prices.
- `/admin` is sign-in only, noindex, disallowed in robots.txt and never linked from the site.
- Run `npm run build` (and `npm test` against `npm run dev` if API code changed) before committing. Check 360px width for horizontal overflow.
