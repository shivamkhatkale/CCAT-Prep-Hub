// Static course data: topics, groups, notes, question bank. Content is bundled by tools/build.mjs.
import { courses } from '../courses.js';
import { NOTES, QUESTIONS } from '../../build/gen/content.js';
export { NOTES };

export const GROUPS = {
  eng: { title: 'English', short: 'English', section: 'A', color: '#e0486f', icon: 'book' },
  quant: { title: 'Quantitative Aptitude', short: 'Quant', section: 'A', color: '#7c3aed', icon: 'calculator' },
  reason: { title: 'Logical Reasoning', short: 'Reasoning', section: 'A', color: '#2563eb', icon: 'brain' },
  cf: { title: 'Computer Fundamentals', short: 'Comp. Fund.', section: 'A', color: '#0d9e8d', icon: 'cpu' },
  c: { title: 'C Programming', short: 'C', section: 'B', color: '#2f6fe4', icon: 'code' },
  cpp: { title: 'C++ & OOP', short: 'C++', section: 'B', color: '#9333ea', icon: 'layers' },
  ds: { title: 'Data Structures', short: 'DS', section: 'B', color: '#d97706', icon: 'tree' },
  os: { title: 'Operating Systems', short: 'OS', section: 'B', color: '#0891b2', icon: 'monitor' },
  net: { title: 'Networking', short: 'Network', section: 'B', color: '#16a34a', icon: 'globe' },
  ai: { title: 'Big Data & AI', short: 'Big Data/AI', section: 'B', color: '#db2777', icon: 'bolt' }
};
const groupOf = id => /^apt[1-5]$/.test(id) ? 'quant' : id === 'apt6' ? 'reason' : id === 'eng' ? 'eng' : id === 'os1' ? 'cf'
  : /^c\d+$/.test(id) ? 'c' : /^cpp/.test(id) ? 'cpp' : /^ds/.test(id) ? 'ds' : /^os/.test(id) ? 'os' : /^net/.test(id) ? 'net' : (id === 'big' || id === 'ai') ? 'ai' : null;
// self-rating key used by the planner
const rateOf = id => id === 'eng' ? 'eng' : /^apt/.test(id) ? 'apt' : /^c\d+$/.test(id) ? 'c' : /^cpp/.test(id) ? 'cpp' : /^ds/.test(id) ? 'ds' : /^os/.test(id) ? 'os' : /^net/.test(id) ? 'net' : (id === 'big' || id === 'ai') ? 'plus' : null;
export const RATE_LABELS = { apt: 'Aptitude & Reasoning', eng: 'English', c: 'C Programming', cpp: 'C++ & OOP', ds: 'Data Structures', os: 'Operating Systems & Computer Fundamentals', net: 'Networking', plus: 'Big Data & AI' };

export const SUBJECTS = courses.map(s => ({ ...s, topics: s.topics.map(t => t.id) }));
export const TOPICS = {};
let order = 0;
for (const s of courses) for (const t of s.topics) {
  TOPICS[t.id] = { id: t.id, title: NOTES[t.id]?.title || t.title, short: t.title, subject: { id: s.id, title: s.title, color: s.color, icon: s.icon }, videos: t.videos, slides: t.slides, group: groupOf(t.id), rate: rateOf(t.id), order: order++, strategy: s.id === 'sample' };
}
export const ORDER_A = ['apt1', 'apt2', 'os1', 'apt3', 'apt4', 'eng', 'apt5', 'apt6'];
export const ORDER_B = [...Array.from({ length: 19 }, (_, i) => 'c' + (i + 1)), ...Array.from({ length: 10 }, (_, i) => 'cpp' + (i + 1)), ...Array.from({ length: 9 }, (_, i) => 'ds' + (i + 1)), 'os2', 'os3', 'os4', 'os5', 'net1', 'net2', 'net3', 'big', 'ai'];
export const STRATEGY = ['sample1', 'sample2', 'sample3', 'sample4'];
export const LEARN_TOPICS = [...ORDER_A, ...ORDER_B];
export const hasNotes = id => !!NOTES[id];

// ---- question bank
export const Q = {}; export const QLIST = [];
const seen = new Set();
for (const q of QUESTIONS) { if (!q || !q.id || seen.has(q.id)) continue; seen.add(q.id); if (!TOPICS[q.topic]) continue; q.group = TOPICS[q.topic].group; Q[q.id] = q; QLIST.push(q); }
export const bank = (f = () => true) => QLIST.filter(f);
export const bankStats = () => { const by = {}; QLIST.forEach(q => { by[q.topic] = (by[q.topic] || 0) + 1; }); return by; };

// resources that explain a topic: [{type,label,href}]
export const resourcesFor = id => {
  const t = TOPICS[id]; if (!t) return [];
  const out = [{ type: 'notes', label: 'Read notes', href: `#/topic/${id}/notes`, ok: hasNotes(id) }];
  out.push({ type: 'videos', label: t.videos.length ? `Watch video (${t.videos.length})` : 'No video for this topic', href: `#/topic/${id}/videos`, ok: t.videos.length > 0 });
  out.push({ type: 'slides', label: t.slides.length ? `Open PPT / PDF (${t.slides.length})` : 'No PPT for this topic', href: `#/topic/${id}/slides`, ok: t.slides.length > 0 });
  return out;
};

// ---- mock blueprints (50 questions per section)
export const BLUEPRINT = {
  A: [['eng', 10], ['quant', 18], ['reason', 14], ['cf', 8]],
  B: [['c', 18], ['cpp', 7], ['ds', 9], ['os', 9], ['net', 4], ['ai', 3]]
};
export const MOCK_COUNT = 8;
export const MOCK_TITLES = ['Foundation', 'Core concepts', 'Speed round', 'Exam rehearsal', 'Applied reasoning', 'Technical accuracy', 'Pressure test', 'Final rehearsal'];
