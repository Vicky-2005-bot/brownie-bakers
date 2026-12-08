# Launch checklist

## Owner must confirm (content) — see docs/MENU_VERIFICATION.md
- [ ] WhatsApp number for each branch takes orders (Admin > Payments & branches).
- [ ] The bakery's own UPI ID, payee name and QR code (Admin > Payments & branches), then untick Test mode.
- [ ] Unclear prices, GST, opening hours, photo rights (MENU_VERIFICATION.md).
- [ ] Read `/terms` and `/privacy` and agree the refund rule and the 12-month order retention.

## Technical
- [ ] Domain bought and added in Netlify; `VITE_SITE_URL` set to it; redeploy.
- [ ] `NOINDEX` removed in Netlify; redeploy; sitemap submitted in Google Search Console.
- [ ] Admin: signed in once, changed the password, deleted `ADMIN_PASSWORD` from Netlify.
- [ ] Uptime monitor on `/api/health` and the home page.
- [ ] Smoke test on a phone: menu > cart > send on WhatsApp > order appears in admin; pay page opens a UPI app.
