import { $, $$, esc, pad, pct, avg, sum, fmtDate, fmtDur, clock, shuffle, rng, todayISO, addDays } from '../lib/util.js';
import { icon } from './icons.js';
import { S } from './auth.js';
import { P, save, saveNow, topicStats, groupStats, strength, weakTopics, mockResults, bestScore } from './progress.js';
import { TOPICS, GROUPS, Q, QLIST, hasNotes, resourcesFor, MOCK_COUNT, MOCK_TITLES } from './data.js';
import * as M from './mock.js';
import { toast, confirmBox, bar, chip, empty, tile, lineChart, barChart, radar, stackBar } from './ui.js';
import { markPlanTask } from './views-student.js';

const goto = h => { location.hash = '#/' + h; };
const rerender = () => window.__render?.();
const L = 'ABCD';
let timerT = null;
export function leaveExam() { clearInterval(timerT); timerT = null; const a = P.d?.active; if (a && !a.breakUntil) { try { M.tick(a); save(0); } catch { } } }

// ---------- shared pieces ----------
const qBody = q => `${q.passage ? `<div class="passage">${esc(q.passage)}</div>` : ''}<div class="qtext">${esc(q.q)}</div>${q.code ? `<pre class="qcode">${esc(q.code)}</pre>` : ''}`;
const prep = tid => ({ notes: P.d.notes[tid]?.n || 0, video: P.d.video[tid]?.n || 0, ppt: P.d.ppt[tid]?.n || 0, done: !!P.d.done[tid], mini: P.d.mini[tid] });
function resourceStrip(tid) {
  const t = TOPICS[tid], pr = prep(tid), v = t.videos.length, s = t.slides.length;
  const item = (ic, label, href, has, n, noneTxt) => has ? `<a class="btn resbtn" href="${href}">${icon(ic)}${label}<span class="chip ${n ? 'ok' : 'warn'}" style="margin-left:4px">${n ? `opened ${n}×` : 'not opened'}</span></a>` : `<span class="btn resbtn off" title="${noneTxt}">${icon(ic)}${noneTxt}</span>`;
  return `<div class="row">${item('note', 'Notes', `#/topic/${tid}/notes`, hasNotes(tid), pr.notes, 'No notes yet')}${item('video', `Video${v ? ` (${v})` : ''}`, `#/topic/${tid}/videos`, v > 0, pr.video, 'No video')}${item('slides', `PPT${s ? ` (${s})` : ''}`, `#/topic/${tid}/slides`, s > 0, pr.ppt, 'No PPT')}</div>`;
}
const SEC_TYPICAL = { 1: 45, 2: 75, 3: 105 };
function fixBox(q, ans, secs, ts) {
  const dg = M.diagnose(q, ans, secs, ts), pr = prep(q.topic), studied = pr.notes + pr.video + pr.ppt > 0 || pr.done, t = TOPICS[q.topic];
  const first = !studied ? `<p><b>You have not studied this topic in the app yet</b> — its notes, video and PPT are all unopened. That is probably why this question went wrong. Start with the notes below, then watch the video${t.videos.length ? '' : ' (no video for this topic, the PPT covers it)'}.</p>`
    : `<p>You have opened this topic (${[pr.notes && `notes ${pr.notes}×`, pr.video && `video ${pr.video}×`, pr.ppt && `PPT ${pr.ppt}×`].filter(Boolean).join(', ') || 'marked done'}). So the material was available — ${dg.code === 'concept' ? 'but your accuracy here is still low. Re-read slowly and do the worked examples.' : dg.code === 'slow' ? 'practise the shortcut methods so it takes less time.' : 'focus on the trap described above.'}</p>`;
  return `<div class="fix"><h4>${icon('idea')} ${esc(dg.title)}</h4><p>${esc(dg.text)}</p>${first}<b class="small">Fix it here:</b>${resourceStrip(q.topic)}<div class="row" style="margin-top:10px"><a class="btn sm" href="#/practice/${q.topic}">${icon('bolt')} Practise ${esc(t.short)}</a></div></div>`;
}
function recordHistory(qid, ans) { const q = Q[qid]; if (!q) return; const h = P.d.mistakes[qid] ??= { r: 0, w: 0 }; if (ans === -1 || ans == null) h.l = 'b'; else if (ans === q.answer) { h.r++; h.l = 'r'; } else { h.w++; h.l = 'w'; } h.t = Date.now(); }

