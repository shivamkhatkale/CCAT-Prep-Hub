import { $, $$, esc, pad, pct, todayISO, diffDays, addDays, fmtDate, fmtDur, validISO, download } from '../lib/util.js';
import { icon } from './icons.js';
import { S, changePassword } from './auth.js';
import { P, save, saveNow, doneCount, learnTotal, topicStats, groupStats, strength, weakTopics, streak, totalStudySec, readiness, mockResults, bestScore, daysToExam } from './progress.js';
import { TOPICS, SUBJECTS, GROUPS, NOTES, hasNotes, resourcesFor, RATE_LABELS, LEARN_TOPICS, QLIST } from './data.js';
import { buildPlan, mocksFor } from './plan.js';
import { renderNotes } from '../notes/render.js';
import { toast, confirmBox, bar, ring, chip, empty, tile } from './ui.js';

const rerender = () => window.__render?.();
const goto = h => { location.hash = '#/' + h; };

// ================= plan state =================
let planCache = { key: '', plan: null };
export function getPlan() {
  const s = P.d.setup, key = JSON.stringify([s.start, s.exam, s.hours, s.ratings, s.pre]);
  if (planCache.key !== key) planCache = { key, plan: buildPlan({ start: s.start, exam: s.exam, hours: s.hours, ratings: s.ratings, done: s.pre || {} }) };
  return planCache.plan;
}
export function taskDone(t) {
  if (t.type === 'topic') return !!P.d.done[t.topic];
  if (t.type === 'mock') return P.d.results.some(r => r.kind === 'mock' && r.mockNo === t.mock && r.date >= (P.d.setup.at || 0));
  return !!P.d.tasks[t.k];
}
export function markPlanTask(match) { // used by tests/practice to auto-tick today's tasks
  const plan = getPlan(), d = plan.days.find(x => x.date === todayISO()); if (!d) return;
  const t = d.tasks.find(match); if (t && t.type !== 'topic') { P.d.tasks[t.k] = true; save(); }
}
const labelOf = t => {
  const tp = TOPICS[t.topic];
  switch (t.type) {
    case 'topic': return tp.strategy ? `Read: ${tp.title}` : `Learn: ${tp.title}`;
    case 'revise': return `Revise: ${tp.title}`;
    case 'practice': return `Practice ${t.count} questions`;
    case 'mock': return `Full mock test ${t.mock}`;
    case 'analysis': return `Analyse mock ${t.mock}`;
    case 'fixweak': return 'Fix your weak topics';
    case 'light': return 'Light revision: formulas & mistake book';
    case 'rest': return 'Rest early · check admit card, ID & travel';
    case 'exam': return 'EXAM DAY · all the best!';
    default: return t.type;
  }
};
const subOf = t => {
  const tp = TOPICS[t.topic];
  switch (t.type) {
    case 'topic': case 'revise': return `${tp.subject.title} · ${t.mins} min${t.type === 'topic' && tp.videos.length ? ` · ${tp.videos.length} video${tp.videos.length > 1 ? 's' : ''}` : ''}`;
    case 'practice': return `Mixed questions from your weak areas · ${t.mins} min`;
    case 'mock': return '2 sections × 60 min · +3 / −1';
    case 'analysis': return 'Read every mistake and open the linked notes · 60 min';
    case 'fixweak': return 'Re-read notes of your lowest-accuracy topics · 90 min';
    case 'light': return '60 min · no new topics';
    default: return '';
  }
};
const hrefOf = t => ({ topic: `#/topic/${t.topic}/notes`, revise: `#/topic/${t.topic}/notes`, practice: '#/practice/mix', mock: '#/mocks', analysis: '#/review/latest', fixweak: '#/analytics', light: '#/mistakes' })[t.type] || '';
const iconOf = t => ({ topic: 'book', revise: 'repeat', practice: 'bolt', mock: 'paper', analysis: 'chart', fixweak: 'target', light: 'idea', rest: 'moon', exam: 'trophy' })[t.type];
export function taskRow(t) {
  const done = taskDone(t), href = hrefOf(t), tp = TOPICS[t.topic], c = tp?.subject.color || '#7c3aed';
  const body = `<div class="badge" style="--tone:${c}">${icon(iconOf(t))}</div><div class="tt"><strong>${esc(labelOf(t))}</strong><small>${esc(subOf(t))}</small></div>`;
  return `<div class="t-row ${done ? 'done' : ''}"><label class="check"><input type="checkbox" data-task="${t.k}" ${done ? 'checked' : ''} aria-label="Mark done: ${esc(labelOf(t))}"><span>${icon('check')}</span></label>${href ? `<a class="row grow" href="${href}" style="color:var(--ink);gap:12px">${body}</a>` : `<div class="row grow" style="gap:12px">${body}</div>`}</div>`;
}
// find a task by key anywhere in the plan
const findTask = k => { for (const d of getPlan().days) for (const t of d.tasks) if (t.k === k) return t; return null; };
document.addEventListener('change', e => {
  const cb = e.target.closest?.('[data-task]'); if (!cb || !P.d?.setup) return;
  const t = findTask(cb.dataset.task); if (!t) return;
  if (t.type === 'topic') { if (cb.checked) P.d.done[t.topic] = Date.now(); else delete P.d.done[t.topic]; }
  else if (t.type === 'mock') { cb.checked = taskDone(t); toast('A mock test is ticked automatically when you finish it.'); return; }
  else P.d.tasks[t.k] = cb.checked || undefined, cb.checked || delete P.d.tasks[t.k];
  save(300); cb.closest('.t-row').classList.toggle('done', cb.checked); updateCounts();
});
function updateCounts() { $$('[data-count]').forEach(el => { const d = getPlan().days.find(x => x.n === Number(el.dataset.count)); if (d) el.textContent = `${d.tasks.filter(taskDone).length}/${d.tasks.length}`; }); const td = getPlan().days.find(x => x.date === todayISO()); if (td && $('#todayDone')) { const n = td.tasks.filter(taskDone).length; $('#todayDone').textContent = `${n} of ${td.tasks.length} done`; $('#todayBar')?.firstElementChild && ($('#todayBar').firstElementChild.style.width = pct(n, td.tasks.length) + '%'); } }
function overdue() { const today = todayISO(); let n = 0; for (const d of getPlan().days) if (d.date < today && d.phase !== 'exam') for (const t of d.tasks) if (!['rest', 'exam'].includes(t.type) && !taskDone(t)) n++; return n; }
async function replan(from) {
  const s = P.d.setup; let start = from || todayISO(); if (start >= s.exam) { toast('The exam date is too close to re-plan. Edit your dates instead.'); return; }
  P.d.setup = { ...s, start, pre: { ...P.d.done }, at: Date.now() }; P.d.tasks = {}; await saveNow(); toast('Plan rebuilt from ' + fmtDate(start) + '.'); rerender();
}
const resBtns = id => resourcesFor(id).map(r => `<a class="btn resbtn ${r.ok ? '' : 'off'}" href="${r.href}">${icon(r.type === 'notes' ? 'note' : r.type === 'videos' ? 'video' : 'slides')}${esc(r.label)}</a>`).join('');
export { resBtns };

