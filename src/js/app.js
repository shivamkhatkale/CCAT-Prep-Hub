import { $, $$, esc } from '../lib/util.js';
import { icon } from './icons.js';
import * as Auth from './auth.js';
import { S, login, logout, restore } from './auth.js';
import { loadProgress, clearProgress, P, flushAll, saveNow, save, logStudy } from './progress.js';
import { isRemote } from './store.js';
import { toast, closeModal } from './ui.js';
import { viewSetup, viewDashboard, viewPlan, viewCourses, viewSubject, viewTopic, viewProfile, afterDashboard, afterTopic, afterPlan, afterSetup, afterProfile } from './views-student.js';
import { viewMocks, viewExam, viewReview, viewAnalytics, viewPractice, afterExam, afterMocks, afterReview, afterAnalytics, afterPractice, leaveExam, viewMistakes } from './views-test.js';
import { viewAdmin, afterAdmin } from './views-admin.js';

/* global __NOLOGIN__ */
const NOLOGIN = typeof __NOLOGIN__ !== 'undefined' && __NOLOGIN__;   // build with: node tools/build.mjs --nologin
const app = () => $('#app');
const LOGO = window.__LOGO__ || '';
let theme = (() => { try { return localStorage.getItem('ccat.theme'); } catch { return null; } })() || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
const applyTheme = () => document.documentElement.classList.toggle('dark', theme === 'dark');
const toggleTheme = () => { theme = theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('ccat.theme', theme); } catch { } applyTheme(); };
applyTheme();

