// Creates the tables in Turso (or a local file).  Usage:
//   TURSO_DATABASE_URL=libsql://xxx.turso.io TURSO_AUTH_TOKEN=... node tools/init-db.mjs
//   (no env vars -> creates ./local.db, handy for testing)
import { createClient } from '@libsql/client';
import { readFileSync } from 'node:fs';
const db = createClient({ url: process.env.TURSO_DATABASE_URL || 'file:local.db', authToken: process.env.TURSO_AUTH_TOKEN });
const sql = readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8').split(';').map(s => s.replace(/--.*$/gm, '').trim()).filter(Boolean);
for (const s of sql) await db.execute(s);
console.log('Database ready:', process.env.TURSO_DATABASE_URL || 'file:local.db');
