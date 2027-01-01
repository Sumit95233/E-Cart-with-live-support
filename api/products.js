import { getSql, ensureSchema } from '../lib/db.js';
import { sendJson } from '../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'Method not allowed' });
  try {
    const sql = getSql();
    await ensureSchema(sql);
    const rows = await sql`
      SELECT id, name, category, price, rating, reviews_count, image
      FROM products
      WHERE active = TRUE
      ORDER BY category ASC, name ASC`;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.statusCode = 200;
    if (req.method === 'HEAD') { res.end(); return; }
    res.end(JSON.stringify({
      products: rows.map((r) => ({
        id: r.id,
        name: r.name,
        category: r.category,
        price: Number(r.price),
        rating: Number(r.rating),
        reviewsCount: Number(r.reviews_count),
        image: r.image
      }))
    }));
  } catch (err) {
    console.error('products api error:', err?.message);
    return sendJson(res, 503, { error: 'Catalog unavailable.' });
  }
}
