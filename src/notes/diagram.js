// SVG diagram generators for the notes. Every kind returns an <svg> string.
// Colours come from CSS classes (see style.css, ".dg"), so diagrams follow light/dark themes.
const W = 640;
let uid = 0;
export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function wrap(t, max) {
  const out = [];
  for (const part of String(t ?? '').split('\n')) {
    let cur = '';
    for (const w of part.split(/\s+/).filter(Boolean)) {
      if (cur && (cur + ' ' + w).length > max) { out.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
    }
    out.push(cur);
  }
  return out;
}
// Centered multi-line text around (x,y).
function txt(x, y, t, o = {}) {
  const lines = wrap(t, o.max || 18), lh = o.lh || 15;
  const y0 = y - (lines.length - 1) * lh / 2 + 4;
  return `<text class="dg-t ${o.cls || ''}" x="${x}" y="${y0}" text-anchor="${o.anchor || 'middle'}">${lines.map((l, i) => `<tspan x="${x}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('')}</text>`;
}
const nl = (t, max) => wrap(t, max).length;
const tone = t => 'tn-' + (t || 'p');
const box = (x, y, w, h, t, o = {}) => `<rect class="dg-box ${tone(t)} ${o.cls || ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 9}"/>`;
const defs = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="dg-head"/></marker></defs>`;
const svg = (h, body, label, id) => `<svg class="dg-svg" viewBox="0 0 ${W} ${Math.ceil(h)}" role="img" aria-label="${esc(label || 'diagram')}">${defs(id)}${body}</svg>`;
const line = (x1, y1, x2, y2, id, o = {}) => `<path class="dg-line ${o.cls || ''}" d="M${x1} ${y1}L${x2} ${y2}" ${o.noarrow ? '' : `marker-end="url(#${id})"`}/>`;

function flow(d, id) {
  const n = d.nodes.length, vertical = d.dir === 'v';
  const cols = vertical ? 1 : Math.min(n, d.cols || 5), rows = Math.ceil(n / cols), gapX = 40, gapY = 38;
  const bw = vertical ? Math.min(360, W - 40) : (W - 20 - (cols - 1) * gapX) / cols;
  const maxc = Math.max(8, Math.floor(bw / 7.3));
  const nodes = d.nodes.map(x => typeof x === 'string' ? { t: x } : x);
  const bh = nodes.map(x => Math.max(44, (nl(x.t, maxc) + (x.sub ? nl(x.sub, maxc + 2) : 0)) * 16 + 20));
  const rowH = []; for (let r = 0; r < rows; r++) rowH.push(Math.max(...bh.slice(r * cols, r * cols + cols)));
  const pos = nodes.map((_, i) => {
    const r = Math.floor(i / cols), c = i % cols;
    const rowW = Math.min(cols, n - r * cols) * bw + (Math.min(cols, n - r * cols) - 1) * gapX;
    const x0 = (W - rowW) / 2;
    return { x: x0 + c * (bw + gapX), y: 10 + rowH.slice(0, r).reduce((a, b) => a + b + gapY, 0), h: rowH[r] };
  });
  let s = '';
  nodes.forEach((x, i) => {
    const p = pos[i];
    s += box(p.x, p.y, bw, p.h, x.tone) + (x.sub ? txt(p.x + bw / 2, p.y + p.h / 2 - nl(x.sub, maxc + 2) * 7.5, x.t, { max: maxc, cls: 'b' }) + txt(p.x + bw / 2, p.y + p.h / 2 + nl(x.t, maxc) * 8, x.sub, { max: maxc + 2, cls: 'sm' }) : txt(p.x + bw / 2, p.y + p.h / 2, x.t, { max: maxc, cls: 'b' }));
    if (i) {
      const q = pos[i - 1], same = Math.floor(i / cols) === Math.floor((i - 1) / cols);
      if (same && !vertical) { s += line(q.x + bw, q.y + q.h / 2, p.x - 3, p.y + p.h / 2, id); if (x.in) s += txt((q.x + bw + p.x) / 2, q.y + q.h / 2 - 13, x.in, { cls: 'sm', max: 9 }); }
      else if (vertical) { s += line(p.x + bw / 2, q.y + q.h, p.x + bw / 2, p.y - 3, id); if (x.in) s += txt(p.x + bw / 2 + 12, p.y - gapY / 2 + 3, x.in, { cls: 'sm', anchor: 'start', max: 40 }); }
      else { const my = q.y + q.h + gapY / 2; s += `<path class="dg-line" d="M${q.x + bw / 2} ${q.y + q.h}V${my}H${p.x + bw / 2}V${p.y - 3}" marker-end="url(#${id})"/>`; }
    }
  });
  return svg(pos[n - 1].y + pos[n - 1].h + 12, s, d.title, id);
}

function layers(d, id) {
  const L = d.layers.map(x => typeof x === 'string' ? { t: x } : x), w = d.width || 420, x0 = d.side ? 40 : (W - w) / 2;
  let y = 10, s = '';
  L.forEach((l, i) => {
    const h = Math.max(42, (nl(l.t, Math.floor(w / 8)) + (l.sub ? nl(l.sub, Math.floor(w / 6.4)) : 0)) * 16 + 16);
    s += box(x0, y, w, h, l.tone || ['p', 'b', 'g', 'y', 'r', 'n'][i % 6]);
    s += l.sub ? txt(x0 + w / 2, y + h / 2 - nl(l.sub, Math.floor(w / 6.4)) * 7, l.t, { max: Math.floor(w / 8), cls: 'b' }) + txt(x0 + w / 2, y + h / 2 + nl(l.t, Math.floor(w / 8)) * 8, l.sub, { max: Math.floor(w / 6.4), cls: 'sm' }) : txt(x0 + w / 2, y + h / 2, l.t, { max: Math.floor(w / 8), cls: 'b' });
    if (l.note) s += txt(x0 + w + 16, y + h / 2, l.note, { anchor: 'start', max: Math.floor((W - x0 - w - 20) / 6.4), cls: 'sm' });
    y += h + 6;
  });
  if (d.arrows) s += `<path class="dg-line" d="M${x0 - 22} ${y - 14}V16" marker-end="url(#${id})" marker-start="url(#${id})"/>`;
  return svg(y + 6, s, d.title, id);
}

function memory(d, id) {
  const cells = d.cells.map(x => typeof x === 'object' ? x : { val: x }), n = cells.length;
  const cw = Math.min(92, (W - 30) / n), x0 = (W - cw * n) / 2, y = 46, h = 46;
  let s = '', maxDepth = 0;
  cells.forEach((c, i) => {
    const x = x0 + i * cw;
    if (c.name) s += txt(x + cw / 2, y - 14, c.name, { cls: 'sm b', max: Math.floor(cw / 6.5) });
    s += `<rect class="dg-box ${tone(c.tone)}" x="${x}" y="${y}" width="${cw}" height="${h}"/>` + txt(x + cw / 2, y + h / 2, c.val, { max: Math.floor(cw / 7.5), cls: 'b mono' });
    if (c.addr != null) s += txt(x + cw / 2, y + h + 15, c.addr, { cls: 'sm mono', max: 12 });
  });
  (d.arrows || []).forEach(a => {
    const xa = x0 + a.from * cw + cw / 2, xb = x0 + a.to * cw + cw / 2, yy = y + h + (cells.some(c => c.addr != null) ? 26 : 8);
    const dep = Math.min(78, 26 + Math.abs(a.from - a.to) * 12); maxDepth = Math.max(maxDepth, dep);
    if (a.from === a.to) { s += `<path class="dg-line" d="M${xa - 8} ${yy}C${xa - 8} ${yy + dep},${xa + 8} ${yy + dep},${xa + 8} ${yy}" marker-end="url(#${id})"/>`; }
    else s += `<path class="dg-line ${a.cls || ''}" d="M${xa} ${yy}C${xa} ${yy + dep},${xb} ${yy + dep},${xb} ${yy + 2}" marker-end="url(#${id})"/>`;
    if (a.label) s += txt((xa + xb) / 2, yy + dep * 0.75 + 8, a.label, { cls: 'sm', max: 26 });
  });
  return svg(y + h + 34 + maxDepth + (maxDepth ? 14 : 0), s, d.title, id);
}

function stack(d, id) {
  const items = d.items.map(x => typeof x === 'string' ? { t: x } : x), w = d.width || 230, h = 38, x0 = (W - w) / 2 + 20;
  let s = '';
  items.forEach((it, i) => {
    const y = 14 + i * (h + 2);
    s += box(x0, y, w, h, it.tone || (i === 0 ? 'g' : 'p'), { rx: 6 }) + txt(x0 + w / 2, y + h / 2, it.t, { max: Math.floor(w / 7.5), cls: 'b mono' });
    if (it.sub) s += txt(x0 + w + 14, y + h / 2, it.sub, { anchor: 'start', cls: 'sm', max: 30 });
  });
  s += `<path class="dg-line" d="M${x0 - 52} 33H${x0 - 6}" marker-end="url(#${id})"/>` + txt(x0 - 70, 33, d.topLabel || 'TOP', { cls: 'b', anchor: 'end' });
  s += `<path class="dg-line dash" d="M${x0} ${14 + items.length * (h + 2) + 2}h${w}"/>`;
  return svg(14 + items.length * (h + 2) + 24, s, d.title, id);
}

function queue(d, id) {
  const items = d.items.map(x => typeof x === 'object' ? x : { t: x }), n = items.length, cw = Math.min(80, (W - 120) / n), x0 = (W - cw * n) / 2, y = 56, h = 44;
  let s = '';
  items.forEach((it, i) => { s += box(x0 + i * cw, y, cw, h, it.t === '' ? 'n' : it.tone || 'p', { rx: 4 }) + txt(x0 + i * cw + cw / 2, y + h / 2, it.t, { cls: 'b mono', max: 8 }); if (d.index) s += txt(x0 + i * cw + cw / 2, y + h + 14, i, { cls: 'sm mono' }); });
  const f = d.front ?? 0, r = d.rear ?? n - 1;
  s += `<path class="dg-line" d="M${x0 + f * cw + cw / 2} 24V${y - 3}" marker-end="url(#${id})"/>` + txt(x0 + f * cw + cw / 2, 14, 'FRONT', { cls: 'b' });
  s += `<path class="dg-line" d="M${x0 + r * cw + cw / 2} ${y + h + (d.index ? 40 : 30)}V${y + h + (d.index ? 20 : 4)}" marker-end="url(#${id})"/>` + txt(x0 + r * cw + cw / 2, y + h + (d.index ? 52 : 42), 'REAR', { cls: 'b' });
  return svg(y + h + 66, s, d.title, id);
}

function linked(d, id) {
  const nodes = d.nodes.map(x => typeof x === 'object' ? x : { v: x }), n = nodes.length, dbl = !!d.double, gap = 30;
  const x0 = dbl && !d.circular ? 52 : 24, nw = Math.min(dbl ? 112 : 92, (W - x0 - 30 - (n + (d.circular ? 0 : 1)) * gap) / (n + (d.circular ? 0 : 0.6))), y = 50, h = 40;
  let s = '', xs = nodes.map((_, i) => x0 + i * (nw + gap));
  nodes.forEach((nd, i) => {
    const x = xs[i];
    s += box(x, y, nw, h, nd.tone || 'p', { rx: 6 });
    if (dbl) { const a = nw * 0.26, b = nw * 0.48; s += `<path class="dg-sep" d="M${x + a} ${y}v${h}M${x + a + b} ${y}v${h}"/>` + txt(x + a + b / 2, y + h / 2, nd.v, { cls: 'b mono', max: 6 }); s += `<circle class="dg-dot" cx="${x + a / 2}" cy="${y + h / 2}" r="3"/><circle class="dg-dot" cx="${x + a + b + (nw - a - b) / 2}" cy="${y + h / 2}" r="3"/>`; }
    else { const a = nw * 0.62; s += `<path class="dg-sep" d="M${x + a} ${y}v${h}"/>` + txt(x + a / 2, y + h / 2, nd.v, { cls: 'b mono', max: 7 }) + `<circle class="dg-dot" cx="${x + a + (nw - a) / 2}" cy="${y + h / 2}" r="3"/>`; }
    if (nd.label) s += txt(x + nw / 2, y + h + 16, nd.label, { cls: 'sm mono', max: 12 });
    if (i < n - 1) {
      if (dbl) s += `<path class="dg-line" d="M${x + nw * 0.87} ${y + h / 2 - 7}H${xs[i + 1] + nw * 0.13}" marker-end="url(#${id})"/><path class="dg-line" d="M${xs[i + 1] + nw * 0.13} ${y + h / 2 + 7}H${x + nw * 0.87}" marker-end="url(#${id})"/>`;
      else s += line(x + nw * 0.81, y + h / 2, xs[i + 1] - 2, y + h / 2, id);
    }
  });
  const last = xs[n - 1];
  if (d.circular) {
    s += `<path class="dg-line" d="M${last + nw * (dbl ? 0.87 : 0.81)} ${y + h / 2 + (dbl ? 7 : 0)}C${last + nw + 20} ${y + 95},${xs[0] - 20} ${y + 95},${xs[0] + nw * (dbl ? 0.13 : 0.1)} ${y + h + 2}" marker-end="url(#${id})"/>`;
    if (dbl) s += `<path class="dg-line" d="M${xs[0] + nw * 0.13} ${y + h + 6}C${xs[0] - 6} ${y + 120},${last + nw + 6} ${y + 120},${last + nw * 0.87} ${y + h + 2}" marker-end="url(#${id})"/>`;
  } else {
    s += line(last + nw * (dbl ? 0.87 : 0.81), y + h / 2 - (dbl ? 7 : 0), last + nw + gap - 4, y + h / 2 - (dbl ? 7 : 0), id) + txt(last + nw + gap + 18, y + h / 2 - (dbl ? 7 : 0), 'NULL', { cls: 'b mono', anchor: 'start' });
    if (dbl) s += txt(x0 - 4, y + h / 2 + 4, 'NULL', { cls: 'sm mono', anchor: 'end' });
  }
  if (d.head !== false) s += `<path class="dg-line" d="M${xs[0] + nw / 2} 26V${y - 3}" marker-end="url(#${id})"/>` + txt(xs[0] + nw / 2, 14, d.head || 'head', { cls: 'b mono' });
  if (d.tail) s += `<path class="dg-line" d="M${last + nw / 2} 26V${y - 3}" marker-end="url(#${id})"/>` + txt(last + nw / 2, 14, d.tail, { cls: 'b mono' });
  return svg(y + h + (d.circular ? (dbl ? 140 : 112) : 46), s, d.title, id);
}

function tree(d, id) {
  const kids = n => n.ch ? n.ch : (n.l !== undefined || n.r !== undefined) ? [n.l || null, n.r || null] : [];
  const binary = d.root.l !== undefined || d.root.r !== undefined || d.binary;
  const P = [];
  let col = 0;
  (function walk(n, depth) {
    if (binary) { if (n.l) walk(n.l, depth + 1); n._c = col++; n._d = depth; P.push(n); if (n.r) walk(n.r, depth + 1); }
    else { const k = kids(n).filter(Boolean); if (!k.length) { n._c = col++; } else { k.forEach(c => walk(c, depth + 1)); n._c = (k[0]._c + k[k.length - 1]._c) / 2; } n._d = depth; P.push(n); }
  })(d.root, 0);
  const maxD = Math.max(...P.map(n => n._d)), dx = Math.min(64, (W - 60) / Math.max(1, col - 1)), x0 = (W - dx * (col - 1)) / 2, dy = 62, r = 19;
  const X = n => x0 + n._c * dx, Y = n => 30 + n._d * dy;
  let s = '';
  P.forEach(n => kids(n).filter(Boolean).forEach(c => { s += `<path class="dg-line ${c.edge || ''}" d="M${X(n)} ${Y(n) + r}L${X(c)} ${Y(c) - r - 2}" ${d.directed ? `marker-end="url(#${id})"` : ''}/>`; if (c.elabel) s += txt((X(n) + X(c)) / 2 + 8, (Y(n) + Y(c)) / 2, c.elabel, { cls: 'sm', max: 8 }); }));
  P.forEach(n => { s += `<circle class="dg-box ${tone(n.tone)}" cx="${X(n)}" cy="${Y(n)}" r="${r}"/>` + txt(X(n), Y(n), n.v, { cls: 'b', max: 6 }); if (n.note) s += txt(X(n), Y(n) + r + 12, n.note, { cls: 'sm', max: 14 }); });
  return svg(30 + maxD * dy + r + 28, s, d.title, id);
}

function bits(d, id) {
  const rows = d.rows, len = Math.max(...rows.map(r => r.bits.replace(/\s/g, '').length)), lw = d.labelWidth ?? 96;
  const cw = Math.min(34, (W - lw - 16 - Math.floor(len / (d.group || 8)) * 6) / len), h = 32;
  let s = '', y = d.idx ? 24 : 8;
  rows.forEach(r => {
    const b = r.bits.replace(/\s/g, ''), hl = new Set(r.hl || []);
    s += txt(lw - 8, y + h / 2, r.label || '', { anchor: 'end', cls: 'b', max: Math.floor(lw / 7) });
    for (let i = 0; i < b.length; i++) {
      const x = lw + i * cw + Math.floor(i / (d.group || 8)) * 6 * (d.group === 0 ? 0 : 1);
      s += `<rect class="dg-box ${tone(hl.has(i) ? (r.hlTone || 'y') : r.tone || 'p')}" x="${x}" y="${y}" width="${cw - 2}" height="${h}" rx="4"/>` + txt(x + cw / 2 - 1, y + h / 2, b[i], { cls: 'b mono' });
      if (d.idx && r === rows[0]) s += txt(x + cw / 2 - 1, 14, b.length - 1 - i, { cls: 'sm mono' });
    }
    (r.marks || []).forEach(m => { const x1 = lw + m.i * cw + Math.floor(m.i / (d.group || 8)) * 6, x2 = lw + (m.i + m.len) * cw + Math.floor((m.i + m.len - 1) / (d.group || 8)) * 6 - 2; s += `<path class="dg-line" d="M${x1} ${y + h + 6}V${y + h + 11}H${x2}V${y + h + 6}"/>` + txt((x1 + x2) / 2, y + h + 25, m.t, { cls: 'sm', max: 40 }); });
    y += h + (r.marks && r.marks.length ? 44 : 14);
  });
  return svg(y + 4, s, d.title, id);
}

function gantt(d, id) {
  const rows = d.rows, tmax = Math.max(...rows.flatMap(r => r.segs.map(x => x.e))), lw = rows.some(r => r.label) ? 70 : 0, sc = (W - lw - 30) / tmax, h = 38;
  let s = '', y = 12;
  rows.forEach(r => {
    if (r.label) s += txt(lw - 8, y + h / 2, r.label, { anchor: 'end', cls: 'b', max: 10 });
    const ticks = new Set();
    r.segs.forEach((g, i) => {
      const x = lw + 10 + g.s * sc, w = (g.e - g.s) * sc;
      s += `<rect class="dg-box ${tone(g.tone || ['p', 'b', 'g', 'y', 'r', 'n'][i % 6])}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>` + txt(x + w / 2, y + h / 2, g.t, { cls: 'b', max: Math.max(2, Math.floor(w / 7)) });
      ticks.add(g.s); ticks.add(g.e);
    });
    [...ticks].sort((a, b) => a - b).forEach(t => { s += txt(lw + 10 + t * sc, y + h + 14, t, { cls: 'sm mono' }); });
    y += h + 30;
  });
  return svg(y, s, d.title, id);
}

