// How the menus move. Everything here answers something one does: a tap, a page that opens, a list that gets shorter. Nothing moves by itself,
// nothing follows the mouse, and all of it is quiet when the device asks for less movement or the switch in Settings is off.
import { $, $$, calm } from './ui.js';
import { state } from './store.js';

const SPRING = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('transition-timing-function', 'linear(0, 1)') ? 'linear(0, .009, .035 2.1%, .141, .281 6.7%, .723 12.9%, .938 16.7%, 1.017, 1.077, 1.121, 1.149 24.3%, 1.159, 1.163, 1.161, 1.154 29.9%, 1.129 32.8%, 1.051 39.6%, 1.017 43.1%, .991, .977 51%, .974 53.8%, .975 57.1%, .997 69.8%, 1.003 76.9%, 1.004 83.8%, 1)' : 'cubic-bezier(.3,1.4,.5,1)';
export const EASE9 = 'cubic-bezier(.22,.8,.28,1)'; export const spring = () => SPRING;
export const moves = () => !calm() && state.set.mmv !== 0;
const seen = (n, pad = 40) => { const r = n.getBoundingClientRect(); return r.width > 0 && r.bottom > -pad && r.top < innerHeight + pad; };

// ---------- 1. a page comes from the side where it lies
const ORDER = ['home', 'path', 'play', 'learn', 'puzzles', 'fun', 'games', 'me', 'awards', 'settings'];
/** was, now: names of tabs. deeper: a page inside the same tab */
let late = 0;
export function enter(view, was, now, back) {
  if (!moves()) return; late = performance.now() + 1600; const P = view.querySelector(':scope > .page'); if (!P) return; const a = ORDER.indexOf(was), b = ORDER.indexOf(now), d = back ? -1 : a < 0 || b < 0 || a === b ? 0 : b > a ? 1 : -1, wide = innerWidth > 860, side = wide ? 0 : d * 26, up = wide ? d * 20 : d ? 0 : 14;
  P.animate([{ transform: `translate(${side}px,${up}px)`, opacity: 0 }, { opacity: 1, offset: .55 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: EASE9 }); cascade(P);
}
/** a page that gets its content a moment later: then only the cards come in */
const later = L => { if (performance.now() > late || !moves()) return; const N = []; for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches('.page')) return cascade(n); N.push(n); } for (const n of N.slice(0, 12)) if (n.isConnected) cascade(n.parentElement || n); };

// ---------- 2. the cards of a page come one after the other
const CARDS = '.tl3w,.tl3,.mnc,.big9,.lsx>button,.wlg9>button,.mtg9>*,.alg>button,.awg>*,.stc,.hab9,.lmw9,.ls9,.pzt>button,.knd>button,.opc,.sgr>*,.fl';
function cascade(P) {
  const L = $$(CARDS, P).filter(n => !n._c9 && !n.parentElement.closest(CARDS) && seen(n, 0)).slice(0, 16); for (const n of L) n._c9 = 1; L.forEach((n, i) => n.animate([{ transform: 'translateY(18px) scale(.975)', opacity: 0 }, { opacity: 1, offset: .5 }, { transform: 'none', opacity: 1 }], { duration: 430, delay: 60 + i * 34, easing: EASE9, fill: 'backwards' }));
}

// ---------- 3. the mark of the open tab glides to the next one
let mark = null; export function glide(nav) {
  const on = $('button.n[aria-current=page]', nav), wide = innerWidth > 860; if (!wide || !on) { if (mark) mark.style.opacity = 0; return; } if (!mark || !mark.isConnected) { mark = document.createElement('i'); mark.className = 'mrk9'; mark.setAttribute('aria-hidden', 'true'); nav.prepend(mark); mark.dataset.y = ''; }
  const y = on.offsetTop, h = on.offsetHeight, o = mark.dataset.y; mark.style.cssText = `opacity:1;top:${y}px;height:${h}px;left:${on.offsetLeft}px;width:${on.offsetWidth}px`; mark.dataset.y = y; if (o !== '' && +o !== y && moves()) { const d = +o - y; mark.animate([{ transform: `translateY(${d}px)` }, { transform: `translateY(${d * .35}px) scaleY(${1 + Math.min(.5, Math.abs(d) / 300)})`, offset: .38 }, { transform: 'none' }], { duration: 360, easing: EASE9 }); }
}

