// Small helpers: DOM, icons, dialogs, messages.
import { clean } from './lock.js';
import { ICONS } from './icons.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const pick = l => { const a = clean(l); return a[Math.floor(Math.random() * a.length)]; };
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** something lies on top of a scrolling page: a finger or the mouse wheel on it moves that page, as if it were not there */
export function pull(top, scr) {
  let y = 0, v = 0, t = 0, id = 0, goal = null; const own = () => top.scrollHeight > top.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(top).overflowY), stop = () => { cancelAnimationFrame(id); goal = null; }, ON = { passive: true };
  scr.addEventListener('touchstart', stop, ON); scr.addEventListener('wheel', stop, ON);
  top.addEventListener('wheel', e => { if (own() || e.ctrlKey) return; const d = e.deltaY * (e.deltaMode === 1 ? 34 : 1), run = goal !== null; if (!run) cancelAnimationFrame(id); goal = clamp((run ? goal : scr.scrollTop) + d, 0, scr.scrollHeight - scr.clientHeight); if (run) return; const f = () => { if (goal === null) return; const r = goal - scr.scrollTop; if (Math.abs(r) < 1.2) { scr.scrollTop = goal; goal = null; return; } scr.scrollTop += Math.abs(r) < 5 ? Math.sign(r) * 1.2 : r * .24; id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); }, ON);
  top.addEventListener('touchstart', e => { stop(); y = e.touches[0].clientY; t = e.timeStamp; v = 0; }, ON);
  top.addEventListener('touchmove', e => { if (own()) return; const n = e.touches[0].clientY, d = y - n, dt = Math.max(1, e.timeStamp - t); scr.scrollTop += d; v = v * .3 + d / dt * .7; y = n; t = e.timeStamp; }, ON);
  top.addEventListener('touchend', e => { if (own() || e.timeStamp - t > 70 || Math.abs(v) < .06) return; let l = performance.now(); const f = n => { const dt = Math.min(40, Math.max(0, n - l)); l = n; scr.scrollTop += v * dt; v *= Math.pow(.9975, dt); if (Math.abs(v) > .04) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); }, ON);
}
/** the mouse can grab things, like a finger: the road ([data-grab]) and every row that goes on at the side. let go and it glides on */
export function grabs() {
  let g = null, id = 0; const over = e => { for (let q = e; q && q !== document.body; q = q.parentElement) { if (q.dataset.grab !== undefined && q.scrollHeight > q.clientHeight + 4 && getComputedStyle(q).overflowY !== 'visible') return [q, 'scrollTop', 'clientY']; if (q.scrollWidth > q.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(q).overflowX)) return [q, 'scrollLeft', 'clientX']; } return null; }, stop = () => { cancelAnimationFrame(id); id = 0; }, end = e => { if (!g) return; const { q, k, v, t, on } = g; g = null; if (!on) return; document.body.classList.remove('grb'); addEventListener('click', c => { c.stopPropagation(); c.preventDefault(); }, { capture: true, once: true, signal: AbortSignal.timeout(60) }); if (!e || e.timeStamp - t > 70 || Math.abs(v) < .05 || calm()) return; let s = v, l = performance.now(), at = q[k]; const f = n => { const dt = Math.min(40, n - l); l = n; at += s * dt; q[k] = at; s *= Math.pow(.9968, dt); if (Math.abs(s) > .03 && Math.abs(q[k] - at) < 3) id = requestAnimationFrame(f); }; id = requestAnimationFrame(f); };
  addEventListener('pointerdown', e => { stop(); if (e.pointerType !== 'mouse' || e.button || !e.target.closest || e.target.closest('input,textarea,select,.board,canvas,[draggable=true]')) return; const o = over(e.target); if (o) g = { q: o[0], k: o[1], c: o[2], a: e[o[2]], s: o[0][o[1]], l: e[o[2]], t: e.timeStamp, v: 0, on: false }; }, true);
  addEventListener('pointermove', e => { if (!g || e.pointerType !== 'mouse') return; if (!(e.buttons & 1)) return end(); const p = e[g.c], d = p - g.a; if (!g.on) { if (Math.abs(d) < 6) return; g.on = true; g.a = p; g.s = g.q[g.k]; document.body.classList.add('grb'); g.q.dispatchEvent(new Event('grab', { bubbles: true })); } const dt = Math.max(1, e.timeStamp - g.t); g.q[g.k] = g.s - (p - g.a); g.v = g.v * .6 + (g.l - p) / dt * .4; g.l = p; g.t = e.timeStamp; }, true);
  addEventListener('pointerup', end, true); addEventListener('blur', () => end()); addEventListener('wheel', stop, { passive: true });
  let wt = 0, wq = null; /* the wheel moves a row sideways when one starts to turn it there. somebody who scrolls down the page and only passes by is not held up, and at the end of the row the page goes on */
  addEventListener('wheel', e => { const t = e.timeStamp, fresh = t - wt > 260; wt = t; if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; if (fresh) { const o = e.target.closest && !e.target.closest('input,textarea,select,.board,canvas') ? over(e.target) : null; wq = o && o[1] === 'scrollLeft' ? o[0] : null; } if (!wq || !wq.isConnected) return; const d = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? wq.clientWidth : 1), max = wq.scrollWidth - wq.clientWidth; if (d > 0 ? wq.scrollLeft >= max - 1 : wq.scrollLeft <= 0) { if (fresh) wq = null; else e.preventDefault(); return; } e.preventDefault(); wq.scrollLeft += d; }, { passive: false }); addEventListener('dragstart', e => { if (g) e.preventDefault(); }, true);
}
export const plural = (n, w, many) => `${n} ${n === 1 ? w : many || w + 's'}`;