function graph(d, id) {
  const H = d.h || 260, px = x => 30 + x * (W - 60) / 100, py = y => 28 + y * (H - 56) / 100, r = d.r || 21, by = {};
  d.nodes.forEach(n => by[n.id] = n);
  let s = '';
  (d.edges || []).forEach(e => {
    const a = by[e.a], b = by[e.b], dir = e.dir ?? d.directed;
    let x1 = px(a.x), y1 = py(a.y), x2 = px(b.x), y2 = py(b.y);
    if (e.a === e.b) { s += `<path class="dg-line ${e.cls || ''}" d="M${x1 - 10} ${y1 - r + 2}C${x1 - 30} ${y1 - r - 38},${x1 + 30} ${y1 - r - 38},${x1 + 10} ${y1 - r + 2}" marker-end="url(#${id})"/>`; if (e.label) s += txt(x1, y1 - r - 36, e.label, { cls: 'sm', max: 16 }); return; }
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, c = e.curve ? 26 * (e.curve > 0 ? 1 : -1) : 0, nx = -uy, ny = ux;
    const sx = x1 + ux * r + nx * (c ? 6 : 0), sy = y1 + uy * r + ny * (c ? 6 : 0), ex = x2 - ux * (r + (dir ? 3 : 0)) + nx * (c ? 6 : 0), ey = y2 - uy * (r + (dir ? 3 : 0)) + ny * (c ? 6 : 0);
    const mx = (x1 + x2) / 2 + nx * c * 1.6, my = (y1 + y2) / 2 + ny * c * 1.6;
    s += `<path class="dg-line ${e.cls || ''}" d="M${sx} ${sy}${c ? `Q${mx} ${my} ${ex} ${ey}` : `L${ex} ${ey}`}" ${dir ? `marker-end="url(#${id})"` : ''}/>`;
    if (e.label) s += `<rect class="dg-lbl" x="${(c ? (sx + 2 * mx + ex) / 4 : (x1 + x2) / 2) - 3 - e.label.length * 3}" y="${(c ? (sy + 2 * my + ey) / 4 : (y1 + y2) / 2) - 9}" width="${e.label.length * 6 + 6}" height="16" rx="4"/>` + txt(c ? (sx + 2 * mx + ex) / 4 : (x1 + x2) / 2, c ? (sy + 2 * my + ey) / 4 : (y1 + y2) / 2, e.label, { cls: 'sm', max: 30 });
  });
  d.nodes.forEach(n => { s += `<circle class="dg-box ${tone(n.tone)}" cx="${px(n.x)}" cy="${py(n.y)}" r="${r}"/>` + txt(px(n.x), py(n.y), n.t ?? n.id, { cls: 'b', max: 6 }); if (n.note) s += txt(px(n.x), py(n.y) + r + 13, n.note, { cls: 'sm', max: 18 }); });
  return svg(H, s, d.title, id);
}

