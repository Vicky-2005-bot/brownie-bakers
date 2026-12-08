# Pre-launch audit: Brownie Bakers (independent)

Date: 2026-12-08. Scope: React/Vite storefront, Netlify Function `netlify/functions/api.mjs` + `netlify/lib/*.mjs` (Netlify Blobs), `/admin`.
Method: read every backend file and the main front-end files, ran `npm run build`, `npm audit --omit=dev`, and sent read-only or unauthenticated probes to `netlify dev` on :8888. No project files were changed except this report. `dist/` was deleted after the build.

Ranking: **BLOCKER** = do not launch until fixed. **SHOULD FIX** = fix before or right after launch. **NICE TO HAVE** = polish.

---

## What already holds up (verified)

- Every `/api/admin/*` route except login/logout runs `currentAdmin` first (`api.mjs:148-151`). Probes: `GET /admin/orders`, `/admin/me`, `/admin/settings`, `PUT /admin/settings`, `POST /admin/qr`, `PATCH /admin/orders/...` all return 401. A forged cookie also gets 401.
- Session: HMAC-SHA256 signed and checked with `timingSafeEqual`. 12 h expiry is inside the signed payload. A password change bumps `ver`, which ends old sessions. Cookie is `HttpOnly; SameSite=Strict; Path=/api`, plus `Secure` on https (`auth.mjs:76-79`).
- Passwords are hashed with scrypt and a random salt. A wrong email still runs scrypt, so timing doesn't reveal which emails exist (`auth.mjs:48-54`).
- CSRF: every non-GET request needs the `x-bb: 1` header, and the Origin must match if one is sent (`http.mjs:14-19`). Probes: no header gives 403, and a foreign Origin gives 403.
- Order prices are worked out on the server from `menu.js` plus admin overrides. Browser prices are ignored (`api.mjs:247-259`).
- QR upload accepts only png/jpeg/webp up to 1.5 MB and checks the file's magic bytes. It is served with its stored type, plus `nosniff` (`api.mjs:213-224`).
- Missing `SESSION_SECRET` in production fails closed: `secret()` throws and the API returns a generic 500. Missing `ADMIN_EMAIL`/`ADMIN_PASSWORD` means no admin can exist, so login always fails (also closed).
- 500 errors return a generic message; the details go only to the function log.
- Secrets: `.env` is git-ignored and not tracked. Git history contains only empty or test placeholders. No `.env` values appear in `dist/`, `src/`, `netlify/`, `docs/` or `tests/`. The only `VITE_*` variable is `VITE_SITE_URL`, which is public.
- `npm audit --omit=dev`: 0 vulnerabilities.
- `/admin` is not linked anywhere, gets an `X-Robots-Tag: noindex` header (confirmed on `/admin`, `/admin/`, `/admin/x`) and a client-side noindex meta tag.
- Every internal link and in-page anchor points to an existing route or id. Every referenced image exists under `public/`.

---

## BLOCKER

