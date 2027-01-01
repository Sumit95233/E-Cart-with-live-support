import fs from 'node:fs';
import vm from 'node:vm';
import { neon } from '@neondatabase/serverless';
import { ensureSchema } from '../lib/db.js';

function loadDatabaseUrl() {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  const raw = fs.readFileSync('.env.local', 'utf8');
  const line = raw.split(/\r?\n/).find((l) => l.startsWith('DATABASE_URL='));
  if (!line) throw new Error('DATABASE_URL not found in env or .env.local');
  return line.slice('DATABASE_URL='.length).replace(/^"|"$/g, '');
}

function extractBalancedObject(src, marker) {
  const s = src.indexOf(marker);
  if (s === -1) throw new Error(`Marker not found: ${marker}`);
  const startBrace = src.indexOf('{', s);
  let depth = 0;
  for (let i = startBrace; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) return src.slice(startBrace, i + 1);
    }
  }
  throw new Error(`Unbalanced object after ${marker}`);
}

function extractBalancedArray(src, marker) {
  const s = src.indexOf(marker);
  if (s === -1) throw new Error(`Marker not found: ${marker}`);
  const startBracket = src.indexOf('[', s);
  let depth = 0;
  for (let i = startBracket; i < src.length; i++) {
    if (src[i] === '[') depth++;
    else if (src[i] === ']') {
      depth--;
      if (depth === 0) return src.slice(startBracket, i + 1);
    }
  }
  throw new Error(`Unbalanced array after ${marker}`);
}

const html = fs.readFileSync('E-cart.html', 'utf8');
const store3d = fs.readFileSync('store-3d.js', 'utf8');

const allProducts = vm.runInNewContext(`(${extractBalancedObject(html, 'const allProducts = {')})`, Object.create(null));
const drops = vm.runInNewContext(`(${extractBalancedArray(store3d, 'const DROPS = [')})`, Object.create(null));

const items = [];
const seen = new Set();
for (const [group, list] of Object.entries(allProducts)) {
  for (const item of list) {
    const id = `${item.category}-${item.name.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}`;
    if (seen.has(id)) continue;
    seen.add(id);
    items.push({
      id,
      name: item.name,
      category: item.category || group,
      price: Number(item.price),
      rating: Number(item.rating || 4.5),
      reviewsCount: Number(item.reviewsCount || 0),
      image: (item.images && item.images[0]) || ''
    });
  }
}
for (const d of drops) {
  if (seen.has(d.id)) continue;
  seen.add(d.id);
  items.push({
    id: d.id,
    name: d.label || d.name,
    category: 'flagship-3d',
    price: Number(d.price),
    rating: Number(d.rating || 4.8),
    reviewsCount: 0,
    image: d.image || ''
  });
}

const sql = neon(loadDatabaseUrl());
await ensureSchema(sql);
for (const p of items) {
  await sql`
    INSERT INTO products (id, name, category, price, rating, reviews_count, image, active, updated_at)
    VALUES (${p.id}, ${p.name}, ${p.category}, ${p.price}, ${p.rating}, ${p.reviewsCount}, ${p.image}, TRUE, NOW())
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      category = EXCLUDED.category,
      price = EXCLUDED.price,
      rating = EXCLUDED.rating,
      reviews_count = EXCLUDED.reviews_count,
      image = EXCLUDED.image,
      active = TRUE,
      updated_at = NOW()`;
}
const countRes = await sql`SELECT COUNT(*)::int AS cnt FROM products WHERE active = TRUE`;
console.log(`Seeded ${items.length} products into Neon Postgres. Active rows in DB: ${countRes[0].cnt}`);