// ---------- 4. numbers count up, 5. bars fill, when one sees them for the first time
const done = new WeakSet(); let io = null;
function count(n) { const t = n.textContent, m = /^(\D*)(\d[\d.,]*)(.*)$/.exec(t); if (!m || n.children.length) return; const dec = (/[.,](\d+)$/.exec(m[2]) || ['', ''])[1].length, to = parseFloat(m[2].replace(/,/g, '')); if (!(to > 1) || to > 1e6) return; const t0 = performance.now(), ms = Math.min(900, 320 + to * 4), f = now => { const k = Math.min(1, (now - t0) / ms), v = to * (1 - (1 - k) ** 3); if (!n.isConnected) return; n.textContent = k < 1 ? `${m[1]}${dec ? v.toFixed(dec) : Math.round(v)}${m[3]}` : t; if (k < 1) requestAnimationFrame(f); }; n.style.minWidth = `${n.offsetWidth}px`; requestAnimationFrame(f); }
const fill = n => n.animate([{ transformOrigin: '0 50%', transform: 'scaleX(0)' }, { transformOrigin: '0 50%', transform: 'none' }], { duration: 720, easing: EASE9 });
const NUMS = '.nms b,.wn8 b,.fnu b:not([data-n])', BARS = '.wrb u,.hbr9 b,.hrt8 u,.gb>i,.fcm u,.brx u';
function watch(root) { if (!('IntersectionObserver' in globalThis)) return; io = io || new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting) { io.unobserve(e.target); if (!moves()) continue; if (e.target.matches(BARS)) fill(e.target); else count(e.target); } }, { threshold: .2 }); for (const n of $$(`${NUMS},${BARS}`, root)) if (!done.has(n)) { done.add(n); io.observe(n); } }

// ---------- 6. a press spreads from the place one touched
function press(e) {
  if (e.button || !moves() || !e.target.closest) return; const b = e.target.closest('.b,.tl3,.tb button,.hkb,.seg button,.lsx>button,.hbl9 button,.wbn9,.mnu button'); if (!b || b.disabled || b.closest('.board')) return; const r = b.getBoundingClientRect(), R = Math.hypot(r.width, r.height), w = document.createElement('i'); w.className = 'prs9'; w.setAttribute('aria-hidden', 'true'); w.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${getComputedStyle(b).borderRadius}`; const c = document.createElement('u'); c.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${R * 2}px;height:${R * 2}px`; w.append(c); document.body.append(w);
  c.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: .2 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }); setTimeout(() => w.remove(), 470);
}

// ---------- 7. a window grows out of the thing one pressed, and a finger can pull it down again
let at = [innerWidth / 2, innerHeight / 2, 0];
function grow(d) {
  const S = $('.sheet', d); if (!S || !moves()) return; d.style.transition = 'none'; d.style.opacity = 1; S.style.transition = 'none'; setTimeout(() => { d.style.transition = d.style.opacity = S.style.transition = ''; }, 420); d.animate([{ backgroundColor: 'transparent' }, {}], { duration: 260 }); const r = S.getBoundingClientRect(), phone = innerWidth <= 860; if (phone) { S.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,.9,.25,1)' }); drag(S, d); return; }
  const [x, y, t] = at, near = performance.now() - t < 900, ox = near ? Math.max(0, Math.min(r.width, x - r.left)) : r.width / 2, oy = near ? Math.max(0, Math.min(r.height, y - r.top)) : r.height / 2; S.animate([{ transformOrigin: `${ox}px ${oy}px`, transform: 'scale(.9)', opacity: 0 }, { opacity: 1, offset: .45 }, { transformOrigin: `${ox}px ${oy}px`, transform: 'none', opacity: 1 }], { duration: 300, easing: EASE9 });
}
function drag(S, d) {
  let y = 0, dy = 0, t = 0, on = false; const I = $('.in', S) || S; S.addEventListener('touchstart', e => { on = e.touches.length === 1 && S.scrollTop <= 0 && I.scrollTop <= 0 && !e.target.closest('input,textarea,.board,canvas'); y = e.touches[0].clientY; t = e.timeStamp; dy = 0; }, { passive: true });
  S.addEventListener('touchmove', e => { if (!on) return; dy = e.touches[0].clientY - y; if (dy < 0) { S.style.transform = ''; return; } if (dy > 6) { S.style.transition = 'none'; S.style.transform = `translateY(${dy}px)`; } }, { passive: true });
  S.addEventListener('touchend', e => { if (!on) return; on = false; S.style.transition = ''; const v = dy / Math.max(1, e.timeStamp - t); if (dy > S.offsetHeight * .32 || (dy > 50 && v > .55)) { const x = $('.x', S); S.animate([{ transform: `translateY(${dy}px)` }, { transform: 'translateY(110%)' }], { duration: 200, easing: 'ease-in', fill: 'forwards' }); if (x) x.click(); } else if (dy > 6) { S.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 420, easing: SPRING }); S.style.transform = ''; } else S.style.transform = ''; });
  void d;
}
export const onSheet = []; /* others who want to know when a window opens */

