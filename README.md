# E-Cart — Spider-Verse 3D Edition

A sleek, zero-build-step 3D e-commerce storefront with an integrated **Spider-Sense Live Support System**, persistent cart & wishlist, promo code checkout, and real-time order tracking.

## Highlights

- **Interactive 3D WebGL & Motion Stack** (`spiderverse-3d.js`, `spiderverse-3d.css`):
  - **Three.js r160 (ES Module)** — procedural 3D armored spider emblem, 3 orbiting multiverse portal rings, radial web lattice with pulsing signal nodes, floating shards, bokeh particles, and Brooklyn night skyline.
  - **Motion 11 (Framer Motion vanilla engine) & Lenis** (luid-motion.js, luid-motion.css) — buttery inertia scrolling, fluid blur-in section/card reveals, scroll progress laser bar, ambient aurora blur orbs, cinematic Login Welcome overlay, Exit confirmation modal & goodbye curtain.
  - **GSAP + ScrollTrigger** — snappy parallel entrance animations, 3D card flip transitions between Login / Register / Reset, view-reactive camera swoops, and login warp flash.
  - **Vanilla-Tilt** — hardware-accelerated 3D tilt and glare on category & product cards.
  - **Canvas-Confetti & Web-Silk Trail** — crimson/blue/cyan bursts on login, cart add, and order placement, plus interactive pointer trail and click web-shots.
  - **FX Toggle** — built-in `3D FX: ON/OFF` control plus automatic `prefers-reduced-motion` support.
- **Full E-Cart Shopping Flow** (`E-cart.html`):
  - Auth flows (Login, Register, Reset) with password toggles and 1-click Demo Login (`PeterParker`).
  - Live product search (press `/` shortcut), category chips, wishlist (`Saved`), and price/rating sort.
  - Persistent cart in `localStorage` with `+ / -` quantity steppers and clear-cart control.
  - Non-blocking toast notifications instead of intrusive alert dialogs.
  - 2-step checkout (COD, UPI with QR code, Card validation) with promo codes: `SPIDEY20` (20% off), `WEB10` (10% off), `FIRST500` (₹500 off orders ₹1,500+).
  - Orders dashboard with spend stats, search, status filtering, and simulated delivery progress tracking.
