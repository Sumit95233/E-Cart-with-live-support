import { getSql, ensureSchema } from '../lib/db.js';
import { requireAdmin, readBody, sendJson, cleanStr, assertSameOrigin } from '../lib/auth.js';

const ORDER_STATES = new Set(['Processing', 'Shipped', 'Delivered', 'Cancelled']);
const TICKET_STATES = new Set(['Open', 'In Progress', 'Resolved']);

function getResource(req) {
  const url = new URL(req.url, `http://${req.headers?.host || 'localhost'}`);
  const q = url.searchParams.get('resource');
  if (q) return q.toLowerCase();
  const m = url.pathname.match(/\/api\/admin\/([a-z]+)/i);
  return m ? m[1].toLowerCase() : 'overview';
}

export default async function handler(req, res) {
  const resource = getResource(req);
  try {
    const sql = getSql();
    await ensureSchema(sql);

    if (resource === 'overview') {
      if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
      const admin = await requireAdmin(sql, req, res);
      if (!admin) return;
      const [statsRows, orders, tickets, products] = await Promise.all([
        sql`
          SELECT
            (SELECT COALESCE(SUM(total), 0)::numeric FROM orders WHERE status <> 'Cancelled') AS revenue,
            (SELECT COUNT(*)::int FROM orders) AS orders_count,
            (SELECT COUNT(*)::int FROM orders WHERE status = 'Processing') AS processing_count,
            (SELECT COUNT(*)::int FROM orders WHERE status = 'Delivered') AS delivered_count,
            (SELECT COUNT(*)::int FROM support_tickets WHERE status <> 'Resolved') AS open_tickets,
            (SELECT COUNT(*)::int FROM users) AS users_count,
            (SELECT COUNT(*)::int FROM products WHERE active = TRUE) AS active_products,
            (SELECT COUNT(*)::int FROM product_reviews) AS reviews_count`,
        sql`
          SELECT id, tracking_number, status, payment_method, subtotal, discount, coupon, total, address, items_json, created_at
          FROM orders ORDER BY created_at DESC LIMIT 40`,
        sql`
          SELECT id, name, email, message, status, created_at
          FROM support_tickets ORDER BY created_at DESC LIMIT 30`,
        sql`
          SELECT id, name, category, price, rating, active, updated_at
          FROM products ORDER BY category ASC, name ASC`
      ]);
      const st = statsRows[0] || {};
      return sendJson(res, 200, {
        admin: { id: admin.id, username: admin.username, email: admin.email },
        stats: {
          revenue: Number(st.revenue || 0),
          orders: Number(st.orders_count || 0),
          processing: Number(st.processing_count || 0),
          delivered: Number(st.delivered_count || 0),
          openTickets: Number(st.open_tickets || 0),
          users: Number(st.users_count || 0),
          activeProducts: Number(st.active_products || 0),
          reviews: Number(st.reviews_count || 0)
        },
        orders: orders.map((r) => ({
          id: r.id, trackingNumber: r.tracking_number, status: r.status, paymentMethod: r.payment_method,
          total: Number(r.total), discount: Number(r.discount), coupon: r.coupon || null, address: r.address || '',
          itemCount: Array.isArray(r.items_json) ? r.items_json.reduce((s, i) => s + (Number(i.quantity) || 1), 0) : 0,
          createdAt: r.created_at
        })),
        tickets: tickets.map((r) => ({
          id: r.id, name: r.name, email: r.email, message: r.message, status: r.status, createdAt: r.created_at
        })),
        products: products.map((r) => ({
          id: r.id, name: r.name, category: r.category, price: Number(r.price), rating: Number(r.rating), active: Boolean(r.active)
        }))
      });
    }

    if (req.method !== 'PATCH') return sendJson(res, 405, { error: 'Method not allowed' });
    if (!assertSameOrigin(req, res)) return;
    const admin = await requireAdmin(sql, req, res);
    if (!admin) return;
    const body = await readBody(req);

    if (resource === 'orders') {
      const id = cleanStr(body.id, 40);
      const status = cleanStr(body.status, 24);
      if (!id || !ORDER_STATES.has(status)) return sendJson(res, 400, { error: 'Valid order id and status required.' });
      const existing = await sql`SELECT id, dates_json FROM orders WHERE id = ${id} LIMIT 1`;
      if (!existing.length) return sendJson(res, 404, { error: 'Order not found.' });
      const dates = { ...(existing[0].dates_json || {}) };
      const today = new Date().toLocaleDateString('en-IN');
      if (status === 'Shipped' && !dates.shipped) dates.shipped = today;
      if (status === 'Delivered' && !dates.delivered) dates.delivered = today;
      await sql`UPDATE orders SET status = ${status}, dates_json = ${JSON.stringify(dates)}::jsonb WHERE id = ${id}`;
      return sendJson(res, 200, { ok: true, id, status });
    }

    if (resource === 'tickets') {
      const id = cleanStr(body.id, 40);
      const status = cleanStr(body.status, 24);
      if (!id || !TICKET_STATES.has(status)) return sendJson(res, 400, { error: 'Valid ticket id and status required.' });
      const rows = await sql`UPDATE support_tickets SET status = ${status} WHERE id = ${id} RETURNING id, status`;
      if (!rows.length) return sendJson(res, 404, { error: 'Ticket not found.' });
      return sendJson(res, 200, { ok: true, ticket: rows[0] });
    }

    if (resource === 'products') {
      const id = cleanStr(body.id, 120);
      if (!id) return sendJson(res, 400, { error: 'Product id required.' });
      const existing = await sql`SELECT id, price, active FROM products WHERE id = ${id} LIMIT 1`;
      if (!existing.length) return sendJson(res, 404, { error: 'Product not found.' });
      let nextPrice = Number(existing[0].price);
      if (body.price !== undefined) {
        const p = Math.round(Number(body.price) * 100) / 100;
        if (!Number.isFinite(p) || p <= 0 || p > 500000) return sendJson(res, 400, { error: 'Price must be between 1 and 500000.' });
        nextPrice = p;
      }
      const nextActive = typeof body.active === 'boolean' ? body.active : Boolean(existing[0].active);
      const rows = await sql`
        UPDATE products SET price = ${nextPrice}, active = ${nextActive}, updated_at = NOW()
        WHERE id = ${id} RETURNING id, name, category, price, active`;
      return sendJson(res, 200, { ok: true, product: { ...rows[0], price: Number(rows[0].price), active: Boolean(rows[0].active) } });
    }

    return sendJson(res, 404, { error: 'Unknown admin endpoint.' });
  } catch (err) {
    console.error('admin api error:', resource, err?.message);
    return sendJson(res, 500, { error: 'Admin service unavailable.' });
  }
}