function cycle(d, id) {
  const nodes = d.nodes.map(x => typeof x === 'string' ? { t: x } : x), n = nodes.length, cx = W / 2, cy = 135, rx = 215, ry = 92, bw = 124, bh = 40;
  const pts = nodes.map((_, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  let s = '';
  for (let i = 0; i < n; i++) {
    const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % n], a1 = -Math.PI / 2 + i * 2 * Math.PI / n, a2 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n, am = (a1 + a2) / 2;
    const mx = cx + (rx + 26) * Math.cos(am), my = cy + (ry + 26) * Math.sin(am);
    const sx = x1 + (mx - x1) * 0.38, sy = y1 + (my - y1) * 0.38, ex = x2 + (mx - x2) * 0.4, ey = y2 + (my - y2) * 0.4;
    s += `<path class="dg-line" d="M${sx} ${sy}Q${mx} ${my} ${ex} ${ey}" marker-end="url(#${id})"/>`;
  }
  nodes.forEach((nd, i) => { const [x, y] = pts[i]; s += box(x - bw / 2, y - bh / 2, bw, bh, nd.tone || ['p', 'b', 'g', 'y', 'r', 'n'][i % 6]) + txt(x, y, nd.t, { cls: 'b', max: 16 }); });
  if (d.center) s += txt(cx, cy, d.center, { cls: 'b', max: 22 });
  return svg(cy + ry + bh / 2 + 26, s, d.title, id);
}

function venn(d, id) {
  const k = d.sets.length, L = d.labels || {}, H = 250;
  const C = k === 2 ? [[240, 125, 'a'], [400, 125, 'b']] : [[260, 100, 'a'], [380, 100, 'b'], [320, 185, 'c']], r = k === 2 ? 100 : 82, cl = ['p', 'b', 'g'];
  let s = '';
  C.forEach(([x, y], i) => { s += `<circle class="dg-venn ${tone(cl[i])}" cx="${x}" cy="${y}" r="${r}"/>`; });
  C.forEach(([x, y], i) => { const o = k === 2 ? [-1, 1][i] : [[-1, -1], [1, -1], [0, 1]][i]; s += txt(k === 2 ? x + o * 70 : x + o[0] * 66, k === 2 ? 22 : y + (o[1] * (r + 14)), d.sets[i], { cls: 'b', max: 20 }); });
  const at = k === 2 ? { a: [195, 125], b: [445, 125], ab: [320, 125] } : { a: [225, 80], b: [415, 80], c: [320, 232], ab: [320, 70], ac: [262, 152], bc: [378, 152], abc: [320, 120] };
  Object.entries(L).forEach(([key, v]) => { if (at[key]) s += txt(at[key][0], at[key][1], v, { cls: 'sm', max: 12 }); });
  return svg(H + 20, s, d.title, id);
}

function seq(d, id) {
  const A = d.actors, n = A.length, gap = (W - 220) / (n - 1 || 1), xs = A.map((_, i) => n === 1 ? W / 2 : 110 + i * gap), step = d.step || 42;
  let s = '', y = 58;
  A.forEach((a, i) => { s += box(xs[i] - 52, 6, 104, 30, 'p') + txt(xs[i], 21, a, { cls: 'b', max: 14 }); });
  const H = y + d.msgs.length * step + 14;
  xs.forEach(x => { s += `<path class="dg-line dash" d="M${x} 38V${H - 6}"/>`; });
  d.msgs.forEach((m, i) => {
    const yy = y + i * step, x1 = xs[m.from], x2 = xs[m.to];
    s += `<path class="dg-line ${m.dashed ? 'dash' : ''}" d="M${x1} ${yy}L${x2 + (x2 > x1 ? -3 : 3)} ${yy}" marker-end="url(#${id})"/>` + txt((x1 + x2) / 2, yy - 11, m.t, { cls: 'sm b', max: 40 });
    if (m.note) s += txt(Math.max(x1, x2) + 12 > W - 150 ? Math.min(x1, x2) - 12 : Math.max(x1, x2) + 12, yy + 4, m.note, { cls: 'sm', anchor: Math.max(x1, x2) + 12 > W - 150 ? 'end' : 'start', max: 22 });
  });
  return svg(H, s, d.title, id);
}

function grid(d, id) {
  const R = d.rows, nr = R.length, nc = Math.max(...R.map(r => r.length)), lw = d.rowLabels ? 54 : 0, cw = Math.min(70, (W - lw - 30) / nc), h = d.h || 36, x0 = (W - lw - cw * nc) / 2 + lw, hl = new Map((d.hl || []).map(([r, c, t]) => [r + ',' + c, t || 'y'])), top = d.colLabels ? 22 : 6;
  let s = '';
  if (d.colLabels) d.colLabels.forEach((c, j) => s += txt(x0 + j * cw + cw / 2, 12, c, { cls: 'sm mono', max: 8 }));
  R.forEach((row, i) => {
    if (d.rowLabels) s += txt(x0 - 8, top + i * h + h / 2, d.rowLabels[i], { cls: 'sm mono', anchor: 'end', max: 8 });
    row.forEach((v, j) => { s += `<rect class="dg-box ${tone(hl.get(i + ',' + j) || d.tone || 'p')}" x="${x0 + j * cw}" y="${top + i * h}" width="${cw}" height="${h}"/>` + txt(x0 + j * cw + cw / 2, top + i * h + h / 2, v, { cls: 'b mono', max: Math.floor(cw / 7) }); });
  });
  return svg(top + nr * h + 10, s, d.title, id);
}

function plot(d, id) {
  const fn = { '1': n => 1, 'log n': n => Math.log2(n), 'n': n => n, 'n log n': n => n * Math.log2(n), 'n²': n => n * n, '2ⁿ': n => 2 ** n }, col = { '1': 'g', 'log n': 'b', 'n': 'p', 'n log n': 'y', 'n²': 'r', '2ⁿ': 'n' };
  const series = d.series || Object.keys(fn), x0 = 56, y0 = 220, pw = 400, ph = 190, ymax = 48, N = 10;
  let s = `<path class="dg-line" d="M${x0} ${y0}H${x0 + pw}M${x0} ${y0}V${y0 - ph}"/>` + txt(x0 + pw / 2, y0 + 30, 'input size n', { cls: 'sm' }) + txt(14, y0 - ph / 2, 'work', { cls: 'sm' });
  series.forEach((k, i) => {
    const pts = []; for (let n = 1; n <= N; n += 0.25) { const v = Math.min(fn[k](n), ymax * 1.1); pts.push(`${x0 + (n - 1) / (N - 1) * pw},${y0 - v / ymax * ph}`); }
    s += `<polyline class="dg-curve ${tone(col[k])}" points="${pts.join(' ')}"/>` + `<rect class="dg-box ${tone(col[k])}" x="${x0 + pw + 20}" y="${30 + i * 28}" width="14" height="14" rx="3"/>` + txt(x0 + pw + 42, 38 + i * 28, 'O(' + k + ')', { anchor: 'start', cls: 'b mono' });
  });
  return svg(y0 + 42, s, d.title, id);
}

function raw(d, id) { return svg(d.h || 200, d.body, d.title, id); }

const kinds = { flow, layers, memory, stack, queue, linked, tree, bits, gantt, graph, cycle, venn, seq, grid, plot, svg: raw };
export const diagramKinds = Object.keys(kinds);
export function diagram(d) {
  if (!kinds[d.kind]) throw Error('Unknown diagram kind: ' + d.kind);
  const id = 'dgm' + (++uid);
  return `<figure class="dg">${d.title ? `<div class="dg-title">${esc(d.title)}</div>` : ''}<div class="dg-scroll">${kinds[d.kind](JSON.parse(JSON.stringify(d)), id)}</div>${d.caption ? `<figcaption>${inline(d.caption)}</figcaption>` : ''}</figure>`;
}
// **bold**, `code` - escaped first, so notes cannot inject markup.
export function inline(t) {
  return esc(t).replace(/\*\*(.+?)\*\*(?!\*)/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
}