- **Spider-Sense Live Support System** (`live-support.js`):
  - Floating glassmorphic live chat drawer anchored over the entire storefront.
  - Works immediately offline with zero API keys (order ID lookup `#ECART...`, promo codes, delivery/returns/payment FAQs, quick-reply chips, persistent transcript).
  - Optional BYO **Gemini API key** toggle inside the widget gear menu (stored strictly in the user's browser `localStorage` — never committed to source control).

## Quick Start

```bash
# Option 1: Python
python -m http.server 5500 --bind 127.0.0.1

# Option 2: npm script
npm run dev
```

Open `http://localhost:5500` in your browser.

## Project Structure

```text
E-cart.html          # Main storefront, auth, catalog, checkout & orders app
index.html           # Entrypoint redirect for static hosting (Vercel / GitHub Pages)
spiderverse-3d.css   # Spider-Verse crimson/blue/cyan glassmorphism & 3D styles
spiderverse-3d.js    # Three.js WebGL scene, GSAP choreography, tilt & FX engine
fluid-motion.css     # Liquid aurora orbs, VisionOS blur, studio card & auth cinema styles
fluid-motion.js      # Motion 11 + Lenis smooth scroll & Login/Exit choreography
live-support.js      # Floating live support widget & optional BYO Gemini engine
vercel.json          # Vercel redirect configuration
package.json         # Clean dev/start scripts (zero unused dependencies)
```

## Security Note

Never commit API keys into client-side HTML/JS. Use the optional in-browser gear menu inside the Live Support drawer if you want to connect your own Gemini API key locally.

## Extra Pro Features (`ecart-extras.js`, `ecart-extras.css`)

- **Spider-Suit Theme Switcher** — switch live between **Classic (Red/Blue)**, **Miles Morales (Red/Violet/Teal)**, and **Iron Spider (Crimson/Gold)**, synced dynamically with the Three.js 3D lighting & rings.
- **Max Price Range Slider** — live ceiling slider right inside the catalog toolbar (`₹500`–`₹90,000`).
- **Recently Viewed Strip** — tracks your last 6 opened products in `localStorage`.
- **Interactive Product Reviews & Ratings** — post 1–5★ verified-note reviews inside any Quick-View modal.
- **Saved Address Book** — add/delete/set default shipping addresses and select them at checkout (shown in Orders & printable invoices).
- **Automated Quality CI** — `python tests/validate_site.py` runs via GitHub Actions on every push/PR (verifies exact-case asset paths, JSON configs, JS syntax, and zero leaked API keys).

## Pro Suite Upgrades (`ecart-command.js`, `ecart-compare.js`, `ecart-sound.js`, `ecart-pro-suite.css`)

- **Command Palette (`Ctrl+K` / `Cmd+K`)** — instant universal search across all 68 products, quick actions (Orders, Wishlist, Address Book, Live Support, Checkout, Exit), suit themes & FX toggles with keyboard arrow navigation.
- **Side-by-Side Product Compare (up to 3 items)** — floating Compare Dock + matrix modal highlighting the `LOWEST` price and `TOP` rating with instant Add-to-Cart.
- **Flash Deal Bar & Featured Drop Spotlight** — live countdown timer, 1-click copyable `SPIDEY20` coupon button, and 3 curated spotlight hero cards.
- **Quick-View 3D Zoom Loupe** — cursor-tracking `1.85×` zoom inside the product detail studio image stage.
- **Optional Web Audio SFX Engine** — zero-MP3 synthesized UI haptic clicks/chimes (defaults OFF; toggle via navbar `SFX` button).

## Beast Mode Upgrades (`spiderverse-3d.js`, `ecart-beast.js`, `ecart-beast.css`, `sw.js`)

- **Custom GLSL Multiverse Portal Shader** — real WebGL `ShaderMaterial` swirling plasma halo behind the 3D Spider emblem, dynamically synced with **Classic / Miles / Iron Spider** suit themes + mouse-tracking dynamic spotlight + scroll-depth camera zoom.
- **GSAP + ScrollTrigger Motion** — magnetic cursor-tracking CTAs (`quickTo`), scrubbed hero portal parallax, and animated hero stat counters.
- **Smart Cart Cross-Sell** — genuine `Complete Your Look` recommendations right inside the Cart Dropdown.
- **Global Keyboard Shortcuts (`?` cheat-sheet)** — `Ctrl+K` Command Palette, `/` Search, `T` Cycle Suit, `C` Compare, `L` Live Support, `F` 3D FX, `S` Sound FX, `Esc` Close.
- **Promo Confetti Side Cannons** — dual celebratory web-spark bursts when applying a valid promo code.
- **Offline-Ready PWA Service Worker** — network-first HTML + cache-first static shell caching (`sw.js`).

## Flagship Scroll & Bag UX (`ecart-scroll-ux.css`, `ecart-scroll-ux.js`)

- **Full-Height Slide-Over Shopping Bag Drawer** — smooth frosted glass drawer from the right edge with backdrop blur and live **`FIRST500` unlock progress meter**.
- **Kinetic Infinite Marquee Band** — smooth GPU-accelerated marquee ticker (pauses on hover).
- **Back-to-Top Circular Progress Ring Orb** — SVG ring fills as you scroll and glides cleanly to top via Lenis.
- **Desktop Section Jump Rail** — subtle right-edge dots tracking the active section (`Hero`, `Drops & Categories`, `Catalog`, `Why E-Cart`).
- **Editorial Bento Showcase** — asymmetrical 4-tile highlight grid with GSAP ScrollTrigger reveals.

- **Flagship Scroll & Storefront UX** — Single-row Floating Glass Island Navbar, Double-Bezel **Lookbook Runway** with drag/arrow scroll & progress bar, parallax category watermarks, sticky frosted Filter Dock with **4-Col / 3-Col / List** density toggle, velocity-reactive marquee, **Fly-to-Bag** thumbnail arc + badge pulse, copyable promo pills, and smart mobile **Quick-Bag** bar.