/** one click listener per element, always with the newest actions: buttons carry data-do="name" and optional data-x */
const MAPS = new WeakMap(), SEGS = new WeakMap();
export function clicks(root, map) {
  const had = MAPS.has(root); MAPS.set(root, map); if (had) return;
  root.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b || !root.contains(b) || b.disabled) return; const f = MAPS.get(root)[b.dataset.do]; if (f) { e.preventDefault(); f(b.dataset.x, b, e); } });
}
/** a new view moves into the same element: forget the actions of the old one */
export function forget(root) { if (MAPS.has(root)) MAPS.set(root, {}); if (SEGS.has(root)) SEGS.set(root, null); }

let toastT, toastAt = 0;
export function toast(text, mood = '') {
  let t = $('#toast'); if (!t) { t = el('<div id="toast" role="status" aria-live="polite"></div>'); document.body.append(t); }
  t.textContent = text; t.className = 'on ' + mood; toastAt = performance.now(); clearTimeout(toastT); toastT = setTimeout(() => { t.className = ''; }, 3200);
}
/** somebody taps or goes to another page: the small message has been seen and doesn't stand in the way */
export function untoast(min = 900) { const t = $('#toast'); if (t && t.className && performance.now() - toastAt > min) { clearTimeout(toastT); t.className = ''; } }
if (typeof document !== 'undefined') document.addEventListener('pointerdown', () => untoast(), { capture: true, passive: true });

/** bottom sheet on phones, dialog on laptops. Returns {root, close} */
export function sheet(html, { cls = '', onClose } = {}) {
  const back = document.activeElement, d = el(`<div class="scrim"><div class="sheet ${cls}" role="dialog" aria-modal="true" tabindex="-1"><button class="x" data-do="x" aria-label="Close">${icon('x')}</button><div class="in">${html}</div></div></div>`);
  document.body.append(d); requestAnimationFrame(() => d.classList.add('on')); const box = $('.sheet', d); box.focus({ preventScroll: true });
  const close = () => { if (d.dead) return; d.dead = true; d.classList.remove('on'); document.removeEventListener('keydown', key); setTimeout(() => d.remove(), 260); if (back && back.focus) back.focus({ preventScroll: true }); onClose && onClose(); };
  const key = e => {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    if (e.key === 'Tab') { const f = $$('button,a[href],input,select,textarea,[tabindex="0"]', box).filter(x => !x.disabled && x.offsetParent); if (!f.length) return; const i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } }
  };
  document.addEventListener('keydown', key);
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-do="x"]')) close(); });
  return { root: $('.in', d), box, close };
}
export const seg = (id, opts, val) => `<div class="seg" role="radiogroup" id="${id}">${opts.map(([v, t]) => `<button role="radio" aria-checked="${String(v) === String(val)}" data-do="seg" data-x="${esc(v)}">${t}</button>`).join('')}</div>`;
export const segVal = r => $('[aria-checked="true"]', r)?.dataset.x;
export function segs(root, on) { const had = SEGS.has(root); SEGS.set(root, on || null); if (had) return; root.addEventListener('click', e => { const b = e.target.closest('.seg [data-x]'); if (!b) return; const s = b.closest('.seg'); $$('button', s).forEach(x => x.setAttribute('aria-checked', x === b)); const f = SEGS.get(root); if (f) f(s.id, b.dataset.x); }); }
/** into the clipboard. where that is not allowed, a small field with the text in it, already marked */
export async function copy(t, done = 'Copied') {
  try { await navigator.clipboard.writeText(t); toast(done); return true; } catch (e) { /* not allowed here */ }
  const d = sheet(`<h2 class="h">Copy it by hand</h2><p class="sub">Copying with one tap is not allowed here. The text is marked already.</p><textarea class="cpy" readonly rows="3"></textarea>`), a = d.root.querySelector('.cpy'); a.value = t; const mark = () => { a.focus(); a.select(); try { a.setSelectionRange(0, t.length); } catch (e) { /* old browser */ } }; a.onclick = mark; setTimeout(mark, 260); return false;
}
/** hearts in a row, the lost ones broken */
export const hearts = (n, all) => `<span class="hps" aria-label="${n} of ${all} hearts">${Array.from({ length: all }, (_, i) => `<i class="${i < n ? 'on' : ''}">${icon(i < n ? 'heart' : 'heart-crack')}</i>`).join('')}</span>`;

/** small pictures that come in one file where a page may only have so many (globalThis.__pk = { folder: address of that file }). gives back the src of an <img>; what is not there yet is put in when it arrives */
const PK = {}; const fillPk = () => document.querySelectorAll('img[data-pk]').forEach(x => { const [d, id] = x.dataset.pk.split('/'), p = PK[d] && PK[d][id]; if (p) { x.src = p; x.removeAttribute('data-pk'); } });
export const packed = (d, id) => {
  const at = globalThis.__pk && globalThis.__pk[d]; if (!at) return `src="img/${d}/${id}.webp"`; if (!PK[d]) { PK[d] = {}; fetch(at).then(r => r.json()).then(p => { PK[d] = p; fillPk(); if (!PK._) { PK._ = 1; new MutationObserver(fillPk).observe(document.body, { childList: true, subtree: true }); } }).catch(() => { delete PK[d]; }); } return PK[d][id] ? `src="${PK[d][id]}"` : `src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" data-pk="${d}/${id}"`;
};