// ================= setup wizard =================
const wiz = { step: 1, start: '', exam: '', hours: 4, ratings: {} };
const CCAT_HINT = '2027-01-09';
function wizInit() { const s = P.d.setup; wiz.start = s ? (s.start < todayISO() ? todayISO() : s.start) : todayISO(); wiz.exam = s?.exam || ''; wiz.hours = s?.hours || 4; wiz.ratings = { ...Object.fromEntries(Object.keys(RATE_LABELS).map(k => [k, 3])), ...(s?.ratings || {}) }; wiz.step = 1; }
let wizReady = false;
export function viewSetup() {
  if (!wizReady || !location.hash.includes('keep')) { wizInit(); wizReady = true; }
  const editing = !!P.d.setup;
  const bars = `<div class="steps-w">${[1, 2, 3].map(i => `<i class="${i <= wiz.step ? 'on' : ''}"></i>`).join('')}</div>`;
  return `<div class="card" style="width:min(720px,100%);margin:auto"><div class="logo" style="margin-bottom:14px"><img src="${window.__LOGO__}" alt="">CCAT Prep <em>Hub</em></div>${bars}<div id="wizBody">${wizBody(editing)}</div></div>`;
}
function wizBody(editing) {
  const t = todayISO();
  if (wiz.step === 1) {
    const D = wiz.exam && validISO(wiz.exam) ? diffDays(wiz.start, wiz.exam) : null;
    return `<div class="label">${icon('calendar')} Step 1 of 3</div><h1 style="margin-top:14px">${editing ? 'Update your dates' : `Hi ${esc(S.user.name.split(' ')[0])}, let's plan your CCAT!`}</h1>
    <p>Tell us when you want to <b>start preparing</b> and when your <b>CCAT exam</b> is. We will build a day-by-day plan that fits exactly into that time.</p>
    <label class="f" for="wStart">Preparation start date</label><input type="date" id="wStart" min="${t}" value="${wiz.start}">
    <label class="f" for="wExam">CCAT exam date</label><input type="date" id="wExam" min="${addDays(t, 2)}" value="${wiz.exam}">
    <p class="hint">Not sure of your date? The IACSD site lists the next C-CAT as <b>9–10 Jan 2027</b>. <button class="ghost sm" id="wHint" type="button" style="min-height:28px;padding:2px 8px">Use ${fmtDate(CCAT_HINT, { day: 'numeric', month: 'short', year: 'numeric' })}</button> Always confirm on the official C-DAC website.</p>
    <div id="wDays" class="${D !== null && D >= 2 ? 'okmsg' : ''}" style="margin:10px 0">${D === null ? '' : D < 2 ? '<span class="err" style="display:block">The exam must be at least 2 days after your start date.</span>' : D > 500 ? '<span class="err" style="display:block">That is more than 500 days away. Please choose a nearer date.</span>' : `You have <b>${D} days</b> to prepare${D < 21 ? ' — that is short, so the plan will be compact and focused.' : '.'}`}</div>
    <div class="row" style="justify-content:flex-end;margin-top:16px">${editing ? '<a class="btn" href="#/profile">Cancel</a>' : ''}<button class="primary" id="wNext1">Next ${icon('right')}</button></div>`;
  }
  if (wiz.step === 2) {
    return `<div class="label">${icon('clock')} Step 2 of 3</div><h1 style="margin-top:14px">How much can you study, and how strong are you?</h1>
    <label class="f" for="wHours">Study hours per day: <b id="wHv">${wiz.hours}</b> h</label><input type="range" id="wHours" min="1" max="10" step="0.5" value="${wiz.hours}" style="padding:0;min-height:30px">
    <p class="hint">Be realistic. 3–5 hours of focused study beats 8 hours of distraction.</p>
    <div class="sep"></div><b>Rate yourself</b><p class="hint" style="margin-top:2px">1 = I know nothing · 5 = very comfortable. Weak areas get more time.</p>
    ${Object.entries(RATE_LABELS).map(([k, l]) => `<div class="rate"><span>${l}</span><div class="st" data-rate="${k}">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="${wiz.ratings[k] === n ? 'on' : ''}" data-n="${n}" aria-label="${n} of 5">${n}</button>`).join('')}</div></div>`).join('')}
    <div class="row" style="justify-content:space-between;margin-top:18px"><button id="wBack">${icon('left')} Back</button><button class="primary" id="wNext2">Preview plan ${icon('right')}</button></div>`;
  }
  let plan; try { plan = buildPlan({ start: wiz.start, exam: wiz.exam, hours: wiz.hours, ratings: wiz.ratings, done: editing ? P.d.done : {} }); } catch (e) { return `<div class="err">${esc(e.message)}</div><button id="wBack">Back</button>`; }
  const sm = plan.summary, first = plan.days.slice(0, 3);
  return `<div class="label">${icon('target')} Step 3 of 3</div><h1 style="margin-top:14px">Your plan is ready</h1>
  <div class="plansum"><div><b>${sm.D}</b><small>study days</small></div><div><b>${sm.topics}</b><small>topics to learn</small></div><div><b>${sm.mocks}</b><small>full mocks</small></div><div><b>${sm.hours}h</b><small>per day</small></div></div>
  ${sm.tight ? `<div class="err" style="margin-top:14px;background:var(--warnbg);color:var(--warn)">${icon('warn')} This is tight: to cover every topic at your current pace you would need about <b>${sm.neededHours} h/day</b>. The plan still covers everything, but each day will be heavy. Consider moving your start date earlier or increasing hours.</div>` : `<div class="okmsg" style="margin-top:14px">Good news: this plan fits in your time. ${sm.learnDays} days of learning, ${sm.reviseDays} days of revision and ${sm.mocks} full mock tests.</div>`}
  <h3 style="margin-top:18px">First days</h3>${first.map(d => `<div class="calday" style="margin:6px 0"><div class="dn"><b>${d.n}</b><small>${fmtDate(d.date, { month: 'short', day: 'numeric' })}</small></div><div class="grow"><b>${esc(d.tasks.slice(0, 2).map(labelOf).join(' · '))}</b><small>${d.tasks.reduce((a, t) => a + t.mins, 0)} min</small></div></div>`).join('')}
  <p class="hint">Starts ${fmtDate(wiz.start, { weekday: 'long', day: 'numeric', month: 'long' })} · exam ${fmtDate(wiz.exam, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}. You can rebuild the plan any time from your profile.</p>
  <div class="row" style="justify-content:space-between;margin-top:14px"><button id="wBack">${icon('left')} Back</button><button class="primary" id="wGo">${icon('check')} ${editing ? 'Update my plan' : 'Create my plan'}</button></div>`;
}
export function afterSetup() {
  const redraw = () => { $('#wizBody').innerHTML = wizBody(!!P.d.setup); bind(); $$('.steps-w i').forEach((el, i) => el.classList.toggle('on', i < wiz.step)); };
  const bind = () => {
    $('#wStart')?.addEventListener('input', e => { wiz.start = e.target.value; dayMsg(); });
    $('#wExam')?.addEventListener('input', e => { wiz.exam = e.target.value; dayMsg(); });
    $('#wHint')?.addEventListener('click', () => { wiz.exam = CCAT_HINT; $('#wExam').value = CCAT_HINT; dayMsg(); });
    $('#wNext1')?.addEventListener('click', () => {
      if (!validISO(wiz.start) || !validISO(wiz.exam)) return toast('Please choose both dates.');
      if (wiz.start < todayISO()) return toast('The start date cannot be in the past.');
      const D = diffDays(wiz.start, wiz.exam); if (D < 2) return toast('The exam must be at least 2 days after the start date.'); if (D > 500) return toast('Please choose an exam date within 500 days.');
      wiz.step = 2; redraw();
    });
    $('#wHours')?.addEventListener('input', e => { wiz.hours = Number(e.target.value); $('#wHv').textContent = wiz.hours; });
    $$('[data-rate]').forEach(g => g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; wiz.ratings[g.dataset.rate] = Number(b.dataset.n); $$('button', g).forEach(x => x.classList.toggle('on', x === b)); }));
    $('#wBack')?.addEventListener('click', () => { wiz.step--; redraw(); });
    $('#wNext2')?.addEventListener('click', () => { wiz.step = 3; redraw(); });
    $('#wGo')?.addEventListener('click', async () => {
      const prev = P.d.setup;
      P.d.setup = { start: wiz.start, exam: wiz.exam, hours: wiz.hours, ratings: { ...wiz.ratings }, pre: { ...P.d.done }, at: Date.now() }; P.d.tasks = {};
      await saveNow(); wizReady = false; toast(prev ? 'Plan updated.' : 'Your plan is ready. Let\'s start!'); goto('dashboard');
    });
  };
  const dayMsg = () => { const el = $('#wDays'); if (!el) return; if (!validISO(wiz.start) || !validISO(wiz.exam)) { el.className = ''; el.textContent = ''; return; } const D = diffDays(wiz.start, wiz.exam); el.className = D >= 2 && D <= 500 ? 'okmsg' : ''; el.innerHTML = D < 2 ? '<span class="err" style="display:block">The exam must be at least 2 days after your start date.</span>' : D > 500 ? '<span class="err" style="display:block">That is more than 500 days away.</span>' : `You have <b>${D} days</b> to prepare${D < 21 ? ' — that is short, so the plan will be compact and focused.' : '.'}`; };
  bind();
}

