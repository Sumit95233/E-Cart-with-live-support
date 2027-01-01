import { getSql, ensureSchema } from '../../lib/db.js';
import { requireAdmin, readBody, sendJson, cleanStr, assertSameOrigin } from '../../lib/auth.js';

const ALLOWED = new Set(['Processing', 'Shipped', 'Delivered', 'Cancelled']);

export default async function handler(req, res) {
  if (req.method !== 'PATCH') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!assertSameOrigin(req, res)) return;
  try {
    const sql = getSql();
    await ensureSchema(sql);
    const admin = await requireAdmin(sql, req, res);
    if (!admin) return;

    const body = await readBody(req);
    const id = cleanStr(body.id, 40);
    const status = cleanStr(body.status, 24);
    if (!id || !ALLOWED.has(status)) return sendJson(res, 400, { error: 'Valid order id and status required.' });

    const existing = await sql`SELECT id, dates_json FROM orders WHERE id = ${id} LIMIT 1`;
    if (!existing.length) return sendJson(res, 404, { error: 'Order not found.' });

    const dates = { ...(existing[0].dates_json || {}) };
    const today = new Date().toLocaleDateString('en-IN');
    if (status === 'Shipped' && !dates.shipped) dates.shipped = today;
    if (status === 'Delivered' && !dates.delivered) dates.delivered = today;

    await sql`UPDATE orders SET status = ${status}, dates_json = ${JSON.stringify(dates)}::jsonb WHERE id = ${id}`;
    return sendJson(res, 200, { ok: true, id, status });
  } catch (err) {
    console.error('admin order update error:', err?.message);
    return sendJson(res, 500, { error: 'Could not update order.' });
  }
}
