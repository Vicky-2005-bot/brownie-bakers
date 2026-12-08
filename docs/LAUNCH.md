# Launch checklist

## Owner must confirm (content)
- [ ] Which WhatsApp number takes orders (currently the Bodi number 73977 01009 from Instagram).
- [ ] Branch street addresses, Google Maps links, opening hours (Admin → Settings → Branches).
- [ ] Reel mentions "Cumbum bypass, near Tata Motors, Veerapandi", 79046 52675 / 87547 79993: Bodi address or a 4th branch?
- [ ] Real product photos (`docs/IMAGES.md`) and product names: six brownie names are brief placeholders (marked "placeholder, confirm" in admin).
- [ ] **Prices** for every item to be sold online (Admin → Menu & prices).
- [ ] Founding story / year (Our Story uses neutral copy).
- [ ] Email address, GSTIN if registered (shown in footer and policies).
- [ ] Read the four policy pages (`/legal/terms`, `/privacy`, `/refunds`, `/shipping`) and agree the refund and cancellation rules.

## Technical
- [ ] Domain bought; `SITE_URL` and `VITE_SITE_URL` set to `https://…`; domain updated in `public/robots.txt` and `public/sitemap.xml`.
- [ ] Host with a persistent disk (Render blueprint or Docker with a volume). HTTPS on.
- [ ] `ADMIN_EMAIL` / strong `ADMIN_PASSWORD` set; signed in once and changed the password.
- [ ] Razorpay KYC done; test keys → test order paid → webhook shows delivered → live keys.
- [ ] Daily backup of `DATA_DIR` scheduled (`npm run backup` + copy `uploads/`).
- [ ] After go-live: Google Search Console + sitemap, Google Business Profile links to the site.
- [ ] Smoke test on a phone: menu → cart → checkout (both payment types) → order status → admin sees and updates it.