// ================= dashboard =================
export function viewDashboard() {
  const plan = getPlan(), s = P.d.setup, today = todayISO(), dte = diffDays(today, s.exam);
  const day = plan.days.find(d => d.date === today), before = today < s.start, after = today > s.exam;
  const done = doneCount(), total = learnTotal(), ts = topicStats(), gs = groupStats(P.d, ts), weak = weakTopics(P.d, 4), rd = readiness();
  const acc = (() => { const r = Object.values(ts).reduce((a, t) => a + t.right, 0), w = Object.values(ts).reduce((a, t) => a + t.wrong, 0); return r + w ? Math.round(r * 100 / (r + w)) : null; })();
  const mr = mockResults(), od = overdue(), last = P.d.last && TOPICS[P.d.last.id] ? P.d.last : null;
  const next = (day?.tasks.find(t => t.type === 'topic' && !taskDone(t) && !TOPICS[t.topic].strategy)?.topic) || LEARN_TOPICS.find(id => !P.d.done[id]);
  const hero = `<section class="hero"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:18px"><div style="max-width:560px"><div class="label" style="background:#ffffff26;color:#fff">${icon('target')} C-DAC CCAT · ${fmtDate(s.exam, { day: 'numeric', month: 'short', year: 'numeric' })}</div>
    <h1 style="margin:.5em 0 .2em">${new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 17 ? 'Good afternoon' : 'Good evening'}, ${esc(S.user.name.split(' ')[0])}!</h1>
    <p style="margin:0">${after ? 'Your exam date has passed. Set a new date if you are re-attempting.' : dte === 0 ? 'Today is your exam. You are ready — stay calm and read each question twice.' : dte === 1 ? 'Your exam is tomorrow. Light revision only, then sleep early.' : before ? `Your plan starts on ${fmtDate(s.start)}.` : `${dte} days to your exam. ${done} of ${total} topics learned.`}</p>
    <div class="count"><div class="cbox"><b>${Math.max(0, dte)}</b><span>days left</span></div><div class="cbox"><b>${before || after ? '–' : (day ? day.n : '–')}</b><span>plan day</span></div><div class="cbox"><b>${rd}%</b><span>readiness</span></div><div class="cbox"><b>${streak()}</b><span>day streak</span></div></div></div></div></section>`;
  const tiles = `<div class="grid g4">${tile('book', `${done}/${total}`, 'topics learned', '#7c3aed')}${tile('target', acc === null ? '—' : acc + '%', 'accuracy', '#0d9e8d')}${tile('trophy', mr.length ? bestScore() : '—', `best mock score${mr.length ? ' / 300' : ''}`, '#d97706')}${tile('clock', fmtDur(totalStudySec()), 'time studied', '#2563eb')}</div>`;
  let todayCard;
  if (before) todayCard = `<div class="card"><h2>Plan starts soon</h2><p>Your first study day is <b>${fmtDate(s.start, { weekday: 'long', day: 'numeric', month: 'long' })}</b>. Want to begin today instead?</p><button class="primary" data-start-today>Start today</button></div>`;
  else if (after || !day) todayCard = `<div class="card"><h2>Your plan has ended</h2><p>Set a new exam date to build a fresh plan, or keep practising.</p><a class="btn primary" href="#/setup">Update dates</a> <a class="btn" href="#/practice/mix">Practice</a></div>`;
  else { const n = day.tasks.filter(taskDone).length; todayCard = `<div class="card"><div class="between"><div><div class="label">${icon('calendar')} Today · Day ${day.n}</div><h2 style="margin:.5em 0 0">${fmtDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}</h2></div><span class="phase ph-${phaseCls(day.phase)}">${phaseName(day.phase)}</span></div>
    <div class="between small" style="margin:12px 0 6px"><span id="todayDone">${n} of ${day.tasks.length} done</span><span>${day.tasks.reduce((a, t) => a + t.mins, 0)} min planned</span></div><div id="todayBar">${bar(pct(n, day.tasks.length))}</div>
    <div style="margin-top:8px">${day.tasks.map(taskRow).join('')}</div><a class="btn block" href="#/plan" style="margin-top:8px">View full plan ${icon('right')}</a></div>`; }
  const behind = od > 0 && !before && !after ? `<div class="card" style="border-color:#f5a623"><div class="row">${icon('warn')}<div class="grow"><b>${od} planned task${od > 1 ? 's are' : ' is'} behind schedule</b><p style="margin:2px 0 0">No problem — rebuild the plan from today. Topics you finished stay finished.</p></div><button class="primary" data-replan>Re-plan from today</button></div></div>` : '';
  const cont = `<div class="card"><div class="label">${icon('play')} ${last ? 'Continue learning' : 'Start learning'}</div>${last ? `<h3 style="margin:.6em 0 .2em">${esc(TOPICS[last.id].title)}</h3><p style="margin:0 0 12px">${esc(TOPICS[last.id].subject.title)}</p><a class="btn primary" href="#/topic/${last.id}/${last.tab || 'notes'}">${icon('book')} Continue</a>${next && next !== last.id ? ` <a class="btn" href="#/topic/${next}/notes">Next: ${esc(TOPICS[next].short)}</a>` : ''}` : next ? `<h3 style="margin:.6em 0 .2em">${esc(TOPICS[next].title)}</h3><p style="margin:0 0 12px">${esc(TOPICS[next].subject.title)}</p><a class="btn primary" href="#/topic/${next}/notes">${icon('book')} Open first lesson</a>` : '<p>All topics done!</p>'}</div>`;
  const focus = `<div class="card"><div class="between"><h2 style="margin:0">Focus areas</h2><a href="#/analytics">All analytics</a></div>${weak.length ? weak.map(w => `<div class="sep"></div><div class="between"><div><b>${esc(TOPICS[w.id].short)}</b><small>${w.acc}% accuracy · ${w.wrong} wrong of ${w.right + w.wrong}</small></div><span class="chip bad">weak</span></div><div class="row" style="margin-top:8px">${resBtns(w.id)}</div>`).join('') : `<p style="margin-top:8px">Take a mock test or a practice set and your weakest topics will appear here — each with links to the notes, video and PPT to fix them.</p><a class="btn primary" href="#/practice/mix">Start a practice set</a>`}</div>`;
  const subj = `<div class="card"><div class="between"><h2 style="margin:0">Subject progress</h2><a href="#/courses">All subjects</a></div><div class="stack" style="margin-top:12px">${SUBJECTS.filter(x => x.id !== 'sample').map(sub => { const n = sub.topics.filter(id => P.d.done[id]).length; return `<a href="#/subject/${sub.id}" style="color:var(--ink);display:block"><div class="between small"><b style="color:var(--ink)">${esc(sub.title)}</b><span>${n}/${sub.topics.length}</span></div>${bar(pct(n, sub.topics.length), sub.color)}</a>`; }).join('')}</div></div>`;
  return `<div class="stack">${hero}${behind}${tiles}<div class="grid g2" style="align-items:start"><div class="stack">${todayCard}${cont}</div><div class="stack">${focus}${subj}</div></div></div>`;
}
const phaseName = p => ({ learn: 'Learning', revise: 'Revision', mock: 'Mock day', fix: 'Fix weak areas', final: 'Final day', exam: 'Exam day' })[p] || p;
const phaseCls = p => ({ learn: 'learn', revise: 'revise', mock: 'mock' })[p] || 'eve';
export function afterDashboard() {
  $('[data-replan]')?.addEventListener('click', async () => { if (await confirmBox({ title: 'Re-plan from today?', body: 'Your plan will be rebuilt from today with the topics you have not finished yet. Your progress and scores are kept.', ok: 'Re-plan' })) replan(); });
  $('[data-start-today]')?.addEventListener('click', () => replan(todayISO()));
}

