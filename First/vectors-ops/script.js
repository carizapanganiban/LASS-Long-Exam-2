(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MIN_ROWS = 1, MAX_ROWS = 8, MAX_VECS = 6, NAMES = 'ABCDEF';
const V = id => document.getElementById(id);
const SYM = { add: '+', sub: '−', dot: '·' };
const OPT_OPS = [['add', '+ Add'], ['sub', '− Subtract'], ['dot', '· Dot product']];
const OPT_NOPS = ['+', '−', '×'];
const fmt = n => { const r = Math.round(n * 1e8) / 1e8; return Object.is(r, -0) ? '0' : String(r); };
const paren = n => (n < 0 ? `(${fmt(n)})` : fmt(n));
const cellText = v => (v === '' ? '' : fmt(v));

/* Each page opens ONE mode, chosen by the URL hash: calculator.html#basic, #scalar, #scalarops, #norm, #normops */
const MODES = {
  basic:     { title: 'Basic Operations', min: 2, start: 2, gap: 'ops', equal: true, kind: 'vec',
               legend: '· Dot product multiplies matching entries, then adds them into one number. · is done before + and −. All vectors need the same number of rows.' },
  scalar:    { title: 'Scalar Multiplication', min: 1, start: 1, scalar: true, kind: 'vec',
               legend: 'Each vector has its own scalar. Press the Vectors arrows to scale more vectors at once.' },
  scalarops: { title: 'Scalar Multiplication with Basic Operations', min: 2, start: 2, scalar: true, gap: 'ops', equal: true, kind: 'vec',
               legend: 'Each scalar multiplies its vector first. · is done before + and −. All vectors need the same number of rows.' },
  norm:      { title: 'Vector Norms', min: 1, start: 1, formula: true, kind: 'scalar',
               legend: 'Add vectors to get several norms at once.' },
  normops:   { title: 'Vector Norms with Basic Operations', min: 2, start: 3, norm: true, gap: 'nops', formula: true, kind: 'scalar',
               legend: '× is done before + and −. These vectors may have different numbers of rows.' }
};
const key = MODES[location.hash.slice(1)] ? location.hash.slice(1) : 'basic';
const M = MODES[key];
const hosts = [], gaps = [];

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
const lastPick = {};
const FALLBACK = { unequal: [{ message: 'Both vectors must have an equal number of element!' }], empty: [{ message: 'There was no input!' }] };
function pickVariant(kind) {
  const list = ((window.ERROR_VARIANTS || {})[kind] || []).length ? window.ERROR_VARIANTS[kind] : FALLBACK[kind];
  let i; do { i = Math.floor(Math.random() * list.length); } while (list.length > 1 && i === lastPick[kind]);
  lastPick[kind] = i; return list[i];
}
function mediaEl(v) {
  if (!v.media) return null;
  const isVideo = /\.(mp4|webm|ogg)$/i.test(v.media);
  const el = document.createElement(isVideo ? 'video' : 'img');
  el.src = v.media;
  if (isVideo) { el.autoplay = el.loop = el.muted = true; el.playsInline = true; el.play && el.play().catch(() => {}); }
  else { el.alt = v.alt || ''; el.onerror = () => el.remove(); }
  return el;
}
function openModal(kind) {
  lastFocus = document.activeElement;
  const v = pickVariant(kind), m = V('modal-' + kind);
  $('.m-title', m).textContent = v.title || 'Error!';
  $('.m-oops', m).textContent = v.oops || 'Ooops Ooops Ooops!';
  $('.m-msg', m).textContent = v.message || '';
  $('.m-sub', m).textContent = v.sub || '';
  const slot = $('.m-media', m), el = mediaEl(v);
  slot.replaceChildren(...(el ? [el] : []));
  m.hidden = false; $('[data-close]', m).focus();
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
const bracketOf = arr => `<div class="bracket"><div class="cells">${arr.map(v => `<span class="pillout">${cellText(v)}</span>`).join('')}</div></div>`;
const itemHTML = it => `<div class="ans-item">${it.label ? `<div class="ans-label">${it.label}</div>` : ''}` +
  (it.vec ? bracketOf(it.vec) : `<span class="pillout big">${it.val == null ? '' : fmt(it.val)}</span>`) +
  (it.steps ? `<div class="steps">${it.steps}</div>` : '') + `</div>`;
function showItems(el, items, note, quiet) {
  el.innerHTML = `<div class="answer-inner"><div class="ans-row">${items.map(itemHTML).join('')}</div>${note ? `<div class="note">${note}</div>` : ''}</div>`;
  el.scrollLeft = 0; if (!quiet && window.pulse) window.pulse();
}
const showMsg = (el, msg) => { el.innerHTML = `<div class="answer-inner"><div class="note warn">${msg}</div></div>`; };
const resetAnswer = () => showItems(V('answer'), [M.kind === 'vec' ? { vec: ['', '', ''] } : { val: null }], '', true);
const fail = (el, g) => { if (g.msg) showMsg(el, g.msg); };

/* ---------- Math ---------- */
function combine(op, A, B, na = 'A', nb = 'B') {
  if (op === 'add') return { vec: A.map((x, i) => x + B[i]), steps: `${na} + ${nb}, entry by entry` };
  if (op === 'sub') return { vec: A.map((x, i) => x - B[i]), steps: `${na} − ${nb}, entry by entry` };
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

/* Chain of vectors/numbers: · first, then + and −, left to right */
function apply(op, X, Y) {
  if (!!X.vec !== !!Y.vec) throw new Error('A dot product gives one number, so it can’t be combined with a vector in the same chain. Keep + / − between items of the same kind.');
  if (X.vec) return combine(op, X.vec, Y.vec, X.name, Y.name);
  const a = X.val, b = Y.val, val = op === 'add' ? a + b : op === 'sub' ? a - b : a * b;
  return { val, steps: `${fmt(a)} ${SYM[op]} ${fmt(b)} = ${fmt(val)}` };
}
function evalChain(items, ops) {
  try {
    const st = [items[0]], rest = [];
    ops.forEach((op, i) => {
      const nx = items[i + 1];
      if (op === 'dot') { const p = st[st.length - 1], r = apply(op, p, nx); r.name = `(${p.name} ${SYM[op]} ${nx.name})`; st[st.length - 1] = r; }
      else { rest.push(op); st.push(nx); }
    });
    let acc = st[0];
    rest.forEach((op, i) => { const nx = st[i + 1], r = apply(op, acc, nx); r.name = `(${acc.name} ${SYM[op]} ${nx.name})`; acc = r; });
    if (items.length > 2) acc.steps = items.map((it, i) => it.name + (ops[i] ? ` ${SYM[ops[i]]} ` : '')).join('') + '  (· first, then + and −)';
    return acc;
  } catch (e) { return { error: e.message }; }
}

/* ---------- Vectors stepper & layout ---------- */
function addVector() {
  const i = hosts.length, h = document.createElement('div');
  h.dataset.vec = ''; h.dataset.label = 'Vector ' + NAMES[i];
  if (M.scalar) h.dataset.scalar = ''; if (M.norm) h.dataset.norm = '';
  buildVec(h); hosts.push(h);
  if (M.gap && i > 0) {
    const s = document.createElement('select');
    s.className = 'pill-select' + (M.gap === 'ops' ? ' wide' : '');
    s.setAttribute('aria-label', `Operation between Vector ${NAMES[i - 1]} and Vector ${NAMES[i]}`);
    s.innerHTML = M.gap === 'ops' ? OPT_OPS.map(([v, t]) => `<option value="${v}">${t}</option>`).join('') : OPT_NOPS.map(o => `<option>${o}</option>`).join('');
    if (M.gap === 'nops' && i === 2) s.value = '×';
    gaps.push(s);
  }
}
function layout() {
  const nodes = [];
  hosts.forEach((h, i) => { if (i && gaps[i - 1]) nodes.push(gaps[i - 1]); nodes.push(h); });
  nodes.push(eqEl, ansWrap); V('workspace').replaceChildren(...nodes); // moving nodes keeps typed values
  V('vcount').textContent = hosts.length;
  V('vup').disabled = hosts.length >= MAX_VECS; V('vdown').disabled = hosts.length <= M.min;
}
function setCount(n) {
  n = Math.max(M.min, Math.min(MAX_VECS, n));
  while (hosts.length < n) addVector();
  while (hosts.length > n) { hosts.pop(); if (gaps.length > Math.max(0, hosts.length - 1)) gaps.pop(); }
  layout(); resetAnswer();
}

/* ---------- Calculate ---------- */
function run() {
  const ans = V('answer');
  const fs = hosts.map(fields), ss = M.scalar ? hosts.map(scalarField) : [];
  const list = []; hosts.forEach((_, i) => { if (M.scalar) list.push(ss[i]); list.push(...fs[i]); });
  const g = gate(list, M.equal ? fs.map(f => f.length) : null);
  if (!g.ok) return fail(ans, g);
  let at = 0;
  const data = hosts.map((_, i) => { const k = M.scalar ? g.nums[at++] : 1; const v = g.nums.slice(at, at + fs[i].length); at += fs[i].length; return { k, v }; });
  const nm = i => 'Vector ' + NAMES[i];
  if (key === 'scalar') return showItems(ans, data.map((d, i) => ({ label: nm(i), vec: d.v.map(x => d.k * x), steps: `${fmt(d.k)} × each entry` })));
  if (key === 'norm') return showItems(ans, data.map((d, i) => ({ label: nm(i), val: norm(d.v).n, steps: normSteps(d.v) })), dimNote(data.map(d => d.v.length)));
  if (key === 'normops') {
    const norms = data.map(d => norm(d.v).n), ops = gaps.map(s => s.value);
    hosts.forEach((h, i) => { $('.normpill', h).textContent = `‖${NAMES[i]}‖ = ${fmt(norms[i])}`; });
    const result = evalExpr(norms, ops);
    const names = norms.map((_, i) => `‖${NAMES[i]}‖` + (ops[i] ? ` ${ops[i]} ` : '')).join('');
    const expr = norms.map((n, i) => fmt(n) + (ops[i] ? ` ${ops[i]} ` : '')).join('');
    return showItems(ans, [{ val: result, steps: `${names} = ${expr} = ${fmt(result)}` + (ops.includes('×') ? ' (× before + / −)' : '') }], dimNote(data.map(d => d.v.length)));
  }
  // basic & scalarops
  const items = data.map((d, i) => ({ name: key === 'scalarops' ? `${fmt(d.k)}${NAMES[i]}` : NAMES[i], vec: d.v.map(x => d.k * x) }));
  const r = evalChain(items, gaps.map(s => s.value));
  if (r.error) return showMsg(ans, r.error);
  showItems(ans, [r]);
}

/* ---------- Init ---------- */
let eqEl, ansWrap;
function init() {
  eqEl = $('#workspace .eq'); ansWrap = $('#workspace .answer-wrap');
  document.title = M.title + ' | Vectors Operations';
  V('modeTitle').textContent = M.title; V('formula').hidden = !M.formula; V('legend').textContent = M.legend;
  $$('#sidebar li').forEach(li => { const on = li.dataset.mode === key; li.classList.toggle('on', on); if (on) li.setAttribute('aria-current', 'page'); });
  V('homeBtn').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 18v-3a4 4 0 0 0-4-4H5"/><path d="M9 6l-4 5 4 5"/></svg>';
  // Home/Back: closes this tab (returns to the home tab); if the browser refuses, go to index.html
  V('homeBtn').addEventListener('click', () => { window.close(); setTimeout(() => { location.href = 'index.html'; }, 200); });
  V('calc').addEventListener('click', run);
  V('vup').addEventListener('click', () => setCount(hosts.length + 1));
  V('vdown').addEventListener('click', () => setCount(hosts.length - 1));
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('cell')) run();
    if (e.key === 'Escape') closeModals();
    if (e.key === 'Tab' && $('.modal:not([hidden])')) { e.preventDefault(); $('.modal:not([hidden]) [data-close]').focus(); }
  });
  $$('[data-close]').forEach(b => b.addEventListener('click', closeModals));
  $$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));
  addEventListener('hashchange', () => location.reload());
  setCount(M.start); V('view').focus({ preventScroll: true });
}
document.addEventListener('DOMContentLoaded', init);
})();
