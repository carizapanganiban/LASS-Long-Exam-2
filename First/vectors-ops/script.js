(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MIN_ROWS = 1, MAX_ROWS = 8;
const SYM = { add: '+', sub: '−', dot: '·', had: '⊙' };
const OPS = [['add', 'Addition', '+'], ['sub', 'Subtraction', '−'],
  ['dot', 'Multiplication', '· Dot product'], ['had', 'Multiplication', '⊙ Element-wise (Hadamard)']];
const fmt = n => { const r = Math.round(n * 1e8) / 1e8; return Object.is(r, -0) ? '0' : String(r); };
const paren = n => (n < 0 ? `(${fmt(n)})` : fmt(n));
const V = id => document.getElementById(id);

/* ---------- Views (switch ONLY via Home buttons / Back button) ---------- */
function showView(key) {
  document.body.dataset.view = key;
  $$('.view').forEach(v => (v.hidden = v.id !== 'view-' + key));
  $$('#sidebar li').forEach(li => {
    const on = li.dataset.mode === key;
    li.classList.toggle('on', on);
    on ? li.setAttribute('aria-current', 'page') : li.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
  $('#view-' + key).focus({ preventScroll: true });
}

/* ---------- Vector editor ---------- */
function setRows(host, n) {
  const cells = $('.cells', host), label = host.dataset.label || 'Vector';
  n = Math.max(MIN_ROWS, Math.min(MAX_ROWS, n));
  while (cells.children.length < n) {
    const i = document.createElement('input');
    i.className = 'cell'; i.type = 'text'; i.inputMode = 'decimal'; i.autocomplete = 'off';
    i.setAttribute('aria-label', `${label} row ${cells.children.length + 1}`);
    cells.append(i);
  }
  while (cells.children.length > n) cells.lastElementChild.remove();
}
function buildVec(host) {
  const label = host.dataset.label || '';
  const hasScalar = 'scalar' in host.dataset, hasNorm = 'norm' in host.dataset;
  host.innerHTML =
    (label ? `<h3 class="vlabel">${label}</h3>` : '') +
    `<div class="rows">Rows: <button type="button" class="rbtn" data-d="1" aria-label="Add a row${label ? ' to ' + label : ''}">+</button>` +
    `<button type="button" class="rbtn minus" data-d="-1" aria-label="Remove a row${label ? ' from ' + label : ''}">−</button></div>` +
    `<div class="vbody">${hasScalar ? '<label class="sc"><span>Scalar</span><input class="cell scalar" type="text" inputmode="decimal" autocomplete="off" aria-label="Scalar' + (label ? ' for ' + label : '') + '"></label>' : ''}` +
    `<div class="bracket"><div class="cells"></div></div></div>` +
    (hasNorm ? `<div class="normpill" aria-live="polite">(Norm of ${label})</div>` : '');
  setRows(host, 3);
  host.addEventListener('click', e => {
    const b = e.target.closest('.rbtn');
    if (b) setRows(host, $('.cells', host).children.length + Number(b.dataset.d));
  });
}
const fields = host => $$('.cells .cell', host).map(el => ({ el, raw: el.value.trim() }));
const scalarField = host => { const el = $('.scalar', host); return { el, raw: el.value.trim() }; };

/* ---------- Error modals (inputs are never touched, so Back preserves them) ---------- */
let lastFocus = null;
function openModal(kind) {
  lastFocus = document.activeElement;
  const m = V('modal-' + kind); m.hidden = false; $('[data-close]', m).focus();
  return { ok: false };
}
function closeModals() {
  $$('.modal').forEach(m => (m.hidden = true));
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

/* ---------- Validation ---------- */
function gate(list, lens) {
  list.forEach(f => f.el.classList.remove('bad'));
  if (list.every(f => f.raw === '')) return openModal('empty');
  if (lens && new Set(lens).size > 1) return openModal('unequal');
  const blanks = list.filter(f => f.raw === '');
  if (blanks.length) { blanks.forEach(f => f.el.classList.add('bad')); return openModal('empty'); }
  let bad = false;
  const nums = list.map(f => {
    const n = Number(f.raw.replace(',', '.'));
    if (!Number.isFinite(n)) { bad = true; f.el.classList.add('bad'); }
    return n;
  });
  if (bad) return { ok: false, msg: 'Numbers only, please (for example 3, -2.5 or 0.75). Highlighted cells need fixing.' };
  return { ok: true, nums };
}

/* ---------- Answer rendering ---------- */
const answerHTML = (inner) => `<div class="answer-inner">${inner}</div>`;
const bracketOf = arr => `<div class="bracket"><div class="cells">${arr.map(v => `<span class="pillout">${v}</span>`).join('')}</div></div>`;
function showVec(el, arr, steps, note) {
  el.innerHTML = answerHTML(bracketOf(arr.map(fmt)) + (steps ? `<div class="steps">${steps}</div>` : '') + (note ? `<div class="note">${note}</div>` : ''));
  el.scrollLeft = 0; pulse();
}
function showScalar(el, val, steps, note) {
  el.innerHTML = answerHTML(`<span class="pillout big">${val === null ? '' : fmt(val)}</span>` + (steps ? `<div class="steps">${steps}</div>` : '') + (note ? `<div class="note">${note}</div>` : ''));
  el.scrollLeft = 0; if (val !== null) pulse();
}
const showMsg = (el, msg) => { el.innerHTML = answerHTML(`<div class="note warn">${msg}</div>`); };
function resetAnswer(el) { el.dataset.kind === 'vec' ? showVec(el, ['', '', ''].map(() => ''), '') : showScalar(el, null, ''); }
const render = (el, r) => (r.vec ? showVec(el, r.vec, r.steps) : showScalar(el, r.val, r.steps));
const fail = (el, g) => { if (g.msg) showMsg(el, g.msg); };

/* ---------- Math ---------- */
function combine(op, A, B, na = 'A', nb = 'B') {
  if (op === 'add') return { vec: A.map((x, i) => x + B[i]), steps: `${na} + ${nb}, entry by entry` };
  if (op === 'sub') return { vec: A.map((x, i) => x - B[i]), steps: `${na} − ${nb}, entry by entry` };
  if (op === 'had') return { vec: A.map((x, i) => x * B[i]), steps: `${na} ⊙ ${nb}: element-wise (Hadamard) product` };
  const v = A.reduce((t, x, i) => t + x * B[i], 0);
  return { val: v, steps: A.map((x, i) => `${paren(x)}×${paren(B[i])}`).join(' + ') + ` = ${fmt(v)} (dot product gives one number)` };
}
function norm(arr) { const s = arr.reduce((t, x) => t + x * x, 0); return { s, n: Math.sqrt(s) }; }
const normSteps = arr => { const { s, n } = norm(arr); return `√(${arr.map(x => paren(x) + '²').join(' + ')}) = √${fmt(s)} = ${fmt(n)}`; };
const dimNote = lens => (lens.some(l => l !== 3)
  ? 'Note: the formula shown is the 3-D case (x, y, z). Vectors with a different number of entries use the general Euclidean norm √(v₁² + … + vₙ²).' : '');
function evalExpr(nums, ops) { // × is done before + and −
  const n = [nums[0]], o = [];
  ops.forEach((op, i) => { if (op === '×') n[n.length - 1] *= nums[i + 1]; else { o.push(op); n.push(nums[i + 1]); } });
  return o.reduce((r, op, i) => (op === '+' ? r + n[i + 1] : r - n[i + 1]), n[0]);
}

/* ---------- Mode runners ---------- */
const RUN = {
  basic() {
    const a = fields(V('basic-a')), b = fields(V('basic-b')), ans = V('basic-ans');
    const g = gate([...a, ...b], [a.length, b.length]); if (!g.ok) return fail(ans, g);
    render(ans, combine($('input[name=op-basic]:checked').value, g.nums.slice(0, a.length), g.nums.slice(a.length)));
  },
  scalar() {
    const s = scalarField(V('sc-v')), v = fields(V('sc-v')), ans = V('sc-ans');
    const g = gate([s, ...v]); if (!g.ok) return fail(ans, g);
    const k = g.nums[0];
    showVec(ans, g.nums.slice(1).map(x => k * x), `${fmt(k)} × each entry`);
  },
  scalarops() {
    const sa = scalarField(V('so-a')), a = fields(V('so-a')), sb = scalarField(V('so-b')), b = fields(V('so-b')), ans = V('so-ans');
    const g = gate([sa, ...a, sb, ...b], [a.length, b.length]); if (!g.ok) return fail(ans, g);
    const ka = g.nums[0], A = g.nums.slice(1, 1 + a.length).map(x => ka * x);
    const kb = g.nums[1 + a.length], B = g.nums.slice(2 + a.length).map(x => kb * x);
    render(ans, combine($('input[name=op-scalarops]:checked').value, A, B, `${fmt(ka)}A`, `${fmt(kb)}B`));
  },
  norm() {
    const f = fields(V('n-v')), ans = V('n-ans');
    const g = gate(f); if (!g.ok) return fail(ans, g);
    showScalar(ans, norm(g.nums).n, normSteps(g.nums), dimNote([f.length]));
  },
  normops() {
    const count = Number(V('vcount').textContent);
    const hosts = ['no-a', 'no-b', 'no-c'].slice(0, count).map(V), ans = V('no-ans');
    const fs = hosts.map(fields), g = gate(fs.flat()); if (!g.ok) return fail(ans, g);
    let at = 0; const vecs = fs.map(f => g.nums.slice(at, (at += f.length)));
    const norms = vecs.map(v => norm(v).n);
    hosts.forEach((h, i) => { $('.normpill', h).textContent = `‖${'ABC'[i]}‖ = ${fmt(norms[i])}`; });
    const ops = [V('nop1').value, V('nop2').value].slice(0, count - 1);
    const result = evalExpr(norms, ops);
    const expr = norms.map((n, i) => fmt(n) + (ops[i] ? ` ${ops[i]} ` : '')).join('');
    const names = norms.map((_, i) => `‖${'ABC'[i]}‖` + (ops[i] ? ` ${ops[i]} ` : '')).join('');
    showScalar(ans, result, `${names} = ${expr} = ${fmt(result)}` + (ops.includes('×') ? ' (× before + / −)' : ''), dimNote(fs.map(f => f.length)));
  }
};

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

/* ---------- Init ---------- */
function init() {
  $$('[data-vec]').forEach(buildVec);
  $$('.opbar').forEach(bar => {
    const name = bar.dataset.name;
    bar.insertAdjacentHTML('beforeend', OPS.map(([v, t, s], i) =>
      `<label><input type="radio" name="op-${name}" value="${v}"${i ? '' : ' checked'}><span>${t} (${s})</span></label>`).join(''));
    bar.addEventListener('change', () => { V(name + '-sym').textContent = SYM[$('input:checked', bar).value]; });
  });
  $$('.answer').forEach(resetAnswer);
  $$('[data-home]').forEach(b => (b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 18v-3a4 4 0 0 0-4-4H5"/><path d="M9 6l-4 5 4 5"/></svg>'));
  $$('[data-go]').forEach(b => b.addEventListener('click', () => showView(b.dataset.go)));
  $$('[data-home]').forEach(b => b.addEventListener('click', () => showView('home')));
  $$('[data-calc]').forEach(b => b.addEventListener('click', () => RUN[b.dataset.calc]()));
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('cell')) $('[data-calc]', e.target.closest('.view')).click();
    if (e.key === 'Escape') closeModals();
    if (e.key === 'Tab' && $('.modal:not([hidden])')) { e.preventDefault(); $('.modal:not([hidden]) [data-close]').focus(); }
  });
  $$('[data-close]').forEach(b => b.addEventListener('click', closeModals));
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));
  const setCount = n => { n = Math.max(2, Math.min(3, n)); V('vcount').textContent = n; V('view-normops').classList.toggle('two', n === 2); };
  V('vup').addEventListener('click', () => setCount(Number(V('vcount').textContent) + 1));
  V('vdown').addEventListener('click', () => setCount(Number(V('vcount').textContent) - 1));
  buildDecor(); showView('home');
}
document.addEventListener('DOMContentLoaded', init);
})();