const NAV = [['dashboard', 'Home', 'home'], ['plan', 'My plan', 'calendar'], ['courses', 'Learn', 'book'], ['mocks', 'Mock tests', 'paper'], ['analytics', 'Analytics', 'chart']];
const route = () => { const h = location.hash.replace(/^#\/?/, '').split('?')[0]; return h ? h.split('/') : []; };
window.__render = () => render();
export const go = h => { if (location.hash === '#/' + h) render(); else location.hash = '#/' + h; };
window.go = go;
let notice = null, renderToken = 0, authTab = 'login';

// ================= login =================
function registerForm(msg = '') {
  return `<form id="regForm" autocomplete="on"><div class="label">${icon('user')} Create account</div><h2 style="margin:14px 0 2px;font-size:1.7rem">Register</h2><p>Create your free student account.</p>
    ${msg ? `<div class="err" role="alert" style="margin:6px 0 4px">${esc(msg)}</div>` : ''}
    <label class="f" for="rn">Full name</label><div class="field">${icon('user')}<input id="rn" name="name" autocomplete="name" maxlength="60" placeholder="e.g. Rohan Patil" required autofocus></div>
    <label class="f" for="ru">Username</label><div class="field">${icon('user')}<input id="ru" name="username" autocomplete="username" maxlength="40" placeholder="3+ characters, no spaces" required></div>
    <label class="f" for="rp1">Password</label><div class="field">${icon('lock')}<input id="rp1" name="password" type="password" autocomplete="new-password" minlength="6" placeholder="At least 6 characters" required></div>
    <label class="f" for="rp2">Confirm password</label><div class="field">${icon('lock')}<input id="rp2" type="password" autocomplete="new-password" placeholder="Type it again" required></div>
    <button class="primary block" style="margin-top:22px;min-height:50px" id="regBtn" type="submit">Create account</button>
    <p class="small center" style="margin:14px 0 0">Already registered? <a href="#" id="toLogin">Sign in</a></p></form>`;
}
function loginView(msg = '', kind = 'err') {
  if (authTab === 'register' && isRemote) return `<div class="entrance"><div class="login">${loginArt()}${registerForm(msg)}</div></div>`;
  return loginMain(msg, kind);
}
function loginArt() {
  return `<div class="art"><div class="logo"><img src="${LOGO}" alt="">CCAT&nbsp;Prep&nbsp;<em>Hub</em></div>
    <div><h1>Crack the C-DAC CCAT with a plan.</h1><p>Tell us your exam date. We build the day-by-day plan, teach every topic with diagrams, test you with real-style mocks and show exactly what to fix.</p></div>
    <ul><li>${icon('calendar')}Date-based study plan</li><li>${icon('book')}Detailed notes with diagrams &amp; real-life examples</li><li>${icon('paper')}Full mocks · +3 / −1 marking · A + B</li><li>${icon('chart')}Smart analysis with video / notes / PPT for every mistake</li></ul></div>`;
}
function loginMain(msg = '', kind = 'err') {
  return `<div class="entrance"><div class="login">
  <div class="art"><div class="logo"><img src="${LOGO}" alt="">CCAT&nbsp;Prep&nbsp;<em>Hub</em></div>
    <div><h1>Crack the C-DAC CCAT with a plan.</h1><p>Tell us your exam date. We build the day-by-day plan, teach every topic with diagrams, test you with real-style mocks and show exactly what to fix.</p></div>
    <ul><li>${icon('calendar')}Date-based study plan</li><li>${icon('book')}Detailed notes with diagrams &amp; real-life examples</li><li>${icon('paper')}Full mocks · +3 / −1 marking · A + B</li><li>${icon('chart')}Smart analysis with video / notes / PPT for every mistake</li></ul></div>
  <form id="loginForm" autocomplete="on"><div class="label">${icon('lock')} Sign in</div><h2 style="margin:14px 0 2px;font-size:1.7rem">Welcome back</h2><p>Sign in with your username and password.</p>
    ${msg ? `<div class="${kind === 'ok' ? 'okmsg' : 'err'}" role="alert" style="margin:6px 0 4px">${esc(msg)}</div>` : ''}
    <label class="f" for="u">Username</label><div class="field">${icon('user')}<input id="u" name="username" autocomplete="username" inputmode="text" placeholder="Enter username" required autofocus></div>
    <label class="f" for="pw">Password</label><div class="field">${icon('lock')}<input id="pw" name="password" type="password" autocomplete="current-password" placeholder="Enter password" required><button type="button" class="eye" id="eye" aria-label="Show password">${icon('eye')}</button></div>
    <button class="primary block" style="margin-top:22px;min-height:50px" id="loginBtn" type="submit">Sign in</button>
    ${isRemote ? `<p class="small center" style="margin:14px 0 0">New here? <a href="#" id="toReg">Create an account</a></p>` : ''}
    <p class="hint" style="text-align:center;margin-top:14px">${icon('shield')} One login can be used by one person at a time. You are signed out automatically after ${Math.round(Auth.IDLE_LIMIT / 60)} minutes of inactivity.</p>
    <p class="small center" style="margin:4px 0 0">${isRemote ? 'Online mode' : 'Offline mode · data is stored on this device'} <button type="button" class="ghost sm" id="themeBtn" style="min-height:28px;padding:2px 8px">${icon(theme === 'dark' ? 'sun' : 'moon')}</button></p></form></div></div>`;
}
function wireLogin() {
  $('#toReg')?.addEventListener('click', e => { e.preventDefault(); authTab = 'register'; render(); });
  $('#toLogin')?.addEventListener('click', e => { e.preventDefault(); authTab = 'login'; render(); });
  $('#regForm')?.addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#regBtn'); b.disabled = true; b.textContent = 'Creating account…';
    const r = await Auth.register({ name: $('#rn').value, username: $('#ru').value, password: $('#rp1').value, confirm: $('#rp2').value });
    if (!r.ok) { const v = [$('#rn').value, $('#ru').value]; app().innerHTML = loginView(r.msg); wireLogin(); $('#rn').value = v[0]; $('#ru').value = v[1]; return; }
    authTab = 'login'; notice = { msg: 'Account created. Please sign in.', kind: 'ok' }; render();
  });
  $('#eye')?.addEventListener('click', () => { const p = $('#pw'); const show = p.type === 'password'; p.type = show ? 'text' : 'password'; $('#eye').innerHTML = icon(show ? 'hide' : 'eye'); });
  $('#themeBtn')?.addEventListener('click', () => { toggleTheme(); render(); });
  $('#loginForm')?.addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#loginBtn'); b.disabled = true; b.textContent = 'Signing in…';
    const r = await login($('#u').value, $('#pw').value);
    if (!r.ok) { app().innerHTML = loginView(r.msg); wireLogin(); $('#u').value = ''; return; }
    await afterLogin();
  });
}
async function afterLogin() {
  if (S.role === 'student') await loadProgress(S.user.id);
  startStudyClock(); location.hash = S.role === 'admin' ? '#/admin' : '#/dashboard'; render();
}