// ================= mocks list =================
export function viewMocks() {
  const rb = M.bankReady(), a = P.d.active, res = P.d.results.filter(r => r.kind !== 'practice');
  const inst = QLIST.filter(q => q.inst).length >= 100;
  const card = (no, title, sub, kind) => {
    const mine = res.filter(r => r.kind === kind && r.mockNo === no), best = mine.length ? Math.max(...mine.map(r => r.score)) : null, running = a && a.kind === kind && a.mockNo === no;
    return `<div class="card mockcard"><div class="between"><span class="label">${kind === 'institute' ? 'Institute PDF' : 'Mock ' + pad(no)}</span>${mine.length ? chip(`${mine.length} attempt${mine.length > 1 ? 's' : ''}`, 'mute') : chip('new', 'ok')}</div><h3 style="margin:.4em 0 0">${esc(title)}</h3><small>${esc(sub)}</small>
      <div class="between" style="margin-top:6px"><span class="small">${best !== null ? `Best <b style="color:var(--ink)">${best}</b> / 300` : '100 questions · 300 marks'}</span>${mine.length ? `<a class="small" href="#/review/${mine.at(-1).id}">Last review</a>` : ''}</div>
      <button class="${running ? 'primary' : mine.length ? '' : 'primary'} block" data-start="${kind}:${no}" ${a && !running ? 'disabled' : ''}>${running ? 'Resume exam' : mine.length ? 'Retake' : 'Start mock'}</button></div>`;
  };
  const sections = ['A', 'B'].map(s => `<div class="card mockcard"><span class="label">Section ${s} only</span><h3 style="margin:.4em 0 0">${s === 'A' ? 'English · Aptitude · Reasoning · Fundamentals' : 'C · C++ · DS · OS · Networking · AI'}</h3><small>50 questions · 60 min · +3 / −1 · 150 marks</small><button class="block" style="margin-top:auto" data-start="section:${s}" ${a ? 'disabled' : ''}>Start Section ${s}</button></div>`).join('');
  const rows = res.slice().reverse().slice(0, 12).map(r => `<tr><td>${fmtDate(new Date(r.date).toISOString().slice(0, 10), { day: 'numeric', month: 'short' })}</td><td>${r.kind === 'institute' ? 'Institute PDF' : r.kind === 'section' ? 'Section ' + r.mockNo : 'Mock ' + r.mockNo}</td><td><b>${r.score}</b> / ${r.qids.length * 3}</td><td>${r.right}✓ ${r.wrong}✗ ${r.blank}○</td><td>${fmtDur(r.duration)}</td><td><a href="#/review/${r.id}">Review</a></td></tr>`).join('');
  return `<div class="stack"><div><div class="label">${icon('paper')} CCAT mock tests</div><h1 style="margin:.4em 0 0">Mock tests</h1><p>Real exam conditions: 2 sections of 50 questions, 60 minutes each, <b>+3 correct, −1 wrong, 0 blank</b>. A 15-minute break sits between the sections. The timer keeps running even if you close the page.</p></div>
  ${!rb.ok ? `<div class="err">The question bank has only ${rb.A} Section A and ${rb.B} Section B questions — at least 50 of each are needed for a full mock.</div>` : ''}
  ${a ? `<div class="card" style="border-color:var(--purple2)"><div class="between"><div><b>${a.kind === 'institute' ? 'Institute mock' : a.kind === 'section' ? 'Section test' : 'Mock ' + a.mockNo} is in progress</b><p style="margin:2px 0 0">Time left: ${a.breakUntil ? 'break' : clock(M.timeLeft(a))}</p></div><div class="row"><a class="btn primary" href="#/test">Resume</a><button class="danger" data-discard>Discard</button></div></div></div>` : ''}
  <div class="grid g3">${Array.from({ length: MOCK_COUNT }, (_, i) => card(i + 1, MOCK_TITLES[i], i === 0 ? 'Balanced paper to find your baseline' : i === MOCK_COUNT - 1 ? 'Last full rehearsal before the exam' : 'Fresh questions every time', 'mock')).join('')}${inst ? card(1, 'Institute mock (from your PDFs)', 'The 100 questions from your institute’s paper, keys re-checked', 'institute') : ''}${sections}</div>
  ${rows ? `<div class="card"><h2 style="margin-top:0">Recent attempts</h2><div class="tw"><table class="t"><thead><tr><th>Date</th><th>Test</th><th>Score</th><th>Result</th><th>Time</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>` : ''}</div>`;
}
export function afterMocks() {
  $$('[data-start]').forEach(b => b.addEventListener('click', async () => {
    const [kind, no] = b.dataset.start.split(':'); if (P.d.active) return goto('test');
    const full = kind !== 'section', mins = full ? '2 sections × 60 min with a 15 min break' : '60 minutes';
    if (!(await confirmBox({ title: 'Start the test?', body: `${mins}. The timer starts now and <b>keeps running even if you leave</b>. Sit somewhere quiet, keep a pen and paper ready for rough work.`, ok: 'Start timer' }))) return;
    const seen = {}; P.d.results.forEach(r => r.qids.forEach(id => seen[id] = 1));
    if (kind === 'institute') { const ids = QLIST.filter(q => q.inst).sort((x, y) => x.inst - y.inst).map(q => q.id); M.startAttempt({ kind: 'institute', mockNo: 1, qids: ids }); }
    else if (kind === 'section') { const paper = M.buildPaper(Math.floor(Math.random() * 1e6), seen), qs = paper[no]; M.startAttempt({ kind: 'section', mockNo: no, qids: qs.map(q => q.id), sections: [{ name: no, from: 0, to: 50 }] }); }
    else { const p = M.buildPaper(Number(no), seen); M.startAttempt({ kind: 'mock', mockNo: Number(no), qids: [...p.A, ...p.B].map(q => q.id) }); }
    goto('test');
  }));
  $('[data-discard]')?.addEventListener('click', async () => { if (await confirmBox({ title: 'Discard this attempt?', body: 'Your answers for this test will be lost.', ok: 'Discard', danger: true })) { M.discardAttempt(); rerender(); } });
}

