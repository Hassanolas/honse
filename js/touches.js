// What a move leaves behind on the board: prints on the way, a line that opens, two that stand together, somebody who is safe again.
// At most one of the last three after a move. Only things that are really true on the board.
import { calm } from './ui.js';
import { fxMany, fxOn } from './fx.js';
import { spin } from './setfx.js';
import { typeOf, colorOf, file, rank, between } from './chess.js';

const NS = 'http://www.w3.org/2000/svg', SL = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] }; SL.q = [...SL.b, ...SL.r];
const ray = (P, s, [dx, dy]) => { const o = []; let x = file(s) + dx, y = rank(s) + dy; while (x >= 0 && x < 8 && y >= 0 && y < 8) { const q = y * 8 + x; o.push(q); if (P.b[q]) break; x += dx; y += dy; } return o; };
const layer = B => { let l = B.root.querySelector(':scope > .tcl9'); if (!l) { l = document.createElementNS(NS, 'svg'); l.setAttribute('class', 'tcl9'); l.setAttribute('viewBox', '0 0 8 8'); l.setAttribute('aria-hidden', 'true'); B.mk.after(l); } return l; };
const mid = (B, s) => B.xy(s).map(v => v + .5), add = (l, t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); l.append(e); return e; };

/** 1. where he walked: hooves, soles or a line of dust, and they fade */
function prints(B, m, ms) {
  const l = layer(B), t = typeOf(m.piece), [x0, y0] = mid(B, m.from), [x1, y1] = mid(B, m.to), dx = x1 - x0, dy = y1 - y0, pts = []; if (t === 'n') { const v = Math.abs(dy) > Math.abs(dx), cx = v ? x0 : x1, cy = v ? y1 : y0; pts.push([x0 + (cx - x0) * .5, y0 + (cy - y0) * .5, Math.atan2(cy - y0, cx - x0)], [cx, cy, Math.atan2(y1 - y0, x1 - x0)]); } else { const n = Math.min(6, Math.max(1, Math.round(Math.hypot(dx, dy) * 1.3))); for (let i = 0; i < n; i++) { const k = (i + .5) / (n + .3); pts.push([x0 + dx * k, y0 + dy * k, Math.atan2(dy, dx)]); } }
  const light = colorOf(m.piece) === 'w', c = light ? '#ffffff' : '#0c0c12'; pts.forEach(([x, y, a], i) => { const g = add(l, 'g', { transform: `translate(${x.toFixed(3)} ${y.toFixed(3)}) rotate(${(a * 180 / Math.PI).toFixed(0)})`, opacity: 0 }); if (t === 'n') add(g, 'path', { d: 'M-.07 -.075A.085 .085 0 1 1 -.07 .075L-.035 .045A.045 .045 0 1 0 -.035 -.045Z', fill: c }); else for (const [u, v] of [[-.05, -.065], [.05, .065]]) add(g, 'ellipse', { cx: u, cy: v, rx: .055, ry: .03, fill: c }); add(g, 'circle', { r: .13, fill: c, opacity: .12 });
    const at = ms * (i + .6) / (pts.length + .4), q = g.animate([{ opacity: 0 }, { opacity: .55, offset: .14 }, { opacity: .42, offset: .5 }, { opacity: 0 }], { duration: 1150, delay: at, fill: 'both' }); q.onfinish = q.oncancel = () => g.remove(); setTimeout(() => g.remove(), at + 1300); });
}
/** a light that runs along a line once */
function beam(B, a, b, c, ms, delay, both) { const l = layer(B), [x0, y0] = mid(B, a), [x1, y1] = mid(B, b), L = Math.hypot(x1 - x0, y1 - y0), g = add(l, 'g', { 'stroke-linecap': 'round', fill: 'none', opacity: 0 }); for (const [w, k] of [[.17, .22], [.06, .95]]) { const p = add(g, 'path', { d: both ? `M${(x0 + x1) / 2} ${(y0 + y1) / 2}L${x0} ${y0}M${(x0 + x1) / 2} ${(y0 + y1) / 2}L${x1} ${y1}` : `M${x0} ${y0}L${x1} ${y1}`, stroke: c, 'stroke-width': w, 'stroke-opacity': k }), n = both ? L / 2 : L; p.style.strokeDasharray = `${n} ${n}`; p.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: ms, delay, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' }); } g.animate([{ opacity: 0 }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .62 }, { opacity: 0 }], { duration: ms + 620, delay, fill: 'both' }); setTimeout(() => g.remove(), ms + delay + 700); }
const line = (P, c, a, b) => { const g = between(a, b); return g && !g.some(s => P.b[s]); };

/** after every move that is really played. ms: how long the piece is on its way */
export function touched(B, old, pos, m, ms) {
  if (!fxMany() || calm() || document.hidden) return; const c = colorOf(m.piece), t = typeOf(m.piece); prints(B, m, ms); if (pos.inCheck() || m.cap || m.castle || m.promo) return; const late = ms + 60;
  // 2. somebody was alone and in danger, and now a friend stands behind him: he nods, and so does the friend
  const H = old.hanging(c).filter(h => h.sq !== m.from && pos.b[h.sq] === old.b[h.sq]); const safe = H.find(h => !pos.hanging(c).some(x => x.sq === h.sq) && pos.attackers(h.sq, c).includes(m.to)); if (safe) { const [ax, ay] = mid(B, safe.sq), [bx, by] = mid(B, m.to); setTimeout(() => { if (B.pos !== pos) return; const p = B.els.get(safe.sq), q = B.els.get(m.to), s = Math.sign(bx - ax) || 1; for (const [e, d] of [[p, s], [q, -s]]) if (e) spin(e, [{ rotate: '0deg', translate: '0 0' }, { rotate: `${d * 9}deg`, translate: '0 3%', offset: .35 }, { rotate: `${d * -2}deg`, translate: '0 0', offset: .75 }, { rotate: '0deg', translate: '0 0' }], { duration: 560, easing: 'ease-in-out' }); void ay; void by; }, late); return; }
  // 3. a line opens for somebody behind
  for (const s of pos.pieces(c)) { const k = typeOf(pos.b[s]); if (!SL[k] || s === m.to) continue; for (const d of SL[k]) { const a = ray(old, s, d), b = ray(pos, s, d); if (b.length > a.length + 1 && a[a.length - 1] === m.from) return beam(B, m.from, b[b.length - 1], c === 'w' ? '#ffe7a8' : '#b9a6ff', 420, late - 40); } }
  // 4. two of the same line stand together
  if (SL[t]) { const o = pos.pieces(c).find(s => s !== m.to && SL[typeOf(pos.b[s])] && ((file(s) === file(m.to) || rank(s) === rank(m.to)) ? 'rq'.includes(t) && 'rq'.includes(typeOf(pos.b[s])) : Math.abs(file(s) - file(m.to)) === Math.abs(rank(s) - rank(m.to)) && 'bq'.includes(t) && 'bq'.includes(typeOf(pos.b[s]))) && line(pos, c, s, m.to) && !line(old, c, s, m.from)); if (o !== undefined) beam(B, m.to, o, c === 'w' ? '#ffe7a8' : '#b9a6ff', 320, late - 40, true); }
}
/** 5. a draw: the two kings turn to each other and bow */
export function bow(B) { if (!fxOn() || calm() || !B.pos) return; const a = B.pos.king('w'), b = B.pos.king('b'), p = B.els.get(a), q = B.els.get(b); if (!p || !q) return; const d = Math.sign(mid(B, b)[0] - mid(B, a)[0]) || 1; for (const [e, s] of [[p, d], [q, -d]]) { e.classList.add('top'); spin(e, [{ translate: '0 0', rotate: '0deg', scale: '1 1' }, { translate: '0 -16%', rotate: '0deg', scale: '1.12 1.12', offset: .18 }, { translate: `${s * 7}% -6%`, rotate: `${s * 26}deg`, scale: '1.12 1.08', offset: .46 }, { translate: `${s * 7}% -6%`, rotate: `${s * 26}deg`, scale: '1.12 1.08', offset: .66 }, { translate: '0 -8%', rotate: '0deg', scale: '1.1 1.1', offset: .88 }, { translate: '0 0', rotate: '0deg', scale: '1 1' }], { duration: 1900, easing: 'ease-in-out' }); setTimeout(() => e.classList.remove('top'), 1950); } }