// ================= shell =================
function shell(inner, active) {
  const student = S.role === 'student';
  const items = student ? NAV : [['admin', 'Students', 'users']];
  const nav = items.map(([k, l, ic]) => `<a href="#/${k}" ${active === k ? 'aria-current="page"' : ''}>${icon(ic)}<span>${l}</span></a>`).join('');
  const initial = esc((S.user.name || S.user.username || '?').trim()[0]?.toUpperCase() || '?');
  return `<div class="shell"><aside class="side"><div class="logo"><img src="${LOGO}" alt="">CCAT&nbsp;Prep&nbsp;<em>Hub</em></div>
    <nav class="nav" aria-label="Main">${nav}</nav>${student ? `<nav class="nav" style="margin-top:8px"><a href="#/practice" ${active === 'practice' ? 'aria-current="page"' : ''}>${icon('bolt')}<span>Practice</span></a><a href="#/mistakes" ${active === 'mistakes' ? 'aria-current="page"' : ''}>${icon('refresh')}<span>Mistake book</span></a></nav>` : ''}
    <div class="sp"></div>
    <div class="userbox"><div class="avatar">${initial}</div><div class="grow" style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(S.user.name)}</b><small>${student ? '<a href="#/profile">My profile</a>' : 'Administrator'}</small></div></div>
    <div class="row" style="margin-top:6px"><button class="grow" data-act="theme">${icon(theme === 'dark' ? 'sun' : 'moon')}${theme === 'dark' ? 'Light' : 'Dark'}</button>${NOLOGIN ? '' : `<button class="grow" data-act="logout">${icon('logout')}Log out</button>`}</div></aside>
  <div><div class="main"><div class="topbar"><div class="logo"><img src="${LOGO}" alt="" style="width:34px;height:34px"><span>CCAT <em>Hub</em></span></div><div class="grow"></div>
      <button class="icon-btn" data-act="theme" aria-label="Toggle theme">${icon(theme === 'dark' ? 'sun' : 'moon')}</button>
      ${student ? `<a class="btn icon-btn" href="#/practice" aria-label="Practice">${icon('bolt')}</a>` : ''}
      ${NOLOGIN ? '' : `<button class="icon-btn" data-act="logout" aria-label="Log out" title="Log out">${icon('logout')}</button>`}</div>
    ${inner}</div></div>
  <nav class="mobnav" aria-label="Main">${(student ? NAV : items).map(([k, l, ic]) => `<a href="#/${k}" ${active === k ? 'aria-current="page"' : ''}>${icon(ic)}${l.replace('Mock tests', 'Mocks')}</a>`).join('')}</nav></div>`;
}

// ================= render =================
const TITLES = { dashboard: 'Home', plan: 'My plan', courses: 'Learn', subject: 'Learn', topic: 'Learn', mocks: 'Mock tests', test: 'Mock test', review: 'Review', analytics: 'Analytics', practice: 'Practice', mistakes: 'Mistake book', profile: 'Profile', admin: 'Admin' };
export async function render() {
  const my = ++renderToken; closeModal();
  const r = route(), page = r[0] || (S.user ? (S.role === 'admin' ? 'admin' : 'dashboard') : '');
  Auth.S.inExam = page === 'test';
  if (!S.user) { app().innerHTML = loginView(notice?.msg, notice?.kind); notice = null; wireLogin(); document.title = 'Sign in · CCAT Prep Hub'; return; }
  document.title = (TITLES[page] || 'CCAT') + ' · CCAT Prep Hub';
  let out, after, active = page;
  try {
    if (S.role === 'admin') { if (page !== 'admin') { location.hash = '#/admin'; return; } out = await viewAdmin(); after = afterAdmin; active = 'admin'; }
    else {
      const setup = P.d?.setup;
      if (!setup && page !== 'setup') { location.hash = '#/setup'; return; }
      switch (page) {
        case 'setup': out = viewSetup(); after = afterSetup; break;
        case 'dashboard': out = viewDashboard(); after = afterDashboard; break;
        case 'plan': out = viewPlan(r[1]); after = afterPlan; break;
        case 'courses': out = viewCourses(r[1]); active = 'courses'; break;
        case 'subject': out = viewSubject(r[1]); active = 'courses'; break;
        case 'topic': out = viewTopic(r[1], r[2] || 'notes', r[3]); after = afterTopic; active = 'courses'; break;
        case 'mocks': out = viewMocks(); after = afterMocks; break;
        case 'test': out = await viewExam(); after = afterExam; active = 'mocks'; break;
        case 'review': out = await viewReview(r[1]); after = afterReview; active = 'analytics'; break;
        case 'analytics': out = await viewAnalytics(); after = afterAnalytics; break;
        case 'practice': out = viewPractice(r[1]); after = afterPractice; active = 'practice'; break;
        case 'mistakes': out = viewMistakes(); active = 'mistakes'; break;
        case 'profile': out = viewProfile(); after = afterProfile; active = 'profile'; break;
        default: location.hash = '#/dashboard'; return;
      }
    }
  } catch (e) { console.error(e); out = `<div class="card empty">${icon('warn')}<h3>Something went wrong</h3><p>${esc(e.message || e)}</p><a class="btn primary" href="#/dashboard">Go home</a></div>`; after = null; }
  if (my !== renderToken) return;
  if (page === 'setup') app().innerHTML = `<div class="entrance" style="align-items:start">${out}</div>`;
  else app().innerHTML = shell(out, active);
  if (after) after();
  if (!/^topic$|^test$/.test(page)) window.scrollTo(0, 0);
}
addEventListener('hashchange', () => { leaveExam(); render(); });

