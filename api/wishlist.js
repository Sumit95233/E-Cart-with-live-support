import { getSql, ensureSchema } from '../lib/db.js';
import { getSessionUser, getOrCreateGuestKey, readBody, sendJson, cleanStr, assertSameOrigin, checkRateLimit, getClientIp } from '../lib/auth.js';

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureSchema(sql);
    const user = await getSessionUser(sql, req);
    const ownerKey = user ? `u:${user.id}` : `g:${getOrCreateGuestKey(req, res)}`;

    if (req.method === 'GET') {
      const rows = await sql`
        SELECT product_id FROM wishlist_items WHERE owner_key = ${ownerKey} ORDER BY created_at DESC LIMIT 100`;
      return sendJson(res, 200, { items: rows.map((r) => r.product_id) });
    }

    if (req.method === 'POST') {
      if (!assertSameOrigin(req, res)) return;
      if (!(await checkRateLimit(sql, res, `wish:${getClientIp(req)}`, 40, 300))) return;
      const body = await readBody(req);
      const productId = cleanStr(body.productId, 120);
      if (!productId) return sendJson(res, 400, { error: 'productId required.' });
      await sql`
        INSERT INTO wishlist_items (owner_key, product_id)
        VALUES (${ownerKey}, ${productId})
        ON CONFLICT (owner_key, product_id) DO NOTHING`;
      return sendJson(res, 201, { ok: true, productId });
    }

    if (req.method === 'DELETE') {
      if (!assertSameOrigin(req, res)) return;
      const body = await readBody(req);
      const productId = cleanStr(body.productId, 120);
      if (!productId) return sendJson(res, 400, { error: 'productId required.' });
      await sql`DELETE FROM wishlist_items WHERE owner_key = ${ownerKey} AND product_id = ${productId}`;
      return sendJson(res, 200, { ok: true, productId });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('wishlist api error:', err?.message);
    return sendJson(res, 500, { error: 'Wishlist service unavailable.' });
  }
}
