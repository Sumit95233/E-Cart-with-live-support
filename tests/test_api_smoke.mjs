const BASE = process.env.BASE_URL || 'https://e-cart-with-live-support.vercel.app';
const assert = (cond, msg) => { if (!cond) throw new Error(`FAIL: ${msg}`); };

async function run() {
  // 1. Health GET & HEAD
  const hHead = await fetch(`${BASE}/api/health`, { method: 'HEAD' });
  assert(hHead.status === 200, `HEAD /api/health expected 200, got ${hHead.status}`);
  const h = await (await fetch(`${BASE}/api/health`)).json();
  assert(h.ok === true && h.db === 'neon-postgres', 'health db check failed');

  // 2. Catalog endpoint
  const pRes = await fetch(`${BASE}/api/products`);
  assert(pRes.status === 200, `GET /api/products expected 200, got ${pRes.status}`);
  const { products } = await pRes.json();
  assert(Array.isArray(products) && products.length >= 70, `expected >=70 products, got ${products?.length}`);

  // 3. Cross-origin CSRF protection
  const csrf = await fetch(`${BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Origin': 'https://evil.example.com' },
    body: '{}'
  });
  assert(csrf.status === 403, `CSRF guard expected 403, got ${csrf.status}`);

  // 4. Unknown product rejection (zero-trust pricing)
  const bad = await fetch(`${BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ items: [{ id: 'nonexistent-smoke-id', price: 1, quantity: 1 }], paymentMethod: 'cod' })
  });
  assert(bad.status === 400, `fake product expected 400, got ${bad.status}`);

  // 5. Method guard
  const m = await fetch(`${BASE}/api/auth/login`, { method: 'GET' });
  assert(m.status === 405, `GET /api/auth/login expected 405, got ${m.status}`);

  const adm = await fetch(`${BASE}/api/admin/overview`);
  assert(adm.status === 401, `unauth /api/admin/overview expected 401, got ${adm.status}`);

  console.log(`API SMOKE PASSED against ${BASE}: health=${h.latencyMs}ms, products=${products.length}, CSRF=403, fakeProd=400, method=405, adminRBAC=401`);
}

run().catch((err) => { console.error(err.message); process.exit(1); });
