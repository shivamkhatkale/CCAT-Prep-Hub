// Mock-exam engine: deterministic paper builder + attempt state machine (stored in progress.active).
import { rng, shuffle, uid } from '../lib/util.js';
import { QLIST, Q, BLUEPRINT } from './data.js';
import { P, save, saveNow } from './progress.js';

export const SEC_MIN = 60;                 // minutes per section
export const BREAK_MIN = 15;
export const MARKS = { right: 3, wrong: -1 };

// Build a paper: 50 A + 50 B, from the bank, same paper for the same (mockNo) for every student.
// Questions the student has never seen are preferred; the mix follows the CCAT blueprint.
export function buildPaper(mockNo, seen = {}) {
  const r = rng(7919 * (mockNo + 3));
  const take = (section, spec) => {
    const out = [];
    for (const [group, n] of spec) {
      const pool = QLIST.filter(q => q.group === group && q.section === section);
      const fresh = shuffle(pool.filter(q => !seen[q.id]), r), old = shuffle(pool.filter(q => seen[q.id]), r);
      // level balance: 25% easy 50% medium 25% hard where possible
      const pick = [];
      const want = { 1: Math.round(n * .25), 2: Math.round(n * .5) }; want[3] = n - want[1] - want[2];
      for (const lv of [1, 2, 3]) for (const q of [...fresh, ...old]) if (q.level === lv && pick.length < n && !pick.includes(q) && pick.filter(x => x.level === lv).length < want[lv]) pick.push(q);
      for (const q of [...fresh, ...old]) if (pick.length < n && !pick.includes(q)) pick.push(q);
      out.push(...pick);
    }
    return out;
  };
  const a = take('A', BLUEPRINT.A), b = take('B', BLUEPRINT.B);
  // top up if a group is short
  const topUp = (list, section, n) => { const have = new Set(list.map(q => q.id)); const rest = shuffle(QLIST.filter(q => q.section === section && !have.has(q.id)), r); while (list.length < n && rest.length) list.push(rest.pop()); return list; };
  const sa = shuffle(topUp(a, 'A', 50), r).slice(0, 50), sb = shuffle(topUp(b, 'B', 50), r).slice(0, 50);
  return { A: sa, B: sb };
}
export const bankReady = () => { const s = { A: QLIST.filter(q => q.section === 'A').length, B: QLIST.filter(q => q.section === 'B').length }; return { ...s, ok: s.A >= 50 && s.B >= 50 }; };

// ---- attempt state (persisted so a refresh never loses an exam)
export function startAttempt({ kind = 'mock', mockNo = 1, qids, sections }) {
  const sec = sections || [{ name: 'A', from: 0, to: 50 }, { name: 'B', from: 50, to: 100 }];
  const n = qids.length;
  P.d.active = { id: uid(), kind, mockNo, qids, sections: sec, phase: 0, until: Date.now() + (kind === 'mock' ? SEC_MIN : kind === 'section' ? SEC_MIN : Math.max(10, Math.ceil(n * 1.1))) * 60000, pos: sec[0].from, answers: Array(n).fill(-1), flags: Array(n).fill(false), times: Array(n).fill(0), visited: Array(n).fill(0), started: Date.now(), qStart: Date.now(), breakUntil: null };
  save(0); return P.d.active;
}
export const active = () => P.d?.active || null;

// add elapsed time to the question currently on screen
export function tick(a = active()) {
  if (!a || a.breakUntil) return;
  const now = Date.now(), dt = Math.min(120, Math.max(0, (now - a.qStart) / 1000)); a.times[a.pos] = Math.round((a.times[a.pos] + dt) * 10) / 10; a.qStart = now;
}
export function goto(i) { const a = active(); if (!a) return; const s = a.sections[a.phase]; if (i < s.from || i >= s.to) return; tick(a); a.pos = i; a.visited[i]++; a.qStart = Date.now(); save(); }
export function choose(j) { const a = active(); if (!a) return; a.answers[a.pos] = a.answers[a.pos] === j ? -1 : j; save(); }
export function clearAns() { const a = active(); a.answers[a.pos] = -1; save(); }
export function toggleFlag() { const a = active(); a.flags[a.pos] = !a.flags[a.pos]; save(); }
export const timeLeft = a => Math.max(0, (a.breakUntil || a.until) - Date.now());
export const sectionOf = a => a.sections[a.phase];

