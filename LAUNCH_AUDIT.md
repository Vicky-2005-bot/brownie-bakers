# Launch audit: Brownie Bakers storefront

Date: 2026-12-08. Scope: storefront only (index.html, src/main.jsx, App.jsx, 6 routed pages, 8 components, src/lib, 3 data files, site.css, public/, scripts/build-preview.js, package.json). Nothing was fixed. The test build went to a scratch folder so `dist/` was not touched.

**Counts: 5 BLOCKER · 13 SHOULD FIX · 17 NICE TO HAVE**

## Build result

- `npx vite build` **passes** (Vite 8.4.1, 2684 modules, about 0.8 s).
- JS: index 81.9 kB (21.5 kB gzip), react 171.4 kB (56.7 kB gzip), motion 171.7 kB (59.3 kB gzip), runtime 0.6 kB. **Total 425.6 kB raw / 137.9 kB gzip.** CSS 32.4 kB (7.7 kB gzip). Fonts 204 kB (woff and woff2; browsers fetch only the woff2 files, about 119 kB).
- No `admin`, `razorpay`, `rzp_`, `/api` or `console.log` strings in the built JS, in the new build or in the existing `dist/`. The only `localhost` hits are react-router's internal URL base (harmless). src/admin, src/state, server/ and Track.jsx are not imported.
- JSON-LD parses as valid JSON once `%VITE_SITE_URL%` is replaced. One H1 on every page and every page state.
- No missing images: every path in src/data, pages, components, index.html and the manifest exists under public/. All 128 menu items have valid pricing, no duplicate ids, and every category exists. All `/menu#…` anchors match category ids, and `#story`, `#locations`, `#contact` all exist.

---

## BLOCKER

| # | Where | Finding | Fix |
|---|---|---|---|
| B1 | vite.config.js:6, index.html:9,21,22,34,35,47,54,61, public/robots.txt:16, public/sitemap.xml:4-7 | The production build ships the placeholder domain `https://browniebakers.example` in the canonical, og:url, og:image, JSON-LD, robots Sitemap line and every sitemap URL. The `??=` fallback in vite.config also overrides `.env`, so setting VITE_SITE_URL in `.env` has no effect (the `.env` value is localhost, which is ignored). The comment on vite.config.js:5 is wrong. | Set VITE_SITE_URL as a real host or CI environment variable (or remove the `??=` and read `.env`). Replace the domain in robots.txt and sitemap.xml. |
| B2 | (no file) public/_redirects, vercel.json and netlify.toml are all missing | `npm run build` creates no SPA fallback. On a static host, opening or refreshing /menu, /custom-cakes, /order or /privacy returns a 404. Only build-preview.js:10 writes `_redirects`. | Add the host's rewrite (`public/_redirects` with `/* /index.html 200`, or a `vercel.json` rewrite). |
| B3 | src/data/locations.js:56-57, 67,75,83 | Every order and cake enquiry goes to the 3 WhatsApp numbers. The code says they are "PENDING OWNER CONFIRMATION" (see also docs/MENU_VERIFICATION.md item 5). If a number is not on WhatsApp, orders are lost without anyone knowing. | Get the owner to confirm each number in writing, then remove the "pending" note. |
| B4 | render.yaml:9-11, Dockerfile | The deploy configs build the storefront but start the parked `server/index.js` (admin, Razorpay, database). Deploying with them would put the phase-2 backend live. | Delete or park render.yaml and the Dockerfile, or point them at a static host. |
| B5 | src/data/menu.js:143-194, docs/MENU_VERIFICATION.md:56 | The project's own notes say several product photos "look like stock or other bakeries' photos", one of which had a watermark. Showing them as Brownie Bakers products risks copyright claims and misleads customers. | Owner to confirm the rights to every photo, or replace with the bakery's own photos, before launch. |

## SHOULD FIX

