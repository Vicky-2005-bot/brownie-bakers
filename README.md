# Brownie Bakers: website, online ordering and admin panel

Full website for **Brownie Bakers** (Theni district, Tamil Nadu): storefront, cart and checkout,
Razorpay payments, order tracking, reviews, contact form, policy pages, and a staff admin panel.
It is built as a **reusable template**: every feature can be switched off, and all business details live in the admin panel.

**Stack:** React 18 · Vite · Framer Motion · Node 22 · Express 5 · SQLite (built into Node, no database server) · Razorpay

## Run it on your computer

Needs **Node.js 22.13 or newer** (`node -v`).

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:5173 for the website and http://localhost:5173/admin for the admin panel.
On first start the terminal prints a dev admin login (`admin@localhost` plus a random password).
Change it in **Admin → Account**, or set `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env` (copy `.env.example`).

Production-style run (one server for site and API, port 3000):

```bash
npm run build
```

```bash
npm start
```

Other commands: `npm test` (19 API tests), `npm run backup` (copies the database), `npm run admin -- you@example.com` (create an admin or reset a password).

## What's included

| Area | Features |
|---|---|
| Storefront | Cinematic one-page site, live menu with category filters, bestsellers carousel, logo and favicon, WhatsApp buttons |
| Ordering | Cart (saved in the browser), checkout with pickup or delivery, preferred date and time, notes, minimum order, delivery fee and free-delivery threshold |
| Payments | Razorpay (UPI, cards, netbanking). The server sets the amount and checks the signature; a webhook backs this up. Pay-at-pickup option |
| After ordering | Confirmation page, order tracking by order number + phone, live status timeline |
| Reviews | Customers submit, staff approve, then they appear on the site. No fake reviews |
| Contact | Enquiry form (spam honeypot, rate limits) plus WhatsApp per branch |
| Policies | Terms, Privacy, Refunds & Cancellations, Pickup & Delivery (Razorpay asks for these) at `/legal/...` |
| Admin `/admin` | Dashboard (revenue, top items, to-dos) · Orders (filter, search, status flow, call/WhatsApp the customer, mark paid or refunded, CSV export) · Menu & prices (add, edit, remove, photo upload, sold-out, bestseller, categories) · Reviews · Enquiries · Settings (feature switches, business details, branches, delivery rules) · Account (change password) |

Items without a price show **"Price on request"** with a WhatsApp enquiry button. Once a price is set in the admin panel they can be ordered online.
No prices were invented: all start empty.

## Security

- Admin passwords are hashed with scrypt. Sessions are stored server-side in an httpOnly, SameSite=Strict cookie (Secure over HTTPS). Changing the password signs out other devices.
- Sign-in is rate-limited per IP and per email, and the account locks after 8 failed attempts.
- CSRF protection: custom header and Origin check on every change request.
- All prices and totals are calculated on the server from the database; prices sent by the browser are ignored.
- Razorpay payments are verified with HMAC-SHA256 signatures, compared in constant time. The webhook is signature-checked and idempotent.
- Uploads accept only JPG, PNG or WebP (checked by file content), up to 5 MB, with random file names.
- Strict Content-Security-Policy (only Razorpay allowed), HSTS on HTTPS, no `x-powered-by`. Every input is validated with zod. CSV export is protected against spreadsheet formula injection.
- Order lookup needs both the order number and the phone number. Public responses never include customer phone or address.

## Payments (Razorpay)

1. Create an account at razorpay.com and finish KYC. It needs the website live with the policy pages, which are included.
2. **Dashboard → Account & Settings → API Keys**: generate keys. Use `rzp_test_…` keys first.
3. Set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` on the server.
4. **Dashboard → Webhooks**:
   - URL: `https://YOUR-DOMAIN/api/webhooks/razorpay`
   - Events: `payment.captured`, `payment.failed`, `order.paid`, `refund.processed`
   - Copy the secret into `RAZORPAY_WEBHOOK_SECRET`.
5. Place a test order with Razorpay's test card or UPI `success@razorpay`, then switch to live keys.

Without keys the site still works: online payment is hidden and customers pay at pickup.
Refunds are issued in the Razorpay dashboard; then mark the order "refunded" in the admin panel.

## Deploy (needs a Node host with a persistent disk; static hosts like Netlify can't run the backend)

**Render (simplest):** push to a private GitHub repo, then go to Render → New → Blueprint and pick the repo. `render.yaml` sets up the service and a 1 GB disk.
Fill in the secret environment variables (`SITE_URL`, `VITE_SITE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, Razorpay keys), then add your domain.

**Any VPS or Docker host:** use the included `Dockerfile`. Mount a volume at `/data` and put it behind HTTPS (e.g. Caddy or Nginx).

```bash
docker build --build-arg VITE_SITE_URL=https://browniebakers.in -t brownie-bakers .
```

```bash
docker run -d -p 3000:3000 -v bb-data:/data --env-file .env brownie-bakers
```

If Docker Hub rate-limits you, add `--build-arg NODE_IMAGE=public.ecr.aws/docker/library/node:22-alpine` (the same official image, from AWS's public mirror).

Back up `DATA_DIR` (it holds `app.db` and `uploads/`) regularly, e.g. `npm run backup` from a daily scheduled job.
After choosing the domain, update `public/robots.txt` and `public/sitemap.xml`.

## Where things live

| What | Where |
|---|---|
| Business details, branches, features, delivery rules | **Admin → Settings** (stored in the database) |
| Menu, prices, photos | **Admin → Menu & prices** |
| First-boot content for a new install | `server/seed.js` |
| Page copy (hero, story, why us…) | `src/components/*.jsx` |
| Colours, fonts, buttons | `src/styles/global.css` |
| Logo, favicon, share image | `public/brand/`, `public/favicon/` |
| API | `server/routes/` (public, admin, webhooks) |
| Tests | `server/test/api.test.js` |

Reusing this for another business: see `docs/REUSE.md`. Launch checklist: `docs/LAUNCH.md`.