// finish current section: returns 'break' | 'done'
export function lockSection(auto = false) {
  const a = active(); tick(a);
  if (a.phase < a.sections.length - 1) {
    const from = auto && a.until ? Math.min(a.until, Date.now()) : Date.now();
    a.phase++; a.pos = a.sections[a.phase].from; a.breakUntil = from + BREAK_MIN * 60000; a.until = null; save(0); return 'break';
  }
  return 'done';
}
export function startNextSection() { const a = active(); const begin = Math.min(a.breakUntil || Date.now(), Date.now()); a.breakUntil = null; a.until = begin + SEC_MIN * 60000; a.qStart = Date.now(); a.visited[a.pos]++; save(0); }
export const skipBreak = startNextSection;

// ---- scoring
export function score(qids, answers) {
  let right = 0, wrong = 0, blank = 0, A = 0, B = 0;
  qids.forEach((id, i) => { const q = Q[id]; if (!q) return; const v = answers[i]; const sc = v === -1 || v == null ? 0 : v === q.answer ? 3 : -1; if (sc === 3) right++; else if (sc === -1) wrong++; else blank++; if (q.section === 'A') A += sc; else B += sc; });
  return { right, wrong, blank, A, B, total: A + B };
}
export async function finishAttempt() {
  const a = active(); if (!a) return null; tick(a);
  const sc = score(a.qids, a.answers);
  const res = { id: a.id, kind: a.kind, mockNo: a.mockNo, date: Date.now(), qids: a.qids, answers: a.answers, flags: a.flags, times: a.times, score: sc.total, A: sc.A, B: sc.B, right: sc.right, wrong: sc.wrong, blank: sc.blank, duration: Math.round((Date.now() - a.started) / 1000), sections: a.sections };
  P.d.results.push(res); P.d.active = null;
  // practice-style attempts also feed per-topic stats via results (topicStats reads results)
  await saveNow(); return res;
}
export function discardAttempt() { P.d.active = null; save(0); }

// ---- "why did you get this wrong?" diagnosis used on the review screen
export function diagnose(q, ans, secs, topicStat) {
  const typical = q.level === 1 ? 45 : q.level === 2 ? 75 : 105;
  if (ans === -1 || ans == null) return secs >= typical * 1.3 ? { code: 'slow', title: 'You ran out of time on this one', text: `You spent ${Math.round(secs)}s and still left it blank. Practise this type with a timer and learn the shortcut method in the notes.` } : { code: 'skip', title: 'You skipped it', text: 'Skipping a hard question is fine, but you should be able to answer this kind of question. Study the concept first, then retry.' };
  if (secs < typical * 0.3) return { code: 'rush', title: 'Answered too fast', text: `Only ${Math.round(secs)}s - it looks like a quick guess or a misread. Re-read the question and trace it carefully.` };
  if (secs > typical * 1.8) return { code: 'slow', title: 'Right idea, too slow / confused', text: `You spent ${Math.round(secs)}s (a ${q.level === 3 ? 'hard' : 'normal'} question should take about ${typical}s). Learn the shortcut method so this costs less time.` };
  if (topicStat && topicStat.n >= 4 && topicStat.acc !== null && topicStat.acc < 45) return { code: 'concept', title: 'Concept gap', text: `Your accuracy in this topic is only ${topicStat.acc}% - you probably have not understood the basics yet. Start with the notes, then the video.` };
  return { code: 'trap', title: 'Fell for the trap', text: 'You had enough time, so this is likely a common mistake or a tricky option. Read the explanation to see the trap and note it down.' };
}
