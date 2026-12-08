# Menu verification report

Source: the official Brownie Bakers menu card (25-page PDF). The PDF itself is not published on the site: the whole menu is shown as pages of the website.
Every price on the website comes from `src/data/menu.js`, which was typed from that PDF page by page.
Nothing was guessed. Items below need the owner to confirm before launch.

## Totals

| Group | Sections | Items |
|---|---|---|
| Cakes | Signature 10 · Nuts 3 · Chocolate 6 · Special flavour 3 · Fresh cream 9 · Custom 9 | 40 |
| Desserts & drinks | Cheesecakes 6 · Mousse 4 · Brownies 8 · Pana cotta 5 · Pastries & bakes 7 · Milkshakes 7 · Mojito 3 | 40 |
| Pizza, burgers & more | Pasta 3 · Burgers 9 · Veg pizzas 7 · Non-veg pizzas 6 · Veg sandwiches 9 · Non-veg sandwiches 8 · Fries 6 | 48 |
| **Total** | **20 sections** | **128 items** |

- Cakes with two prices are shown as ½ kg / 1 kg. Pizzas are shown as Regular 6" / Medium 10" / Large 12".
- Custom cake design charges are shown as "+₹…" (added to the cake price), never as a full cake price.
- 43 items have their own photo from the menu card. 85 items use the section photo or show no photo (see below).

## Prices that need confirmation

| Item | What the menu card shows | What the website does |
|---|---|---|
| Brownie Truffle (signature) | 1 kg printed as "1099+" | Shows ₹1,099 with a note "printed as 1099+". What does the "+" mean? |
| Fondant Cake | 799 / 1399 | Shown as ½ kg ₹799, 1 kg ₹1,399, enquiry only. Is this the full cake price or the fondant charge on top of a cake? |
| Photo Cake | +299 / +399 | Shown as extra charge for ½ kg / 1 kg. Please confirm the weights. |
| Barbie, Fire theme, Car, Pull me up, Pinata, Fondant toys | single "+" charge | Shown as one extra charge. Does it change with cake weight? |
| Bento Cake | "from 399" | Shown as "from ₹399", enquiry only. |
| Dummy Wedding Cake | "from 3499" | Shown as "from ₹3,499", enquiry only. |
| 24K Gold, Choc Biscoff Gold Leaf, BAR45, Ferrero Rocher | 1 kg price only | Shown as 1 kg only. Is a ½ kg available? |

## GST

The menu card prints "GST extra" on some pages only. The website never calculates GST.

- Marked "GST extra" (as printed): the 6 signature cakes on page 4, nuts, chocolate and fresh cream cakes, custom cake charges, pasta, burgers, pizzas, sandwiches, fries.
- **No GST note on the card** (site says "GST to be confirmed by the branch"): the 4 signature cakes on page 3 (BAR45, Choc Biscoff Gold Leaf, 24K Gold, Dummy Wedding), special flavour cakes, Bento cake, and the whole dessert and drinks page (page 8). Please confirm.
- GSTIN shown in the footer: 33BIKPT0679M1ZL (from the menu cover). Please confirm it can be published.

## Other things to confirm

1. **Hidden item.** The PDF text layer on pages 4–5 contains "Yummylicious Chocolate Cake 629 / 1119", but it is not visible on the printed page. It is **not** on the website. Add it?
2. **Pasta veg / non-veg.** Each pasta shows both a veg and a non-veg mark. The site asks customers to tell the branch which they want. Are there two versions?
3. **"Free delivery"** appears on the pasta and burger pages with no conditions. The site does not promise free delivery. What are the conditions (minimum order, distance)?
4. **Delivery.** The order form offers "Delivery (please confirm availability)". Which branches deliver, and where?
5. **WhatsApp numbers.** Orders go to: Bodinayakkanur 73977 01009, Chinnamanur 73974 61009, Cumbum 73971 91009. Please confirm each number is on WhatsApp and checked during opening hours. (Bodi's second number 88074 47004 is shown for calls only.)
6. **Opening hours** are not on the menu card, so the site shows none. Send them and they will be added (also helps Google).
7. **Map pins.** "Directions" opens a Google Maps search for each address. Send the exact Google Maps link for each shop for accurate pins.
8. **Franchise.** The card lists the franchise cost (₹14,00,000). The site only shows the franchise phone number 95789 09434. Show the cost?
9. **"Tire cakes"** on the gallery page is shown as "Tiered cakes". Correct?
10. **Spelling fixed from the card:** Panner → Paneer, Mashroom → Mushroom, Cheey → Cheesy, Franch → French, Sandwitch → Sandwich, "Brownie with ice" → Brownie with Ice Cream.
11. **Items in the brief that are not on the menu card** were left out (nothing added that the card does not list).

## Photos

- Photos were taken from the menu card PDF. Several look like stock or other bakeries' photos (one unused image carried another seller's watermark and was not used). **For launch, the bakery's own photos are strongly recommended**, both for trust and to avoid copyright claims.
- Character cakes on the card (Barbie, Hello Kitty, Ben 10, Cars) can raise trademark problems. The site uses generic themes (lion, dinosaur, ocean, unicorn) in the gallery. "Barbie cake" is kept as an item name because it is on the menu card; the owner should decide.
- **No own photo yet:** all cheesecakes, pana cotta, pizzas, most brownies, mousse flavours, pastries, milkshakes, mojitos, burgers, sandwiches and fries (they share one section photo or show none).
- Photo files live in `public/assets/products/` (named by item id), `public/assets/menu/` and `public/assets/gallery/`. To add a photo, save it as `<item-id>.webp` and set `image: img('<item-id>')` in `src/data/menu.js`.

## Policies (owner to confirm before launch)

- `/terms`: cancellation and refund rule ("refund if cancelled before preparation starts, none after") is a draft. Confirm or change it.
- `/privacy`: orders are kept for 12 months, then deleted. Confirm the period (the server deletes older orders automatically; change it in netlify/functions/api.mjs).
