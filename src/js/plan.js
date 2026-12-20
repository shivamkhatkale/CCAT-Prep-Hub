// Study-plan generator: start date + exam date + hours/day + self-ratings  ->  a day-by-day schedule.
import { diffDays, addDays, clamp } from '../lib/util.js';
import { TOPICS, ORDER_A, ORDER_B, STRATEGY } from './data.js';

export const MOCK_MINS = 135;       // two 60-min sections + short break
export const ANALYSIS_MINS = 60;
export const PRACTICE_MINS = 20;

// minutes needed to learn a topic well: reading the notes + watching the lectures
export function topicMinutes(t, rating = 3) {
  const base = 30 + 32 * (t.videos?.length || 0);
  const m = clamp(base, 45, 170) * (rating <= 2 ? 1.25 : rating >= 5 ? 0.85 : 1);
  return Math.round(m / 5) * 5;
}
const subjectRating = (ratings, t) => ratings?.[t.subject.rate] ?? 3;

export function mocksFor(D) { if (D < 6) return 0; if (D < 12) return 1; if (D < 21) return 2; return clamp(Math.round(D / 7), 2, 8); }

// Returns { days:[{n,date,phase,tasks:[{k,type,topic?,mins,mock?}]}], summary }
export function buildPlan({ start, exam, hours = 4, ratings = {}, done = {} }) {
  const D = diffDays(start, exam);               // study days: start .. exam-1
  if (!(D >= 1)) throw new Error('The exam date must be after the start date.');
  const cap = Math.max(60, Math.round(hours * 60));
  const M = mocksFor(D);
  const kind = Array(D).fill(null);
  // final stretch
  kind[D - 1] = 'final';
  if (D >= 10) kind[D - 2] = 'fix';
  // mock days: from ~38% of the period to 3 days before exam
  const mockDays = [];
  if (M > 0) {
    const first = D >= 14 ? Math.round(D * 0.38) : Math.max(0, D - 3 - (M - 1) * 2);
    const last = Math.max(first, D - (D >= 10 ? 4 : 2));
    for (let k = 0; k < M; k++) {
      let p = M === 1 ? last : Math.round(first + k * (last - first) / (M - 1));
      while (kind[p] && p > 0) p--;
      if (!kind[p]) { kind[p] = 'mock'; mockDays.push(p); }
    }
  }
  const work = []; for (let i = 0; i < D; i++) if (!kind[i]) work.push(i);

  // learning queue: interleave Section A topics with Section B topics in proportion
  const pending = id => !done[id];
  const qa = ORDER_A.filter(pending), qb = ORDER_B.filter(pending);
  const queue = []; { let i = 0, j = 0; const na = qa.length, nb = qb.length; while (i < na || j < nb) { if (j >= nb || (i < na && i / na <= j / nb)) queue.push(qa[i++]); else queue.push(qb[j++]); } }
  const mins = queue.map(id => topicMinutes(TOPICS[id], subjectRating(ratings, TOPICS[id])));
  const T = mins.reduce((a, b) => a + b, 0);
  const avail = work.length;
  const dailyLearn = cap - PRACTICE_MINS;
  const needDays = Math.ceil(T / Math.max(30, dailyLearn));
  let L;                                          // number of learning days among work days
  if (!queue.length) L = 0;
  else if (needDays >= avail) L = avail;           // very tight: everything is learning
  else L = clamp(Math.round(avail * 0.62), needDays, avail - Math.min(2, avail));
  const tight = needDays > avail * 0.85;
  const neededHours = queue.length ? Math.ceil((T / Math.max(1, avail) + PRACTICE_MINS) / 6) / 10 : 0;

  const days = []; for (let i = 0; i < D; i++) days.push({ n: i + 1, date: addDays(start, i), phase: kind[i] || 'revise', tasks: [] });
  // spread topics evenly over L learning days
  if (L > 0) {
    const per = T / L; let acc = 0;
    queue.forEach((id, i) => {
      const mid = acc + mins[i] / 2; acc += mins[i];
      const di = work[Math.min(L - 1, Math.floor(mid / per))];
      days[di].phase = 'learn';
      days[di].tasks.push({ type: 'topic', topic: id, mins: Math.min(mins[i], cap) });
    });
  }
  // revision days: rotate through every topic (done ones included), spaced, 25 min each
  const revDays = work.slice(L);
  const all = [...ORDER_B.slice(0, 1), ...ORDER_A, ...ORDER_B.slice(1)];
  if (revDays.length) {
    const perDay = clamp(Math.ceil(all.length / revDays.length), 2, Math.max(2, Math.floor((cap - PRACTICE_MINS) / 25)));
    let p = 0;
    revDays.forEach(di => { const d = days[di]; d.phase = 'revise'; for (let k = 0; k < perDay; k++) d.tasks.push({ type: 'revise', topic: all[p++ % all.length], mins: 25 }); });
  }
  // strategy notes
  const strat = (id, di) => { if (di >= 0 && di < D) days[di].tasks.unshift({ type: 'topic', topic: id, mins: 30, strategy: true }); };
  const firstMock = mockDays.length ? Math.min(...mockDays) : D - 1;
  strat(STRATEGY[0], Math.max(0, Math.min(firstMock - 1, Math.round(D * 0.15))));
  strat(STRATEGY[1], Math.max(0, firstMock - 1));
  if (revDays.length > 1) { strat(STRATEGY[2], revDays[Math.floor(revDays.length / 3)]); strat(STRATEGY[3], revDays[Math.floor(revDays.length * 2 / 3)]); }
  // mocks, fix days, final day, daily practice
  mockDays.sort((a, b) => a - b).forEach((di, k) => { days[di].phase = 'mock'; days[di].tasks = [{ type: 'mock', mock: k + 1, mins: MOCK_MINS }, { type: 'analysis', mock: k + 1, mins: ANALYSIS_MINS }]; });
  days.forEach((d, i) => {
    if (kind[i] === 'fix') { d.tasks = [{ type: 'fixweak', mins: 90 }, { type: 'practice', mins: 40, count: 30 }]; }
    else if (kind[i] === 'final') { d.tasks = [{ type: 'light', mins: 60 }, { type: 'rest', mins: 0 }]; }
    else if (d.phase !== 'mock') {
      const used = d.tasks.reduce((a, t) => a + t.mins, 0), room = clamp(cap - used, PRACTICE_MINS, 100);
      d.tasks.push({ type: 'practice', mins: room, count: clamp(Math.round(room / 2.2 / 5) * 5, 10, 40) });
    }
    d.tasks.forEach((t, j) => t.k = `d${d.n}-${j}`);
  });
  days.push({ n: D + 1, date: exam, phase: 'exam', tasks: [{ k: 'exam', type: 'exam', mins: 0 }] });
  const sum = (ph) => days.filter(d => d.phase === ph).length;
  return { days, summary: { D, learnDays: sum('learn'), reviseDays: sum('revise'), mocks: mockDays.length, topics: queue.length, totalMins: T, neededHours, tight, cap, hours } };
}
