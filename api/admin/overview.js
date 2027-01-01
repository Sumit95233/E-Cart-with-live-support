import { getSql, ensureSchema } from '../../lib/db.js';
import { requireAdmin, sendJson } from '../../lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return sendJson(res, 405, { error: 'Method not allowed' });
  try {
    const sql = getSql();
    await ensureSchema(sql);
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
        id: r.id,
        trackingNumber: r.tracking_number,
        status: r.status,
        paymentMethod: r.payment_method,
        total: Number(r.total),
        discount: Number(r.discount),
        coupon: r.coupon || null,
        address: r.address || '',
        itemCount: Array.isArray(r.items_json) ? r.items_json.reduce((s, i) => s + (Number(i.quantity) || 1), 0) : 0,
        createdAt: r.created_at
      })),
      tickets: tickets.map((r) => ({
        id: r.id,
        name: r.name,
        email: r.email,
        message: r.message,
        status: r.status,
        createdAt: r.created_at
      })),
      products: products.map((r) => ({
        id: r.id,
        name: r.name,
        category: r.category,
        price: Number(r.price),
        rating: Number(r.rating),
        active: Boolean(r.active)
      }))
    });
  } catch (err) {
    console.error('admin overview error:', err?.message);
    return sendJson(res, 500, { error: 'Admin overview unavailable.' });
  }
}