// ================= exam =================
function syncExam() {
  let a = P.d.active;
  for (let guard = 0; a && guard < 6; guard++) {
    if (a.breakUntil) { if (Date.now() >= a.breakUntil) { M.startNextSection(); continue; } return 'ok'; }
    if (a.until && Date.now() >= a.until) { if (M.lockSection(true) === 'done') return 'done'; a = P.d.active; continue; }
    return 'ok';
  }
  return a ? 'ok' : 'none';
}
async function endExam() {
  clearInterval(timerT); const res = await M.finishAttempt(); if (!res) return goto('mocks');
  res.qids.forEach((id, i) => recordHistory(id, res.answers[i])); await saveNow();
  toast('Test submitted. Here is your analysis.'); goto('review/' + res.id);
}
export async function viewExam() {
  if (!P.d.active) { location.hash = '#/mocks'; return ''; }
  if (syncExam() === 'done') { await endExam(); return ''; }
  const a = P.d.active; a.qStart = Date.now(); a.visited[a.pos] = a.visited[a.pos] || 1;
  return `<div id="exam">${examHTML()}</div>`;
}
function examHTML() {
  const a = P.d.active; if (!a) return '';
  if (a.breakUntil) {
    const secA = a.sections[a.phase - 1], done = a.answers.slice(secA.from, secA.to).filter(x => x !== -1).length;
    return `<div class="card center" style="max-width:560px;margin:40px auto"><div class="label" style="margin:auto">${icon('check')} Section ${secA.name} submitted</div><h1 style="margin-top:14px">Take a short break</h1><div class="timer" style="justify-content:center;font-size:2.4rem" id="timer">${clock(M.timeLeft(a))}</div><p>You answered ${done} of ${secA.to - secA.from} questions in Section ${secA.name}. Drink water, stretch your eyes. Section ${a.sections[a.phase].name} starts automatically when the break ends.</p><button class="primary" data-x="startnext" style="min-height:50px">Start Section ${a.sections[a.phase].name} now</button></div>`;
  }
  const s = M.sectionOf(a), i = a.pos, q = Q[a.qids[i]], n = s.to - s.from, num = i - s.from + 1;
  const answered = a.answers.slice(s.from, s.to).filter(x => x !== -1).length, flagged = a.flags.slice(s.from, s.to).filter(Boolean).length;
  const name = a.kind === 'institute' ? 'Institute mock' : a.kind === 'section' ? 'Section test' : 'Mock ' + a.mockNo;
  return `<div class="examhead"><b>${name} · Section ${s.name}</b><span class="chip">${answered}/${n} answered</span><div class="grow"></div><div class="timer ${M.timeLeft(a) < 300000 ? 'low' : ''}">${icon('clock')}<span id="timer">${clock(M.timeLeft(a))}</span></div><button class="primary sm" data-x="submit">Submit section</button></div>
  <div class="exam"><section class="card"><div class="between"><span class="label">Question ${num} / ${n}</span><span class="small">${q.level === 1 ? 'Easy' : q.level === 2 ? 'Medium' : 'Hard'} · +3 / −1</span></div>${qBody(q)}
    ${q.options.map((o, j) => `<button class="opt" data-x="pick" data-j="${j}" aria-pressed="${a.answers[i] === j}"><span class="l">${L[j]}</span><span>${esc(o)}</span></button>`).join('')}
    <div class="row" style="margin-top:6px"><button class="sm" data-x="clear" ${a.answers[i] === -1 ? 'disabled' : ''}>Clear answer</button><button class="sm ${a.flags[i] ? 'primary' : ''}" data-x="flag">${icon('flag')} ${a.flags[i] ? 'Marked for review' : 'Mark for review'}</button></div>
    <div class="between" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--stroke)"><button data-x="go" data-i="${i - 1}" ${i === s.from ? 'disabled' : ''}>${icon('left')} Previous</button>${i === s.to - 1 ? `<button class="primary" data-x="submit">Submit section</button>` : `<button class="primary" data-x="go" data-i="${i + 1}">Save &amp; next ${icon('right')}</button>`}</div>
    <p class="hint" style="margin-top:12px">Shortcuts: <span class="kbd">A</span>–<span class="kbd">D</span> choose · <span class="kbd">N</span> next · <span class="kbd">P</span> previous · <span class="kbd">F</span> flag</p></section>
  <aside class="card"><h3 style="margin-top:0">Question palette</h3><div class="qnav">${Array.from({ length: n }, (_, k) => { const idx = s.from + k; return `<button data-x="go" data-i="${idx}" class="${a.answers[idx] !== -1 ? 'ans' : ''} ${idx === i ? 'cur' : ''} ${a.flags[idx] ? 'flg' : ''}" aria-label="Question ${k + 1}${a.answers[idx] !== -1 ? ', answered' : ''}${a.flags[idx] ? ', marked' : ''}">${k + 1}</button>`; }).join('')}</div>
    <div class="legend" style="margin-top:12px"><span><i style="background:var(--okbg)"></i>answered</span><span><i style="background:#f5a623"></i>marked</span><span><i style="outline:2px solid var(--purple2)"></i>current</span></div><p class="small" style="margin-top:10px">${answered} answered · ${n - answered} blank · ${flagged} marked</p></aside></div>`;
}
const paint = () => { const el = $('#exam'); if (el) el.innerHTML = examHTML(); };
export function afterExam() {
  const root = $('#exam'); if (!root) return;
  clearInterval(timerT);
  timerT = setInterval(async () => {
    const a = P.d?.active; if (!a || !$('#timer')) return clearInterval(timerT);
    const was = !!a.breakUntil, st = syncExam();
    if (st === 'done') return endExam();
    const b = P.d.active; if (!b) return;
    if (was !== !!b.breakUntil || (b.phase !== a.phase)) { paint(); return; }
    const left = M.timeLeft(b); $('#timer').textContent = clock(left); $('#timer').closest('.timer')?.classList.toggle('low', !b.breakUntil && left < 300000);
  }, 500);
  root.onclick = async e => {
    const el = e.target.closest('[data-x]'); if (!el) return; const x = el.dataset.x, a = P.d.active; if (!a) return;
    if (x === 'pick') { M.choose(Number(el.dataset.j)); paint(); }
    else if (x === 'clear') { M.clearAns(); paint(); }
    else if (x === 'flag') { M.toggleFlag(); paint(); }
    else if (x === 'go') { M.goto(Number(el.dataset.i)); paint(); window.scrollTo({ top: 0 }); }
    else if (x === 'startnext') { M.startNextSection(); paint(); window.scrollTo({ top: 0 }); }
    else if (x === 'submit') {
      const s = M.sectionOf(a), blank = a.answers.slice(s.from, s.to).filter(v => v === -1).length, last = a.phase === a.sections.length - 1;
      if (!(await confirmBox({ title: `Submit Section ${s.name}?`, body: `${blank} question${blank === 1 ? ' is' : 's are'} unanswered. ${last ? 'This will finish the test.' : 'You cannot come back to this section.'}`, ok: 'Submit' }))) return;
      if (M.lockSection(false) === 'done') return endExam(); paint(); window.scrollTo({ top: 0 });
    }
  };
  document.onkeydown = e => {
    if (!$('#exam') || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $('#dlg')?.open) return;
    const a = P.d?.active; if (!a || a.breakUntil) return; const k = e.key.toLowerCase(), s = M.sectionOf(a);
    if ('abcd'.includes(k) && k.length === 1) { M.choose('abcd'.indexOf(k)); paint(); } else if (k === 'n' && a.pos < s.to - 1) { M.goto(a.pos + 1); paint(); } else if (k === 'p' && a.pos > s.from) { M.goto(a.pos - 1); paint(); } else if (k === 'f') { M.toggleFlag(); paint(); }
  };
}

