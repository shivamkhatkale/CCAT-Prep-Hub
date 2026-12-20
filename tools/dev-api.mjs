// Local test server: serves dist/index.html and runs the Netlify function against a local SQLite file (local.db)
// or Turso if TURSO_* env vars are set.   node tools/dev-api.mjs   -> http://localhost:8888
import { createServer } from 'node:http';
import { readFileSync, existsSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import handler from '../netlify/functions/db.mjs';
const PORT = Number(process.env.PORT || 8888), DIST = resolve('dist');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
createServer(async (rq, rs) => {
  const u = new URL(rq.url, 'http://x');
  if (u.pathname.startsWith('/db')) {
    const chunks = []; for await (const c of rq) chunks.push(c);
    const body = ['GET', 'HEAD'].includes(rq.method) ? undefined : Buffer.concat(chunks);
    const res = await handler(new Request('http://localhost:' + PORT + rq.url, { method: rq.method, headers: rq.headers, body }));
    rs.writeHead(res.status, Object.fromEntries(res.headers)); return rs.end(Buffer.from(await res.arrayBuffer()));
  }
  const f = resolve(DIST, '.' + (u.pathname === '/' ? '/index.html' : u.pathname));
  if (f.startsWith(DIST) && existsSync(f)) { rs.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }); return rs.end(readFileSync(f)); }
  rs.writeHead(404); rs.end('not found');
}).listen(PORT, () => console.log('http://localhost:' + PORT));
