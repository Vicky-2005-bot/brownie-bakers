# Photos

The storefront uses photos taken from the official menu card PDF:

| Folder | What | Named by |
|---|---|---|
| `public/assets/products/` | Cake and dessert photos | menu item id (e.g. `biscoff-cake.webp`) |
| `public/assets/menu/` | Section photos for pasta, burgers, sandwiches, fries | section |
| `public/assets/gallery/` | Custom cake gallery (photo, barbie, cartoon, unicorn, tiered, pinata; 3 each) | type + number |
| `public/brand/` | Logo (96 / 192 / 512 px) and share image `og-image.jpg` (1200x630) | |

To add or replace a product photo:
1. Square, at least 800x800, compressed to WebP (under 150 KB). Squoosh.app works well.
2. Save it as `public/assets/products/<item-id>.webp` (ids are in `src/data/menu.js`).
3. In `src/data/menu.js` set `image: img('<item-id>')` on that item.

Items without a photo show "Photo coming soon". The list of missing photos is in `docs/MENU_VERIFICATION.md`.

The bakery's own photos are strongly recommended before launch: several menu-card photos look like stock or other sellers' photos.

`public/images/` holds the old placeholder photos used only by the parked phase-2 code. They are not shown on the storefront.
