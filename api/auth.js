import crypto from 'node:crypto';
import { getSql, ensureSchema } from '../lib/db.js';
import {
  hashPassword, verifyPassword, createSession, destroySession, getSessionUser,
  readBody, sendJson, cleanStr, assertSameOrigin, checkRateLimit, getClientIp
} from '../lib/auth.js';

function getAction(req) {
  const url = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
  const q = url.searchParams.get('action');
  if (q) return q.toLowerCase();
  const m = url.pathname.match(/\/api\/auth\/([a-z]+)/i);
  return m ? m[1].toLowerCase() : '';
}

export default async function handler(req, res) {
  const action = getAction(req);
  try {
    const sql = getSql();
    await ensureSchema(sql);

    if (action === 'me') {
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      const user = await getSessionUser(sql, req);
      return sendJson(res, 200, { user });
    }

    if (action === 'logout') {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      if (!assertSameOrigin(req, res)) return;
      await destroySession(sql, req, res);
      return sendJson(res, 200, { ok: true });
    }

    if (action === 'demo') {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      if (!assertSameOrigin(req, res)) return;
      if (!(await checkRateLimit(sql, res, `demo:${getClientIp(req)}`, 15, 600))) return;
      let rows = await sql`SELECT id, username, email FROM users WHERE username_lower = 'alexrivera' LIMIT 1`;
      if (!rows.length) {
        const id = 'usr_demo_alexrivera';
        const { salt, hash } = hashPassword(crypto.randomBytes(24).toString('hex'));
        await sql`
          INSERT INTO users (id, username, username_lower, email, password_hash, password_salt, role)
          VALUES (${id}, 'AlexRivera', 'alexrivera', 'alex@ecart.store', ${hash}, ${salt}, 'customer')
          ON CONFLICT (username_lower) DO NOTHING`;
        rows = await sql`SELECT id, username, email FROM users WHERE username_lower = 'alexrivera' LIMIT 1`;
      }
      const u = rows[0];
      await createSession(sql, res, u.id);
      return sendJson(res, 200, { user: { id: u.id, username: u.username, email: u.email } });
    }

    if (action === 'login') {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      if (!assertSameOrigin(req, res)) return;
      const body = await readBody(req);
      const ident = cleanStr(body.username || body.email, 120).toLowerCase();
      const password = String(body.password || '');
      if (!ident || !password) return sendJson(res, 400, { error: 'Username and password are required.' });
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
    }

    if (action === 'register') {
      if (req.method !== 'POST') return sendJson(res, 405, { error: 'Method not allowed' });
      if (!assertSameOrigin(req, res)) return;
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
      if (!(await checkRateLimit(sql, res, `register:${getClientIp(req)}`, 5, 900))) return;
      const existing = await sql`
        SELECT id FROM users WHERE username_lower = ${username.toLowerCase()} OR email = ${email} LIMIT 1`;
      if (existing.length) return sendJson(res, 409, { error: 'Username or email is already registered.' });
      const id = 'usr_' + crypto.randomBytes(12).toString('hex');
      const { salt, hash } = hashPassword(password);
      await sql`
        INSERT INTO users (id, username, username_lower, email, password_hash, password_salt, role)
        VALUES (${id}, ${username}, ${username.toLowerCase()}, ${email}, ${hash}, ${salt}, 'customer')`;
      await createSession(sql, res, id);
      return sendJson(res, 201, { user: { id, username, email } });
    }

    return sendJson(res, 404, { error: 'Unknown auth endpoint.' });
  } catch (err) {
    console.error('auth api error:', action, err?.message);
    return sendJson(res, 500, { error: 'Authentication service unavailable.' });
  }
}
