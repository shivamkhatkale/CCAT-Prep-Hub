// Netlify Function: the REST API the page talks to (/db/...), backed by Turso (libSQL / SQLite).
// Speaks the same small subset of the Firebase REST API as server.mjs, plus two auth endpoints:
//   POST /db/_register  {name, username, password}  -> creates a student account
//   POST /db/_login     {username, password}        -> { ok, student } (hash checked on the server)
// Password salt/hash are never returned to the browser.
import { createClient } from '@libsql/client';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { hashPassword, randomHex } from '../../src/lib/sha.js';

let client;
const db = () => client ??= createClient({ url: process.env.TURSO_DATABASE_URL || 'file:local.db', authToken: process.env.TURSO_AUTH_TOKEN });
const json = (body, status = 200) => new Response(typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
const PRIVATE = ['salt', 'hash'];
const strip = s => { if (!isObj(s)) return s; const c = { ...s }; PRIVATE.forEach(k => delete c[k]); return c; };
const uid = () => randomHex(8);
// ---- admin token (HMAC, 12 h). Needs env ADMIN_USER, ADMIN_PASSWORD (and optionally ADMIN_SECRET).
const secret = () => process.env.ADMIN_SECRET || ('ccat:' + (process.env.ADMIN_PASSWORD || ''));
const sign = exp => exp + '.' + createHmac('sha256', secret()).update('admin:' + exp).digest('hex');
const adminOk = req => { const t = req.headers.get('x-admin-token') || ''; const [exp, mac] = t.split('.'); if (!exp || !mac || Number(exp) < Date.now() || !process.env.ADMIN_PASSWORD) return false; const good = sign(exp).split('.')[1]; return mac.length === good.length && timingSafeEqual(Buffer.from(mac), Buffer.from(good)); };
const same = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && timingSafeEqual(a, b); };
async function adminLogin(b) {
  if (!process.env.ADMIN_USER || !process.env.ADMIN_PASSWORD) return json({ ok: false, msg: 'Admin is not configured on the server (set ADMIN_USER and ADMIN_PASSWORD).' }, 500);
  if (!same(b.username || '', process.env.ADMIN_USER) || !same(b.password || '', process.env.ADMIN_PASSWORD)) return json({ ok: false, msg: 'Incorrect username or password.' }, 401);
  return json({ ok: true, token: sign(Date.now() + 12 * 3600e3) });
}

// ---- document helpers: collection -> table, first path segment after it -> row, the rest -> path inside the JSON
const TABLES = { students: ['students', 'id'], progress: ['progress', 'id'] };
async function readDoc(col, id) {
  if (col === 'admin') { const r = await db().execute({ sql: 'SELECT data FROM admin WHERE k=?', args: [id] }); return r.rows[0] ? JSON.parse(r.rows[0].data) : null; }
  const [t] = TABLES[col]; const r = await db().execute({ sql: `SELECT data FROM ${t} WHERE id=?`, args: [id] }); return r.rows[0] ? JSON.parse(r.rows[0].data) : null;
}
async function writeDoc(col, id, doc) {
  if (col === 'admin') { if (doc == null) await db().execute({ sql: 'DELETE FROM admin WHERE k=?', args: [id] }); else await db().execute({ sql: 'INSERT INTO admin(k,data) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET data=excluded.data', args: [id, JSON.stringify(doc)] }); return; }
  if (doc == null) { await db().execute({ sql: `DELETE FROM ${TABLES[col][0]} WHERE id=?`, args: [id] }); return; }
  const j = JSON.stringify(doc), now = Date.now();
  if (col === 'students') await db().execute({ sql: 'INSERT INTO students(id,username,data,created) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data, username=excluded.username', args: [id, String(doc.username || ''), j, doc.created || now] });
  else await db().execute({ sql: 'INSERT INTO progress(id,data,updated) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data, updated=excluded.updated', args: [id, j, now] });
}
const getIn = (n, path) => { for (const k of path) { if (!isObj(n) || !(k in n)) return null; n = n[k]; } return n; };
const setIn = (root, path, v) => { let n = root; for (let i = 0; i < path.length - 1; i++) { if (!isObj(n[path[i]])) n[path[i]] = {}; n = n[path[i]]; } if (v == null) delete n[path.at(-1)]; else n[path.at(-1)] = v; };

async function listAll(col) {
  if (col === 'admin') { const r = await db().execute('SELECT k,data FROM admin'); return Object.fromEntries(r.rows.map(x => [x.k, JSON.parse(x.data)])); }
  const r = await db().execute(`SELECT id,data FROM ${TABLES[col][0]}`); return Object.fromEntries(r.rows.map(x => [x.id, JSON.parse(x.data)]));
}

