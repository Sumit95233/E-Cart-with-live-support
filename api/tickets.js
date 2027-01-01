import crypto from 'node:crypto';
import { getSql, ensureSchema } from '../lib/db.js';
import { getSessionUser, getOrCreateGuestKey, readBody, sendJson, cleanStr, assertSameOrigin, checkRateLimit, getClientIp } from '../lib/auth.js';

function mapTicket(r) {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    message: r.message,
    status: r.status,
    date: new Date(r.created_at).toLocaleDateString('en-IN')
  };
}

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureSchema(sql);
    const user = await getSessionUser(sql, req);
    const guestKey = user ? null : getOrCreateGuestKey(req, res);

    if (req.method === 'GET') {
      const rows = user
        ? await sql`SELECT * FROM support_tickets WHERE user_id = ${user.id} ORDER BY created_at DESC LIMIT 30`
        : await sql`SELECT * FROM support_tickets WHERE guest_key = ${guestKey} ORDER BY created_at DESC LIMIT 30`;
      return sendJson(res, 200, { tickets: rows.map(mapTicket) });
    }

    if (req.method === 'POST') {
      if (!assertSameOrigin(req, res)) return;
      if (!(await checkRateLimit(sql, res, `ticket:${getClientIp(req)}`, 5, 900))) return;
      const body = await readBody(req);
      const name = cleanStr(body.name, 80);
      const email = cleanStr(body.email, 120).toLowerCase();
      const message = cleanStr(body.message, 1500);
      if (name.length < 2) return sendJson(res, 400, { error: 'Name is required.' });
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return sendJson(res, 400, { error: 'Valid email is required.' });
      if (message.length < 5) return sendJson(res, 400, { error: 'Message must be at least 5 characters.' });

      const id = 'TKT' + String(crypto.randomInt(10000, 99999));
      const rows = await sql`
        INSERT INTO support_tickets (id, user_id, guest_key, name, email, message, status)
        VALUES (${id}, ${user?.id || null}, ${guestKey}, ${name}, ${email}, ${message}, 'Open')
        RETURNING *`;
      return sendJson(res, 201, { ticket: mapTicket(rows[0]) });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('tickets api error:', err?.message);
    return sendJson(res, 500, { error: 'Support tickets service unavailable.' });
  }
}
