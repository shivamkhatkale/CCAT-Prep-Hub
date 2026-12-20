// Turns a notes object into HTML. Notes are plain data (see content/NOTES_SPEC.md).
import { diagram, inline, esc } from './diagram.js';

const list = (items, tag = 'ul') => `<${tag} class="nl">${items.map(i => `<li>${inline(i)}</li>`).join('')}</${tag}>`;
const ICON = { analogy: '🏠', trap: '⚠️', tip: '💡', exam: '🎯', remember: '📌', why: '❓' };

export function renderBlock(b, ctx) {
  switch (b.t) {
    case 'h': return `<h2 class="nh" id="${ctx.anchor(b.text)}"><span>${ctx.nextSection()}</span>${inline(b.text)}</h2>`;
    case 'h3': return `<h3 class="nh3">${inline(b.text)}</h3>`;
    case 'p': return `<p class="np">${inline(b.text)}</p>`;
    case 'list': return list(b.items);
    case 'steps': return `<ol class="steps">${b.items.map(i => `<li>${inline(i)}</li>`).join('')}</ol>`;
    case 'analogy': return `<aside class="callout analogy"><div class="ct"><span>${ICON.analogy}</span>${inline(b.title || 'Real-life picture')}</div><p>${inline(b.text)}</p>${b.map ? `<div class="amap">${b.map.map(([a, c]) => `<div><b>${inline(a)}</b><i>→</i><span>${inline(c)}</span></div>`).join('')}</div>` : ''}</aside>`;
    case 'trap': return `<aside class="callout trap"><div class="ct"><span>${ICON.trap}</span>${inline(b.title || 'Exam trap')}</div><p>${inline(b.text)}</p></aside>`;
    case 'tip': return `<aside class="callout tip"><div class="ct"><span>${ICON.tip}</span>${inline(b.title || 'Shortcut')}</div><p>${inline(b.text)}</p></aside>`;
    case 'exam': return `<aside class="callout exam"><div class="ct"><span>${ICON.exam}</span>${inline(b.title || 'How CCAT asks this')}</div><p>${inline(b.text)}</p></aside>`;
    case 'remember': return `<aside class="callout remember"><div class="ct"><span>${ICON.remember}</span>${inline(b.title || 'Remember')}</div>${b.items ? list(b.items) : `<p>${inline(b.text)}</p>`}</aside>`;
    case 'diagram': return diagram(b);
    case 'code': return `<figure class="codeblock">${b.title ? `<div class="cb-title">${esc(b.title)}</div>` : ''}<pre><code>${esc(b.code)}</code></pre>${b.out != null ? `<div class="cb-out"><span>Output</span><pre>${esc(b.out)}</pre></div>` : ''}${b.explain ? `<div class="cb-explain">${list(b.explain)}</div>` : ''}</figure>`;
    case 'table': return `<div class="tbl-wrap"><table class="ntable">${b.title ? `<caption>${inline(b.title)}</caption>` : ''}<thead><tr>${b.head.map(h => `<th>${inline(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map((c, i) => `<td${i === 0 ? ' class="first"' : ''}>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    case 'example': return `<div class="example"><div class="ex-h">Worked example${b.title ? ' · ' + inline(b.title) : ''}</div><div class="ex-q">${inline(b.q)}</div>${b.steps ? `<ol class="steps">${b.steps.map(i => `<li>${inline(i)}</li>`).join('')}</ol>` : ''}<div class="ex-a"><b>Answer</b> ${inline(b.answer)}</div></div>`;
    case 'compare': return `<div class="compare">${b.cols.map(c => `<div class="cmp ${'tn-' + (c.tone || 'p')}"><h4>${inline(c.title)}</h4>${list(c.items)}</div>`).join('')}</div>`;
    case 'quiz': return `<section class="mini" data-quiz="${ctx.quizId()}"><div class="mini-h">⚡ Check yourself <small>${b.items.length} quick questions</small></div>${b.items.map((q, i) => `<div class="mq" data-ans="${q.answer}"><div class="mq-q"><b>${i + 1}.</b> ${inline(q.q)}</div>${q.options.map((o, j) => `<button class="mq-o" data-mq="${j}">${'ABCD'[j]}. ${inline(o)}</button>`).join('')}<div class="mq-why" hidden>${inline(q.why)}</div></div>`).join('')}</section>`;
    case 'recap': return `<section class="recap"><div class="rc-h">✅ Quick recap — revise this before the exam</div>${list(b.items, 'ol')}</section>`;
    default: throw Error('Unknown notes block: ' + b.t);
  }
}

export function renderNotes(n) {
  let sec = 0, q = 0;
  const seen = new Set(), toc = [];
  const ctx = {
    nextSection: () => ++sec,
    quizId: () => ++q,
    anchor: t => { let a = 'sec-' + t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); while (seen.has(a)) a += 'x'; seen.add(a); toc.push([a, t]); return a; }
  };
  const body = n.blocks.map(b => renderBlock(b, ctx)).join('');
  const words = n.blocks.reduce((a, b) => a + JSON.stringify(b).length, 0);
  return `<article class="notes2">
  <header class="nhero"><div class="nh-k">${esc(n.kicker || 'Study notes')}</div><h1>${inline(n.title)}</h1><p class="nh-tag">${inline(n.tagline)}</p>
  <div class="nh-meta"><span>⏱ ${n.minutes || Math.max(6, Math.round(words / 900))} min read</span><span>🧩 ${n.blocks.filter(b => b.t === 'diagram').length} diagrams</span><span>⚡ ${n.blocks.filter(b => b.t === 'quiz').reduce((a, b) => a + b.items.length, 0)} quick checks</span></div></header>
  <nav class="ntoc" aria-label="On this page"><b>On this page</b>${toc.map(([a, t], i) => `<a href="#" data-jump="${a}"><i>${i + 1}</i>${inline(t)}</a>`).join('')}</nav>
  <div class="nbody">${body}</div></article>`;
}