// ---- auth endpoints
const USER_RE = /^[A-Za-z0-9._@+-]{3,40}$/;
async function register(b, req) {
  const username = String(b.username || '').trim(), name = String(b.name || '').trim().slice(0, 60), password = String(b.password || '');
  if (!USER_RE.test(username)) return json({ ok: false, msg: 'Username must be 3–40 characters: letters, numbers and . _ @ + -' }, 400);
  if (password.length < (adminOk(req) ? 4 : 6)) return json({ ok: false, msg: `Password must be at least ${adminOk(req) ? 4 : 6} characters.` }, 400);
  if (name.length < 2) return json({ ok: false, msg: 'Please enter your full name.' }, 400);
  if (process.env.ADMIN_USER && username.toLowerCase() === String(process.env.ADMIN_USER).toLowerCase()) return json({ ok: false, msg: 'That username is reserved.' }, 409);
  const ex = await db().execute({ sql: 'SELECT 1 FROM students WHERE lower(username)=lower(?)', args: [username] });
  if (ex.rows.length) return json({ ok: false, msg: 'That username is already taken. Please choose another.' }, 409);
  const id = uid(), salt = randomHex(8);
  try { await writeDoc('students', id, { id, username, name, salt, hash: hashPassword(password, salt), created: Date.now(), disabled: false }); }
  catch (e) { if (/UNIQUE/i.test(String(e))) return json({ ok: false, msg: 'That username is already taken. Please choose another.' }, 409); throw e; }
  return json({ ok: true, id });
}
async function loginCheck(b) {
  const username = String(b.username || '').trim(), password = String(b.password || '');
  const r = await db().execute({ sql: 'SELECT id,data FROM students WHERE lower(username)=lower(?)', args: [username] });
  const s = r.rows[0] && JSON.parse(r.rows[0].data);
  if (!s || hashPassword(password, s.salt) !== s.hash) return json({ ok: false, msg: 'Incorrect username or password.' }, 401);
  if (s.disabled) return json({ ok: false, msg: 'This account has been disabled. Contact your administrator.' }, 403);
  return json({ ok: true, student: { id: s.id, username: s.username, name: s.name } });
}

async function setPassword(b, req) {   // admin reset (id+password) or student change (id+old+password)
  const id = String(b.id || ''), password = String(b.password || '');
  if (password.length < 4) return json({ ok: false, msg: 'Password must be at least 4 characters.' }, 400);
  const s = await readDoc('students', id); if (!s) return json({ ok: false, msg: 'Account not found.' }, 404);
  if (b.old === undefined && !adminOk(req)) return json({ ok: false, msg: 'Admin sign-in required.' }, 401);
  if (b.old !== undefined && hashPassword(String(b.old), s.salt) !== s.hash) return json({ ok: false, msg: 'Current password is incorrect.' }, 403);
  const salt = randomHex(8); await writeDoc('students', id, { ...s, salt, hash: hashPassword(password, salt) });
  return json({ ok: true });
}

export default async (req) => {
  try {
    const url = new URL(req.url);
    const parts = url.pathname.replace(/^\/(\.netlify\/functions\/db|db)\/?/, '').replace(/\.json$/, '').split('/').filter(Boolean).map(decodeURIComponent);
    if (parts[0] === '_register' && req.method === 'POST') return await register(await req.json().catch(() => ({})), req);
    if (parts[0] === '_login' && req.method === 'POST') return await loginCheck(await req.json().catch(() => ({})));
    if (parts[0] === '_adminlogin' && req.method === 'POST') return await adminLogin(await req.json().catch(() => ({})));
    if (parts[0] === '_setpassword' && req.method === 'POST') return await setPassword(await req.json().catch(() => ({})), req);
    if (parts[0] === '_health') { await db().execute('SELECT 1'); return json({ ok: true }); }
    const [col, id, ...rest] = parts;
    if (!col || !(col in TABLES || col === 'admin')) return json({ error: 'forbidden path' }, 403);

    if (req.method === 'GET') {
      if (!id) { const all = await listAll(col); if (col === 'students') for (const k in all) all[k] = strip(all[k]); return json(Object.keys(all).length ? all : null); }
      let doc = await readDoc(col, id); if (col === 'students') doc = strip(doc);
      return json(rest.length ? getIn(doc, rest) : doc);
    }
    if (!['PUT', 'PATCH', 'DELETE'].includes(req.method)) return json({ error: 'method' }, 405);
    if (!id) return json({ error: 'cannot write root' }, 403);
    const raw = req.method === 'DELETE' ? '' : await req.text(); if (raw.length > 8e6) return json({ error: 'too large' }, 413);
    let body = null; try { body = raw ? JSON.parse(raw) : null; } catch { return json({ error: 'bad json' }, 400); }

    let doc = await readDoc(col, id);
    if (col === 'students' && !rest.length && req.method === 'PUT' && body && !doc) return json({ error: 'use /db/_register to create accounts' }, 403);   // only admin add-student below
    if (req.method === 'DELETE' || (req.method === 'PUT' && body === null)) {
      if (!rest.length) { await writeDoc(col, id, null); if (col === 'students') await writeDoc('progress', id, null); return json('null'); }
      if (!doc) return json('null'); setIn(doc, rest, null);
    } else if (req.method === 'PUT') {
      if (!rest.length) { if (col === 'students' && doc) body = { ...body, salt: doc.salt, hash: doc.hash }; doc = body; }
      else { doc ??= {}; setIn(doc, rest, body); }
    } else {   // PATCH
      if (!isObj(body)) return json({ error: 'patch needs an object' }, 400);
      doc ??= {}; let tgt = doc; for (const k of rest) { if (!isObj(tgt[k])) tgt[k] = {}; tgt = tgt[k]; }
      for (const [k, v] of Object.entries(body)) { if (col === 'students' && !rest.length && PRIVATE.includes(k)) continue; if (v === null) delete tgt[k]; else tgt[k] = v; }
    }
    await writeDoc(col, id, doc);
    return json(body === undefined ? 'null' : body);
  } catch (e) { console.error(e); return json({ error: 'server error' }, 500); }
};
export const config = { path: ['/db/*', '/db'] };
