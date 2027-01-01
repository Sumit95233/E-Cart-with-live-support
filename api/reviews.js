import crypto from 'node:crypto';
import { getSql, ensureSchema } from '../lib/db.js';
import { getSessionUser, readBody, sendJson, cleanStr, assertSameOrigin, checkRateLimit, getClientIp } from '../lib/auth.js';

function mapReview(r) {
  return {
    id: r.id,
    productId: r.product_id,
    user: r.author,
    stars: Number(r.stars),
    text: r.text,
    date: new Date(r.created_at).toLocaleDateString('en-IN')
  };
}

export default async function handler(req, res) {
  try {
    const sql = getSql();
    await ensureSchema(sql);

    if (req.method === 'GET') {
      const url = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
      const productId = cleanStr(url.searchParams.get('productId'), 120);
      if (!productId) return sendJson(res, 400, { error: 'productId query parameter required.' });
      const rows = await sql`
        SELECT id, product_id, author, stars, text, created_at
        FROM product_reviews
        WHERE product_id = ${productId}
        ORDER BY created_at DESC LIMIT 40`;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=15, stale-while-revalidate=60');
      res.statusCode = 200;
      res.end(JSON.stringify({ reviews: rows.map(mapReview) }));
      return;
    }

    if (req.method === 'POST') {
      if (!assertSameOrigin(req, res)) return;
      if (!(await checkRateLimit(sql, res, `review:${getClientIp(req)}`, 10, 900))) return;
      const body = await readBody(req);
      const productId = cleanStr(body.productId, 120);
      const text = cleanStr(body.text, 500);
      const stars = Math.min(5, Math.max(1, Math.round(Number(body.stars) || 5)));
      if (!productId || text.length < 2) {
        return sendJson(res, 400, { error: 'Valid productId and review text (min 2 chars) required.' });
      }
      const user = await getSessionUser(sql, req);
      const author = user?.username || 'Verified Guest';
      const id = 'REV' + crypto.randomBytes(6).toString('hex').toUpperCase();
      const rows = await sql`
        INSERT INTO product_reviews (id, product_id, user_id, author, stars, text)
        VALUES (${id}, ${productId}, ${user?.id || null}, ${author}, ${stars}, ${text})
        RETURNING id, product_id, author, stars, text, created_at`;
      return sendJson(res, 201, { review: mapReview(rows[0]) });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('reviews api error:', err?.message);
    return sendJson(res, 500, { error: 'Reviews service unavailable.' });
  }
}