// ================= review =================
export async function viewReview(id) {
  const rs = P.d.results; if (!rs.length) return empty('paper', 'Nothing to review yet', 'Finish a mock test and a detailed review appears here.', '<a class="btn primary" href="#/mocks">Go to mock tests</a>');
  const r = (id && id !== 'latest' && rs.find(x => x.id === id)) || rs.at(-1), n = r.qids.length, max = n * 3;
  markPlanTask(t => t.type === 'analysis');
  const ts = topicStats(), qs = r.qids.map(id => Q[id]);
  const rows = qs.map((q, i) => { const ans = r.answers[i], st = ans === -1 ? 'blank' : ans === q.answer ? 'right' : 'wrong'; return { q, i, ans, st, secs: r.times?.[i] || 0 }; });
  const wrong = rows.filter(x => x.st === 'wrong'), blank = rows.filter(x => x.st === 'blank');
  const diag = {}; [...wrong, ...blank].forEach(x => { const d = M.diagnose(x.q, x.ans, x.secs, ts[x.q.topic]).code; diag[d] = (diag[d] || 0) + 1; });
  const unstudied = new Set([...wrong, ...blank].map(x => x.q.topic).filter(t => { const p = prep(t); return !(p.notes + p.video + p.ppt) && !p.done; }));
  const sec = (name, from, to) => { const part = rows.slice(from, to); if (!part.length) return ''; const sc = part.reduce((a, x) => a + (x.st === 'right' ? 3 : x.st === 'wrong' ? -1 : 0), 0); return `<div><b>${sc}</b><small>Section ${name} / ${part.length * 3}</small></div>`; };
  const dgNames = { trap: 'Fell for a trap', concept: 'Concept gap', slow: 'Too slow', rush: 'Too fast / misread', skip: 'Skipped' };
  const cards = rows.map(x => { const { q, i, ans, st, secs } = x; return `<details class="rev" data-st="${st}" data-flag="${r.flags?.[i] ? 1 : 0}" data-slow="${secs > SEC_TYPICAL[q.level] * 1.5 ? 1 : 0}"><summary><span class="chip ${st === 'right' ? 'ok' : st === 'wrong' ? 'bad' : 'mute'}">${st === 'right' ? '✓ Correct' : st === 'wrong' ? '✗ Wrong' : '○ Blank'}</span><b>Q${i + 1}</b><span class="grow" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:500">${esc(q.q.slice(0, 90))}</span><span class="small">${esc(TOPICS[q.topic].short)} · ${Math.round(secs)}s</span>${r.flags?.[i] ? icon('flag') : ''}</summary><div class="body">${qBody(q)}${q.options.map((o, j) => `<div class="opt ${j === q.answer ? 'right' : j === ans ? 'wrong' : ''}" style="cursor:default"><span class="l">${L[j]}</span><span>${esc(o)}${j === q.answer ? ' <b>✓ correct</b>' : j === ans ? ' <b>← your answer</b>' : ''}</span></div>`).join('')}<div class="why"><b>Why:</b> ${esc(q.why)}</div>${st !== 'right' ? fixBox(q, ans, secs, ts[q.topic]) : `<p class="small" style="margin-top:10px">Solved in ${Math.round(secs)}s (typical ${SEC_TYPICAL[q.level]}s).</p>`}</div></details>`; }).join('');
  return `<div class="stack"><a class="crumb" href="#/analytics">${icon('left')} Analytics</a>
  <div class="card"><div class="score"><div><small>${r.kind === 'institute' ? 'Institute mock' : r.kind === 'section' ? 'Section ' + r.mockNo : 'Mock ' + r.mockNo} · ${new Date(r.date).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</small><div class="bigscore">${r.score}<span style="font-size:1.2rem;color:var(--muted);-webkit-text-fill-color:var(--muted)"> / ${max}</span></div></div><div class="grow"><div class="plansum"><div><b style="color:var(--ok)">${r.right}</b><small>correct (+${r.right * 3})</small></div><div><b style="color:var(--bad)">${r.wrong}</b><small>wrong (−${r.wrong})</small></div><div><b>${r.blank}</b><small>blank</small></div><div><b>${pct(r.right, r.right + r.wrong)}%</b><small>accuracy</small></div>${sec('A', 0, qs.findIndex(q => q.section === 'B') < 0 ? n : qs.findIndex(q => q.section === 'B'))}${r.kind !== 'section' ? sec('B', qs.findIndex(q => q.section === 'B') < 0 ? n : qs.findIndex(q => q.section === 'B'), n) : ''}</div></div></div></div>
  ${wrong.length + blank.length ? `<div class="card"><h2 style="margin-top:0">Why did you lose marks?</h2><p>${wrong.length} wrong and ${blank.length} blank. Each wrong answer costs 4 marks compared with a right one (−1 instead of +3).</p>${stackBar(Object.entries(diag).map(([k, v]) => ({ l: dgNames[k], v, c: { trap: '#e0486f', concept: '#7c3aed', slow: '#f5a623', rush: '#2563eb', skip: '#8a8fa8' }[k] })))}${unstudied.size ? `<div class="fix" style="margin-top:14px"><h4>${icon('warn')} You missed questions from topics you have not studied here yet</h4><p>${[...unstudied].map(t => `<a href="#/topic/${t}/notes">${esc(TOPICS[t].short)}</a>`).join(' · ')}</p></div>` : ''}</div>` : '<div class="okmsg">Perfect — no mistakes in this test!</div>'}
  <div class="card"><div class="between"><h2 style="margin:0">Question-by-question review</h2><div class="filters" id="rvf">${[['all', 'All'], ['wrong', 'Wrong'], ['blank', 'Blank'], ['right', 'Correct'], ['flag', 'Marked'], ['slow', 'Slow']].map(([k, l], j) => `<button class="${j === 0 ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div></div><div id="rvl">${cards}</div></div>
  <div class="row"><a class="btn primary" href="#/mocks">${icon('paper')} Take another test</a><a class="btn" href="#/analytics">${icon('chart')} Full analytics</a><a class="btn" href="#/mistakes">${icon('refresh')} Mistake book</a></div></div>`;
}
export function afterReview() {
  $('#rvf')?.addEventListener('click', e => {
    const b = e.target.closest('[data-f]'); if (!b) return; $$('#rvf button').forEach(x => x.classList.toggle('on', x === b)); const f = b.dataset.f;
    $$('#rvl .rev').forEach(d => { d.hidden = !(f === 'all' || (f === 'flag' ? d.dataset.flag === '1' : f === 'slow' ? d.dataset.slow === '1' : d.dataset.st === f)); });
  });
}

// ================= analytics =================
export async function viewAnalytics() {
  const res = P.d.results, ts = topicStats(), gs = groupStats(P.d, ts), mocks = mockResults();
  if (!res.length && !Object.keys(P.d.pstats).length) return empty('chart', 'Your analytics start with your first test', 'Take a mock test or a practice set. You will see your score trend, strong and weak topics, time usage, and exactly which notes, videos and PPTs to open for every mistake.', '<div class="row" style="justify-content:center"><a class="btn primary" href="#/mocks">Take a mock</a><a class="btn" href="#/practice/mix">Practice</a></div>');
  const trend = mocks.map((r, i) => ({ v: r.score, l: '#' + (i + 1) }));
  const all = Object.entries(ts).map(([id, t]) => ({ id, ...t })).filter(t => TOPICS[t.id]);
  const weak = all.filter(t => strength(t) === 'weak' || (strength(t) === 'mid' && t.acc < 65)).sort((a, b) => a.acc - b.acc).slice(0, 8);
  const strong = all.filter(t => strength(t) === 'strong').sort((a, b) => b.acc - a.acc).slice(0, 6);
  const grpItems = Object.entries(GROUPS).map(([k, g]) => ({ l: g.short, v: gs[k].acc, c: g.color, k }));
  const last = mocks.at(-1), prev = mocks.at(-2);
  // speed per group
  const spd = Object.entries(GROUPS).map(([k, g]) => ({ l: g.short, v: gs[k].n ? Math.round(gs[k].sec / gs[k].n) : null, c: g.color })).filter(x => x.v);
  // unstudied but attempted
  const unst = all.filter(t => { const p = prep(t.id); return t.right + t.wrong >= 2 && !(p.notes + p.video + p.ppt) && !p.done && !TOPICS[t.id].strategy; });
  // study time per day (14d)
  const days = Array.from({ length: 14 }, (_, i) => addDays(todayISO(), i - 13)), st = days.map(d => ({ l: d.slice(8), v: Math.round((P.d.study[d] || 0) / 60) }));
  const maxSt = Math.max(30, ...st.map(x => x.v));
  const heat = Object.values(TOPICS).filter(t => !t.strategy).map(t => { const s = ts[t.id], sg = strength(s); return `<a href="#/topic/${t.id}/notes" class="${{ strong: 's', mid: 'm', weak: 'w', new: 'u' }[sg]}" style="display:block">${esc(t.short)}<small>${sg === 'new' ? (s && s.right + s.wrong ? `${s.right}/${s.right + s.wrong} so far` : 'not tested') : s.acc + '%'}</small></a>`; }).join('');
  const sectionTrend = mocks.length ? `<div class="card"><h3 style="margin-top:0">Section A vs B</h3>${barChart([{ l: 'Section A (best)', v: Math.round(Math.max(...mocks.map(r => r.A)) / 150 * 100), c: '#7c3aed' }, { l: 'Section B (best)', v: Math.round(Math.max(...mocks.map(r => r.B)) / 150 * 100), c: '#0d9e8d' }])}<p class="small" style="margin-top:8px">Marks as a percentage of 150 per section.</p></div>` : '';
  return `<div class="stack"><div class="between"><div><div class="label">${icon('chart')} Analytics</div><h1 style="margin:.4em 0 0">Your performance</h1></div>${res.length ? `<a class="btn" href="#/review/latest">${icon('list')} Review last test</a>` : ''}</div>
  <div class="grid g4">${tile('trophy', mocks.length ? bestScore() : '—', 'best score / 300', '#d97706')}${tile('paper', mocks.length, 'full mocks taken', '#7c3aed')}${tile('target', last ? pct(last.right, last.right + last.wrong) + '%' : '—', 'last mock accuracy', '#0d9e8d')}${tile('bolt', last && prev ? (last.score - prev.score >= 0 ? '+' : '') + (last.score - prev.score) : '—', 'change vs previous', '#2563eb')}</div>
  <div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-top:0">Score trend</h3>${trend.length ? lineChart(trend, { min: Math.min(0, ...trend.map(t => t.v)), max: 300, ref: 180 }) : '<p>Take a full mock to see your score trend.</p>'}<p class="small">Dashed line: a strong score to aim for before the exam. Marks are out of 300.</p></div>${sectionTrend || `<div class="card"><h3 style="margin-top:0">Skill radar</h3>${radar(grpItems.map(g => ({ l: g.l, v: g.v })))}</div>`}</div>
  <div class="grid g2" style="align-items:start"><div class="card"><h3 style="margin-top:0">Accuracy by subject</h3>${barChart(grpItems)}</div>${sectionTrend ? `<div class="card"><h3 style="margin-top:0">Skill radar</h3>${radar(grpItems.map(g => ({ l: g.l, v: g.v })))}</div>` : ''}</div>
  <div class="card"><h2 style="margin-top:0">Topics to fix first</h2>${weak.length ? weak.map(t => { const tp = TOPICS[t.id], p = prep(t.id); return `<div class="rev" style="padding:14px 16px"><div class="between"><div><b>${esc(tp.title)}</b><small>${esc(tp.subject.title)} · ${t.acc}% accuracy · ${t.wrong} wrong of ${t.right + t.wrong}${p.notes + p.video + p.ppt ? '' : ' · <b style="color:var(--bad)">not studied here</b>'}</small></div>${chip(t.acc < 50 ? 'weak' : 'average', t.acc < 50 ? 'bad' : 'warn')}</div><div style="margin-top:10px">${resourceStrip(t.id)}</div></div>`; }).join('') : '<p>No weak topics yet — keep testing. Topics appear here once you have attempted a few questions in them.</p>'}</div>
  ${unst.length ? `<div class="card" style="border-color:#f5a623"><h3 style="margin-top:0">${icon('warn')} You were tested on topics you have not opened</h3><p>${unst.map(t => `<a href="#/topic/${t.id}/notes">${esc(TOPICS[t.id].short)}</a>`).join(' · ')}</p></div>` : ''}
  <div class="card"><h3 style="margin-top:0">Topic map</h3><div class="legend" style="margin-bottom:10px"><span><i style="background:var(--okbg)"></i>strong ≥75%</span><span><i style="background:var(--warnbg)"></i>average</span><span><i style="background:var(--badbg)"></i>weak &lt;50%</span><span><i style="background:var(--tint)"></i>not enough data</span></div><div class="hm">${heat}</div></div>
  <div class="grid g2" style="align-items:start">${strong.length ? `<div class="card"><h3 style="margin-top:0">Your strengths</h3>${strong.map(t => `<div class="between" style="padding:6px 0"><span>${esc(TOPICS[t.id].short)}</span>${chip(t.acc + '%', 'ok')}</div>`).join('')}</div>` : ''}${spd.length ? `<div class="card"><h3 style="margin-top:0">Average seconds per question</h3>${barChart(spd.map(x => ({ ...x })), { max: Math.max(120, ...spd.map(x => x.v)), unit: 's' })}<p class="small" style="margin-top:8px">The exam gives you about 72 seconds per question on average (60 min for 50).</p></div>` : ''}</div>
  <div class="card"><h3 style="margin-top:0">Study time · last 14 days (minutes)</h3><div style="display:flex;gap:6px;align-items:flex-end;height:110px">${st.map(x => `<div style="flex:1;text-align:center"><div title="${x.v} min" style="height:${Math.max(3, x.v / maxSt * 90)}px;border-radius:6px 6px 2px 2px;background:var(--grad);opacity:${x.v ? 1 : .25}"></div><small style="font-size:.66rem">${x.l}</small></div>`).join('')}</div></div></div>`;
}
export function afterAnalytics() { }

// ================= practice =================
let ps = null;
const KEYS = () => [['mix', 'Smart mix', 'Questions from your weak topics first, then new ones', 'bolt', 20], ['mistakes', 'My mistakes', 'Retry questions you got wrong or skipped', 'refresh', 15], ...Object.entries(GROUPS).map(([k, g]) => ['g-' + k, g.title, `Section ${g.section}`, g.icon, 15])];
function buildSet(key, n) {
  const h = P.d.mistakes, ts = topicStats();
  let pool;
  if (key === 'mistakes') pool = QLIST.filter(q => h[q.id] && h[q.id].l !== 'r');
  else if (key.startsWith('g-')) pool = QLIST.filter(q => q.group === key.slice(2));
  else if (key === 'mix') pool = QLIST.slice();
  else pool = QLIST.filter(q => q.topic === key);
  const rank = q => { const x = h[q.id], tp = ts[q.topic], sg = strength(tp); const base = !x ? 0 : x.l === 'r' ? 3 : 1; return base * 10 + (key === 'mix' ? (sg === 'weak' ? 0 : sg === 'mid' ? 2 : sg === 'new' ? 3 : 5) : 0) + Math.random() * 6; };
  const picked = pool.map(q => [rank(q), q]).sort((a, b) => a[0] - b[0]).slice(0, n).map(x => x[1]);
  return shuffle(picked);
}
export function viewPractice(key) {
  if (!key) {
    const open = Object.values(P.d.mistakes).filter(x => x.l !== 'r').length;
    return `<div class="stack"><div><div class="label">${icon('bolt')} Practice</div><h1 style="margin:.4em 0 0">Practice questions</h1><p>Instant feedback after every answer, with the explanation and a link to the notes when you get one wrong.</p></div><div class="grid g3">${KEYS().map(([k, t, d, ic, n]) => `<a class="card subject" href="#/practice/${k}"><div class="badge" style="--tone:#7c3aed">${icon(ic)}</div><div class="grow"><b style="color:var(--ink);display:block">${esc(t)}</b><small>${esc(d)}${k === 'mistakes' ? ` · ${open} open` : ''}</small></div>${icon('right')}</a>`).join('')}</div><p>${QLIST.length} questions in the bank. To practise one topic, open it from <a href="#/courses">Learn</a> and press “Practice this topic”.</p></div>`;
  }
  if (!ps || ps.key !== key || ps.done) { const n = key === 'mix' ? 20 : key === 'mistakes' ? 15 : key.startsWith('g-') ? 15 : 10; const qs = buildSet(key, n); if (!qs.length) return empty('bolt', 'No questions available', key === 'mistakes' ? 'You have no open mistakes. Great!' : 'There are no questions for this selection yet.', '<a class="btn primary" href="#/practice">Back</a>'); ps = { key, qs, i: 0, picks: Array(qs.length).fill(null), times: Array(qs.length).fill(0), t0: Date.now(), done: false }; }
  return `<div id="prac">${pracHTML()}</div>`;
}
const pracTitle = key => key === 'mix' ? 'Smart mix' : key === 'mistakes' ? 'My mistakes' : key.startsWith('g-') ? GROUPS[key.slice(2)]?.title : TOPICS[key]?.title;
function pracHTML() {
  const p = ps, n = p.qs.length;
  if (p.i >= n) {
    const right = p.picks.filter((v, i) => v === p.qs[i].answer).length, wrong = p.picks.filter((v, i) => v !== null && v !== p.qs[i].answer).length;
    const wrongRows = p.qs.map((q, i) => ({ q, i })).filter(x => p.picks[x.i] !== p.qs[x.i].answer);
    return `<div class="stack"><div class="card center"><div class="label" style="margin:auto">${icon('check')} Set complete</div><div class="bigscore" style="margin-top:12px">${right}/${n}</div><p>${pct(right, n)}% correct · ${fmtDur((Date.now() - p.t0) / 1000)} · exam-style score ${right * 3 - wrong}</p><div class="row" style="justify-content:center"><button class="primary" data-p="again">${icon('refresh')} Another set</button><a class="btn" href="#/practice">Choose another</a>${wrongRows.length ? `<a class="btn" href="#/practice/mistakes">Retry mistakes</a>` : ''}</div></div>
      ${wrongRows.length ? `<div class="card"><h2 style="margin-top:0">Fix these</h2>${[...new Set(wrongRows.map(x => x.q.topic))].map(t => `<div class="rev" style="padding:12px 16px"><b>${esc(TOPICS[t].title)}</b><div style="margin-top:8px">${resourceStrip(t)}</div></div>`).join('')}</div>` : '<div class="okmsg">Every answer was right!</div>'}</div>`;
  }
  const q = p.qs[p.i], pick = p.picks[p.i], shown = pick !== null;
  return `<div class="stack" style="max-width:820px;margin:auto"><div class="between"><div><span class="label">${icon('bolt')} ${esc(pracTitle(p.key) || 'Practice')}</span></div><span class="chip">${p.i + 1} / ${n}</span></div>${bar(pct(p.i, n))}
  <div class="card"><div class="between small"><span>${esc(TOPICS[q.topic].short)}</span><span>${q.level === 1 ? 'Easy' : q.level === 2 ? 'Medium' : 'Hard'}</span></div>${qBody(q)}${q.options.map((o, j) => `<button class="opt ${shown ? (j === q.answer ? 'right' : j === pick ? 'wrong' : '') : ''}" data-p="pick" data-j="${j}" ${shown ? 'disabled' : ''}><span class="l">${L[j]}</span><span>${esc(o)}</span></button>`).join('')}
  ${shown ? `<div class="why"><b>${pick === q.answer ? '✓ Correct.' : '✗ Not quite.'}</b> ${esc(q.why)}</div>${pick !== q.answer ? `<div class="fix"><h4>${icon('idea')} Understand it properly</h4>${resourceStrip(q.topic)}</div>` : ''}<div class="between" style="margin-top:14px"><span class="small">${Math.round(p.times[p.i])}s</span><button class="primary" data-p="next">${p.i === n - 1 ? 'Finish' : 'Next question'} ${icon('right')}</button></div>` : `<div class="between" style="margin-top:10px"><button data-p="skip">Skip</button><span class="small">Pick an option to see the answer</span></div>`}</div></div>`;
}
export function afterPractice() {
  const root = $('#prac'); if (!root || !ps) return; ps.qStart = Date.now();
  const paintP = () => { root.innerHTML = pracHTML(); ps.qStart = Date.now(); };
  const record = (q, v, secs) => { const t = P.d.pstats[q.topic] ??= { right: 0, wrong: 0, sec: 0 }; t.sec += secs; if (v === q.answer) t.right++; else if (v !== -1) t.wrong++; recordHistory(q.id, v); };
  root.onclick = e => {
    const el = e.target.closest('[data-p]'); if (!el) return; const act = el.dataset.p, p = ps;
    if (act === 'pick' && p.picks[p.i] === null) { const q = p.qs[p.i], j = Number(el.dataset.j), secs = Math.min(300, (Date.now() - p.qStart) / 1000); p.picks[p.i] = j; p.times[p.i] = secs; record(q, j, secs); save(); paintP(); }
    else if (act === 'skip') { const q = p.qs[p.i]; p.picks[p.i] = -1; record(q, -1, Math.min(300, (Date.now() - p.qStart) / 1000)); p.i++; if (p.i >= p.qs.length) finish(); paintP(); }
    else if (act === 'next') { p.i++; if (p.i >= p.qs.length) finish(); paintP(); window.scrollTo(0, 0); }
    else if (act === 'again') { ps = null; rerender(); }
  };
  const finish = () => { const p = ps; if (p.done) return; p.done = true; const right = p.picks.filter((v, i) => v === p.qs[i].answer).length; P.d.practice.push({ date: Date.now(), key: p.key, n: p.qs.length, right }); if (P.d.practice.length > 200) P.d.practice.shift(); markPlanTask(t => t.type === 'practice'); save(0); };
}

// ================= mistake book =================
export function viewMistakes() {
  const h = P.d.mistakes, open = QLIST.filter(q => h[q.id] && h[q.id].l !== 'r'), fixed = QLIST.filter(q => h[q.id] && h[q.id].l === 'r' && h[q.id].w > 0);
  if (!open.length && !fixed.length) return empty('refresh', 'Your mistake book is empty', 'Every question you get wrong or skip is saved here so you can retry it later — the fastest way to turn weak spots into marks.', '<a class="btn primary" href="#/practice/mix">Start practising</a>');
  const by = {}; open.forEach(q => (by[q.topic] ??= []).push(q));
  return `<div class="stack"><div class="between"><div><div class="label">${icon('refresh')} Mistake book</div><h1 style="margin:.4em 0 0">${open.length} open mistake${open.length === 1 ? '' : 's'}</h1><p>${fixed.length} earlier mistakes are now fixed.</p></div>${open.length ? `<a class="btn primary" href="#/practice/mistakes">${icon('bolt')} Retry them now</a>` : ''}</div>
  ${Object.entries(by).sort((a, b) => b[1].length - a[1].length).map(([tid, list]) => `<div class="card"><div class="between"><h3 style="margin:0">${esc(TOPICS[tid].title)}</h3>${chip(list.length + ' open', 'bad')}</div><div style="margin:10px 0">${resourceStrip(tid)}</div>${list.slice(0, 4).map(q => `<details class="rev"><summary><span class="grow" style="font-weight:500">${esc(q.q.slice(0, 100))}</span></summary><div class="body">${qBody(q)}<div class="why"><b>Answer: ${L[q.answer]}. ${esc(q.options[q.answer])}</b><br>${esc(q.why)}</div></div></details>`).join('')}${list.length > 4 ? `<small>+ ${list.length - 4} more</small>` : ''}</div>`).join('')}</div>`;
}
