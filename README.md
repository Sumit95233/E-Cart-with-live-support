# E-Cart — Spatial 3D Online Store with Live Support

Fast, responsive, scroll-driven 3D e-commerce flagship for electronics, footwear, apparel, and accessories — built with a bespoke **Stitch Design System** (OLED Obsidian `#05070B` × Electric Cobalt `#3B82F6` × Glacier Ice-Cyan `#38BDF8`), Three.js WebGL particle depth void, native zero-lag JavaScript, and Tailwind CSS.

## Live Links
- **Production:** https://e-cart-with-live-support.vercel.app
- **Repository:** https://github.com/Sumit95233/E-Cart-with-live-support
- **Stitch Project:** `E-CART — Spatial 3D Scrollable Flagship Store` (`11897291028292744508`)

## Key Features
- **Bespoke 3D Spatial Storefront** — Floating glass pill navbar, split hero (`BUILT FOR DEPTH.`) with drag/hover-to-tilt 3D vitrine, `PHONE / SHOES / AUDIO / SHELL` switcher, and WebGL cobalt/ice-cyan particle field.
- **Scroll-Scrubbed 3D Cinema Reel** — Sticky showcase with live `FRAME 01 / 100` telemetry, `Auto Play` toggle, rotating 3D studio renders, frosted spec rows, and 4 clickable beats (`01 Tech` – `04 Apparel`).
- **Shop by World & Trending 3D Drops** — Asymmetrical 7/5 + 5/7 spatial category portals and 6 fast-loading studio 3D renders (`cobalt_*_3d.jpg`, ~244KB total) with cursor-reactive volumetric spotlights.
- **Interactive 3D Product Lab** — Drag-to-rotate 360° inspector with `YAW° · PITCH°` HUD, pulsing cobalt hotspots, angle presets, `←`/`→` keyboard navigation, colorway/size selectors, and direct `Add to Bag`.
- **Full 68+ Product Catalog & Stitch Bag Drawer** — Guest-friendly browsing, live search (`/` & `Ctrl+K`), wishlist, 3-product compare, view density toggle, `FLAT500` unlock meter, copyable promo pills (`SAVE20`, `WELCOME10`, `FLAT500`), and 2-step checkout (COD / UPI / Card).
- **Orders, Printable Invoices & 24/7 Live Support** — Instant order tracking timeline, invoices, and guest-enabled Live Support drawer (order ID lookup, promo codes, FAQs, optional local BYO Gemini API key).
- **Offline-Ready PWA & CI Validation** — Service Worker (`sw.js`, `ecart-v44`) and automated validation (`tests/validate_site.py`).

## Demo Account (Optional — Guests can browse, cart & chat immediately)
- **Username:** `AlexRivera` (or click **Continue as Demo**)
- **Password:** `Demo@2026`

## Project Structure
- `E-cart.html` — Main storefront, hero, cinema reel, 68+ product catalog, checkout, orders & support
- `store-3d.css` — Bespoke Stitch Cobalt × Ice-Cyan OLED spatial design system (`Space Grotesk`, `DM Sans`, `JetBrains Mono`)
- `store-3d.js` — WebGL particle void, hero 3D vitrine, cinema scroll reel, 3D Product Lab, spotlights & bag enhancements
- `modern-store.css` / `modern-store.js` — Core UI engine (lookbook, compare, `Ctrl+K`, view density, toasts, quick-bag)
- `live-support.js` — Floating OLED Live Support chat drawer
- `cobalt_*_3d.jpg` — 6 optimized 800×800 dark-studio 3D product renders
- `sw.js` — Service Worker (`ecart-v44`)
- `tests/validate_site.py` — CI checks (required files, JSON, secret scan, theme cleanliness, exact-case image paths, JS syntax)

## Local Run & Validation
```bash
python -m http.server 5500
# Open http://localhost:5500/E-cart.html

python tests/validate_site.py
```
