import crypto from 'node:crypto';
import { getSql, ensureSchema } from '../../lib/db.js';
import { hashPassword, createSession, readBody, sendJson, cleanStr, assertSameOrigin, checkRateLimit, getClientIp } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
  if (!assertSameOrigin(req, res)) return;
  try {
    const body = await readBody(req);
    const username = cleanStr(body.username, 40);
    const email = cleanStr(body.email, 120).toLowerCase();
    const password = String(body.password || '');

    if (username.length < 2 || !/^[a-zA-Z0-9._ -]+$/.test(username)) {
      return sendJson(res, 400, { error: 'Username must be 2-40 characters (letters, numbers, spaces, . _ -).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return sendJson(res, 400, { error: 'Enter a valid email address.' });
    }
    if (password.length < 6 || password.length > 128) {
      return sendJson(res, 400, { error: 'Password must be 6-128 characters.' });
    }

    const sql = getSql();
    await ensureSchema(sql);
    if (!(await checkRateLimit(sql, res, `register:${getClientIp(req)}`, 5, 900))) return;
    const existing = await sql`
      SELECT id FROM users WHERE username_lower = ${username.toLowerCase()} OR email = ${email} LIMIT 1`;
    if (existing.length) {
      return sendJson(res, 409, { error: 'Username or email is already registered.' });
    }

    const id = 'usr_' + crypto.randomBytes(12).toString('hex');
    const { salt, hash } = hashPassword(password);
    await sql`
      INSERT INTO users (id, username, username_lower, email, password_hash, password_salt)
      VALUES (${id}, ${username}, ${username.toLowerCase()}, ${email}, ${hash}, ${salt})`;
    await createSession(sql, res, id);
    return sendJson(res, 201, { user: { id, username, email } });
  } catch (err) {
    console.error('register error:', err?.message);
    return sendJson(res, 500, { error: 'Registration failed. Please try again.' });
  }
}
