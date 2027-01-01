import { getSql, ensureSchema } from '../lib/db.js';
import { sendJson } from '../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'Method not allowed' });
  const t0 = Date.now();
  try {
    const sql = getSql();
    await ensureSchema(sql);
    await sql`SELECT 1 AS ok`;
    if (req.method === 'HEAD') { res.setHeader('Cache-Control', 'no-store'); res.statusCode = 200; res.end(); return; }
    return sendJson(res, 200, { ok: true, db: 'neon-postgres', latencyMs: Date.now() - t0 });
  } catch (err) {
    console.error('health check failed:', err?.message);
    return sendJson(res, 503, { ok: false, error: 'Database unavailable' });
  }
}
