import { neon } from '@neondatabase/serverless';

let _sql = null;
let _schemaPromise = null;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not configured');
  if (!_sql) _sql = neon(url);
  return _sql;
}

export async function ensureSchema(sql) {
  if (!_schemaPromise) {
    _schemaPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          username_lower TEXT NOT NULL UNIQUE,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          password_salt TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS sessions (
          token_hash TEXT PRIMARY KEY,
          user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`;
      await sql`
        ALTER TABLE users ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'customer'`;
      await sql`
        CREATE TABLE IF NOT EXISTS orders (
          id TEXT PRIMARY KEY,
          user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
          guest_key TEXT,
          tracking_number TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'Processing',
          payment_method TEXT NOT NULL,
          subtotal NUMERIC(12,2) NOT NULL,
          discount NUMERIC(12,2) NOT NULL DEFAULT 0,
          coupon TEXT,
          total NUMERIC(12,2) NOT NULL,
          address TEXT,
          items_json JSONB NOT NULL,
          dates_json JSONB NOT NULL,
          estimated_delivery TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id, created_at DESC)`;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_orders_guest ON orders(guest_key, created_at DESC)`;
      await sql`
        CREATE TABLE IF NOT EXISTS support_tickets (
          id TEXT PRIMARY KEY,
          user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
          guest_key TEXT,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          message TEXT NOT NULL,
          status TEXT NOT NULL DEFAULT 'Open',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_tickets_user ON support_tickets(user_id, created_at DESC)`;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_tickets_guest ON support_tickets(guest_key, created_at DESC)`;
      await sql`
        CREATE TABLE IF NOT EXISTS products (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          price NUMERIC(12,2) NOT NULL CHECK (price > 0),
          rating NUMERIC(3,1) NOT NULL DEFAULT 4.5,
          reviews_count INTEGER NOT NULL DEFAULT 0,
          image TEXT NOT NULL DEFAULT '',
          active BOOLEAN NOT NULL DEFAULT TRUE,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS rate_limits (
          bucket TEXT PRIMARY KEY,
          hits INTEGER NOT NULL DEFAULT 1,
          reset_at TIMESTAMPTZ NOT NULL
        )`;
      await sql`
        CREATE TABLE IF NOT EXISTS product_reviews (
          id TEXT PRIMARY KEY,
          product_id TEXT NOT NULL,
          user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
          author TEXT NOT NULL,
          stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
          text TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_reviews_product ON product_reviews(product_id, created_at DESC)`;
      await sql`
        CREATE TABLE IF NOT EXISTS addresses (
          id TEXT PRIMARY KEY,
          user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
          guest_key TEXT,
          name TEXT NOT NULL,
          phone TEXT NOT NULL,
          line TEXT NOT NULL,
          city TEXT NOT NULL,
          pin TEXT NOT NULL,
          is_default BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )`;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_addresses_user ON addresses(user_id, created_at ASC)`;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_addresses_guest ON addresses(guest_key, created_at ASC)`;
      await sql`
        CREATE TABLE IF NOT EXISTS wishlist_items (
          owner_key TEXT NOT NULL,
          product_id TEXT NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (owner_key, product_id)
        )`;
    })().catch((err) => {
      _schemaPromise = null;
      throw err;
    });
  }
  await _schemaPromise;
}