// ================= global clicks =================
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  if (act === 'theme') { toggleTheme(); render(); }
  else if (act === 'logout') {
    if (S.role === 'student' && P.d?.active) { const { confirmBox } = await import('./ui.js'); const ok = await confirmBox({ title: 'Log out during an exam?', body: 'Your mock test is saved, but its timer keeps running while you are away. Log out anyway?', ok: 'Log out' }); if (!ok) return; }
    await logout('manual');
  } else if (act === 'stay') { Auth.touch(); }
});
// ================= idle warning + auto logout =================
let idleEl = null;
addEventListener('ccat-idle', e => {
  if (!e.detail.warn) { idleEl?.remove(); idleEl = null; return; }
  if (!idleEl) { idleEl = document.createElement('div'); idleEl.className = 'idlebar'; idleEl.setAttribute('role', 'alert'); document.body.appendChild(idleEl); }
  idleEl.innerHTML = `${icon('clock')}<span>You will be logged out in <b>${e.detail.left}s</b> because of inactivity.</span><button class="sm primary" data-act="stay">I'm still here</button>`;
});
addEventListener('ccat-logout', async e => {
  idleEl?.remove(); idleEl = null; stopStudyClock();
  try { await flushAll(); } catch { }
  clearProgress();
  const why = e.detail;
  notice = why === 'idle' ? { msg: `You were logged out after ${Math.round(Auth.IDLE_LIMIT / 60)} minutes of inactivity. Please sign in again.`, kind: 'err' }
    : why === 'taken' ? { msg: 'You were signed out because this account was opened somewhere else (or the administrator ended your session).', kind: 'err' }
      : why === 'disabled' ? { msg: 'Your account has been disabled by the administrator.', kind: 'err' }
        : why === 'removed' ? { msg: 'Your account no longer exists.', kind: 'err' }
          : { msg: 'You have been logged out.', kind: 'ok' };
  location.hash = ''; render();
});
addEventListener('ccat-save-error', () => toast('Could not save your progress. Check storage / connection.'));

// ================= study clock (time actually spent) =================
let clockT = null, lastTick = Date.now();
function startStudyClock() { stopStudyClock(); lastTick = Date.now(); clockT = setInterval(() => { const now = Date.now(), dt = (now - lastTick) / 1000; lastTick = now; if (!S.user || S.role !== 'student' || document.hidden || Auth.idleSeconds() > 60 || dt > 30) return; const r = route(); logStudy(Math.round(dt), r[0] === 'topic' ? r[1] : null); }, 5000); }
function stopStudyClock() { clearInterval(clockT); clockT = null; }

// ================= boot =================
(async function boot() {
  if (NOLOGIN) {   // no sign-in, no idle logout, no admin: open straight into the student app (progress saved in this browser)
    S.role = 'student'; S.user = { role: 'student', id: 'guest', name: 'Student', username: 'student' };
    await loadProgress(S.user.id); startStudyClock(); await render(); return;
  }
  const r = await restore();
  if (r === true) { if (S.role === 'student') await loadProgress(S.user.id); startStudyClock(); }
  else if (r === 'idle') notice = { msg: `You were logged out after ${Math.round(Auth.IDLE_LIMIT / 60)} minutes of inactivity.`, kind: 'err' };
  else if (r === 'taken') notice = { msg: 'You were signed out because this account was opened somewhere else.', kind: 'err' };
  else if (r === 'disabled') notice = { msg: 'Your account has been disabled by the administrator.', kind: 'err' };
  await render();
})();
