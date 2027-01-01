import { getSql, ensureSchema } from '../../lib/db.js';
import { getSessionUser, sendJson } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  try {
    const sql = getSql();
    await ensureSchema(sql);
    const user = await getSessionUser(sql, req);
    return sendJson(res, 200, { user });
  } catch (err) {
    console.error('me error:', err?.message);
    return sendJson(res, 200, { user: null });
  }
}
