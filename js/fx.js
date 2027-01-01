// Particles, shock waves and confetti on one canvas over the page.
import { state } from './store.js';
import { calm } from './ui.js';
let cv, cx, P = [], R = [], raf = 0, level = 2, W = 0, H = 0, dpr = 1;
export const setFx = l => { level = l; };
export const fxOn = () => level > 0 && !calm();
/** the small ones on every move: only when somebody wants all of it */
export const fxMany = () => level > 1 && !calm();
let L = [];
function ready() { if (!cv) { cv = document.createElement('canvas'); cv.id = 'fxl'; document.body.append(cv); cx = cv.getContext('2d'); } dpr = Math.min(2, devicePixelRatio || 1); if (W !== innerWidth || H !== innerHeight) { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; } }
function loop() {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  for (const r of R) { r.t += 1 / 60; const k = r.t / r.d; if (k >= 1) continue; cx.globalAlpha = (1 - k) * .9; cx.strokeStyle = r.c; cx.lineWidth = r.w * (1 - k) + .5; cx.beginPath(); cx.arc(r.x, r.y, r.r * (1 - (1 - k) ** 3), 0, 7); cx.stroke(); }
  R = R.filter(r => r.t < r.d);
  for (const s of L) { s.t += 1 / 60; const k = s.t / s.d; if (k >= 1) continue; cx.globalAlpha = (1 - k) * .75; const a = Math.max(0, k * 1.5 - .5), gx = cx.createLinearGradient(s.x, s.y, s.X, s.Y); gx.addColorStop(0, s.c + '00'); gx.addColorStop(1, s.c); cx.strokeStyle = gx; cx.lineCap = 'round'; cx.lineWidth = s.w * (1 - k); cx.beginPath(); cx.moveTo(s.x + (s.X - s.x) * a, s.y + (s.Y - s.y) * a); cx.lineTo(s.X, s.Y); cx.stroke(); }
  L = L.filter(s => s.t < s.d);
  for (const p of P) {
    p.t += 1 / 60; p.vy += p.g; p.vx *= p.f; p.vy *= p.f; p.x += p.vx; p.y += p.vy; p.a += p.s; const k = p.t / p.d; if (k >= 1 || k < 0) continue;
    cx.globalAlpha = k > .7 ? (1 - k) / .3 : 1; cx.fillStyle = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); const z = p.z * (p.shrink ? 1 - k : 1);
    if (p.k === 'rect') cx.fillRect(-z / 2, -z / 3 * Math.cos(p.t * 9 + p.a), z, z / 1.5 * Math.cos(p.t * 9 + p.a)); else if (p.k === 'star') { cx.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? z * .28 : z; cx.lineTo(r * Math.cos(i * Math.PI / 4), r * Math.sin(i * Math.PI / 4)); } cx.fill(); } else if (p.k === 'px') { cx.rotate(-p.a); const q = Math.max(2, Math.round(z / 3) * 3); cx.fillRect(-q / 2, -q / 2, q, q); } else if (p.k === 'tri') { cx.beginPath(); cx.moveTo(-z * .5, z * .32); cx.lineTo(z * .1, -z * .5); cx.lineTo(z * .5, z * .4); cx.fill(); } else if (p.k === 'leaf') { cx.beginPath(); cx.moveTo(-z * .6, 0); cx.quadraticCurveTo(0, -z * .55, z * .6, 0); cx.quadraticCurveTo(0, z * .55, -z * .6, 0); cx.fill(); } else if (p.k === 'bub') { cx.strokeStyle = p.c; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(0, 0, z / 2, 0, 7); cx.stroke(); } else { cx.beginPath(); cx.arc(0, 0, z / 2, 0, 7); cx.fill(); }
    cx.restore();
  }
  P = P.filter(p => p.t < p.d); cx.globalAlpha = 1; raf = P.length || R.length || L.length ? requestAnimationFrame(loop) : 0; if (!raf) { cx.clearRect(0, 0, W, H); cv.style.display = 'none'; }
}
const go = () => { if (!raf) { cv.style.display = ''; raf = requestAnimationFrame(loop); } };
export function burst(x, y, colors, n = 18, { v = 5, kind = 'dot', z = 8, g = .16, d = .7 } = {}) { if (!fxOn()) return; ready(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = v * (.35 + Math.random()); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .3, g, f: .97, a: a, s: (Math.random() - .5) * .3, z: z * (.5 + Math.random()), c: colors[i % colors.length], t: 0, d: d * (.6 + Math.random() * .7), k: kind, shrink: true }); } go(); }
export function ring(x, y, c, r = 90, w = 7, d = .5) { if (!fxOn()) return; ready(); R.push({ x, y, c, r, w, d, t: 0 }); go(); }
/** a short light behind something that moved */
export function streak(x, y, X, Y, c, w = 5) { if (!fxOn()) return; ready(); L.push({ x, y, X, Y, c, w, t: 0, d: .42 }); go(); }
export function confetti(n = 130) { if (!fxOn()) return; ready(); const C = /^gry/.test(document.documentElement.dataset.look || document.body.dataset.look || '') ? ['#f3f1ec', '#8b8b92', '#d3202a', '#2b2b30', '#f3f1ec'] : ['#ff6b4f', '#f6f0e2', '#1fbfb0', '#f2b632', '#5aa9e6']; for (let i = 0; i < n; i++) { const l = i % 2; P.push({ x: l ? -10 : W + 10, y: H * (.35 + Math.random() * .3), vx: (l ? 1 : -1) * (5 + Math.random() * 11), vy: -7 - Math.random() * 9, g: .26, f: .985, a: Math.random() * 6, s: (Math.random() - .5) * .3, z: 7 + Math.random() * 8, c: C[i % 5], t: -Math.random() * .4, d: 2.4 + Math.random(), k: 'rect' }); } go(); }
/** how much the screen may shake: big (only the really big moments), all (after every mistake), off. small: this one is only a mistake */
/** the picture shakes. normally hardly ever: only the biggest moments, and then just a nudge. who likes it strong can have it in Settings */
export function shake(el, k = 1, small = false) { const how = { lit: 'lit', str: 'str', all: 'all' }[state.set.shk] || 'off'; if (!fxOn() || !el || how === 'off' || (how === 'lit' && (k < 1.3 || small)) || (small && how !== 'all')) return; const s = how === 'lit' ? .2 : k, a = how === 'lit' ? [0, 1, -.7, .35, 0] : [0, 1, -1, .8, -.7, .45, -.3, .12, 0]; el.animate(a.map((x, i) => ({ transform: how === 'lit' ? `translate(0, ${(x * 2.4).toFixed(1)}px)` : `translate(${x * 9 * s}px, ${(i % 2 ? -1 : 1) * x * 5 * s}px) rotate(${x * .6 * s}deg)` })), { duration: how === 'lit' ? 240 : 420, easing: 'ease-out' }); }
export const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
