import { getSql, ensureSchema } from '../../lib/db.js';
import { requireAdmin, readBody, sendJson, cleanStr, assertSameOrigin } from '../../lib/auth.js';

const ALLOWED = new Set(['Open', 'In Progress', 'Resolved']);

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
    if (!id || !ALLOWED.has(status)) return sendJson(res, 400, { error: 'Valid ticket id and status required.' });

    const rows = await sql`UPDATE support_tickets SET status = ${status} WHERE id = ${id} RETURNING id, status`;
    if (!rows.length) return sendJson(res, 404, { error: 'Ticket not found.' });
    return sendJson(res, 200, { ok: true, ticket: rows[0] });
  } catch (err) {
    console.error('admin ticket update error:', err?.message);
    return sendJson(res, 500, { error: 'Could not update ticket.' });
  }
}
