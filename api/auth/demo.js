import crypto from 'node:crypto';
import { getSql, ensureSchema } from '../../lib/db.js';
import { hashPassword, createSession, sendJson, assertSameOrigin, checkRateLimit, getClientIp } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!assertSameOrigin(req, res)) return;
  try {
    const sql = getSql();
    await ensureSchema(sql);
    if (!(await checkRateLimit(sql, res, `demo:${getClientIp(req)}`, 15, 600))) return;
    let rows = await sql`SELECT id, username, email FROM users WHERE username_lower = 'alexrivera' LIMIT 1`;
    if (!rows.length) {
      const id = 'usr_demo_alexrivera';
      const { salt, hash } = hashPassword(crypto.randomBytes(24).toString('hex'));
      await sql`
        INSERT INTO users (id, username, username_lower, email, password_hash, password_salt)
        VALUES (${id}, 'AlexRivera', 'alexrivera', 'alex@ecart.store', ${hash}, ${salt})
        ON CONFLICT (username_lower) DO NOTHING`;
      rows = await sql`SELECT id, username, email FROM users WHERE username_lower = 'alexrivera' LIMIT 1`;
    }
    const u = rows[0];
    await createSession(sql, res, u.id);
    return sendJson(res, 200, { user: { id: u.id, username: u.username, email: u.email } });
  } catch (err) {
    console.error('demo login error:', err?.message);
    return sendJson(res, 500, { error: 'Demo sign in failed.' });
  }
}
