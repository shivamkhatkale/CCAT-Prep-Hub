// Usage: node tools/validate-questions.mjs content/questions/<file>.json [more files]
import { readFileSync } from 'node:fs';
import { courses } from '../src/courses.js';
const topics = new Set(courses.flatMap(s => s.topics.map(t => t.id)));
let bad = 0, total = 0;
const seenId = new Set(), seenQ = new Map();
const norm = s => String(s).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
for (const f of process.argv.slice(2)) {
  let arr;
  try { arr = JSON.parse(readFileSync(f, 'utf8')); } catch (e) { console.log('✗ cannot parse ' + f + ': ' + e.message); bad++; continue; }
  const stat = { A: 0, B: 0, lv: [0, 0, 0, 0], ans: [0, 0, 0, 0], src: {} }, byTopic = {};
  arr.forEach((q, i) => {
    total++;
    const at = `${f.split(/[\\/]/).pop()}[${i}] ${q.id || '?'}`;
    const err = m => { bad++; console.log('✗ ' + at + ': ' + m); };
    if (!q.id || seenId.has(q.id)) err('missing/duplicate id'); seenId.add(q.id);
    if (!['A', 'B'].includes(q.section)) err('section must be A or B');
    if (!topics.has(q.topic)) err('unknown topic ' + q.topic);
    if (!q.q || q.q.length < 12) err('question text too short');
    if (q.q && q.q.length > 420) err('question text too long (put code in "code", passages in "passage")');
    if (q.passage != null && (typeof q.passage !== 'string' || q.passage.length < 40 || q.passage.length > 1800)) err('passage must be a string of 40-1800 chars');
    if (!Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options.map(norm)).size !== 4 || q.options.some(o => typeof o !== 'string' || !o.trim())) err('need 4 distinct non-empty string options');
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) err('answer must be 0-3');
    if (!q.why || q.why.length < 40) err('"why" must be >= 40 chars');
    if (![1, 2, 3].includes(q.level)) err('level must be 1, 2 or 3');
    if (!['cdac-sample', 'institute', 'original'].includes(q.src)) err('src must be cdac-sample | institute | original');
    if (q.code != null && typeof q.code !== 'string') err('code must be a string');
    if (q.code && q.expect == null && !q.noRun) err('code question needs "expect" (verified output) or "noRun":true');
    if (/<\/?[a-z][^>]*>/i.test(q.q + (q.code || '') + q.options.join(''))) { /* allow < in C code; flag only real tags */ if (/<(b|i|br|p|div|span|code)\b/i.test(q.q)) err('no HTML in text'); }
    const key = norm(q.q + ' ' + (q.code || '') + ' ' + (q.passage || '').slice(0, 80));
    if (seenQ.has(key)) err('duplicate of ' + seenQ.get(key)); else seenQ.set(key, q.id);
    if (q.section in stat) stat[q.section]++;
    if (stat.lv[q.level] !== undefined) stat.lv[q.level]++;
    if (stat.ans[q.answer] !== undefined) stat.ans[q.answer]++;
    stat.src[q.src] = (stat.src[q.src] || 0) + 1; byTopic[q.topic] = (byTopic[q.topic] || 0) + 1;
  });
  const n = arr.length, skew = Math.max(...stat.ans) / (n || 1);
  console.log(`${f}: ${n} questions  A=${stat.A} B=${stat.B}  level 1/2/3=${stat.lv.slice(1).join('/')}  answer A/B/C/D=${stat.ans.join('/')}  src=${JSON.stringify(stat.src)}`);
  console.log('  topics: ' + Object.entries(byTopic).map(([k, v]) => k + ':' + v).join(' '));
  if (skew > 0.34) { bad++; console.log(`✗ answer positions are skewed (${Math.round(skew * 100)}% on one letter) - shuffle the options`); }
}
console.log(`\n${total} questions checked, ${bad} problems`);
process.exit(bad ? 1 : 0);