| # | Where | Finding | Fix |
|---|---|---|---|
| S1 | src/data/menu.js:143-194 (15 items, `badge: 'Top seller'`) | "Top seller" claims are not backed by any data or by the verification report. | Confirm they are printed on the menu card, or remove the badges. |
| S2 | src/pages/Home.jsx:125, src/components/Footer.jsx:109 | The tagline "Bringing affordable delights to Tamil Nadu" is not in src/data or the docs (the vision and mission say something different). | Confirm with the owner, or use `business.vision`. |
| S3 | src/data/menu.js:150,186,188; docs/MENU_VERIFICATION.md:20-30 | Seven price questions are still open ("1099+", Fondant full price vs charge, Photo Cake weights, flat vs weight-based add-ons), but Home.jsx:55 says "Every price on this site comes straight from our menu card". | Close the open price questions with the owner before launch. |
| S4 | src/data/locations.js:95, Footer.jsx:141 | The GSTIN is published, but the owner has not confirmed it can be (MENU_VERIFICATION.md:38). | Get confirmation, or hide it. |
| S5 | src/pages/Privacy.jsx:3 | The privacy page is marked as a draft for owner review. | Owner or legal to review and sign off. |
| S6 | src/pages/NotFound.jsx:4 | The 404 route calls useSeo with no `path`, so the canonical stays at the previous page or "/", and there is no noindex. A static host also returns 200, so it becomes a soft 404. | Pass `path` and add a `robots: noindex` meta on the 404 route. |
| S7 | src/lib/useSeo.js:9-21, index.html | Per-page titles, descriptions and canonicals are set only by JavaScript. Crawlers and link previews that don't run JS see the home page tags on every URL. | Prerender the 5 routes (for example vite-plugin-prerender or a static per-route HTML step). |
| S8 | src/components/Header.jsx:64-94 | The mobile menu dialog has no Escape handler, no focus move into the dialog, no focus trap and no focus return. | Add Escape-to-close, focus the close button when it opens, trap Tab, and restore focus when it closes. |
| S9 | src/components/CartDrawer.jsx:174, ProductSheet.jsx:333 | The modal dialogs don't trap focus or return focus to the button that opened them. | Add a focus trap and return focus to the trigger on close. |
| S10 | public/assets/products/*.webp (many 240-400 px) | Product photos are 240 to 400 px wide but shown in 400 px cards, larger feature cards and a 430 px sheet, so they look blurry on phones (2x screens). | Re-export at 800 px or more (ideally the owner's own photos). |
| S11 | public/images/ (11 jpg, 2.9 MB), public/assets/products/tiered-butterfly-cake.webp | Unused files are copied into every build (leftovers from parked code). | Move them out of public/. |
| S12 | src/main.jsx, src/components/Bits.jsx:5 | framer-motion is 172 kB (59 kB gzip), 43% of the JS, loaded on every page mostly for fade-ins. | Use CSS/IntersectionObserver for Reveal, or lazy-load motion. |
| S13 | src/styles/site.css:385, src/pages/Menu.jsx:300 | `scroll-margin-top` is set on `.menu-body .msec`, but App.jsx:24 and Menu.jsx:300 both call scrollIntoView. Check on a phone that section titles are not hidden under the sticky header and filter bar (about 68 + 120 px). | Test /menu#brownies on a phone and adjust scroll-margin if needed. |

## NICE TO HAVE

| # | Where | Finding | Fix |
|---|---|---|---|
| N1 | src/lib/razorpay.js, src/lib/api.js, src/components/Field.jsx | Dead phase-2 code inside the storefront folders (tree-shaken, so not shipped). | Move it to the parked area. |
| N2 | .env:5-6 | VITE_SITE_URL=localhost (no effect today because of B1, but it is a trap). | Set the real domain. |
| N3 | package.json:16-28 | express, helmet, zod, compression and cookie-parser are listed as storefront dependencies. | Move them to the parked server's package. |
| N4 | index.html:27 | The hero image is preloaded on every route, including /menu and /order. | Preload only on "/" (or accept it). |
| N5 | public/site.webmanifest:8-9 | theme_color #24130F and background #F7F0E5 don't match index.html #2B1A12 and cream #FFF8F0. | Align the colours. |
| N6 | index.html:29-68 | JSON-LD Bakery entries have no `url` or `image`. Hours are rightly omitted until supplied. | Add `url`/`image`, and add hours once the owner gives them. |
| N7 | src/pages/Home.jsx:96 | "The cakes on the first page of our menu" also lists two items from page 4. | Change to "from our signature pages". |
| N8 | src/pages/CustomCakes.jsx:142 | "order a few days early for big designs" is an unsourced lead time. | Confirm with the owner. |
| N9 | src/data/menu.js:189 | "Barbie Cake" is a trademark (docs/MENU_VERIFICATION.md:57). | Owner decision, or rename to "Doll Cake". |
| N10 | src/pages/CustomCakes.jsx:43 | `today` is the UTC date, so between 00:00 and 05:30 IST yesterday can still be picked. | Use the local date. |
| N11 | src/pages/Home.jsx:63 | `aria-label` on a plain div does nothing. | Add `role="group"` or remove it. |
| N12 | src/pages/Order.jsx:378-385 | Error messages are not linked to their inputs. | Add `aria-describedby` pointing at the error. |
| N13 | src/styles/site.css:382, Menu.jsx:341 | Empty chips use `pointer-events:none` but are still keyboard-focusable links to missing anchors. | Add `tabIndex={-1}`, or render a span. |
| N14 | src/pages/Menu.jsx:326, Bits.jsx:6 | `role="radio"` groups have no arrow-key support. | Use real radio inputs, or add roving tabindex. |
| N15 | src/styles/site.css | No `::placeholder` colour. The browser default grey on cream is about 4.4:1. | Set `::placeholder { color: var(--ink-soft) }`. |
| N16 | src/components/ProductCard.jsx:250-285 | Each card has 3 to 4 tab stops that open the same sheet. | Make the photo button `tabIndex={-1}` or `aria-hidden`. |
| N17 | src/components/Footer.jsx:108, Home.jsx:120 | The alt text "Brownie Baker's logo" doesn't match the brand name. | Change to "Brownie Bakers logo". |

---

## Secrets and leftover code check
No secrets, API keys or Razorpay keys in client code. The only VITE_ variable is VITE_SITE_URL. `.env` holds no secret values and is gitignored. No TODOs and no console.log in the storefront (only the build-preview.js CLI message). No test data. `localhost` appears only in .env and the dev-only proxy in vite.config.

## Colour contrast (WCAG 2.1, 4.5:1 needed for body text)
| Text on background | Ratio | Status |
|---|---|---|
| roast #2B1A12 on cream / oat / white | 15.83 / 13.91 / 16.68 | Pass |
| ink-soft #5C4436 on cream / oat / white | 8.54 / 7.50 / 8.99 | Pass |
| tomato #C0391B on cream / oat / white | 5.19 / **4.56** / 5.47 | Pass (oat only just) |
| white on tomato (buttons) | 5.47 | Pass |
| tomato-dk #A02E14 on white (errors) | 7.25 | Pass |
| cream on cocoa / roast | 13.85 / 15.83 | Pass |
| #EAD9C4 on cocoa (story, enquiry) | 10.57 | Pass |
| #E9D8C3 on roast (footer) | 11.97 | Pass |
| tan #E3B37C on cocoa / roast (labels) | 7.64 / 8.74 | Pass |
| mustard #F2C14E on cocoa / roast | 8.69 / 9.94 | Pass |
| roast on mustard (badge, stamp) | 9.94 | Pass |
| mustard or tan on cream/oat | 1.4–1.8 | Only used for doodles and borders, not text. OK |

No body-text pair falls below 4.5:1. Watch tomato on oat (4.56) if the shades change. Tile labels sit on photos behind a 78% roast gradient, which can't be measured statically. Check them by eye.

## Business facts with no source in src/data
"Top seller" badges (S1), the "affordable delights" tagline (S2), "order a few days early" (N8). No invented hours, ratings, testimonials, GST rates or payment claims were found. Delivery is always worded as "please confirm availability", and "free delivery" from the menu card is correctly left out.
