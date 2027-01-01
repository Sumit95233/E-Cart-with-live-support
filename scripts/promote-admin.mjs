import fs from 'node:fs';
import { neon } from '@neondatabase/serverless';
import { ensureSchema } from '../lib/db.js';

const email = String(process.argv[2] || '').trim().toLowerCase();
if (!email || !email.includes('@')) {
  console.error('Usage: node scripts/promote-admin.mjs <user-email>');
  process.exit(1);
}

let dbUrl = process.env.DATABASE_URL;
if (!dbUrl && fs.existsSync('.env.local')) {
  const line = fs.readFileSync('.env.local', 'utf8').split(/\r?\n/).find((l) => l.startsWith('DATABASE_URL='));
  if (line) dbUrl = line.slice('DATABASE_URL='.length).replace(/^"|"$/g, '');
}
if (!dbUrl) {
  console.error('DATABASE_URL not found. Run: vercel env pull .env.local --yes');
  process.exit(1);
}

const sql = neon(dbUrl);
await ensureSchema(sql);
const rows = await sql`UPDATE users SET role = 'admin' WHERE email = ${email} RETURNING id, username, email, role`;
if (!rows.length) {
  console.error(`No user found with email: ${email}. Register on E-Cart first.`);
  process.exit(1);
}
console.log('Promoted user to admin:', rows[0]);
