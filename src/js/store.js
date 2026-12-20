// Storage adapter with two interchangeable backends and the same API:
//  - local  : one JSON tree in this browser's localStorage. Works from a single index.html, fully offline.
//             Data lives only in that browser/device.
//  - remote : Firebase Realtime Database REST endpoint (set "remoteUrl" in config.json before building).
//             Accounts, live sessions and progress are then shared by every device, which is what makes
//             "one login = one person at a time" and "admin sees all students" work across devices.
/* global __CFG__ */
export const CFG = typeof __CFG__ !== 'undefined' ? __CFG__ : { remoteUrl: '' };
const REMOTE = (CFG.remoteUrl || '').replace(/\/+$/, '');
export const isRemote = !!REMOTE;
export const adminAuth = { token: null };
export const apiPost = async (ep, body) => { const r = await fetch(`${REMOTE}/${ep}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(adminAuth.token ? { 'x-admin-token': adminAuth.token } : {}) }, body: JSON.stringify(body), cache: 'no-store' }); let j = {}; try { j = await r.json(); } catch { } return j; };
const KEY = 'ccat.db.v2';
let mem = {};                                   // fallback when localStorage is blocked
const readTree = () => { try { const v = localStorage.getItem(KEY); return v ? JSON.parse(v) : {}; } catch { return mem; } };
const writeTree = t => { mem = t; try { localStorage.setItem(KEY, JSON.stringify(t)); } catch { window.dispatchEvent(new CustomEvent('ccat-save-error')); } };
const seg = p => String(p).split('/').filter(Boolean);
const clone = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);

const local = {
  async get(path) {
    let n = readTree();
    for (const k of seg(path)) { if (!isObj(n) || !(k in n)) return null; n = n[k]; }
    return clone(n);
  },
  async set(path, v) {
    const t = readTree(), s = seg(path); let n = t;
    for (let i = 0; i < s.length - 1; i++) { if (!isObj(n[s[i]])) n[s[i]] = {}; n = n[s[i]]; }
    if (v === null || v === undefined) delete n[s.at(-1)]; else n[s.at(-1)] = clone(v);
    writeTree(t);
  },
  async patch(path, obj) {
    const t = readTree(), s = seg(path); let n = t;
    for (let i = 0; i < s.length; i++) { if (!isObj(n[s[i]])) n[s[i]] = {}; n = n[s[i]]; }
    Object.entries(clone(obj)).forEach(([k, v]) => { if (v === null) delete n[k]; else n[k] = v; });
    writeTree(t);
  },
  async del(path) { return local.set(path, null); }
};

async function rest(method, path, body) {
  const r = await fetch(`${REMOTE}/${path}.json`, { method, headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined, body: body !== undefined ? JSON.stringify(body) : undefined, cache: 'no-store' });
  if (!r.ok) throw new Error('Database error ' + r.status);
  return method === 'DELETE' ? null : r.json();
}
const remote = { get: p => rest('GET', p), set: (p, v) => rest('PUT', p, clone(v)), patch: (p, o) => rest('PATCH', p, clone(o)), del: p => rest('DELETE', p) };
export const db = isRemote ? remote : local;
// Fire-and-forget patch that is safe to call while the page is closing.
export function patchNow(path, obj) {
  if (!isRemote) { const t = readTree(), sg = seg(path); let n = t; for (let i = 0; i < sg.length; i++) { if (!isObj(n[sg[i]])) n[sg[i]] = {}; n = n[sg[i]]; } Object.entries(clone(obj)).forEach(([k, v]) => { if (v === null) delete n[k]; else n[k] = v; }); writeTree(t); return; }
  try { fetch(`${REMOTE}/${path}.json`, { method: 'PATCH', body: JSON.stringify(clone(obj)), keepalive: true }); } catch { }
}
export const arr = x => Array.isArray(x) ? x.filter(v => v != null) : isObj(x) ? Object.values(x) : [];
export const mapOf = x => isObj(x) ? x : {};

// Debounced writer: writes getter() to `path` at most once per `ms`; flushed when the page is hidden/closed.
const timers = new Map(), pending = new Map();
export function saveSoon(path, getter, ms = 800) {
  pending.set(path, getter); clearTimeout(timers.get(path));
  timers.set(path, setTimeout(() => flushOne(path), ms));
}
async function flushOne(path) {
  const g = pending.get(path); if (!g) return; pending.delete(path); clearTimeout(timers.get(path));
  try { await db.set(path, g()); } catch (e) { console.warn('save failed', path, e); window.dispatchEvent(new CustomEvent('ccat-save-error')); }
}
export const flushAll = () => Promise.all([...pending.keys()].map(flushOne));
addEventListener('pagehide', () => {
  if (!isRemote) for (const p of [...pending.keys()]) { const g = pending.get(p); pending.delete(p); const t = readTree(), s = seg(p); let n = t; for (let i = 0; i < s.length - 1; i++) n = n[s[i]] ??= {}; n[s.at(-1)] = clone(g()); writeTree(t); }
  else for (const [p, g] of pending) { try { fetch(`${REMOTE}/${p}.json`, { method: 'PUT', body: JSON.stringify(clone(g())), keepalive: true }); } catch { } }
});
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushAll(); });
