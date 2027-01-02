// Particles, shock waves and confetti on one canvas over the page.
import { state } from './store.js';
import { calm } from './ui.js';
let cv, cx, P = [], R = [], raf = 0, level = 2, W = 0, H = 0, dpr = 1;
export const setFx = l => { level = l; };
export const fxOn = () => level > 0 && !calm();
/** the small ones on every move: only when somebody wants all of it */
export const fxMany = () => level > 1 && !calm();
let L = [];
/** the same colour, as light as one wants it. c: #rgb, #rrggbb or #rrggbbaa */
const thin = (c, a) => { const h = c.length < 6 ? [...c.slice(1, 4)].map(x => x + x).join('') : c.slice(1, 7); return '#' + h + Math.round(Math.max(0, Math.min(1, a)) * 255).toString(16).padStart(2, '0'); };
function ready() { if (!cv) { cv = document.createElement('canvas'); cv.id = 'fxl'; document.body.append(cv); cx = cv.getContext('2d'); } dpr = Math.min(2, devicePixelRatio || 1); if (W !== innerWidth || H !== innerHeight) { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; } }
let t9 = 0;
function loop(now = performance.now()) {
  const dt = Math.min(3, Math.max(.2, t9 ? (now - t9) / 16.667 : 1)); t9 = now;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  for (const r of R) { /* a wave: a thin bright front, and the air behind it */ r.t += dt / 60; const k = r.t / r.d; if (k >= 1) continue; const q = r.r * (1 - (1 - k) ** 4), a = (1 - k) ** 1.4; if (q < 2) continue; const b = Math.max(3, Math.min(q, r.w * 3.4 * (.35 + k))), g = cx.createRadialGradient(r.x, r.y, q - b, r.x, r.y, q); g.addColorStop(0, thin(r.c, 0)); g.addColorStop(.7, thin(r.c, .1)); g.addColorStop(1, thin(r.c, .42)); cx.globalAlpha = a; cx.fillStyle = g; cx.beginPath(); cx.arc(r.x, r.y, q, 0, 6.284); cx.arc(r.x, r.y, Math.max(0, q - b), 6.284, 0, true); cx.fill(); cx.strokeStyle = r.c; cx.lineWidth = Math.max(.8, r.w * .3 * (1 - k)); cx.beginPath(); cx.arc(r.x, r.y, q, 0, 7); cx.stroke(); }
  R = R.filter(r => r.t < r.d);
  for (const s of L) { s.t += dt / 60; const k = s.t / s.d; if (k >= 1) continue; cx.globalAlpha = (1 - k) * .75; const a = Math.max(0, k * 1.6 - .25), q = Math.atan2(s.Y - s.y, s.X - s.x), ax = s.x + (s.X - s.x) * a, ay = s.y + (s.Y - s.y) * a, h = s.w * 1.5 * (1 - k * .6), nx = -Math.sin(q) * h, ny = Math.cos(q) * h, gx = cx.createLinearGradient(ax, ay, s.X, s.Y); gx.addColorStop(0, thin(s.c, 0)); gx.addColorStop(1, thin(s.c, .85)); cx.fillStyle = gx; cx.beginPath(); cx.moveTo(ax, ay); cx.quadraticCurveTo((ax + s.X) / 2 + nx * .4, (ay + s.Y) / 2 + ny * .4, s.X + nx, s.Y + ny); cx.arc(s.X, s.Y, h, q + 1.571, q - 1.571, true); cx.quadraticCurveTo((ax + s.X) / 2 - nx * .4, (ay + s.Y) / 2 - ny * .4, ax, ay); cx.fill(); }
  L = L.filter(s => s.t < s.d);
  for (const p of P) {
    p.t += dt / 60; { const f = p.f ** dt; p.vy += p.g * dt; p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.s * dt; } const k = p.t / p.d; if (k >= 1 || k < 0) continue;
    cx.globalAlpha = k > .7 ? (1 - k) / .3 : 1; cx.fillStyle = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); const z = p.z * (p.shrink ? 1 - k : 1);
    if (p.k === 'rect') { const q = Math.cos(p.t * 9 + p.a); if (q < 0) cx.globalAlpha *= .68; /* the back of the paper */ cx.fillRect(-z / 2, -z / 3 * q, z, z / 1.5 * q); } else if (p.k === 'star') { cx.beginPath(); cx.moveTo(z * 1.15, 0); for (let i = 1; i <= 4; i++) { const u = i * Math.PI / 2; cx.quadraticCurveTo(z * .13 * Math.cos(u - .785), z * .13 * Math.sin(u - .785), z * 1.15 * Math.cos(u), z * 1.15 * Math.sin(u)); } cx.fill(); } else if (p.k === 'px') { cx.rotate(-p.a); const q = Math.max(2, Math.round(z / 3) * 3); cx.fillRect(-q / 2, -q / 2, q, q); } else if (p.k === 'tri') { cx.beginPath(); cx.moveTo(-z * .5, z * .32); cx.lineTo(z * .1, -z * .5); cx.lineTo(z * .5, z * .4); cx.fill(); } else if (p.k === 'leaf') { cx.beginPath(); cx.moveTo(-z * .6, 0); cx.quadraticCurveTo(0, -z * .55, z * .6, 0); cx.quadraticCurveTo(0, z * .55, -z * .6, 0); cx.fill(); } else if (p.k === 'bub') { cx.strokeStyle = p.c; cx.lineWidth = 1.6; cx.beginPath(); cx.arc(0, 0, z / 2, 0, 7); cx.stroke(); } else { /* a spark: long while it is fast, round when it is slow */ const q = Math.hypot(p.vx, p.vy), e = Math.min(2.4, q * .2); cx.rotate(Math.atan2(p.vy, p.vx) - p.a); cx.beginPath(); cx.ellipse(-e * z * .25, 0, z / 2 * (1 + e), z / 2 / (1 + e * .28), 0, 0, 7); cx.fill(); }
    cx.restore();
  }
  P = P.filter(p => p.t < p.d); cx.globalAlpha = 1; raf = P.length || R.length || L.length ? requestAnimationFrame(loop) : 0; if (!raf) { t9 = 0; cx.clearRect(0, 0, W, H); cv.style.display = 'none'; }
}
const go = () => { if (!raf) { cv.style.display = ''; raf = requestAnimationFrame(loop); } };
export function burst(x, y, colors, n = 18, { v = 5, kind = 'dot', z = 8, g = .16, d = .7 } = {}) { if (!fxOn()) return; ready(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, s = v * (.35 + Math.random()); P.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .3, g, f: .97, a: a, s: (Math.random() - .5) * .3, z: z * (.5 + Math.random()), c: colors[i % colors.length], t: 0, d: d * (.6 + Math.random() * .7), k: kind, shrink: true }); } go(); }
export function ring(x, y, c, r = 90, w = 7, d = .5) { if (!fxOn()) return; ready(); R.push({ x, y, c, r, w, d, t: 0 }); go(); }
/** a short light behind something that moved */
export function streak(x, y, X, Y, c, w = 5) { if (!fxOn()) return; ready(); L.push({ x, y, X, Y, c, w, t: 0, d: .42 }); go(); }
export function confetti(n = 130) { if (!fxOn()) return; ready(); const C = /^gry/.test(document.documentElement.dataset.look || document.body.dataset.look || '') ? ['#f3f1ec', '#8b8b92', '#d3202a', '#2b2b30', '#f3f1ec'] : ['#ff6b4f', '#f6f0e2', '#1fbfb0', '#f2b632', '#5aa9e6']; for (let i = 0; i < n; i++) { const l = i % 2; P.push({ x: l ? -10 : W + 10, y: H * (.35 + Math.random() * .3), vx: (l ? 1 : -1) * (5 + Math.random() * 11), vy: -7 - Math.random() * 9, g: .26, f: .985, a: Math.random() * 6, s: (Math.random() - .5) * .3, z: 7 + Math.random() * 8, c: C[i % 5], t: -Math.random() * .4, d: 2.4 + Math.random(), k: 'rect' }); } go(); }
/** the picture never shakes. the places that used to ask for it still may, and nothing happens */
export function shake() { /* on purpose */ }
export const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
