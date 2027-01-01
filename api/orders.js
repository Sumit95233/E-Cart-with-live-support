import crypto from 'node:crypto';
import { getSql, ensureSchema } from '../lib/db.js';
import { getSessionUser, getOrCreateGuestKey, readBody, sendJson, cleanStr, assertSameOrigin, checkRateLimit, getClientIp } from '../lib/auth.js';

const COUPONS = {
  SAVE20: (sub) => Math.round(sub * 0.2),
  WELCOME10: (sub) => Math.round(sub * 0.1),
  FLAT500: (sub) => (sub >= 1500 ? 500 : 0)
};
const ALLOWED_METHODS = new Set(['cod', 'upi', 'card']);
const STATUS_FLOW = ['Processing', 'Shipped', 'Delivered'];

function mapOrder(r) {
  return {
    id: r.id,
    trackingNumber: r.tracking_number,
    status: r.status,
    paymentMethod: r.payment_method,
    subtotal: Number(r.subtotal),
    discount: Number(r.discount),
    coupon: r.coupon || null,
    total: Number(r.total),
    address: r.address || '',
    items: Array.isArray(r.items_json) ? r.items_json : [],
    dates: r.dates_json || {},
    estimatedDelivery: r.estimated_delivery,
    createdAt: r.created_at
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
        ? await sql`SELECT * FROM orders WHERE user_id = ${user.id} ORDER BY created_at DESC LIMIT 50`
        : await sql`SELECT * FROM orders WHERE guest_key = ${guestKey} ORDER BY created_at DESC LIMIT 50`;
      return sendJson(res, 200, { orders: rows.map(mapOrder) });
    }

    if (req.method === 'POST') {
      if (!assertSameOrigin(req, res)) return;
      if (!(await checkRateLimit(sql, res, `order:${getClientIp(req)}`, 15, 600))) return;
      const body = await readBody(req);
      const rawItems = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
      if (!rawItems.length) return sendJson(res, 400, { error: 'Cart is empty.' });

      const requestedIds = [...new Set(rawItems.map((it) => cleanStr(it.id, 120)).filter(Boolean))];
      if (!requestedIds.length) return sendJson(res, 400, { error: 'Invalid cart item IDs.' });
      const dbProducts = await sql`
        SELECT id, name, price, image FROM products WHERE active = TRUE AND id = ANY(${requestedIds})`;
      const catalogMap = new Map(dbProducts.map((p) => [p.id, p]));

      const items = [];
      let subtotal = 0;
      for (const it of rawItems) {
        const id = cleanStr(it.id, 120);
        const dbItem = catalogMap.get(id);
        if (!dbItem) {
          return sendJson(res, 400, { error: `Unknown or unavailable product: ${id || 'item'}` });
        }
        const price = Math.round(Number(dbItem.price) * 100) / 100;
        const qty = Math.min(20, Math.max(1, Math.floor(Number(it.quantity) || 1)));
        items.push({ id: dbItem.id, name: dbItem.name, image: dbItem.image, price, quantity: qty });
        subtotal += price * qty;
      }
      subtotal = Math.round(subtotal * 100) / 100;

      const couponCode = cleanStr(body.coupon, 24).toUpperCase();
      const validCoupon = COUPONS[couponCode] ? couponCode : null;
      const discount = validCoupon ? Math.min(subtotal, COUPONS[validCoupon](subtotal)) : 0;
      const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
      const methodRaw = cleanStr(body.paymentMethod, 16).toLowerCase();
      const paymentMethod = ALLOWED_METHODS.has(methodRaw) ? methodRaw : 'cod';
      const address = cleanStr(body.address || 'Standard Delivery', 280);

      const id = 'ECART' + String(crypto.randomInt(10000, 99999));
      const trackingNumber = 'TRK' + String(crypto.randomInt(10000000, 99999999));
      const placed = new Date().toLocaleDateString('en-IN');
      const est = new Date(Date.now() + 5 * 86400 * 1000).toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
      });
      const dates = { placed, shipped: null, delivered: null };

      const rows = await sql`
        INSERT INTO orders (id, user_id, guest_key, tracking_number, status, payment_method, subtotal, discount, coupon, total, address, items_json, dates_json, estimated_delivery)
        VALUES (${id}, ${user?.id || null}, ${guestKey}, ${trackingNumber}, 'Processing', ${paymentMethod}, ${subtotal}, ${discount}, ${validCoupon}, ${total}, ${address}, ${JSON.stringify(items)}::jsonb, ${JSON.stringify(dates)}::jsonb, ${est})
        RETURNING *`;
      return sendJson(res, 201, { order: mapOrder(rows[0]), paymentNote: paymentMethod === 'cod' ? 'Pay on delivery.' : 'Demo checkout recorded (no live payment charged).' });
    }

    if (req.method === 'PATCH') {
      if (!assertSameOrigin(req, res)) return;
      const body = await readBody(req);
      const orderId = cleanStr(body.id, 40);
      if (!orderId) return sendJson(res, 400, { error: 'Order ID required.' });

      const rows = user
        ? await sql`SELECT * FROM orders WHERE id = ${orderId} AND user_id = ${user.id} LIMIT 1`
        : await sql`SELECT * FROM orders WHERE id = ${orderId} AND guest_key = ${guestKey} LIMIT 1`;
      if (!rows.length) return sendJson(res, 404, { error: 'Order not found.' });

      const current = rows[0];
      const idx = STATUS_FLOW.indexOf(current.status);
      const nextStatus = idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : current.status;
      const dates = { ...(current.dates_json || {}) };
      const today = new Date().toLocaleDateString('en-IN');
      if (nextStatus === 'Shipped' && !dates.shipped) dates.shipped = today;
      if (nextStatus === 'Delivered' && !dates.delivered) dates.delivered = today;

      const updated = await sql`
        UPDATE orders SET status = ${nextStatus}, dates_json = ${JSON.stringify(dates)}::jsonb
        WHERE id = ${orderId} RETURNING *`;
      return sendJson(res, 200, { order: mapOrder(updated[0]) });
    }

    return sendJson(res, 405, { error: 'Method not allowed' });
  } catch (err) {
    console.error('orders api error:', err?.message);
    return sendJson(res, 500, { error: 'Orders service unavailable.' });
  }
}