| # | Where | Finding | Fix |
|---|---|---|---|
| B1 | `src/data/payment.js:4-14`, `public/assets/pay/upi-qr.png`, `src/pages/Pay.jsx:60` | The default UPI ID, payee name and QR are the **developer's personal** ones, and `testMode: true` shows "payments go to the developer's UPI" on the live `/pay` page. Until an admin saves settings and uploads a QR, customer money goes to the developer. | Put the bakery's UPI ID, payee name and QR in `payment.js` and the png (or block `/pay` until set in admin), and set `testMode: false`. |
| B2 | git working tree | The whole new backend and build is **untracked or uncommitted**: `netlify.toml`, `netlify/`, `scripts/postbuild.mjs`, `src/admin/`, `src/data/seo.js`, `src/data/applyCatalog.js`, `src/lib/catalog.jsx`, `src/pages/Terms.jsx`, `public/brand/*.webp`, `tests/`. `package.json` (whose build script calls postbuild) is also modified but not committed. A Git-linked Netlify deploy would fail to build or ship without the API and headers. | Review, then `git add` and commit everything (staged deletions included) before linking the repo to Netlify. |
| B3 | `scripts/postbuild.mjs:12`, `vite.config.js:8` | If `VITE_SITE_URL` is not set on Netlify, the build still passes. It ships canonicals, OG tags, JSON-LD, sitemap and robots pointing at `https://browniebakers.example` or `http://localhost:8888`. Locally it produced `http://localhost:8888` everywhere. | Set `VITE_SITE_URL=https://<real domain>` in Netlify, and make postbuild `process.exit(1)` when it is not https and `CONTEXT === 'production'`. |
| B4 | Netlify env (production) | The API needs `SESSION_SECRET` (32+ chars), `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ chars) set in Netlify. Without them admin login returns 500 or never works. | Set all three in Site configuration > Environment variables, using fresh values (not the local test ones). Sign in once and change the password. |
| B5 | `docs/MENU_VERIFICATION.md:46,61-64`, `src/data/locations.js:6` | Orders go to WhatsApp numbers marked "PENDING OWNER CONFIRMATION". The refund rule in `/terms` and the 12-month retention in `/privacy` are drafts. CLAUDE.md forbids shipping unconfirmed business facts. | Get owner sign-off on the WhatsApp numbers and both policies, then remove the "pending" notes. |

## SHOULD FIX

| # | Where | Finding | Fix |
|---|---|---|---|
| S1 | `public/robots.txt:6-16` | The separate `Googlebot`, `Bingbot`, `OAI-SearchBot` and `PerplexityBot` groups say only `Allow: /`. A crawler follows only its most specific group, so these bots ignore `Disallow: /admin` and `/api/`, which breaks the CLAUDE.md rule. | Delete the per-bot groups, or add `Disallow: /admin` and `Disallow: /api/` to each one. |
| S2 | `api.mjs:136`, `api.mjs:227` | `/admin/login` and `/admin/password` read the body without zod, which breaks the "zod on every write" rule. A body of `null` crashes login (confirmed: 500). | `parse(z.object({ email: z.string().max(120), password: z.string().max(200) }), ...)`, and the same for `{ current, next }`. |
| S3 | `api.mjs:125` | `POST /orders` with a body of `null` gives a 500 (confirmed), because `body.kind` is read before validation. | Use `body?.kind`, or `z.discriminatedUnion('kind', [orderSchema, enquirySchema])`. |
| S4 | `ratelimit.mjs:7-20`, `api.mjs:135-139` | The login limit reads the count and then writes it back in a separate step (not atomic). Parallel requests all pass `isBlocked` before any count is saved, so a burst can try far more than 8 passwords. The limit is per IP only, with no per-account cap, and IPv6 /64 rotation gets around it. | Add a per-email counter as well as per-IP, count the attempt before verifying, and add a global cap (e.g. 50 failures per 15 min locks login). |
| S5 | `api.mjs:155-160` | Orders older than 12 months are deleted only when an admin opens the Orders tab. `/privacy` says deletion is automatic. | Add a Netlify scheduled function that runs the cleanup daily, or change the privacy wording. |
| S6 | `netlify.toml:13-20` | There is no Content-Security-Policy. | Add `Content-Security-Policy = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"` (JSON-LD data blocks are not affected). |
| S7 | `api.mjs:122-130` | Anyone can post fake orders that land in the admin list: 15 per IP per hour, with no honeypot or global cap. Spam or abuse would bury real orders and fill Blobs with junk personal data. | Add a hidden honeypot field plus a global orders-per-hour cap, and show unpriced or suspicious orders apart from real ones in admin. |
| S8 | `Header.jsx:72`, `CartDrawer.jsx:23`, `ProductSheet.jsx:43`, `MenuCard.jsx:89` | The dialogs (mobile nav, cart drawer, product sheet, menu-card viewer) move focus in but do not trap it: Tab reaches the page behind. Focus is not returned to the button that opened them. The cart drawer does not lock body scroll. | Add a small focus-trap hook (or `inert` on `#root` siblings) that restores focus to the opener on close, and lock scroll in CartDrawer. |
| S9 | `auth.mjs:37-46` | `ADMIN_PASSWORD` stays live in the env. If the `admins` blob is ever emptied, the env password works again. | After the first sign-in and password change, remove `ADMIN_PASSWORD` from Netlify env (document this in `.env.example`). |
| S10 | `docs/LAUNCH.md`, `README.md:68-79`, `vercel.json` | The launch checklist and README describe the old stack (Razorpay, Render/Docker, `server/`, `/refunds` and `/shipping` pages, editing robots and sitemap by hand). Following them would mislead whoever launches. | Rewrite LAUNCH.md for Netlify + Blobs + UPI, update the README, and delete `vercel.json`. |
| S11 | `src/pages/Privacy.jsx:13-22` | The privacy page does not mention that the server stores a hash of the visitor's IP for rate limiting (`rl/*` blobs, never deleted). That hash is unsalted SHA-256 (`ratelimit.mjs:4`), which can be reversed for IPv4. Netlify request logs are not mentioned either. There is no "last updated" date. | Hash with an HMAC keyed by `SESSION_SECRET`, delete expired `rl/*` keys, and add one sentence on IP logging plus a date. |