// ================= plan page =================
export function viewPlan() {
  const plan = getPlan(), s = P.d.setup, today = todayISO(), sm = plan.summary;
  const days = plan.days;
  const total = days.reduce((a, d) => a + d.tasks.filter(t => !['rest', 'exam'].includes(t.type)).length, 0), done = days.reduce((a, d) => a + d.tasks.filter(t => !['rest', 'exam'].includes(t.type) && taskDone(t)).length, 0);
  let weekN = -1;
  const rows = days.map(d => {
    const wk = Math.floor((d.n - 1) / 7); let head = ''; if (wk !== weekN && d.phase !== 'exam') { weekN = wk; head = `<div class="week">Week ${wk + 1} · ${fmtDate(d.date, { day: 'numeric', month: 'short' })}</div>`; }
    const isToday = d.date === today, past = d.date < today, n = d.tasks.filter(taskDone).length;
    return `${head}<details class="dayc card" style="padding:0;margin-bottom:8px;${isToday ? 'outline:2px solid var(--purple2)' : ''}" ${isToday ? 'open' : ''}><summary><div class="calday ${past ? 'past' : ''}" style="border:0;background:none"><div class="dn"><b>${fmtDate(d.date, { day: 'numeric' })}</b><small>${fmtDate(d.date, { month: 'short' })}</small></div><div class="grow"><div class="dayhead"><b>${d.phase === 'exam' ? 'Exam day' : 'Day ' + d.n}</b><span class="phase ph-${phaseCls(d.phase)}">${phaseName(d.phase)}</span>${isToday ? '<span class="chip">today</span>' : ''}</div><small>${esc(d.tasks.filter(t => !['practice'].includes(t.type)).slice(0, 3).map(labelOf).join(' · '))}</small></div><span class="chip ${n === d.tasks.length ? 'ok' : 'mute'}" data-count="${d.n}">${n}/${d.tasks.length}</span></div></summary><div style="padding:0 16px 10px">${d.tasks.map(taskRow).join('')}</div></details>`;
  }).join('');
  return `<div class="stack"><div class="between"><div><div class="label">${icon('calendar')} Your study plan</div><h1 style="margin:.4em 0 0">${fmtDate(s.start, { day: 'numeric', month: 'short' })} → ${fmtDate(s.exam, { day: 'numeric', month: 'short', year: 'numeric' })}</h1></div><div class="row"><a class="btn" href="#/setup/keep">${icon('edit')} Change dates</a><button class="primary" data-replan2>${icon('refresh')} Re-plan from today</button></div></div>
  <div class="card"><div class="plansum"><div><b>${sm.D}</b><small>days</small></div><div><b>${sm.learnDays}</b><small>learning days</small></div><div><b>${sm.reviseDays}</b><small>revision days</small></div><div><b>${sm.mocks}</b><small>full mocks</small></div><div><b>${sm.hours}h</b><small>per day</small></div></div><div class="between small" style="margin:14px 0 6px"><span>${done} of ${total} tasks done</span><span>${pct(done, total)}%</span></div>${bar(pct(done, total))}</div>
  <div>${rows}</div></div>`;
}
export function afterPlan() { $('[data-replan2]')?.addEventListener('click', async () => { if (await confirmBox({ title: 'Re-plan from today?', body: 'The plan will be rebuilt from today up to the same exam date. Finished topics stay finished.', ok: 'Re-plan' })) replan(); }); }

