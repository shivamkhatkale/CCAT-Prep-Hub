// Login, single active session per credential, heartbeat, 2-minute inactivity logout.
/* global __ADMIN__ */
import { hashPassword, randomHex } from '../lib/sha.js';
import { uid } from '../lib/util.js';
import { db, mapOf, CFG, patchNow, isRemote, apiPost, adminAuth } from './store.js';

export const ADMIN = typeof __ADMIN__ !== 'undefined' ? __ADMIN__ : { user: 'admin', salt: 'x', hash: 'x' };
export const IDLE_LIMIT = Math.max(30, Number(CFG.idleSeconds) || 120);   // seconds without any mouse/keyboard/touch before logout (config.json: idleSeconds)
export const IDLE_WARN = Math.max(15, IDLE_LIMIT - 30);                    // show the "still there?" bar from here
export const HEARTBEAT = 12000;         // ms
export const SESSION_TTL = 150000;      // a session whose heartbeat is older than this is considered abandoned (hidden tabs throttle timers)
const CLOSING_GRACE = 10000;            // a tab that announced it is closing frees the login after this long (a refresh reconnects within it)

export const S = { role: null, user: null, token: null, ready: false, inExam: false };
export const hooks = { beforeLogout: null };
const limit = () => S.inExam ? Math.max(IDLE_LIMIT, Number(CFG.examIdleSeconds) || IDLE_LIMIT) : IDLE_LIMIT;
const SS = { get: k => { try { return sessionStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch { } }, del: k => { try { sessionStorage.removeItem(k); } catch { } } };
const deviceName = () => { const u = navigator.userAgent; const os = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iOS' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'device'; const br = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'browser'; return br + ' on ' + os; };
const sessPath = u => u.role === 'admin' ? 'admin/sess' : `students/${u.id}/sess`;

// ---- brute-force slowdown (client side only)
const fails = () => { try { return JSON.parse(localStorage.getItem('ccat.fails') || '{}'); } catch { return {}; } };
const setFails = f => { try { localStorage.setItem('ccat.fails', JSON.stringify(f)); } catch { } };

export async function listStudents() { return Object.values(mapOf(await db.get('students'))).filter(s => s && s.id && s.username); }

export async function login(username, password) {
  username = String(username || '').trim();
  if (!username || !password) return { ok: false, msg: 'Enter your username and password.' };
  const f = fails(), rec = f[username.toLowerCase()];
  if (rec && rec.n >= 5 && Date.now() - rec.t < 30000) return { ok: false, msg: `Too many wrong attempts. Wait ${Math.ceil((30000 - (Date.now() - rec.t)) / 1000)} seconds and try again.` };
  const bad = () => { const n = (rec && Date.now() - rec.t < 600000 ? rec.n : 0) + 1; f[username.toLowerCase()] = { n, t: Date.now() }; setFails(f); return { ok: false, msg: 'Incorrect username or password.' }; };
  let user = null;
  if (isRemote) {   // online: the server decides whether this is the admin (its username is never in the page)
    let r = {}; try { r = await apiPost('_adminlogin', { username, password }); } catch { }
    if (r.ok) { adminAuth.token = r.token; user = { role: 'admin', id: 'admin', name: 'Administrator', username }; }
  } else if (username === ADMIN.user) {
    if (hashPassword(password, ADMIN.salt) !== ADMIN.hash) return bad();
    user = { role: 'admin', id: 'admin', name: 'Administrator', username };
  }
  if (user) { /* admin accepted */ }
  else if (isRemote) {   // student: password is checked on the server; the browser never receives hashes
    let r; try { r = await apiPost('_login', { username, password }); } catch { return { ok: false, msg: 'Cannot reach the server. Check your internet connection.' }; }
    if (!r.ok) return !r.msg ? { ok: false, msg: 'Cannot reach the server. Check your internet connection.' } : /Incorrect/.test(r.msg) ? bad() : { ok: false, msg: r.msg };
    user = { role: 'student', id: r.student.id, name: r.student.name || r.student.username, username: r.student.username };
  }
  else {
    let all; try { all = await listStudents(); } catch (e) { return { ok: false, msg: 'Cannot reach the server database. Check your internet connection.' }; }
    const s = all.find(x => x.username.toLowerCase() === username.toLowerCase());
    if (!s || hashPassword(password, s.salt) !== s.hash) return bad();
    if (s.disabled) return { ok: false, msg: 'This account has been disabled. Contact your administrator.' };
    user = { role: 'student', id: s.id, name: s.name || s.username, username: s.username };
  }
  // single active session per credential
  const cur = await db.get(sessPath(user));
  const live = cur && cur.token && Date.now() - (cur.at || 0) < SESSION_TTL && !(cur.closing && Date.now() - cur.closing > CLOSING_GRACE);
  if (live) return { ok: false, blocked: true, msg: `This account is already signed in on ${cur.device || 'another device'}. Only one person can use a login at a time. Ask the other person to log out, or wait about a minute if they just closed the page.` };
  const token = randomHex(12);
  await db.set(sessPath(user), { token, at: Date.now(), device: deviceName(), since: Date.now() });
  delete f[username.toLowerCase()]; setFails(f);
  S.role = user.role; S.user = user; S.token = token;
  SS.set('ccat.sess', JSON.stringify({ user, token, at: adminAuth.token })); SS.set('ccat.act', String(Date.now()));
  startKeepAlive();
  return { ok: true, user };
}

export async function register({ name, username, password, confirm }) {
  name = String(name || '').trim(); username = String(username || '').trim();
  if (name.length < 2) return { ok: false, msg: 'Please enter your full name.' };
  if (!/^[A-Za-z0-9._@+-]{3,40}$/.test(username)) return { ok: false, msg: 'Username must be 3–40 characters: letters, numbers and . _ @ + -' };
  if (String(password || '').length < 6) return { ok: false, msg: 'Password must be at least 6 characters.' };
  if (password !== confirm) return { ok: false, msg: 'The two passwords do not match.' };
  if (username.toLowerCase() === ADMIN.user.toLowerCase()) return { ok: false, msg: 'That username is reserved.' };
  if (isRemote) { try { return await apiPost('_register', { name, username, password }); } catch { return { ok: false, msg: 'Cannot reach the server. Check your internet connection.' }; } }
  try { await addStudent({ name, username, password }); return { ok: true }; } catch (e) { return { ok: false, msg: e.message }; }
}

// Page refresh inside the same tab keeps you signed in (as long as you were not idle for 2 minutes).
export async function restore() {
  try {
    const raw = SS.get('ccat.sess'); if (!raw) return false;
    const { user, token, at } = JSON.parse(raw); if (user.role === 'admin') adminAuth.token = at || null;
    const lastAct = Number(SS.get('ccat.act') || 0);
    if (Date.now() - lastAct > limit() * 1000) { await endRemote(user, token); SS.del('ccat.sess'); return 'idle'; }
    const cur = await db.get(sessPath(user));
    if (!cur || cur.token !== token) { SS.del('ccat.sess'); return 'taken'; }
    if (user.role === 'student') { const s = await db.get('students/' + user.id); if (!s || s.disabled) { SS.del('ccat.sess'); return 'disabled'; } }
    S.role = user.role; S.user = user; S.token = token;
    await db.patch(sessPath(user), { at: Date.now(), closing: null });
    startKeepAlive();
    return true;
  } catch { return false; }
}
async function endRemote(user, token) { try { const cur = await db.get(sessPath(user)); if (cur && cur.token === token) await db.del(sessPath(user)); } catch { } }

export async function logout(reason = 'manual') {
  stopKeepAlive();
  try { if (hooks.beforeLogout) await hooks.beforeLogout(reason); } catch { }
  const u = S.user, t = S.token;
  S.role = null; S.user = null; S.token = null; adminAuth.token = null;
  SS.del('ccat.sess'); SS.del('ccat.act');
  if (u) await endRemote(u, t);
  window.dispatchEvent(new CustomEvent('ccat-logout', { detail: reason }));
}

// ---- keep-alive: heartbeat + idle detection
let hbTimer, idleTimer, lastMove = 0, lastActivity = Date.now(), warnShown = false;
export const idleSeconds = () => (Date.now() - lastActivity) / 1000;
export function touch() { const n = Date.now(); if (n - lastMove < 400) return; lastMove = n; lastActivity = n; if (warnShown) { warnShown = false; window.dispatchEvent(new CustomEvent('ccat-idle', { detail: { warn: false } })); } if (n % 5 < 1) SS.set('ccat.act', String(n)); }
['mousemove', 'mousedown', 'keydown', 'touchstart', 'touchmove', 'scroll', 'wheel', 'click', 'pointermove'].forEach(e => addEventListener(e, touch, { passive: true, capture: true }));
function startKeepAlive() {
  stopKeepAlive(); lastActivity = Date.now(); warnShown = false; SS.set('ccat.act', String(lastActivity));
  hbTimer = setInterval(beat, HEARTBEAT);
  idleTimer = setInterval(() => {
    if (!S.user) return;
    const idle = idleSeconds();
    SS.set('ccat.act', String(lastActivity));
    const lim = limit();
    if (idle >= lim) { logout('idle'); return; }
    if (idle >= lim - 30 || idle >= IDLE_WARN) { warnShown = true; window.dispatchEvent(new CustomEvent('ccat-idle', { detail: { warn: true, left: Math.ceil(lim - idle) } })); }
  }, 1000);
}
function stopKeepAlive() { clearInterval(hbTimer); clearInterval(idleTimer); }
async function beat() {
  if (!S.user) return;
  try {
    const cur = await db.get(sessPath(S.user));
    if (!cur || cur.token !== S.token) { const u = S.user; S.user = null; stopKeepAlive(); SS.del('ccat.sess'); S.role = null; S.token = null; window.dispatchEvent(new CustomEvent('ccat-logout', { detail: 'taken' })); return; }
    if (S.role === 'student') { const s = await db.get('students/' + S.user.id); if (!s || s.disabled) { await logout(s ? 'disabled' : 'removed'); return; } }
    await db.patch(sessPath(S.user), { at: Date.now(), closing: null });
  } catch { /* offline blips are fine; the next beat retries */ }
}

// ---- admin operations
export async function addStudent({ name, username, password }) {
  username = String(username).trim(); name = String(name || '').trim();
  if (!username || username.length < 3) throw new Error('Username must be at least 3 characters.');
  if (!password || password.length < 4) throw new Error('Password must be at least 4 characters.');
  if (username.toLowerCase() === ADMIN.user.toLowerCase()) throw new Error('That username is reserved.');
  if (isRemote) { const r = await apiPost('_register', { name: name || username, username, password }); if (!r.ok) throw new Error(r.msg || 'Could not create the student.'); return r.id; }
  const all = await listStudents();
  if (all.some(s => s.username.toLowerCase() === username.toLowerCase())) throw new Error('That username already exists.');
  const salt = randomHex(8), id = uid();
  await db.set('students/' + id, { id, username, name: name || username, salt, hash: hashPassword(password, salt), created: Date.now(), disabled: false });
  return id;
}
export async function resetPassword(id, password) { if (!password || password.length < 4) throw new Error('Password must be at least 4 characters.'); if (isRemote) { const r = await apiPost('_setpassword', { id, password }); if (!r.ok) throw new Error(r.msg || 'Could not reset.'); await db.del(`students/${id}/sess`); return; } const salt = randomHex(8); await db.patch('students/' + id, { salt, hash: hashPassword(password, salt) }); await db.del(`students/${id}/sess`); }
export const updateStudent = (id, patch) => db.patch('students/' + id, patch);
export const forceLogout = id => db.del(`students/${id}/sess`);
export async function deleteStudent(id) { await db.del('students/' + id); await db.del('progress/' + id); }
export const genPassword = () => { const a = 'abcdefghjkmnpqrstuvwxyz', d = '23456789'; let p = ''; for (let i = 0; i < 4; i++) p += a[Math.floor(Math.random() * a.length)]; p += '@'; for (let i = 0; i < 4; i++) p += d[Math.floor(Math.random() * d.length)]; return p; };

// Tell the database this tab is going away (refresh reconnects within the grace period; a real close frees the login).
addEventListener('pagehide', () => { if (S.user && S.token) patchNow(sessPath(S.user), { closing: Date.now() }); });

export async function changePassword(oldPw, newPw) {
  if (S.role !== 'student') throw new Error('Only students can change their password here.');
  if (isRemote) { if (!newPw || newPw.length < 4) throw new Error('New password must be at least 4 characters.'); const r = await apiPost('_setpassword', { id: S.user.id, old: oldPw, password: newPw }); if (!r.ok) throw new Error(r.msg || 'Could not change the password.'); return; }
  const s = await db.get('students/' + S.user.id);
  if (!s || hashPassword(oldPw, s.salt) !== s.hash) throw new Error('Current password is incorrect.');
  if (!newPw || newPw.length < 4) throw new Error('New password must be at least 4 characters.');
  const salt = randomHex(8); await db.patch('students/' + S.user.id, { salt, hash: hashPassword(newPw, salt) });
}
