// Per-student progress: loaded from db, mutated in memory, saved (debounced).
import { db, saveSoon, flushAll } from './store.js';
import { todayISO, diffDays, avg } from '../lib/util.js';
import { TOPICS, Q, GROUPS } from './data.js';

export const P = { id: null, d: null };
const blank = () => ({ v: 2, setup: null, done: {}, tasks: {}, notes: {}, video: {}, ppt: {}, mini: {}, results: [], active: null, practice: [], pstats: {}, mistakes: {}, study: {}, topicSec: {}, last: null, created: Date.now() });
export async function loadProgress(id) {
  P.id = id; const d = await db.get('progress/' + id);
  P.d = d && typeof d === 'object' ? { ...blank(), ...d } : blank();
  ['done', 'tasks', 'notes', 'video', 'ppt', 'mini', 'pstats', 'study', 'topicSec', 'mistakes'].forEach(k => { if (!P.d[k] || typeof P.d[k] !== 'object') P.d[k] = {}; });
  P.d.results = Array.isArray(P.d.results) ? P.d.results : Object.values(P.d.results || {});
  P.d.practice = Array.isArray(P.d.practice) ? P.d.practice : Object.values(P.d.practice || {});
  return P.d;
}
export const clearProgress = () => { P.id = null; P.d = null; };
export const save = (ms) => { if (P.id) { P.d.updated = Date.now(); saveSoon('progress/' + P.id, () => P.d, ms); } };
export const saveNow = async () => { if (P.id) { P.d.updated = Date.now(); await db.set('progress/' + P.id, P.d); } };
export { flushAll };

// ---- derived values (work for any progress object, so the admin can reuse them)
export const daysToExam = (d = P.d) => d?.setup ? diffDays(todayISO(), d.setup.exam) : null;
export const doneCount = (d = P.d) => Object.keys(d.done).filter(id => TOPICS[id] && !TOPICS[id].strategy).length;
export const learnTotal = () => Object.values(TOPICS).filter(t => !t.strategy).length;

// Aggregates every answered question (mocks + practice) by topic.
export function topicStats(d = P.d) {
  const s = {};
  const add = (qid, ans, sec) => {
    const q = Q[qid]; if (!q) return; const t = s[q.topic] ??= { right: 0, wrong: 0, blank: 0, sec: 0, n: 0, last: [] };
    t.n++; t.sec += sec || 0;
    if (ans === -1 || ans == null) t.blank++; else if (ans === q.answer) { t.right++; t.last.push(1); } else { t.wrong++; t.last.push(0); }
  };
  (d.results || []).forEach(r => (r.qids || []).forEach((id, i) => add(id, r.answers?.[i], r.times?.[i])));
  Object.entries(d.pstats || {}).forEach(([tid, p]) => { const t = s[tid] ??= { right: 0, wrong: 0, blank: 0, sec: 0, n: 0, last: [] }; t.right += p.right || 0; t.wrong += p.wrong || 0; t.n += (p.right || 0) + (p.wrong || 0); t.sec += p.sec || 0; });
  Object.values(s).forEach(t => { const a = t.right + t.wrong; t.acc = a ? Math.round(t.right * 100 / a) : null; });
  return s;
}
export function groupStats(d = P.d, ts = topicStats(d)) {
  const g = {}; Object.keys(GROUPS).forEach(k => g[k] = { right: 0, wrong: 0, blank: 0, sec: 0, n: 0 });
  Object.entries(ts).forEach(([tid, t]) => { const k = TOPICS[tid]?.group; if (!k) return; const x = g[k]; x.right += t.right; x.wrong += t.wrong; x.blank += t.blank; x.sec += t.sec; x.n += t.n; });
  Object.values(g).forEach(x => { const a = x.right + x.wrong; x.acc = a ? Math.round(x.right * 100 / a) : null; });
  return g;
}
// 'strong' >=75, 'mid' 50-74, 'weak' <50 (needs >=3 attempted), 'new' otherwise
export const strength = t => !t || t.right + t.wrong < 3 ? 'new' : t.acc >= 75 ? 'strong' : t.acc >= 50 ? 'mid' : 'weak';
export function weakTopics(d = P.d, limit = 8) {
  const ts = topicStats(d);
  return Object.entries(ts).filter(([id, t]) => strength(t) === 'weak' || (strength(t) === 'mid' && t.acc < 65)).sort((a, b) => a[1].acc - b[1].acc || b[1].wrong - a[1].wrong).slice(0, limit).map(([id, t]) => ({ id, ...t }));
}
export function streak(d = P.d) {
  let n = 0, day = new Date(); const key = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  if (!(d.study[key(day)] > 0)) day.setDate(day.getDate() - 1);
  while (d.study[key(day)] > 0) { n++; day.setDate(day.getDate() - 1); }
  return n;
}
export const totalStudySec = (d = P.d) => Object.values(d.study).reduce((a, b) => a + b, 0);
export const bestScore = (d = P.d) => d.results.filter(r => r.kind === 'mock').reduce((m, r) => Math.max(m, r.score), -Infinity);
export const mockResults = (d = P.d) => d.results.filter(r => r.kind === 'mock' || r.kind === 'institute');
// A rough readiness number 0-100: topics learned, accuracy and mocks. Shown as an estimate only.
export function readiness(d = P.d) {
  const learn = doneCount(d) / Math.max(1, learnTotal());
  const ts = topicStats(d), g = groupStats(d, ts); const accs = Object.values(g).filter(x => x.right + x.wrong >= 5).map(x => x.acc);
  const acc = accs.length ? avg(accs) / 100 : 0;
  const m = mockResults(d), mock = m.length ? Math.max(0, Math.min(1, avg(m.slice(-3).map(r => r.score)) / 300 / 0.75)) : 0;
  return Math.round(100 * (0.4 * learn + 0.3 * acc + 0.3 * mock));
}
// study time tracker: call every few seconds while the student is active
export function logStudy(sec, topicId) {
  if (!P.d) return; const day = todayISO();
  P.d.study[day] = (P.d.study[day] || 0) + sec;
  if (topicId) P.d.topicSec[topicId] = (P.d.topicSec[topicId] || 0) + sec;
  save(4000);
}
