import { getSql, ensureSchema } from '../../lib/db.js';
import { destroySession, sendJson } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  try {
    const sql = getSql();
    await ensureSchema(sql);
    await destroySession(sql, req, res);
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    console.error('logout error:', err?.message);
    return sendJson(res, 500, { error: 'Logout failed.' });
  }
}
