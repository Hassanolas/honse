// Small helpers: DOM, icons, dialogs, messages.
import { ICONS } from './icons.js';
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
export const icon = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
export const wait = ms => new Promise(r => setTimeout(r, ms));
export const pick = a => a[Math.floor(Math.random() * a.length)];
export const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const plural = (n, w, many) => `${n} ${n === 1 ? w : many || w + 's'}`;

/** one click listener per element, always with the newest actions: buttons carry data-do="name" and optional data-x */
const MAPS = new WeakMap(), SEGS = new WeakMap();
export function clicks(root, map) {
  const had = MAPS.has(root); MAPS.set(root, map); if (had) return;
  root.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b || !root.contains(b) || b.disabled) return; const f = MAPS.get(root)[b.dataset.do]; if (f) { e.preventDefault(); f(b.dataset.x, b, e); } });
}
/** a new view moves into the same element: forget the actions of the old one */
export function forget(root) { if (MAPS.has(root)) MAPS.set(root, {}); if (SEGS.has(root)) SEGS.set(root, null); }

let toastT;
export function toast(text, mood = '') {
  let t = $('#toast'); if (!t) { t = el('<div id="toast" role="status" aria-live="polite"></div>'); document.body.append(t); }
  t.textContent = text; t.className = 'on ' + mood; clearTimeout(toastT); toastT = setTimeout(() => { t.className = ''; }, 3200);
}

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
