# E-Cart — Spatial 3D Scrollable Full-Stack Storefront

Live Production: **https://e-cart-with-live-support.vercel.app**

A fast, OLED-obsidian, spatial 3D scrollable e-commerce storefront powered by **Neon Postgres (`sin1`)**, **Vercel Node.js `24.x` Serverless Functions (`sin1`)**, **Three.js WebGL particle void**, and **23 KB compiled Tailwind CSS** (`0` console errors, `0` console warnings).

## Highlights

- **Spatial 3D Design (Stitch):** Floating pill navbar, interactive drag-to-tilt hero vitrine, sticky scroll-scrubbed 3D Cinema Showcase, asymmetrical `SHOP BY WORLD` portals, 3×2 `TRENDING 3D DROPS`, and 360° Interactive 3D Product Lab modal with hotspots & angle presets.
- **Zero-Drama Minimal Auth:** Clean OLED Sign In / Register / Reset portal backed by Node `crypto.scryptSync` + `timingSafeEqual` and SHA-256 hashed `HttpOnly; Secure; SameSite=Lax` sessions in Neon Postgres. Guests can browse, cart, order, save addresses, review products, and chat without forced login walls.
- **Authoritative Server-Side Pricing:** All `74` products (`68` catalog + `6` flagship 3D drops) live in Postgres `products`. `POST /api/orders` ignores client-supplied prices/totals, looks up real prices from Postgres, enforces valid coupons (`SAVE20`, `WELCOME10`, `FLAT500`), and rejects unknown product IDs (`400`).
- **Hardened Security:**
  - `HSTS`, strict `CSP` (`object-src 'none'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`, zero runtime Tailwind CDN), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `COOP`, `Permissions-Policy`, `Referrer-Policy`.
  - Same-origin CSRF guard (`assertSameOrigin`) on mutating API routes.
  - Atomic Postgres sliding-window rate limiting (`rate_limits` table) across auth, orders, reviews, addresses, and tickets.
  - Consistent `escapeHtml(...)` XSS escaping across cart, checkout, orders, invoices, reviews, and addresses.
- **Performance:** `23 KB` compiled `tailwind.min.css`, compressed 900px progressive product JPEGs (`-2.83 MB`), 7-day `Cache-Control` on static images, offline-ready Service Worker (`ecart-v60`, bypassing `/api/`), and `sin1`-colocated Vercel Functions + Neon Postgres (`~5ms` warm DB ping).

## API Endpoints

| Route | Methods | Purpose |
| --- | --- | --- |
| `/api/health` | `GET` | Live Neon Postgres ping & latency |
| `/api/products` | `GET` | Authoritative `74`-item catalog (60s CDN cache) |
| `/api/auth/register` | `POST` | Create user account (`scrypt` + HttpOnly session) |
| `/api/auth/login` | `POST` | Rate-limited `timingSafeEqual` login |
| `/api/auth/demo` | `POST` | Server-side demo account session (`AlexRivera`) |
| `/api/auth/logout` | `POST` | Revoke Postgres session & clear cookie |
| `/api/auth/me` | `GET` | Fetch current authenticated user |
| `/api/orders` | `GET`, `POST`, `PATCH` | Zero-trust order creation, history & status simulation |
| `/api/tickets` | `GET`, `POST` | Support tickets persisted in Postgres |
| `/api/reviews` | `GET`, `POST` | Shared multi-user product reviews |
| `/api/addresses` | `GET`, `POST`, `PATCH`, `DELETE` | Synced address book (user or guest cookie) |
| `/api/wishlist` | `GET`, `POST`, `DELETE` | Cloud-synced wishlist (user or guest cookie) |
| `/api/admin/overview` | `GET` | Role-gated (`401`/`403`) KPIs, orders, tickets & catalog |
| `/api/admin/orders` | `PATCH` | Admin order status updates |
| `/api/admin/tickets` | `PATCH` | Admin ticket status updates |
| `/api/admin/products` | `PATCH` | Admin price & visibility updates |

### Admin Console
Visit `/admin.html` (`noindex, nofollow`). Demo accounts stay strictly `customer` role. Promote your own registered user via:
```bash
node scripts/promote-admin.mjs your@email.com
```

## Local Development & Verification

```bash
npm install
vercel env pull .env.local --yes
node scripts/seed-products.mjs   # Idempotently seed 74 products
python tests/validate_site.py    # Asset, security, CSP & JS syntax checks
npm run dev                      # Static preview on http://127.0.0.1:5500
```

> **Payments note:** Non-COD checkouts are transparently recorded as demo orders (`no live payment charged`) until live merchant keys (`RAZORPAY_KEY_ID`/`SECRET` or `STRIPE_SECRET_KEY`) are configured.
