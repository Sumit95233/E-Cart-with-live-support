# E-Cart — Modern Online Store with Live Support

Fast, lightweight, industry-grade e-commerce storefront for clothing, footwear, accessories, and electronics — built with pure native JavaScript, Tailwind CSS, and a zero-lag Editorial Light design system (no WebGL, no scroll-jacking, no heavy animation bundles).

## Live Links
- **Production:** https://e-cart-with-live-support.vercel.app
- **Repository:** https://github.com/Sumit95233/E-Cart-with-live-support

## Key Features
- **Fast Editorial Storefront** — Crisp light UI on cool studio surfaces where white-background product photos blend seamlessly, `content-visibility: auto` lazy rendering, and instant native scrolling.
- **Complete Shopping Flow** — 68+ curated products, live search (`/` & `Ctrl+K`), category filters, wishlist, price slider, sorting, and **4-Col / 3-Col / List** layout toggle.
- **Trending Carousel & Side-by-Side Compare** — Curated horizontal lookbook (`01`–`08`) and 3-product comparison matrix with lowest-price and top-rating highlights.
- **Slide-Over Bag Drawer & Express Checkout** — Persistent cart, `FLAT500` unlock meter, cross-sell recommendations, saved address book, COD / UPI / Card payments, and promo codes (`SAVE20`, `WELCOME10`, `FLAT500`).
- **Order Tracking & Invoices** — Order stats, search, status filter, progress timeline, and clean printable invoices.
- **Live Customer Support** — Floating support drawer with order ID lookup, promo info, FAQs, support ticket logging, and optional local BYO Gemini API key support.
- **Offline-Ready PWA** — Lightweight Service Worker (`sw.js`) and `manifest.webmanifest`.

## Demo Credentials
- **Username:** `AlexRivera` (or click **Try Demo Account**)
- **Password:** `Demo@2026`

## Project Structure
- `E-cart.html` — Main storefront, product catalog, checkout, orders & support views
- `modern-store.css` — Unified Editorial Light design system
- `modern-store.js` — Native zero-lag UI engine (bag drawer, lookbook, compare, `Ctrl+K`, view density, toasts, quick-bag)
- `live-support.js` — Floating Live Support chat drawer
- `sw.js` — Service Worker (`ecart-v8`)
- `tests/validate_site.py` — Automated CI checks (JSON, secret scan, theme cleanliness, exact-case image paths, JS syntax)

## Local Run & Validation
```bash
python -m http.server 5500
# Open http://localhost:5500/E-cart.html

python tests/validate_site.py
```