// ================= courses =================
export function viewCourses() {
  const ts = topicStats();
  return `<div class="stack"><div><div class="label">${icon('book')} Learn</div><h1 style="margin:.4em 0 0">All subjects</h1><p>Every topic has detailed notes with diagrams, the lecture videos and the PPT/PDF. Tick topics as you finish them.</p></div>
  <div class="grid g3">${SUBJECTS.map(sub => { const n = sub.topics.filter(id => P.d.done[id]).length, p = pct(n, sub.topics.length), withNotes = sub.topics.filter(hasNotes).length; return `<a class="card subject" href="#/subject/${sub.id}"><div class="badge" style="--tone:${sub.color}">${icon(sub.icon)}</div><div class="grow"><b style="display:block;color:var(--ink)">${esc(sub.title)}</b><small>${n} of ${sub.topics.length} topics · ${withNotes} with notes</small></div><div class="ring" style="--p:${p};--c:${sub.color}"><span>${p}%</span></div></a>`; }).join('')}</div></div>`;
}
export function viewSubject(id) {
  const sub = SUBJECTS.find(x => x.id === id); if (!sub) return viewCourses();
  const ts = topicStats(), n = sub.topics.filter(x => P.d.done[x]).length;
  return `<div class="stack"><a class="crumb" href="#/courses">${icon('left')} All subjects</a><div class="row"><div class="badge" style="--tone:${sub.color};width:56px;height:56px">${icon(sub.icon)}</div><div><h1 style="margin:0">${esc(sub.title)}</h1><small>${n} of ${sub.topics.length} topics done</small></div></div>
  <div class="card" style="padding:8px 14px">${sub.topics.map((id, i) => { const t = TOPICS[id], st = ts[id], sg = strength(st); return `<div class="t-row ${P.d.done[id] ? 'done' : ''}" style="padding:10px 4px"><span class="no mono small" style="width:28px">${pad(i + 1)}</span><a class="grow" href="#/topic/${id}/notes" style="color:var(--ink)"><strong>${esc(t.title)}</strong><small>${hasNotes(id) ? 'Notes' : 'No notes yet'} · ${t.videos.length} video${t.videos.length === 1 ? '' : 's'} · ${t.slides.length} PPT${st && st.right + st.wrong ? ` · ${st.acc}% accuracy` : ''}</small></a>${P.d.done[id] ? chip('done', 'ok', 'check') : sg === 'weak' ? chip('weak', 'bad') : ''}${icon('right')}</div>`; }).join('')}</div></div>`;
}

