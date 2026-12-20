(() => {
'use strict';
const V = id => document.getElementById(id);
/* ---------- Decorations (outer margins only, pointer-events:none) ---------- */
const SVG = {
  cursor: '<svg viewBox="0 0 24 24"><path d="M4 3l14 8-6 2 4 7-3 1.5-4-7-5 4z"/></svg>',
  floppy: '<svg viewBox="0 0 24 24"><path d="M3 3h15l3 3v15H3z"/><path d="M7 3v6h9V3M7 21v-7h10v7"/></svg>',
  win: '<svg viewBox="0 0 30 22"><rect x="1" y="1" width="28" height="20" rx="2"/><path d="M1 6h28M5 3.5h2M9 3.5h2"/></svg>'
};
const DECOR = [ // cls, content, css position, size, depth, delay
  ['g', '∑', 'right:16px;top:14%', 34, 1, 0], ['g', '‖v‖', 'right:12px;top:27%', 18, 1.4, 1],
  ['g', '×', 'right:26px;top:40%', 38, .8, 2], ['g', '[ ]', 'right:14px;top:54%', 26, 1.2, 3],
  ['g', SVG.cursor, 'right:24px;top:67%', 28, 1.5, 1], ['g', '0101', 'right:10px;top:80%', 15, 1, 2],
  ['b', SVG.win, 'left:34%;bottom:8px', 32, .9, 1], ['b', '1 0 1 1', 'right:34%;bottom:12px', 15, 1.1, 3],
  ['b', '▪ ▫ ▪', 'left:58%;bottom:10px', 16, 1.3, 0],
  ['sb', '√', 'left:28px;bottom:7%', 34, 1, 0], ['sb', SVG.floppy, 'left:118px;bottom:15%', 30, 1.3, 2],
  ['sb', '⁝⁝', 'left:54px;bottom:24%', 20, .8, 1]
];
function buildDecor() {
  const layer = V('decor');
  DECOR.forEach(([cls, html, pos, s, z, dl]) => {
    const d = document.createElement('div');
    d.className = 'd ' + cls; d.style.cssText = `${pos};--s:${s}px;--z:${z};--dl:-${dl}s`;
    d.innerHTML = `<span>${html}</span>`; layer.append(d);
  });
  addEventListener('pointermove', e => {
    layer.style.setProperty('--mx', (e.clientX / innerWidth - .5) * 2);
    layer.style.setProperty('--my', (e.clientY / innerHeight - .5) * 2);
  }, { passive: true });
  const btn = V('decorToggle');
  const apply = on => { document.body.classList.toggle('no-decor', !on); btn.textContent = 'Doodles: ' + (on ? 'on' : 'off'); btn.setAttribute('aria-pressed', on); };
  let on = true; try { on = localStorage.getItem('doodles') !== 'off'; } catch (_) {}
  apply(on);
  btn.addEventListener('click', () => { on = !on; apply(on); try { localStorage.setItem('doodles', on ? 'on' : 'off'); } catch (_) {} });
}
let pulseT; function pulse() { document.body.classList.add('pulse'); clearTimeout(pulseT); pulseT = setTimeout(() => document.body.classList.remove('pulse'), 700); }

window.pulse = pulse;
document.addEventListener('DOMContentLoaded', buildDecor);
})();
