# Brownie Bakers website

Website for **Brownie Bakers**, Theni district, Tamil Nadu (since 2021), with three outlets:
Bodinayakkanur, Chinnamanur and Cumbum.

**Goal:** let a customer find a cake or snack, see the real price, and send an order or a custom cake enquiry
to their nearest branch on WhatsApp.

**Stack:** React · Vite · Framer Motion · React Router · Lucide icons, hosted on **Netlify**. Backend: one Netlify Function (`netlify/functions/api.mjs`) with Netlify Blobs as the database, plus a daily cleanup function.

## Pages

| Path | What it is |
|---|---|
| `/` | Home: hero, signature collection, our story (vision and mission from the menu card), explore the menu, custom cake showcase, locations |
| `/menu` | Full menu with prices: search, veg / non-veg filter, section links, ½ kg / 1 kg and pizza size choice, product detail, add to order |
| `/custom-cakes` | Custom cake designs from the menu card, design charges, enquiry form (sent on WhatsApp) |
| `/order` | Review the order, choose a branch, send it on WhatsApp (a copy is saved for the admin) |
| `/pay` | Pay online by UPI: QR code, UPI ID, or open a UPI app with the amount filled in |
| `/privacy`, `/terms` | Privacy policy and terms / refunds (drafts based on what the site does; owner to review) |
| `/admin` | Back office, sign-in only: orders, menu prices / sold out / hidden, UPI and branch settings, password. Not linked, noindex |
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

## Ordering and payment

The cart is kept in the browser. "Send on WhatsApp" opens WhatsApp with the order typed out, addressed to the chosen
branch, and saves a copy (priced on the server) for the admin page. The branch confirms the final amount and GST.
GST is never calculated on the site because the menu card gives no rate. Customers can pay by UPI on `/pay`;
there is no card gateway.

## Run it

Needs Node.js 22.13 or newer.

```bash
npm install
cp .env.example .env     # then fill in local test values
npm run dev              # site + API at http://localhost:8888 (netlify dev)
npm test                 # API tests, against the running dev server
npm run build            # production build into dist/ (+ per-page HTML, sitemap, robots, redirects)
```

Delete `dist/` after a local build before running `npm run dev` again (its routing file confuses the dev server).

## Deploying (Netlify)

Site: `browniebakers` on Netlify (https://browniebakers.netlify.app). Deploy with `npx netlify deploy --prod`
from this folder (it is linked), or connect the Git repository in Netlify.

Environment variables (Site settings > Environment variables):

| Name | What |
|---|---|
| `VITE_SITE_URL` | The site's https address. The build fails on Netlify without it |
| `SESSION_SECRET` | Random, 32+ characters (secret) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The first admin login. After the first sign-in, change the password in the admin and delete `ADMIN_PASSWORD` from Netlify |
| `NOINDEX` | `1` keeps the whole site out of search engines (owner preview). Remove it at launch |

Health check for monitoring (e.g. Nexus): `GET /api/health` returns `{"ok":true}`.