// ================= topic page =================
const DRIVE = id => 'https://drive.google.com/file/d/' + encodeURIComponent(id);
const topicNav = id => { const i = LEARN_TOPICS.indexOf(id); return { prev: i > 0 ? LEARN_TOPICS[i - 1] : null, next: i >= 0 && i < LEARN_TOPICS.length - 1 ? LEARN_TOPICS[i + 1] : null }; };
export function viewTopic(id, tab, idx) {
  const t = TOPICS[id]; if (!t) return viewCourses();
  if (!['notes', 'videos', 'slides'].includes(tab)) tab = 'notes';
  const prevTab = P.d.last?.id === id && P.d.last?.tab === tab;
  P.d.last = { id, tab };
  if (tab === 'notes' && !prevTab) P.d.notes[id] = { ...(P.d.notes[id] || {}), n: (P.d.notes[id]?.n || 0) + 1, at: Date.now() };
  save(1500);
  const tabs = [['notes', 'Notes', 'note', hasNotes(id) ? '' : ' (soon)'], ['videos', 'Videos', 'video', ` (${t.videos.length})`], ['slides', 'PPT / PDF', 'slides', ` (${t.slides.length})`]];
  const st = topicStats()[id], sg = strength(st), nav = topicNav(id);
  const head = `<a class="crumb" href="#/subject/${t.subject.id}">${icon('left')} ${esc(t.subject.title)}</a>
  <div class="between"><h1 style="margin:.3em 0">${esc(t.title)}</h1><div class="row">${st && st.right + st.wrong ? chip(`${st.acc}% accuracy`, sg === 'weak' ? 'bad' : sg === 'strong' ? 'ok' : 'warn', 'target') : ''}<button class="${P.d.done[id] ? '' : 'primary'}" data-done="${id}">${icon('check')} <span>${P.d.done[id] ? 'Completed' : 'Mark as done'}</span></button></div></div>
  <div class="tabs">${tabs.map(([k, l, ic, c]) => `<a class="${tab === k ? 'on' : ''}" href="#/topic/${id}/${k}">${l}${c}</a>`).join('')}</div>`;
  let body;
  if (tab === 'notes') {
    body = hasNotes(id) ? renderNotes(NOTES[id]) : `<div class="card empty">${icon('note')}<h3>Detailed notes for this topic are on the way</h3><p>Meanwhile use the ${t.videos.length ? 'video lectures' : 'PPT'} for this topic.</p><div class="row" style="justify-content:center">${resBtns(id)}</div></div>`;
    const nq = QLIST.filter(q => q.topic === id).length;
    body += `<div class="card" style="margin-top:18px;max-width:860px;margin-inline:auto"><div class="between"><div><b>Ready to test yourself?</b><p style="margin:2px 0 0">${nq ? `${nq} questions are available for this topic.` : 'No practice questions for this topic yet.'}</p></div><div class="row">${nq ? `<a class="btn primary" href="#/practice/${id}">${icon('bolt')} Practice this topic</a>` : ''}<button class="${P.d.done[id] ? '' : 'primary'}" data-done="${id}">${icon('check')} <span>${P.d.done[id] ? 'Completed' : 'Mark as done'}</span></button></div></div>
    <div class="between" style="margin-top:14px">${nav.prev ? `<a class="btn" href="#/topic/${nav.prev}/notes">${icon('left')} ${esc(TOPICS[nav.prev].short)}</a>` : '<span></span>'}${nav.next ? `<a class="btn" href="#/topic/${nav.next}/notes">${esc(TOPICS[nav.next].short)} ${icon('right')}</a>` : ''}</div></div>`;
  } else body = media(t, tab, Number(idx) || 0);
  return `<div class="stack">${head}${body}</div>`;
}
function media(t, tab, i) {
  const video = tab === 'videos', files = t[tab];
  const sub = SUBJECTS.find(x => x.id === t.subject.id), list = (sub?.topics || []).flatMap(tid => TOPICS[tid]?.[tab]?.map((f, j) => ({ f, tid, j })) || []);
  const seen = new Set(), playlist = list.filter(x => { if (seen.has(x.f.id)) return false; seen.add(x.f.id); return true; });
  if (!files.length) return `<div class="card empty">${icon(video ? 'video' : 'slides')}<h3>No ${video ? 'video' : 'PPT'} for this topic</h3><p>The course folder has no matching file. Read the notes${video && t.slides.length ? ' or open the PPT' : ''} instead.</p><div class="row" style="justify-content:center">${resBtns(t.id)}</div></div>`;
  const f = files[i] || files[0], url = DRIVE(f.id);
  const side = `<aside class="card"><h3 style="margin-top:0">${video ? 'Playlist' : 'Course PDFs'} · ${playlist.length}</h3><div class="playlist">${playlist.map((x, k) => `<a class="${x.f.id === f.id ? 'now' : ''}" href="#/topic/${x.tid}/${tab}/${x.j}"><b>${pad(k + 1)}</b><span>${esc(TOPICS[x.tid].short)}<small style="display:block">${esc(x.f.name)}</small></span></a>`).join('')}</div></aside>`;
  return `<div class="cols"><section class="card"><div class="frame ${video ? '' : 'doc'}" id="frame" data-src="${url}/preview" data-title="${esc(f.name)}" data-kind="${tab}" data-topic="${t.id}">${video ? `<button class="poster" data-play aria-label="Play ${esc(f.name)}"><span class="pl">${icon('play')}</span><b>Play lecture</b><small style="color:#ffffffcc">${esc(f.name)}</small></button>` : ''}</div>
  <div class="between" style="margin-top:14px"><h3 style="margin:0">${esc(f.name)}</h3><div class="row"><a class="btn sm" href="${url}/view" target="_blank" rel="noopener noreferrer">${icon('external')} Open in Drive</a><button class="sm" data-full>${icon('full')} Fullscreen</button></div></div>
  <p class="hint" id="frameMsg">${video ? 'Tap play. If Google asks for permission, sign in with the Google account that has access to the course folder.' : 'If the preview does not load, use “Open in Drive”.'}</p></section>${side}</div>`;
}
export function afterTopic() {
  const topic = location.hash.split('/')[2];
  $$('[data-done]').forEach(b => b.addEventListener('click', () => { const id = b.dataset.done; if (P.d.done[id]) delete P.d.done[id]; else { P.d.done[id] = Date.now(); toast('Topic marked as done. Nice!'); } save(200); rerender(); }));
  $$('[data-jump]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }));
  $$('.mq-o').forEach(b => b.addEventListener('click', () => {
    const q = b.closest('.mq'); if (q.dataset.done) return; q.dataset.done = '1'; const ans = Number(q.dataset.ans), pick = Number(b.dataset.mq);
    $$('.mq-o', q).forEach(o => { o.disabled = true; const j = Number(o.dataset.mq); if (j === ans) o.classList.add('right'); else if (j === pick) o.classList.add('wrong'); });
    $('.mq-why', q).hidden = false; const m = P.d.mini[topic] ??= { r: 0, t: 0 }; m.t++; if (pick === ans) m.r++; save(800);
  }));
  const fr = $('#frame'); if (!fr) return;
  const load = (auto) => {
    if (fr.querySelector('iframe')) return; const ifr = document.createElement('iframe'); ifr.title = fr.dataset.title; ifr.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture'; ifr.allowFullscreen = true; ifr.src = fr.dataset.src + (fr.dataset.kind === 'videos' ? '?autoplay=1' : '');
    const k = fr.dataset.kind === 'videos' ? 'video' : 'ppt', tp = fr.dataset.topic; P.d[k][tp] = { ...(P.d[k][tp] || {}), n: (P.d[k][tp]?.n || 0) + 1, at: Date.now() }; save(800);
    const timer = setTimeout(() => { const m = $('#frameMsg'); if (m) m.textContent = 'Drive is taking long to load. Check your internet or use “Open in Drive”.'; }, 14000); ifr.addEventListener('load', () => clearTimeout(timer)); fr.replaceChildren(ifr);
  };
  $('[data-play]')?.addEventListener('click', () => load()); if (fr.dataset.kind === 'slides') load(true);
  $('[data-full]')?.addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await fr.requestFullscreen(); } catch { toast('Fullscreen is not available here. Use Open in Drive.'); } });
}

