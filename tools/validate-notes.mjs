// Usage: node tools/validate-notes.mjs [topicId ...]   (no ids = every file in content/notes)
import { readdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { courses } from '../src/courses.js';
import { renderNotes } from '../src/notes/render.js';
import { diagramKinds } from '../src/notes/diagram.js';

const topics = Object.fromEntries(courses.flatMap(s => s.topics.map(t => [t.id, { ...t, subject: s.id }])));
const PROG = new Set(['c', 'cpp', 'ds', 'os', 'net']);
const BLOCKS = new Set(['h', 'h3', 'p', 'list', 'steps', 'analogy', 'trap', 'tip', 'exam', 'remember', 'diagram', 'code', 'table', 'example', 'compare', 'quiz', 'recap']);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync('content/notes').filter(f => f.endsWith('.js')).map(f => f.slice(0, -3));
let bad = 0, total = 0;
const wc = o => JSON.stringify(o).replace(/[{}\[\]":,]/g, ' ').split(/\s+/).filter(Boolean).length;

for (const id of ids) {
  const errs = [], warn = [];
  const file = resolve('content/notes/' + id + '.js');
  if (!existsSync(file)) { console.log(`✗ ${id}: no file`); bad++; continue; }
  let n;
  try { n = (await import(pathToFileURL(file).href + '?t=' + Date.now())).default; } catch (e) { console.log(`✗ ${id}: cannot load - ${e.message}`); bad++; continue; }
  const t = topics[id];
  if (!t) errs.push('unknown topic id');
  if (n.id !== id) errs.push('id field mismatch');
  for (const k of ['title', 'tagline', 'kicker']) if (!n[k] || typeof n[k] !== 'string') errs.push('missing ' + k);
  if (!Array.isArray(n.blocks)) { errs.push('blocks missing'); n.blocks = []; }
  const count = k => n.blocks.filter(b => b.t === k).length;
  n.blocks.forEach((b, i) => {
    const at = `block ${i} (${b.t})`;
    if (!BLOCKS.has(b.t)) return errs.push(at + ': unknown block type');
    if (['h', 'h3', 'p', 'analogy', 'trap', 'tip', 'exam'].includes(b.t) && (!b.text || b.text.length < 3)) errs.push(at + ': empty text');
    if (['analogy', 'trap', 'tip', 'exam'].includes(b.t) && b.text && b.text.length < 60) warn.push(at + ': very short');
    if (b.t === 'diagram') {
      if (!diagramKinds.includes(b.kind)) errs.push(at + ': bad kind ' + b.kind);
      else {
        try { const h = renderNotes({ title: 't', tagline: 't', blocks: [b] }); if (!h.includes('<svg')) errs.push(at + ': no svg produced'); if (/NaN|undefined|Infinity/.test(h)) errs.push(at + ': NaN/undefined in svg (check diagram data)'); }
        catch (e) { errs.push(at + ' ' + b.kind + ': ' + e.message); }
        if (!b.title) warn.push(at + ': diagram without title');
      }
    }
    if (b.t === 'code') { if (!b.code) errs.push(at + ': no code'); else if (b.code.split('\n').some(l => l.length > 72)) warn.push(at + ': code line > 72 chars'); if (b.out == null && !b.noRun) warn.push(at + ': no out (unverified)'); }
    if (b.t === 'quiz') b.items.forEach((q, j) => {
      if (!q.q || !Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options).size !== 4) errs.push(`${at}.${j}: need 4 distinct options`);
      else if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) errs.push(`${at}.${j}: answer out of range`);
      if (!q.why || q.why.length < 25) errs.push(`${at}.${j}: needs a real "why"`);
    });
    if (b.t === 'table' && b.rows.some(r => r.length !== b.head.length)) errs.push(at + ': ragged table');
    if (b.t === 'example' && (!b.q || !b.answer)) errs.push(at + ': example needs q and answer');
    if (b.t === 'compare' && (b.cols.length < 2 || b.cols.length > 3)) errs.push(at + ': compare needs 2-3 cols');
  });
  const prog = t && PROG.has(t.subject);
  const need = (cond, msg) => { if (!cond) errs.push(msg); };
  need(n.blocks[0]?.t === 'h', 'must start with an h block ("What is it and why do we need it?")');
  need(count('h') >= 5, `need >= 5 h sections (has ${count('h')})`);
  need(count('analogy') >= 1, 'need a real-life analogy');
  need(count('diagram') >= (prog ? 4 : 2), `need >= ${prog ? 4 : 2} diagrams (has ${count('diagram')})`);
  need(count('example') + count('code') >= 3, 'need >= 3 worked examples/code blocks');
  need(count('trap') >= 2, `need >= 2 trap blocks (has ${count('trap')})`);
  need(count('exam') >= 1, 'need an exam block');
  need(n.blocks.filter(b => b.t === 'quiz').reduce((a, b) => a + b.items.length, 0) >= 5, 'need >= 5 quiz questions');
  need(n.blocks.at(-1)?.t === 'recap' && n.blocks.at(-1).items.length >= 6, 'last block must be a recap with >= 6 points');
  const words = wc(n.blocks);
  if (words < 1800) errs.push(`too thin: ~${words} words (target 2500+)`);
  else if (words < 2400) warn.push(`~${words} words (target 2500+)`);
  try { renderNotes(n); } catch (e) { errs.push('render failed: ' + e.message); }
  total++;
  if (errs.length) { bad++; console.log(`✗ ${id} (~${words} words)`); errs.forEach(e => console.log('    ERROR ' + e)); }
  else console.log(`✓ ${id} ~${words} words, ${count('diagram')} diagrams, ${count('quiz')} quizzes`);
  warn.forEach(w => console.log('    warn  ' + w));
}
console.log(`\n${total - bad}/${total} topics pass`);
process.exit(bad ? 1 : 0);
