import { getSql, ensureSchema } from '../../lib/db.js';
import { verifyPassword, createSession, readBody, sendJson, cleanStr, assertSameOrigin, checkRateLimit, getClientIp } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!assertSameOrigin(req, res)) return;
  try {
    const body = await readBody(req);
    const ident = cleanStr(body.username || body.email, 120).toLowerCase();
    const password = String(body.password || '');
    if (!ident || !password) return sendJson(res, 400, { error: 'Username and password are required.' });

    const sql = getSql();
    await ensureSchema(sql);
    if (!(await checkRateLimit(sql, res, `login:${getClientIp(req)}:${ident}`, 10, 600))) return;
    const rows = await sql`
      SELECT id, username, email, password_hash, password_salt
      FROM users WHERE username_lower = ${ident} OR email = ${ident} LIMIT 1`;
    const u = rows[0];
    if (!u || !verifyPassword(password, u.password_salt, u.password_hash)) {
      return sendJson(res, 401, { error: 'Invalid username or password.' });
    }
    await createSession(sql, res, u.id);
    return sendJson(res, 200, { user: { id: u.id, username: u.username, email: u.email } });
  } catch (err) {
    console.error('login error:', err?.message);
    return sendJson(res, 500, { error: 'Sign in failed. Please try again.' });
  }
}