// ================= profile =================
export function viewProfile() {
  const s = P.d.setup, dte = daysToExam(), ts = topicStats();
  return `<div class="stack" style="max-width:760px"><div><div class="label">${icon('user')} Profile</div><h1 style="margin:.4em 0 0">${esc(S.user.name)}</h1><small>Username: <b class="mono">${esc(S.user.username)}</b></small></div>
  <div class="card"><h3 style="margin-top:0">Your plan</h3><p>Start <b>${fmtDate(s.start, { day: 'numeric', month: 'short', year: 'numeric' })}</b> · Exam <b>${fmtDate(s.exam, { day: 'numeric', month: 'short', year: 'numeric' })}</b> (${dte} days left) · ${s.hours} h/day</p><div class="row"><a class="btn primary" href="#/setup/keep">${icon('calendar')} Change dates / hours</a></div></div>
  ${S.user.id === 'guest' ? '' : `<div class="card"><h3 style="margin-top:0">Change password</h3><div id="pwMsg"></div><form id="pwForm" autocomplete="off"><label class="f" for="op">Current password</label><input id="op" type="password" autocomplete="current-password" required><label class="f" for="np">New password</label><input id="np" type="password" autocomplete="new-password" minlength="4" required><button class="primary" style="margin-top:14px">Update password</button></form></div>`}
  <div class="card"><h3 style="margin-top:0">Your data</h3><p>Progress, scores and notes visits are saved ${P.d && location ? 'for this account' : ''}.</p><div class="row"><button id="exp">${icon('download')} Download my progress</button><button class="danger" id="reset">${icon('trash')} Reset my progress</button></div></div></div>`;
}
export function afterProfile() {
  $('#pwForm')?.addEventListener('submit', async e => { e.preventDefault(); const m = $('#pwMsg'); try { await changePassword($('#op').value, $('#np').value); m.innerHTML = '<div class="okmsg">Password updated.</div>'; e.target.reset(); } catch (err) { m.innerHTML = `<div class="err">${esc(err.message)}</div>`; } });
  $('#exp')?.addEventListener('click', () => download(`ccat-progress-${S.user.username}.json`, JSON.stringify(P.d, null, 1)));
  $('#reset')?.addEventListener('click', async () => { if (await confirmBox({ title: 'Reset all progress?', body: 'This deletes your plan, completed topics, mock scores and analytics. It cannot be undone.', ok: 'Reset everything', danger: true })) { const keep = P.d.setup; Object.assign(P.d, { done: {}, tasks: {}, notes: {}, video: {}, ppt: {}, mini: {}, results: [], active: null, practice: [], pstats: {}, study: {}, topicSec: {}, mistakes: {}, last: null, setup: keep && { ...keep, pre: {}, at: Date.now() } }); await saveNow(); toast('Progress reset.'); goto('dashboard'); } });
}
