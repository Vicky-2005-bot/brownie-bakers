# Running and maintaining the Brownie Bakers website

## How it runs

```
Customer's phone ──► browniebakers.netlify.app (Netlify)
                      ├─ Website pages (static files, served from Netlify's CDN)
                      ├─ /api/*  → Netlify Function  netlify/functions/api.mjs  (the "server")
                      │             └─ Netlify Blobs store "bakery"             (the "database")
                      └─ Daily cleanup function  netlify/functions/cleanup.mjs
Order ──► WhatsApp message to the branch  +  a copy saved in Blobs (seen in /admin)
UPI payment ──► the customer's UPI app (money goes straight to the UPI ID set in /admin)
```

- There is no machine to keep running. Netlify starts the function only when a request comes in
  (serverless), so there is nothing to restart, patch or reboot.
- Free plan limits are far above what a 3-branch bakery uses. Usage: Netlify → browniebakers → Usage.

## Who controls what

| Person | Uses | Can do |
|---|---|---|
| You (developer) | app.netlify.com → browniebakers | Deploys, environment variables, domain, database (Blobs), logs |
| You / bakery owner | browniebakers.netlify.app/admin | Orders, prices, sold out, hide items, UPI, WhatsApp numbers, notice |
| Customers | browniebakers.netlify.app | Browse menu, order on WhatsApp, cake enquiry, pay by UPI |

## Everyday jobs (no code)

All in /admin:
- Price change, sold out today, hide an item → **Menu & prices**.
- New UPI ID or QR, branch WhatsApp number, phone numbers → **Payments & branches**.
- Holiday notice ("Closed on 25 December") → **Payments & branches → Notice**.
- Mark orders confirmed / ready / completed / paid → **Orders**.
- Change password → **Account**.

Changes show on the site within about a minute.

## Changing the website itself (code)

1. Edit the code in `D:\claude\new-brownie-bakers-website` (or ask Claude).
2. Test locally: `npm run dev` → http://localhost:8888, and `npm test` for the API.
3. Publish: `npx netlify deploy --prod --build` (builds and uploads), then delete the local `dist` folder.
4. Commit the change in git.

Rolling back a bad deploy: Netlify → browniebakers → Deploys → pick the last good deploy → **Publish deploy**.

## Monitoring

- Health: https://browniebakers.netlify.app/api/health returns `{"ok":true}`.
- Nexus (http://localhost:3000 → Health Checks) has two checks: website and backend, every 30 s.
  They run only while Nexus (`npm run dev` + `npm run worker` in nexus-server-manager) is running.
- Errors: Netlify → browniebakers → Logs → Functions.

## Monthly checklist

- [ ] Open the site on a phone: menu, add to order, WhatsApp opens, /pay opens a UPI app.
- [ ] /admin → Orders: anything stuck in "new"?
- [ ] Netlify → Usage: well under the free limits.
- [ ] Netlify → Logs → Functions: no repeated errors.
- [ ] `npm outdated` / `npm audit` in the project; update and redeploy if there's a security fix.

## If something breaks

| Symptom | Check |
|---|---|
| Site down | Netlify status page, then Deploys (did a deploy fail?) → roll back |
| Admin says "Wrong email or password" | Wait 15 min if you tried many times. Forgot it: delete the `admins` key in Blobs, set `ADMIN_PASSWORD` in Netlify, redeploy, sign in, change it, delete the variable |
| Prices or settings not updating | Wait a minute (30 s cache), hard-refresh the page |
| Orders not appearing in admin | Netlify → Logs → Functions for errors; the customer's WhatsApp message still reached the branch |
| Build fails on deploy | Usually `VITE_SITE_URL` missing or not https in Netlify environment variables |

## Handing over to the client

- Give the owner the site link and, if they want to manage orders and prices, the /admin login.
- Keep the Netlify account (hosting, domain, database) with you.
- Before launch: bakery UPI in /admin (untick Test mode), owner confirms WhatsApp numbers and the refund rule,
  then delete `NOINDEX` in Netlify and redeploy so Google can list the site.
