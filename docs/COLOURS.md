# Website Colours by Industry

Source: "The Right Colours for Your Industry" by Leroy (@leroysamuel_). Use it for EVERY website.

## Rules
- Match the emotion the customer should feel, not anyone's favourite colour.
- **60 · 30 · 10 split:** 60% background, 25–30% text & headings, 10% accent, ~5% support (cards/sections/badges).
- The **accent is the "click here" colour**: buttons and key links ONLY.
- Keep text and button contrast at WCAG AA. Use the listed button-text colour.
- Industry not listed? Pick the closest in feeling (law firm ≈ accounting firm: trust; café ≈ bakery: warmth).

## Palettes

| # | Industry | Feel | Background 60% | Text 25% | Accent 10% | Support 5% | Button text | Avoid |
|---|---|---|---|---|---|---|---|---|
| 01 | Healthcare & Clinics | Calm, clean, trustworthy | Clean White `#FFFFFF` | Deep Navy `#0F2A3D` | Care Teal `#0E7C86` | Mint Mist `#E6F4F5` (sections & cards) | `#FFFFFF` | Bright red as main colour; heavy cold dark themes |
| 02 | Finance & Fintech | Secure, stable, smart | Cloud `#F7F9FC` | Bank Navy `#0B1F3A` | Growth Green `#0F7A55` | Steel Mist `#DCE3EE` (cards & borders) | `#FFFFFF` | Neon/playful palettes; red only for losses/errors, never buttons |
| 03 | Restaurants & Food (cafés, bakeries) | Warm, appetising, inviting | Cream `#FFF8F0` | Roast Brown `#2B1A12` | Tomato Red `#C0391B` | Mustard `#F2C14E` (highlights & badges) | `#FFFFFF` | Blue or purple as main colour |
| 04 | Real Estate | Premium, trusted, aspirational | Linen `#FAF8F4` | Charcoal Blue `#1E2A32` | Bronze `#8C6B38` | Stone `#D8D2C4` (cards & borders) | `#FFFFFF` | Loud bright colours competing with photos |
| 05 | Tech & SaaS | Modern, innovative, clear | White `#FFFFFF` | Slate Ink `#0F172A` | Indigo `#4F46E5` | Lavender Mist `#EEF2FF` (sections & cards) | `#FFFFFF` | Rainbow gradients; more than one bright accent |
| 06 | Beauty & Skincare | Soft, luxurious, gentle | Porcelain `#FBF6F3` | Cocoa `#3A2E2B` | Rose Clay `#A65E4C` | Nude `#EAD7CF` (sections & cards) | `#FFFFFF` | Harsh primaries; pure black backgrounds |
| 07 | Fitness & Gyms | Energetic, bold, powerful | Iron Black `#0D0D0D` | Chalk `#F5F5F5` | Volt Lime `#D4FF3A` | Graphite `#262626` (cards & panels) | `#111111` | Soft pastels as main colours |
| 08 | Education & Coaching | Friendly, optimistic, clear | White `#FFFFFF` | Scholar Navy `#1F2A44` | Bright Amber `#F59E0B` | Sky Tint `#E8F0FE` (sections & cards) | `#111111` | Childish rainbows for adults; dull all-grey |
| 09 | Legal & Consulting | Authoritative, serious, experienced | Parchment `#F5F3EF` | Counsel Ink `#1A1F2B` | Oxblood `#7A1F2B` | Muted Gold `#A08C6B` (lines & details) | `#FFFFFF` | Bright accents, playful colours, trendy gradients |
| 10 | Eco & Organic Brands | Natural, honest, grounded | Oat `#F5F1E6` | Forest `#24331F` | Leaf Green `#3F6E31` | Earth `#C9A86A` (highlights & badges) | `#FFFFFF` | Synthetic neon greens; glossy plastic colours |

## How to apply
1. During planning (step 1.1), name the industry and the palette you'll use, and show the user the 4 hex codes.
2. Put them in CSS variables (or the theme settings): `--bg` (60%), `--ink` (text), `--accent` (buttons/links only), `--support`.
3. If the client has its own brand colours or logo, keep the brand colour as the accent if it passes AA. Otherwise ask the user.
4. In the pre-flight audit (2.1), check: accent used only on buttons/links, the split is roughly 60/30/10, and contrast passes AA.
