// Builds dist/index.html - one self-contained file (CSS + JS + all notes + question bank inlined).
//   node tools/build.mjs
import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve, dirname } from 'node:path';
import { build } from 'esbuild';
import { hashPassword, randomHex } from '../src/lib/sha.js';

const cfg = JSON.parse(readFileSync('config.json', 'utf8'));
const argv = process.argv.slice(2), flag = n => { const i = argv.indexOf(n); return i < 0 ? null : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true); };
if (flag('--remote')) {
  let r = flag('--remote') === true ? '/db' : String(flag('--remote'));
  // Git Bash on Windows rewrites "/db" into "C:/Program Files/Git/db" - undo that.
  const m = r.match(/^[A-Za-z]:[\\/].*?[\\/]Git[\\/](.*)$/i); if (m) r = '/' + m[1].replace(/\\/g, '/');
  cfg.remoteUrl = r;
}
const NOLOGIN = !!flag('--nologin');   // no login screen, no admin, no idle logout; progress stays in the visitor's browser
const OUT = flag('--out') || (NOLOGIN ? 'dist-nologin/index.html' : 'dist/index.html');
mkdirSync('build/gen', { recursive: true }); mkdirSync('dist', { recursive: true });

// 1) content: notes + questions
const notes = {};
for (const f of readdirSync('content/notes').filter(f => f.endsWith('.js'))) {
  const id = f.slice(0, -3); notes[id] = (await import(pathToFileURL(resolve('content/notes/' + f)).href + '?b=' + Date.now())).default;
}
const questions = [];
const seen = new Set(), seenText = new Set();
const norm = t => String(t).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
for (const f of readdirSync('content/questions').filter(f => f.endsWith('.json') && !f.startsWith('mock1-pdf'))) {
  for (const q of JSON.parse(readFileSync('content/questions/' + f, 'utf8'))) { const key = norm(q.q + ' ' + (q.code || '') + ' ' + (q.passage || '').slice(0, 80)); if (seen.has(q.id) || seenText.has(key)) { console.warn('duplicate question skipped', q.id); continue; } seen.add(q.id); seenText.add(key); questions.push(q); }
}
if (existsSync('content/questions/extra.json')) for (const q of JSON.parse(readFileSync('content/questions/extra.json', 'utf8'))) if (!seen.has(q.id)) { seen.add(q.id); questions.push(q); }
writeFileSync('build/gen/content.js', `export const NOTES=${JSON.stringify(notes)};\nexport const QUESTIONS=${JSON.stringify(questions)};\n`);

// 2) admin credential is stored only as a salted hash
const salt = randomHex(8);
const admin = cfg.remoteUrl && !NOLOGIN ? { user: '', salt: '', hash: '' } : { user: cfg.adminUser, salt, hash: hashPassword(cfg.adminPassword, salt) };   // online builds: admin credentials live only in Netlify env vars

// 3) bundle
const res = await build({
  entryPoints: ['src/js/app.js'], bundle: true, write: false, minify: !process.argv.includes('--dev'), format: 'iife', target: 'es2020', charset: 'utf8',
  define: { __CFG__: JSON.stringify({ remoteUrl: NOLOGIN ? '' : (cfg.remoteUrl || '') }), __ADMIN__: JSON.stringify(admin), __NOLOGIN__: JSON.stringify(NOLOGIN) }, legalComments: 'none'
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const css = ['style.css', 'notes.css'].map(f => readFileSync('src/css/' + f, 'utf8')).join('\n');
const logo = readFileSync('src/logo.svg', 'utf8').replace(/\s+/g, ' ');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#6a39d6"><meta name="robots" content="noindex,nofollow">
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icons/icon-180.png"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="CCAT Hub">
<title>CCAT Prep Hub</title>
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(logo)}">
<style>${css}</style></head>
<body><div id="app"></div><div id="toast" role="status" aria-live="polite"></div><dialog id="dlg"></dialog>
<noscript>Please enable JavaScript to use CCAT Prep Hub.</noscript>
<script>window.__LOGO__=${JSON.stringify('data:image/svg+xml,' + encodeURIComponent(logo))};</script>
<script>${js}</script>
<script>if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));</script></body></html>`;
mkdirSync(dirname(resolve(OUT)), { recursive: true });
writeFileSync(OUT, html);
{
  const dir = dirname(resolve(OUT)), stamp = Date.now().toString(36);
  mkdirSync(resolve(dir, 'icons'), { recursive: true });
  writeFileSync(resolve(dir, 'sw.js'), readFileSync('src/sw.js', 'utf8').replace('__VERSION__', stamp));
  writeFileSync(resolve(dir, 'manifest.webmanifest'), readFileSync('src/manifest.webmanifest', 'utf8'));
  for (const f of readdirSync('src/icons')) writeFileSync(resolve(dir, 'icons', f), readFileSync('src/icons/' + f));
}
console.log(`${OUT}  ${(html.length / 1024).toFixed(0)} KB  · ${Object.keys(notes).length} notes · ${questions.length} questions · ${cfg.remoteUrl ? 'REMOTE db' : 'local db'}`);
