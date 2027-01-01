import crypto from 'node:crypto';

export const SESSION_COOKIE = 'ecart_sid';
export const GUEST_COOKIE = 'ecart_gid';
const SESSION_DAYS = 30;
const IS_PROD = process.env.VERCEL_ENV === 'production' || process.env.NODE_ENV === 'production';

export function hashPassword(password, saltHex = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(String(password), saltHex, 64).toString('hex');
  return { salt: saltHex, hash: derived };
}

export function verifyPassword(password, saltHex, expectedHex) {
  if (!password || !saltHex || !expectedHex) return false;
  try {
    const derived = crypto.scryptSync(String(password), saltHex, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

export function sha256Hex(val) {
  return crypto.createHash('sha256').update(String(val)).digest('hex');
}

export function parseCookies(req) {
  const raw = req.headers?.cookie || req.headers?.get?.('cookie') || '';
  const out = {};
  for (const part of raw.split(';')) {
    const i = part.indexOf('=');
    if (i < 1) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    try { out[k] = decodeURIComponent(v); } catch { out[k] = v; }
  }
  return out;
}

export function buildCookie(name, value, maxAgeSec) {
  const parts = [`${name}=${encodeURIComponent(value)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${maxAgeSec}`];
  if (IS_PROD) parts.push('Secure');
  return parts.join('; ');
}

export function appendSetCookie(res, cookieStr) {
  const prev = res.getHeader('Set-Cookie');
  if (!prev) res.setHeader('Set-Cookie', [cookieStr]);
  else if (Array.isArray(prev)) res.setHeader('Set-Cookie', [...prev, cookieStr]);
  else res.setHeader('Set-Cookie', [prev, cookieStr]);
}

export async function createSession(sql, res, userId) {
  const raw = crypto.randomBytes(32).toString('base64url');
  const tokenHash = sha256Hex(raw);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400 * 1000).toISOString();
  await sql`INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (${tokenHash}, ${userId}, ${expiresAt})`;
  appendSetCookie(res, buildCookie(SESSION_COOKIE, raw, SESSION_DAYS * 86400));
}

export async function destroySession(sql, req, res) {
  const cookies = parseCookies(req);
  const raw = cookies[SESSION_COOKIE];
  if (raw) {
    await sql`DELETE FROM sessions WHERE token_hash = ${sha256Hex(raw)}`;
  }
  appendSetCookie(res, buildCookie(SESSION_COOKIE, '', 0));
}

export async function getSessionUser(sql, req) {
  const cookies = parseCookies(req);
  const raw = cookies[SESSION_COOKIE];
  if (!raw || raw.length < 20) return null;
  const rows = await sql`
    SELECT u.id, u.username, u.email, COALESCE(u.role, 'customer') AS role
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ${sha256Hex(raw)} AND s.expires_at > NOW()
    LIMIT 1`;
  return rows[0] || null;
}

export function getOrCreateGuestKey(req, res) {
  const cookies = parseCookies(req);
  const existing = cookies[GUEST_COOKIE];
  if (existing && /^[a-zA-Z0-9_-]{24,64}$/.test(existing)) return existing;
  const fresh = crypto.randomBytes(24).toString('base64url');
  appendSetCookie(res, buildCookie(GUEST_COOKIE, fresh, 180 * 86400));
  return fresh;
}

export function sendJson(res, status, data) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.statusCode = status;
  res.end(JSON.stringify(data));
}

export async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  const chunks = [];
  for await (const ch of req) {
    chunks.push(ch);
    if (Buffer.concat(chunks).length > 100_000) throw new Error('Payload too large');
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

export function cleanStr(v, max = 200) {
  return String(v ?? '').trim().slice(0, max);
}

export function getClientIp(req) {
  const xff = req.headers?.['x-forwarded-for'] || '';
  const first = String(xff).split(',')[0].trim();
  return first.slice(0, 64) || 'local';
}

export function assertSameOrigin(req, res) {
  const origin = req.headers?.origin;
  if (!origin) return true; // Non-browser curl/server clients have no Origin header
  const host = req.headers?.['x-forwarded-host'] || req.headers?.host || '';
  try {
    const oHost = new URL(origin).host;
    if (oHost === host) return true;
  } catch {}
  sendJson(res, 403, { error: 'Cross-origin request blocked.' });
  return false;
}

export async function checkRateLimit(sql, res, bucketKey, maxHits, windowSec) {
  const key = sha256Hex(bucketKey).slice(0, 32);
  const resetIso = new Date(Date.now() + windowSec * 1000).toISOString();
  const rows = await sql`
    INSERT INTO rate_limits (bucket, hits, reset_at)
    VALUES (${key}, 1, ${resetIso})
    ON CONFLICT (bucket) DO UPDATE SET
      hits = CASE WHEN rate_limits.reset_at <= NOW() THEN 1 ELSE rate_limits.hits + 1 END,
      reset_at = CASE WHEN rate_limits.reset_at <= NOW() THEN ${resetIso} ELSE rate_limits.reset_at END
    RETURNING hits, reset_at`;
  const row = rows[0];
  if (row && row.hits > maxHits) {
    const retryAfter = Math.max(1, Math.ceil((new Date(row.reset_at).getTime() - Date.now()) / 1000));
    res.setHeader('Retry-After', String(retryAfter));
    sendJson(res, 429, { error: 'Too many requests. Please slow down and try again shortly.', retryAfter });
    return false;
  }
  return true;
}

export async function requireAdmin(sql, req, res) {
  const user = await getSessionUser(sql, req);
  if (!user) {
    sendJson(res, 401, { error: 'Authentication required.' });
    return null;
  }
  const allowList = String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const isAdmin = user.role === 'admin' || (user.email && allowList.includes(user.email.toLowerCase()));
  if (!isAdmin) {
    sendJson(res, 403, { error: 'Admin access required.' });
    return null;
  }
  return user;
}
