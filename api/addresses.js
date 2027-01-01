import crypto from 'node:crypto';
import { getSql, ensureSchema } from '../lib/db.js';
import { getSessionUser, getOrCreateGuestKey, readBody, sendJson, cleanStr, assertSameOrigin, checkRateLimit, getClientIp } from '../lib/auth.js';

function mapAddr(r) {
  return {
    id: r.id,
    name: r.name,
    phone: r.phone,
    line: r.line,
    city: r.city,
    pin: r.pin,
    isDefault: Boolean(r.is_default)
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
        ? await sql`SELECT * FROM addresses WHERE user_id = ${user.id} ORDER BY is_default DESC, created_at ASC LIMIT 10`
        : await sql`SELECT * FROM addresses WHERE guest_key = ${guestKey} ORDER BY is_default DESC, created_at ASC LIMIT 10`;
      return sendJson(res, 200, { addresses: rows.map(mapAddr) });
    }

    if (req.method === 'POST') {
      if (!assertSameOrigin(req, res)) return;
      if (!(await checkRateLimit(sql, res, `addr:${getClientIp(req)}`, 15, 600))) return;
      const body = await readBody(req);
      const name = cleanStr(body.name, 80);
      const phone = cleanStr(body.phone, 20);
      const line = cleanStr(body.line, 200);
      const city = cleanStr(body.city, 80);
      const pin = cleanStr(body.pin, 12);
      if (name.length < 2 || phone.length < 6 || line.length < 4 || city.length < 2 || pin.length < 4) {
        return sendJson(res, 400, { error: 'Please fill all address fields.' });
      }
      const existing = user
        ? await sql`SELECT COUNT(*)::int AS cnt FROM addresses WHERE user_id = ${user.id}`
        : await sql`SELECT COUNT(*)::int AS cnt FROM addresses WHERE guest_key = ${guestKey}`;
      if (existing[0].cnt >= 10) return sendJson(res, 400, { error: 'Maximum 10 saved addresses reached.' });

      const isDefault = existing[0].cnt === 0;
      const id = 'ADDR' + crypto.randomBytes(5).toString('hex').toUpperCase();
      const rows = await sql`
        INSERT INTO addresses (id, user_id, guest_key, name, phone, line, city, pin, is_default)
        VALUES (${id}, ${user?.id || null}, ${guestKey}, ${name}, ${phone}, ${line}, ${city}, ${pin}, ${isDefault})
        RETURNING *`;
      return sendJson(res, 201, { address: mapAddr(rows[0]) });
    }

    if (req.method === 'PATCH') {
      if (!assertSameOrigin(req, res)) return;
      const body = await readBody(req);
      const id = cleanStr(body.id, 40);
      if (!id) return sendJson(res, 400, { error: 'Address ID required.' });
      if (user) {
        await sql`UPDATE addresses SET is_default = (id = ${id}) WHERE user_id = ${user.id}`;
      } else {
        await sql`UPDATE addresses SET is_default = (id = ${id}) WHERE guest_key = ${guestKey}`;
      }
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'DELETE') {
      if (!assertSameOrigin(req, res)) return;
      const body = await readBody(req);
      const id = cleanStr(body.id, 40);
      if (!id) return sendJson(res, 400, { error: 'Address ID required.' });
      if (user) {
        await sql`DELETE FROM addresses WHERE id = ${id} AND user_id = ${user.id}`;
      } else {
        await sql`DELETE FROM addresses WHERE id = ${id} AND guest_key = ${guestKey}`;
      }
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('addresses api error:', err?.message);
    return sendJson(res, 500, { error: 'Addresses service unavailable.' });
  }
}
