import { getSql, ensureSchema } from '../../lib/db.js';
import { requireAdmin, readBody, sendJson, cleanStr, assertSameOrigin } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'PATCH') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!assertSameOrigin(req, res)) return;
  try {
    const sql = getSql();
    await ensureSchema(sql);
    const admin = await requireAdmin(sql, req, res);
    if (!admin) return;

    const body = await readBody(req);
    const id = cleanStr(body.id, 120);
    if (!id) return sendJson(res, 400, { error: 'Product id required.' });

    const existing = await sql`SELECT id, price, active FROM products WHERE id = ${id} LIMIT 1`;
    if (!existing.length) return sendJson(res, 404, { error: 'Product not found.' });

    let nextPrice = Number(existing[0].price);
    if (body.price !== undefined) {
      const p = Math.round(Number(body.price) * 100) / 100;
      if (!Number.isFinite(p) || p <= 0 || p > 500000) {
        return sendJson(res, 400, { error: 'Price must be between 1 and 500000.' });
      }
      nextPrice = p;
    }
    const nextActive = typeof body.active === 'boolean' ? body.active : Boolean(existing[0].active);

    const rows = await sql`
      UPDATE products SET price = ${nextPrice}, active = ${nextActive}, updated_at = NOW()
      WHERE id = ${id}
      RETURNING id, name, category, price, active`;
    return sendJson(res, 200, {
      ok: true,
      product: { ...rows[0], price: Number(rows[0].price), active: Boolean(rows[0].active) }
    });
  } catch (err) {
    console.error('admin product update error:', err?.message);
    return sendJson(res, 500, { error: 'Could not update product.' });
  }
}