// ---------- 8. a list gets shorter or longer: who stays moves to the new place
export function flip(box, change, sel = ':scope > *') {
  if (!box || !moves()) return change(); const A = new Map($$(sel, box).filter(n => n.offsetParent && seen(n)).map(n => [n, n.getBoundingClientRect()])); change(); let k = 0; for (const n of $$(sel, box)) { if (!n.offsetParent || !seen(n) || k++ > 40) continue; const o = A.get(n), r = n.getBoundingClientRect(); if (!o) n.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: EASE9 }); else if (Math.abs(o.top - r.top) > 1 || Math.abs(o.left - r.left) > 1) n.animate([{ transform: `translate(${o.left - r.left}px,${o.top - r.top}px)` }, { transform: 'none' }], { duration: 300, easing: EASE9 }); }
}

// ---------- 9. the chosen one of a few: the light slides over
function slide(s, was, now) { if (!moves() || !was || was === now) return; const a = was.getBoundingClientRect(), b = now.getBoundingClientRect(); if (!b.width || !a.width) return; const c = document.createElement('i'), p = s.getBoundingClientRect(), g = getComputedStyle(now); c.className = 'sgl9'; c.style.cssText = `left:${b.left - p.left + s.scrollLeft}px;top:${b.top - p.top}px;width:${b.width}px;height:${b.height}px;border-radius:${g.borderRadius};background:${g.backgroundColor}`; if (getComputedStyle(s).position === 'static') s.style.position = 'relative'; now.classList.add('sgw9'); s.prepend(c); const q = c.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scaleX(${a.width / b.width})`, transformOrigin: '0 50%' }, { transform: 'none', transformOrigin: '0 50%' }], { duration: 280, easing: EASE9 }); const end = () => { c.remove(); now.classList.remove('sgw9'); }; q.onfinish = q.oncancel = end; setTimeout(end, 400); }

// ---------- 10. something folds open
function fold(e) { const d = e.target; if (!(d instanceof HTMLDetailsElement) || !moves() || !d.open || d.dataset.f9 === undefined) return; delete d.dataset.f9; [...d.children].filter(n => n.tagName !== 'SUMMARY').forEach((n, i) => n.animate([{ transform: 'translateY(-12px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: i * 40, easing: EASE9, fill: 'backwards' })); }

/** once, when the app starts */
export function motionOn(view) {
  addEventListener('pointerdown', e => { at = [e.clientX, e.clientY, performance.now()]; press(e); const s = e.target.closest && e.target.closest('summary'); if (s) s.parentNode.dataset.f9 = 1; }, { capture: true, passive: true });
  const ON = '[aria-checked="true"],.on'; addEventListener('click', e => { const s = e.target.closest && e.target.closest('.seg'); if (!s) return; const was = $(ON, s), i = $$('.seg').indexOf(s), j = [...s.children].indexOf(was), n = s.children.length; requestAnimationFrame(() => { let S = s, W = was; if (!s.isConnected) { S = $$('.seg')[i]; if (!S || S.children.length !== n) return; W = S.children[j]; } const now = $(ON, S); if (now) slide(S, W, now); }); }, true); document.addEventListener('toggle', fold, true);
  let q = 0; new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList.contains('scrim')) { grow(n); onSheet.forEach(f => f(n)); } if (!q) q = requestAnimationFrame(() => { q = 0; watch(document.body); }); }).observe(document.body, { childList: true }); new MutationObserver(L => { later(L); if (!q) q = requestAnimationFrame(() => { q = 0; watch(view); }); }).observe(view, { childList: true, subtree: true });
}