## NICE TO HAVE

| # | Where | Finding | Fix |
|---|---|---|---|
| N1 | `src/styles/site.css:12,15,16` | The extra variables `--tomato-dk`, `--ink-soft` and `--line` are not in the CLAUDE.md palette ("add no others"). | Approve them in CLAUDE.md/COLOURS.md, or map them to palette shades. |
| N2 | `site.css:208-209,235,335,475,514,519` | Raw colours outside the variables: `#2f7d32`, `#a3341a`, `#ead9c4`, `#e9d8c3`, `rgba(28,17,12,.94)`, `rgba(0,0,0,.5)`. The veg/non-veg marks are fine as FSSAI symbols. | Move them to variables, or use oat/tan for the text on dark sections. |
| N3 | `site.css:111`, `site.css:253` | The header uses `backdrop-filter: blur` (a glass effect) and `.tile a::after` uses a `linear-gradient`. Both are forbidden by the design rules. | Use a solid cream header, and a flat roast overlay at fixed opacity. |
| N4 | `site.css:72,155,217,280,361,379,400` | Tomato is used for eyebrows and handwritten notes, beyond the "buttons and key links only" rule. | Use roast/cocoa, or mustard on dark backgrounds, for decorative text. |
| N5 | `Header.jsx:50,88` | There are two `<nav aria-label="Main">` landmarks. | Label the mobile one "Mobile menu". |
| N6 | `Menu.jsx:59-66` | `role="tablist"/"tab"` has no tabpanel and no arrow-key handling. | Drop the tab roles and use `aria-pressed` buttons. |
| N7 | `Order.jsx:155-162` | Field errors use `role="alert"` but are not tied to the input. | Give the error an id and set `aria-describedby` on the input. |
| N8 | `site.css:446` | The input focus ring is mustard at 45% on cream, which is low contrast (the border change to roast saves it). | Use a solid 2px roast or tomato outline. |
| N9 | `netlify.toml:22-25` | `/assets/*` is cached for 7 days. Vite's hashed JS/CSS could be immutable, but product photos in `/assets/products/` are not hashed, so a replaced photo stays stale for up to a week. | Cache hashed files with `max-age=31536000, immutable` and set `/assets/products/*` and `/assets/menu-card/*` to 1 day. |
| N10 | `netlify.toml:20` | HSTS has no `includeSubDomains`. | Add it once the domain is final. |
| N11 | `postbuild.mjs:38`, `NotFound.jsx:4` | The real 404 is served as `index.html` with the home page's canonical tag in the static HTML (noindex is added only by JS). | Write a `dist/404.html` with a noindex meta tag and use it for the `/* 404` rule. |
| N12 | `api.mjs:30` | Order `method` is free text. | `z.enum([...])` with the two values the form sends. |
| N13 | repo root | Leftover `dist-preview/` (old Razorpay build, git-ignored) and `data/app.db` (ignored). | Delete them locally to avoid confusion. |

---

## Build result

`npm run build`: **passed** (vite 8.4.1, 2694 modules, built in about 0.9 s; largest chunks are react 171 kB and framer-motion 172 kB, about 57-59 kB gzipped). Postbuild wrote 7 static pages, `sitemap.xml` (6 indexable URLs, `/order` excluded and noindexed), `robots.txt` and `_redirects` (`/admin` → 200, `/*` → 404). The expected warning appeared: `VITE_SITE_URL is not an https URL`. As a result, canonicals and the sitemap pointed at `http://localhost:8888` (see B3). `dist/` was deleted afterwards.

## Hardcoded or placeholder scan

- No `console.log` in shipped client code. Only `console.error` in the API catch block, which is fine.
- No TODO/FIXME comments.
- No `localhost` in `src/`. The `browniebakers.example` fallback in `vite.config.js:8` is covered by B3.
- `public/robots.txt` has `Sitemap: https://SITE_URL/sitemap.xml`; postbuild rewrites it.
- The developer's UPI details are in B1.

## Not verifiable locally

- The real HTTP 404 status and the `_redirects` rules (the dev server serves everything through Vite with a 200). Check on the deploy preview: `curl -I https://<preview>/nope` should return 404, and `/admin` should carry `X-Robots-Tag`.
- That the `Secure` cookie flag appears on https (code-reviewed only).
- Horizontal overflow at 360 px (not checked in a browser).
