import { $, $$, esc, pct, avg, fmtDate, fmtDur, ago, todayISO, diffDays, download, copy } from '../lib/util.js';
import { icon } from './icons.js';
import * as Auth from './auth.js';
import { db, mapOf, isRemote } from './store.js';
import { topicStats, groupStats, doneCount, learnTotal, mockResults, readiness, weakTopics, streak, totalStudySec, strength } from './progress.js';
import { TOPICS, GROUPS, Q } from './data.js';
import { toast, confirmBox, modal, closeModal, chip, bar, tile, lineChart, barChart, empty } from './ui.js';

const rerender = () => window.__render?.();
let view = { sel: null, q: '', sort: 'recent' };
let cache = { students: [], prog: {} };
const online = s => s.sess && s.sess.token && Date.now() - (s.sess.at || 0) < Auth.SESSION_TTL && !(s.sess.closing && Date.now() - s.sess.closing > 10000);

async function load() {
  const students = Object.values(mapOf(await db.get('students'))).filter(s => s && s.id);
  const prog = mapOf(await db.get('progress'));
  cache = { students, prog };
  return cache;
}
function stat(s) {
  const p = cache.prog[s.id] || {};
  const d = { done: p.done || {}, results: Array.isArray(p.results) ? p.results : Object.values(p.results || {}), pstats: p.pstats || {}, study: p.study || {}, setup: p.setup, notes: p.notes || {}, video: p.video || {}, ppt: p.ppt || {}, mistakes: p.mistakes || {} };
  const ts = topicStats(d), mocks = d.results.filter(r => r.kind === 'mock' || r.kind === 'institute');
  const right = Object.values(ts).reduce((a, t) => a + t.right, 0), wrong = Object.values(ts).reduce((a, t) => a + t.wrong, 0);
  return { d, ts, done: Object.keys(d.done).filter(id => TOPICS[id] && !TOPICS[id].strategy).length, mocks, best: mocks.length ? Math.max(...mocks.map(r => r.score)) : null, last: mocks.at(-1), acc: right + wrong ? Math.round(right * 100 / (right + wrong)) : null, answered: right + wrong, study: Object.values(d.study).reduce((a, b) => a + b, 0), rd: readiness(d), days: d.setup ? diffDays(todayISO(), d.setup.exam) : null, updated: p.updated || 0 };
}
export async function viewAdmin() {
  let list;
  try { await load(); } catch (e) { return `<div class="card empty">${icon('warn')}<h3>Could not load students</h3><p>${esc(e.message)}</p><button class="primary" onclick="window.__render()">Retry</button></div>`; }
  if (view.sel) { const s = cache.students.find(x => x.id === view.sel); if (s) return detail(s); view.sel = null; }
  const all = cache.students.map(s => ({ s, st: stat(s) }));
  const onlineN = all.filter(x => online(x.s)).length, active7 = all.filter(x => Date.now() - x.st.updated < 7 * 864e5).length;
  const q = view.q.toLowerCase();
  list = all.filter(x => !q || (x.s.name + ' ' + x.s.username).toLowerCase().includes(q));
  const sorts = { recent: (a, b) => b.st.updated - a.st.updated, name: (a, b) => a.s.name.localeCompare(b.s.name), score: (a, b) => (b.st.best ?? -999) - (a.st.best ?? -999), progress: (a, b) => b.st.done - a.st.done, created: (a, b) => b.s.created - a.s.created };
  list.sort(sorts[view.sort]);
  const avgBest = all.filter(x => x.st.best !== null).map(x => x.st.best);
  const rows = list.map(({ s, st }) => `<tr><td><div class="row" style="gap:10px;flex-wrap:nowrap"><div class="avatar" style="width:36px;height:36px;border-radius:11px;font-size:.9rem">${esc((s.name || '?')[0].toUpperCase())}</div><div><b>${esc(s.name)}</b><small class="mono">${esc(s.username)}</small></div></div></td>
    <td>${s.disabled ? chip('disabled', 'bad') : online(s) ? `<span class="chip ok"><span class="dot on"></span>online</span>` : chip('offline', 'mute')}<small>${online(s) ? esc(s.sess.device || '') : st.updated ? 'active ' + ago(st.updated) : 'never signed in'}</small></td>
    <td style="min-width:130px"><div class="small">${st.done}/${learnTotal()} topics</div>${bar(pct(st.done, learnTotal()))}</td>
    <td>${st.mocks.length}<small>${st.last ? 'last ' + st.last.score : 'no mocks'}</small></td><td><b>${st.best ?? '—'}</b></td><td>${st.acc === null ? '—' : st.acc + '%'}<small>${st.answered} answered</small></td><td>${st.days === null ? '<small>no plan</small>' : st.days >= 0 ? st.days + ' d' : 'passed'}</td>
    <td><div class="row" style="flex-wrap:nowrap;gap:4px"><button class="sm" data-a="open" data-id="${s.id}">View</button><button class="sm icon-btn" data-a="menu" data-id="${s.id}" aria-label="More actions" style="width:34px">${icon('menu')}</button></div></td></tr>`).join('');
  return `<div class="stack"><div class="between"><div><div class="label">${icon('shield')} Administrator</div><h1 style="margin:.4em 0 0">Students</h1></div><div class="row"><button data-a="export">${icon('download')} Export all</button><button class="primary" data-a="add">${icon('plus')} Add student</button></div></div>
  ${isRemote ? '' : `<div class="card" style="border-color:#f5a623"><div class="row">${icon('info')}<div class="grow small" style="color:var(--ink)"><b>Offline mode.</b> Students, passwords and progress are stored in <b>this browser</b>. A student who opens the site on another device will not find these accounts. To share accounts across devices (so the admin sees every student and one login works for one person at a time everywhere), connect an online database — see the README, section “Going online”.</div></div></div>`}
  <div class="grid g4">${tile('users', all.length, 'students', '#7c3aed')}${tile('bolt', onlineN, 'online now', '#0d9e8d')}${tile('calendar', active7, 'active this week', '#2563eb')}${tile('trophy', avgBest.length ? Math.round(avg(avgBest)) : '—', 'avg best mock score', '#d97706')}</div>
  <div class="card"><div class="row" style="margin-bottom:12px"><input id="aq" placeholder="Search name or username…" value="${esc(view.q)}" style="max-width:320px" aria-label="Search students"><select id="as" style="max-width:220px" aria-label="Sort">${[['recent', 'Recently active'], ['name', 'Name'], ['score', 'Best score'], ['progress', 'Topics done'], ['created', 'Newest']].map(([k, l]) => `<option value="${k}" ${view.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select><div class="grow"></div><button class="sm" data-a="refresh">${icon('refresh')} Refresh</button></div>
  ${all.length ? `<div class="tw"><table class="t"><thead><tr><th>Student</th><th>Status</th><th>Progress</th><th>Mocks</th><th>Best</th><th>Accuracy</th><th>Exam in</th><th></th></tr></thead><tbody>${rows || `<tr><td colspan="8" class="center">No student matches your search.</td></tr>`}</tbody></table></div>` : `<div class="empty">${icon('users')}<h3>No students yet</h3><p>Add your first student and give them the username and password. They can then sign in, set their exam date and start preparing.</p><button class="primary" data-a="add">${icon('plus')} Add student</button></div>`}</div></div>`;
}
function detail(s) {
  const st = stat(s), d = st.d, ts = st.ts, gs = groupStats(d, ts), weak = weakTopics(d, 6);
  const trend = st.mocks.map((r, i) => ({ v: r.score, l: '#' + (i + 1) }));
  const rows = d.results.slice().reverse().slice(0, 15).map(r => `<tr><td>${new Date(r.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</td><td>${r.kind === 'institute' ? 'Institute PDF' : r.kind === 'section' ? 'Section ' + r.mockNo : 'Mock ' + r.mockNo}</td><td><b>${r.score}</b>/${r.qids.length * 3}</td><td>${r.right}✓ ${r.wrong}✗ ${r.blank}○</td><td>${fmtDur(r.duration)}</td></tr>`).join('');
  const days = Array.from({ length: 14 }, (_, i) => { const x = new Date(); x.setDate(x.getDate() - 13 + i); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); });
  const mins = days.map(k => Math.round((d.study[k] || 0) / 60)), mx = Math.max(30, ...mins);
  const touched = Object.entries(d.notes).length + Object.entries(d.video).length + Object.entries(d.ppt).length;
  return `<div class="stack"><button class="ghost" data-a="back" style="width:fit-content">${icon('left')} All students</button>
  <div class="between"><div class="row"><div class="avatar" style="width:56px;height:56px;font-size:1.4rem">${esc((s.name || '?')[0].toUpperCase())}</div><div><h1 style="margin:0">${esc(s.name)}</h1><small>Username <b class="mono">${esc(s.username)}</b> · created ${new Date(s.created || Date.now()).toLocaleDateString('en-IN')} · ${s.disabled ? 'disabled' : online(s) ? '<b style="color:var(--ok)">online now on ' + esc(s.sess.device || 'a device') + '</b>' : 'offline'}</small></div></div>
    <div class="row"><button data-a="reset" data-id="${s.id}">${icon('key')} Reset password</button>${online(s) ? `<button data-a="kick" data-id="${s.id}">${icon('logout')} End session</button>` : ''}<button data-a="toggle" data-id="${s.id}">${s.disabled ? 'Enable' : 'Disable'}</button><button class="danger" data-a="del" data-id="${s.id}">${icon('trash')} Delete</button></div></div>
  <div class="grid g4">${tile('book', `${st.done}/${learnTotal()}`, 'topics learned', '#7c3aed')}${tile('trophy', st.best ?? '—', 'best mock / 300', '#d97706')}${tile('target', st.acc === null ? '—' : st.acc + '%', `accuracy · ${st.answered} answered`, '#0d9e8d')}${tile('clock', fmtDur(st.study), 'total study time', '#2563eb')}</div>
  <div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-top:0">Plan</h3>${d.setup ? `<p>Start <b>${fmtDate(d.setup.start, { day: 'numeric', month: 'short', year: 'numeric' })}</b> · exam <b>${fmtDate(d.setup.exam, { day: 'numeric', month: 'short', year: 'numeric' })}</b> (${st.days >= 0 ? st.days + ' days left' : 'passed'}) · ${d.setup.hours} h/day</p>` : '<p>The student has not created a plan yet.</p>'}<p>Readiness estimate <b>${st.rd}%</b> · opened ${touched} notes/video/PPT items</p></div><div class="card"><h3 style="margin-top:0">Score trend</h3>${trend.length ? lineChart(trend, { min: Math.min(0, ...trend.map(t => t.v)), max: 300, h: 190 }) : '<p>No mock test taken yet.</p>'}</div></div>
  <div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-top:0">Accuracy by subject</h3>${barChart(Object.entries(GROUPS).map(([k, g]) => ({ l: g.short, v: gs[k].acc, c: g.color })))}</div><div class="card"><h3 style="margin-top:0">Weak topics</h3>${weak.length ? weak.map(w => `<div class="between" style="padding:6px 0"><span>${esc(TOPICS[w.id].title)}</span>${chip(w.acc + '%', 'bad')}</div>`).join('') : '<p>Not enough answers yet.</p>'}<h3>Study time · 14 days</h3><div style="display:flex;gap:5px;align-items:flex-end;height:80px">${mins.map(v => `<div style="flex:1"><div title="${v} min" style="height:${Math.max(3, v / mx * 70)}px;border-radius:5px;background:var(--grad);opacity:${v ? 1 : .25}"></div></div>`).join('')}</div></div></div>
  <div class="card"><h3 style="margin-top:0">Test history</h3>${rows ? `<div class="tw"><table class="t"><thead><tr><th>Date</th><th>Test</th><th>Score</th><th>Result</th><th>Time</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<p>No tests yet.</p>'}</div>
  <div class="card"><div class="between"><h3 style="margin:0">Topics completed</h3><button class="sm" data-a="exportone" data-id="${s.id}">${icon('download')} Download JSON</button></div><div class="hm" style="margin-top:12px">${Object.values(TOPICS).filter(t => !t.strategy).map(t => { const sg = strength(ts[t.id]); return `<div class="${d.done[t.id] ? 's' : 'u'}">${esc(t.short)}<small>${d.done[t.id] ? '✓ done' : 'pending'}${ts[t.id] && ts[t.id].right + ts[t.id].wrong ? ' · ' + ts[t.id].acc + '%' : ''}</small></div>`; }).join('')}</div></div></div>`;
}
function credBox(title, user, pw, extra = '') {
  return `<h2>${esc(title)}</h2><p>Give these to the student. The password cannot be viewed again later — only reset.</p><div class="cred" id="credtxt">Website : ${esc(location.href.split('#')[0])}<br>Username: ${esc(user)}<br>Password: ${esc(pw)}</div>${extra}<div class="row" style="justify-content:flex-end;margin-top:16px"><button id="cc">${icon('copy')} Copy</button><button class="primary" id="cd">Done</button></div>`;
}
function bindCred() { $('#cc')?.addEventListener('click', async () => { const t = $('#credtxt').innerText; toast((await copy(t)) ? 'Copied.' : 'Select the text and copy it.'); }); $('#cd')?.addEventListener('click', () => { closeModal(); rerender(); }); }
function addDialog() {
  const d = modal(`<h2>Add student</h2><div id="am"></div><form id="af" autocomplete="off"><label class="f" for="an">Full name</label><input id="an" required maxlength="60" placeholder="e.g. Rohan Patil"><label class="f" for="au">Username</label><input id="au" required minlength="3" maxlength="40" placeholder="e.g. rohan01 or a mobile number"><label class="f" for="ap">Password</label><div class="row" style="flex-wrap:nowrap"><input id="ap" required minlength="4" value="${Auth.genPassword()}"><button type="button" id="ag" class="icon-btn" aria-label="Generate password">${icon('refresh')}</button></div>
  <div class="row" style="justify-content:flex-end;margin-top:20px"><button type="button" id="ax">Cancel</button><button class="primary">Create student</button></div></form>`);
  $('#ax').onclick = closeModal; $('#ag').onclick = () => $('#ap').value = Auth.genPassword();
  $('#af').onsubmit = async e => { e.preventDefault(); const name = $('#an').value, user = $('#au').value.trim(), pw = $('#ap').value; try { await Auth.addStudent({ name, username: user, password: pw }); d.innerHTML = credBox('Student created', user, pw); bindCred(); } catch (err) { $('#am').innerHTML = `<div class="err" style="margin-bottom:8px">${esc(err.message)}</div>`; } };
  requestAnimationFrame(() => { const a = document.activeElement; if (!a || a === document.body || a.tagName === 'DIALOG' || a.closest?.('dialog') === null) $('#an')?.focus(); });
}
export function afterAdmin() {
  const root = $('.main'); if (!root) return;
  $('#aq')?.addEventListener('input', e => { view.q = e.target.value; clearTimeout(afterAdmin.t); afterAdmin.t = setTimeout(async () => { const pos = e.target.selectionStart; await rerender(); const i = $('#aq'); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }, 250); });
  $('#as')?.addEventListener('change', e => { view.sort = e.target.value; rerender(); });
  root.onclick = async e => {
    const el = e.target.closest('[data-a]'); if (!el) return; const a = el.dataset.a, id = el.dataset.id, s = cache.students.find(x => x.id === id);
    try {
      if (a === 'add') addDialog();
      else if (a === 'open') { view.sel = id; rerender(); }
      else if (a === 'back') { view.sel = null; rerender(); }
      else if (a === 'refresh') { rerender(); toast('Refreshed.'); }
      else if (a === 'menu') {
        const d = modal(`<h2>${esc(s.name)}</h2><div class="stack"><button class="block" data-m="open">${icon('chart')} View progress</button><button class="block" data-m="reset">${icon('key')} Reset password</button>${online(s) ? `<button class="block" data-m="kick">${icon('logout')} End their session</button>` : ''}<button class="block" data-m="toggle">${s.disabled ? 'Enable account' : 'Disable account'}</button><button class="block danger" data-m="del">${icon('trash')} Delete student</button><button class="block ghost" data-m="x">Close</button></div>`);
        d.onclick = ev => { const b = ev.target.closest('[data-m]'); if (!b) return; closeModal(); if (b.dataset.m === 'x') return; if (b.dataset.m === 'open') { view.sel = id; rerender(); } else act(b.dataset.m, s); };
      }
      else if (a === 'exportone') download(`student-${s.username}.json`, JSON.stringify({ student: { ...s, hash: undefined, salt: undefined }, progress: cache.prog[s.id] || null }, null, 1));
      else if (a === 'export') download('ccat-all-students.json', JSON.stringify({ exported: new Date().toISOString(), students: cache.students.map(x => ({ ...x, hash: undefined, salt: undefined, sess: undefined, progress: cache.prog[x.id] || null })) }, null, 1));
      else act(a, s);
    } catch (err) { toast(err.message || 'Something went wrong.'); }
  };
}
async function act(a, s) {
  if (!s) return;
  if (a === 'reset') {
    const pw = Auth.genPassword(); const d = modal(`<h2>Reset password for ${esc(s.name)}</h2><label class="f" for="rp">New password</label><input id="rp" value="${pw}" minlength="4"><div id="rm"></div><div class="row" style="justify-content:flex-end;margin-top:18px"><button id="rx">Cancel</button><button class="primary" id="ro">Reset</button></div>`);
    $('#rx').onclick = closeModal; $('#ro').onclick = async () => { try { const p = $('#rp').value; await Auth.resetPassword(s.id, p); d.innerHTML = credBox('Password reset', s.username, p); bindCred(); } catch (err) { $('#rm').innerHTML = `<div class="err" style="margin-top:10px">${esc(err.message)}</div>`; } };
  }
  else if (a === 'kick') { if (await confirmBox({ title: 'End this session?', body: `${esc(s.name)} will be logged out immediately.`, ok: 'End session' })) { await Auth.forceLogout(s.id); toast('Session ended.'); rerender(); } }
  else if (a === 'toggle') { await Auth.updateStudent(s.id, { disabled: !s.disabled }); if (!s.disabled) await Auth.forceLogout(s.id); toast(s.disabled ? 'Account enabled.' : 'Account disabled and logged out.'); rerender(); }
  else if (a === 'del') { if (await confirmBox({ title: `Delete ${s.name}?`, body: 'The account and <b>all</b> of this student’s progress and scores will be removed permanently.', ok: 'Delete', danger: true })) { await Auth.deleteStudent(s.id); view.sel = null; toast('Student deleted.'); rerender(); } }
}
