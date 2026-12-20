import { $, esc } from '../lib/util.js';
import { icon } from './icons.js';

export const root = () => $('#app');
export function toast(msg, ms = 3800) {
  const t = $('#toast'), d = document.createElement('div'); d.textContent = msg; t.appendChild(d);
  setTimeout(() => d.remove(), ms);
}
export function modal(inner, { onClose } = {}) {
  const d = $('#dlg'); d.innerHTML = inner; if (!d.open) d.showModal();
  d.onclose = () => { d.innerHTML = ''; onClose && onClose(); };
  return d;
}
export const closeModal = () => { const d = $('#dlg'); if (d.open) d.close(); };
export function confirmBox({ title, body, ok = 'Confirm', danger = false, cancel = 'Cancel' }) {
  return new Promise(res => {
    const d = modal(`<h2>${esc(title)}</h2><p>${body}</p><div class="row" style="justify-content:flex-end;margin-top:18px"><button data-r="0">${esc(cancel)}</button><button class="${danger ? 'dangerfill' : 'primary'}" data-r="1">${esc(ok)}</button></div>`);
    let done = false;
    d.onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; done = true; res(b.dataset.r === '1'); d.close(); };
    d.addEventListener('close', () => { if (!done) res(false); }, { once: true });
  });
}
export const bar = (p, c) => `<div class="bar" ${c ? `style="--c:${c}"` : ''}><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
export const ring = (p, c = '#7c3aed') => `<div class="ring" style="--p:${p};--c:${c}"><span>${p}%</span></div>`;
export const chip = (t, kind = '', ic) => `<span class="chip ${kind}">${ic ? icon(ic) : ''}${t}</span>`;
export const empty = (ic, title, text, action = '') => `<div class="card empty">${icon(ic)}<h3>${title}</h3><p>${text}</p>${action}</div>`;
export const tile = (ic, big, small, c = '#7c3aed') => `<div class="tile"><div class="ico" style="--c:${c}">${icon(ic)}</div><div><b>${big}</b><small>${small}</small></div></div>`;

// ---- lightweight SVG charts (no external libs)
export function lineChart(points, { min = 0, max = 300, w = 560, h = 220, color = '#7c3aed', label = v => v, ref } = {}) {
  if (!points.length) return '';
  const L = 38, R = 14, T = 16, B = 28, W = w - L - R, H = h - T - B;
  const x = i => L + (points.length === 1 ? W / 2 : i * W / (points.length - 1)), y = v => T + H - (v - min) / (max - min || 1) * H;
  const ticks = [0, .25, .5, .75, 1].map(f => min + f * (max - min));
  let s = ticks.map(v => `<path d="M${L} ${y(v)}H${w - R}" stroke="var(--stroke)" stroke-width="1"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`).join('');
  if (ref != null) s += `<path d="M${L} ${y(ref)}H${w - R}" stroke="#e0486f" stroke-dasharray="5 4" stroke-width="1.5"/><text x="${w - R}" y="${y(ref) - 5}" text-anchor="end" fill="#e0486f">target ${ref}</text>`;
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${x(i)} ${y(p.v)}`).join('');
  s += `<path d="${d}L${x(points.length - 1)} ${y(min)}L${x(0)} ${y(min)}Z" fill="${color}" opacity=".12"/><path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += points.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="5" fill="var(--solid)" stroke="${color}" stroke-width="3"/><text class="tt" x="${x(i)}" y="${y(p.v) - 11}" text-anchor="middle">${label(p.v)}</text><text x="${x(i)}" y="${h - 8}" text-anchor="middle">${esc(p.l || '')}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="Line chart">${s}</svg>`;
}
export function barChart(items, { max = 100, h = 26, unit = '%' } = {}) {
  return `<div class="stack" style="--gap:8px">${items.map(it => `<div><div class="between small" style="margin-bottom:3px"><span>${esc(it.l)}</span><b style="color:var(--ink)">${it.v == null ? '—' : it.v + unit}</b></div><div class="bar" style="--c:${it.c || '#7c3aed'};height:${h / 3}px"><i style="width:${it.v == null ? 0 : Math.min(100, it.v / max * 100)}%"></i></div></div>`).join('')}</div>`;
}
export function radar(items, { size = 380, color = '#7c3aed' } = {}) {
  const n = items.length; if (n < 3) return '';
  const c = size / 2, R = size / 2 - 78, pt = (i, f) => [c + R * f * Math.sin(i * 2 * Math.PI / n), c - R * f * Math.cos(i * 2 * Math.PI / n)];
  let s = [.25, .5, .75, 1].map(f => `<polygon points="${items.map((_, i) => pt(i, f).join(',')).join(' ')}" fill="none" stroke="var(--stroke)"/>`).join('');
  s += items.map((_, i) => `<path d="M${c} ${c}L${pt(i, 1).join(' ')}" stroke="var(--stroke)"/>`).join('');
  s += `<polygon points="${items.map((it, i) => pt(i, (it.v || 0) / 100).join(',')).join(' ')}" fill="${color}" fill-opacity=".22" stroke="${color}" stroke-width="2.5"/>`;
  s += items.map((it, i) => { const [x, y] = pt(i, 1.16); return `<circle cx="${pt(i, (it.v || 0) / 100)[0]}" cy="${pt(i, (it.v || 0) / 100)[1]}" r="4" fill="${color}"/><text x="${x}" y="${y}" text-anchor="${x < c - 4 ? 'end' : x > c + 4 ? 'start' : 'middle'}" class="tt">${esc(it.l)}</text><text x="${x}" y="${y + 12}" text-anchor="${x < c - 4 ? 'end' : x > c + 4 ? 'start' : 'middle'}">${it.v == null ? '—' : it.v + '%'}</text>`; }).join('');
  return `<svg class="chart" viewBox="0 0 ${size} ${size}" role="img" aria-label="Radar chart" style="max-width:420px;margin:auto">${s}</svg>`;
}
export function stackBar(parts) { const t = parts.reduce((a, p) => a + p.v, 0) || 1; return `<div style="display:flex;height:16px;border-radius:99px;overflow:hidden;background:var(--stroke)">${parts.map(p => `<i title="${esc(p.l)}: ${p.v}" style="width:${p.v / t * 100}%;background:${p.c}"></i>`).join('')}</div><div class="legend" style="margin-top:8px">${parts.map(p => `<span><i style="background:${p.c}"></i>${esc(p.l)} ${p.v}</span>`).join('')}</div>`; }
