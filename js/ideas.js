// Thinking on the board: arrows and rings drawn by hand. They follow the hand, stay until they are not true any more, and when they
// fit together (your move, their answer, your next move) they become a plan: numbered, and one can look at how the board would be then.
import { colorOf } from './chess.js';
import { calm, icon } from './ui.js';
import { play as snd } from './sound.js';
import { state } from './store.js';

const NS = 'http://www.w3.org/2000/svg', INK = { mine: '#ffc83d', take: '#ff7f45', guard: '#63d47f', their: '#5fb0ff', none: '#f0ece2' }; let gid = 0;
const knight = (dx, dy) => (Math.abs(dx) === 1 && Math.abs(dy) === 2) || (Math.abs(dx) === 2 && Math.abs(dy) === 1);
/** one arrow as svg, from the middle of a square to another point. everybody on the board uses this one, the coach too */
export function arrow9(x1, y1, x2, y2, c, { L = false } = {}) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); if (d < .2) return ''; const id = 'ar9' + (++gid % 9999), g = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${c}" stop-opacity=".28"/><stop offset=".55" stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}"/></linearGradient>`, f = v => v.toFixed(3);
  const head = (x, y, ux, uy, k = 1) => { const px = -uy, py = ux, hl = .37 * k, hw = .215 * k, bx = x - ux * hl, by = y - uy * hl; return [`${f(bx - ux * .05 + px * hw)} ${f(by - uy * .05 + py * hw)}`, `${f(x)} ${f(y)}`, `${f(bx - ux * .05 - px * hw)} ${f(by - uy * .05 - py * hw)}`, bx, by, px, py]; };
  if (L) { const v = Math.abs(dy) > Math.abs(dx), mx = v ? x1 : x2, my = v ? y2 : y1, ux = v ? Math.sign(dx) : 0, uy = v ? 0 : Math.sign(dy), [a, t, b, hx, hy] = head(x2 - ux * .04, y2 - uy * .04, ux, uy), sx = v ? x1 : x1 + Math.sign(dx) * .24, sy = v ? y1 + Math.sign(dy) * .24 : y1, r = .3, q1 = v ? `${f(mx)} ${f(my - Math.sign(dy) * r)}` : `${f(mx - Math.sign(dx) * r)} ${f(my)}`, q2 = v ? `${f(mx + Math.sign(dx) * r)} ${f(my)}` : `${f(mx)} ${f(my + Math.sign(dy) * r)}`, body = `M${f(sx)} ${f(sy)}L${q1}Q${f(mx)} ${f(my)} ${q2}L${f(hx)} ${f(hy)}`, hp = `M${a}L${t}L${b}L${f(hx)} ${f(hy)}z`;
    return `<defs>${g}</defs><path d="${body}" fill="none" stroke="#0b0b14" stroke-opacity=".42" stroke-width=".235" stroke-linecap="round"/><path d="${hp}" fill="#0b0b14" stroke="#0b0b14" opacity=".5" stroke-width=".13" stroke-linejoin="round"/><path d="${body}" fill="none" stroke="url(#${id})" stroke-width=".15" stroke-linecap="round"/><path d="${hp}" fill="${c}" stroke="${c}" stroke-width=".045" stroke-linejoin="round"/>`; }
  const ux = dx / d, uy = dy / d, k = Math.min(1, d / .9), [a, t, b, hx, hy, px, py] = head(x2 - ux * .04, y2 - uy * .04, ux, uy, k), s = Math.min(.24, d * .24), sx = x1 + ux * s, sy = y1 + uy * s, w0 = .042, w1 = .088 * k, p = `M${f(sx + px * w0)} ${f(sy + py * w0)}L${f(hx + px * w1)} ${f(hy + py * w1)}L${a}L${t}L${b}L${f(hx - px * w1)} ${f(hy - py * w1)}L${f(sx - px * w0)} ${f(sy - py * w0)}z`;
  return `<defs>${g}</defs><path d="${p}" fill="#0b0b14" stroke="#0b0b14" opacity=".42" stroke-width=".105" stroke-linejoin="round"/><path d="${p}" fill="url(#${id})" stroke="url(#${id})" stroke-width=".04" stroke-linejoin="round"/>`;
}
const svg = (cls = '') => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'arr ' + cls); s.setAttribute('viewBox', '0 0 8 8'); s.setAttribute('aria-hidden', 'true'); return s; };

/** svg that only draws what is new, and lets go softly of what is gone. so nothing blinks when something else on the board changes */
export class Keyed {
  constructor(root, cls) { this.el = svg(cls); root.append(this.el); this.m = new Map(); }
  draw(L) { const keep = new Set(); for (const [k, html] of L) { keep.add(k); const o = this.m.get(k); if (o) { if (o.h !== html) { o.h = html; o.g.innerHTML = html; } continue; } const g = document.createElementNS(NS, 'g'); g.innerHTML = html; if (!calm()) g.setAttribute('class', this.still ? '' : 'nw'); this.el.append(g); this.m.set(k, { g, h: html }); } for (const [k, o] of [...this.m]) if (!keep.has(k)) { this.m.delete(k); if (calm()) o.g.remove(); else { o.g.setAttribute('class', 'by'); setTimeout(() => o.g.remove(), 170); } } }
}

export class Ideas {
  constructor(B) { this.B = B; this.K = new Keyed(B.root, 'ink9'); this.N = new Keyed(B.root, 'ink9 nm9'); this.cl = new Map(); this.gho = document.createElement('div'); this.gho.className = 'gho9'; B.pcs.after(this.gho); this.lv = null; }
  get me() { const f = this.B.free; return f === 'w' || f === 'b' ? f : this.B.pre || (this.B.flip ? 'b' : 'w'); }
  /** the arrows that follow from each other, as real moves: [{u, m, P}] */
  line(P = this.B.pos) { const o = []; if (!P || !P.moves) return o; try { for (const u of this.B.user) { if (u.length < 2) continue; const m = P.moves(u[0]).find(z => z.to === u[1] && (!z.promo || z.promo === 'q')); if (!m) continue; o.push({ u, m, P }); P = P.play(m); } } catch (e) { /* a board with its own rules */ } return o; }
  /** what an arrow means gives it its colour. with shift, control or alt one chooses it */
  tint(u, P) { const k = this.cl.get(u.join()); if (k) return k; const p = P && P.b[u[0]], t = P && P.b[u[1]]; if (!p) return INK.none; const c = colorOf(p); if (c !== this.me) return INK.their; return t ? (colorOf(t) === c ? INK.guard : INK.take) : INK.mine; }
  sync() {
    const B = this.B, L = this.line(), at = new Map(L.map((s, i) => [s.u, i])), n = L.length, num = [], c = s => B.xy(s).map(v => v + .5), out = []; for (const u of B.user) { if (u === (this.lv && this.lv.u)) continue; const [x, y] = c(u[0]); if (u.length === 1) { const k = this.cl.get(u.join()) || '#ff5a4d'; out.push([u.join(), `<circle cx="${x}" cy="${y}" r=".43" fill="none" stroke="#0b0b14" stroke-opacity=".4" stroke-width=".13"/><circle cx="${x}" cy="${y}" r=".43" fill="${k}" fill-opacity=".14" stroke="${k}" stroke-width=".07"/>`]); continue; }
      const [a, b] = c(u[1]), i = at.has(u) ? at.get(u) : -1, K = this.tint(u, i >= 0 ? L[i].P : B.pos), kn = knight(a - x, b - y); const h = arrow9(x, y, a, b, K, { L: kn }); if (i >= 0 && n > 1 && state.set.pln !== 0) { const v = Math.abs(b - y) > Math.abs(a - x), [q, r] = kn ? (v ? [x, y + (b - y) * .55] : [x + (a - x) * .55, y]) : [x + (a - x) * .5, y + (b - y) * .5]; num.push(['n' + u.join(), `<circle cx="${q}" cy="${r}" r=".17" fill="#14141c" stroke="${K}" stroke-width=".045"/><text x="${q}" y="${r + .078}" text-anchor="middle" font-size=".225" font-weight="800" fill="#fff">${i + 1}</text>`]); } out.push([u.join(), h]); }
    this.K.draw(out); this.N.draw(num); this.ghosts(L); if (B.onink) B.onink(L);
  }
  /** the pieces of the plan, see-through, where they would stand in the end */
  ghosts(L) { const B = this.B, E = L.length && state.set.pln !== 0 ? L[L.length - 1] : null, Q = E && E.P.play(E.m), h = []; if (Q && !this.pk) for (let s = 0; s < 64; s++) if (Q.b[s] && Q.b[s] !== B.pos.b[s] && !B.pos.b[s]) h.push([s, Q.b[s]]); const k = h.join('|') + B.flip; if (k === this.gk) return; this.gk = k; this.gho.replaceChildren(...h.map(([s, p]) => { const d = document.createElement('div'); d.className = 'pc gh9'; B.wear(d, p); B.put(d, s); return d; })); }
  /** look at the board as it would be after the plan. it goes back by itself when one lets go */
  peek(on) { const B = this.B, L = this.line(); if (on && (!L.length || this.pk)) return; if (!on && !this.pk) return; if (on) { const E = L[L.length - 1], Q = E.P.play(E.m), d = document.createElement('div'); d.className = 'pcs fut9'; for (let s = 0; s < 64; s++) if (Q.b[s]) { const p = document.createElement('div'); p.className = 'pc'; B.wear(p, Q.b[s]); B.put(p, s); d.append(p); } B.pcs.after(d); this.pk = d; snd('ink', 6); } else { this.pk.remove(); this.pk = null; this.gk = ''; } B.root.classList.toggle('pk9', on); this.ghosts(L); }
  /** a move was played: what of the plan is still true? */
  next(m, old, pos) {
    this.peek(false); const B = this.B; if (!B.user.length || !old) return []; if (!m) return old.fen && pos.fen && old.fen() === pos.fen() ? B.user : []; const L = this.line(old); if (!L.length || L[0].m.from !== m.from || L[0].m.to !== m.to) return []; const rest = L.slice(1).map(s => s.u); if (old.turn !== this.me) this.seen(m, old); return rest;
  }
  /** they really played what was drawn */
  seen(m, old) { const B = this.B; B.saw = (B.saw || 0) + 1; setTimeout(() => { if (!B.root.isConnected) return; const [x, y] = B.xy(m.to), t = document.createElement('div'); t.className = 'saw9' + (y < 1 ? ' dn' : ''); t.style.left = `${(x + .5) * 12.5}%`; t.style.top = `${y * 12.5}%`; t.innerHTML = `${icon('check')}<span>You saw it</span>`; B.root.append(t); snd('ink', 8); setTimeout(() => snd('ink', 10), 90); setTimeout(() => t.remove(), 1700); }, 520); if (B.onsaw) B.onsaw(m, old); }
  wipe() { const B = this.B; if (!B.user.length) return; B.user = []; this.cl.clear(); snd('wipe'); B.paint(); }
  /** the hand draws. the tip follows it, and sits down on the squares */
  sketch(e) {
    const B = this.B, a = B.at(e), id = e.pointerId, was = B.user; if (a < 0) return; if (B.spy >= 0) { B.spy = -1; B.paint(); } this.peek(false); const R = B.root.getBoundingClientRect(), w = R.width / 8, loc = ev => [(ev.clientX - R.left) / w, (ev.clientY - R.top) / w], [ox, oy] = B.xy(a).map(v => v + .5), S = this.line(), E = S.length ? S[S.length - 1].P.play(S[S.length - 1].m) : B.pos, own = e.shiftKey ? INK.guard : e.ctrlKey || e.metaKey ? '#ff5a4d' : e.altKey ? INK.their : ''; let b = a, to = loc(e), tip = [ox, oy], raf = 0, on = true;
    const lay = svg('ink9 lv9'), hit = document.createElement('i'); hit.className = 'aim9'; B.mk.after(hit); B.root.append(lay); const put = (d, s) => { const [x, y] = B.xy(s); d.style.transform = `translate(${x * 100}%,${y * 100}%)`; }; hit.style.opacity = 0;
    const draw = () => { const T = b === a ? to : B.xy(b).map(v => v + .5), k = calm() ? 1 : .42; tip = [tip[0] + (T[0] - tip[0]) * k, tip[1] + (T[1] - tip[1]) * k]; const near = Math.hypot(T[0] - tip[0], T[1] - tip[1]) < .5, kn = b !== a && knight(T[0] - ox, T[1] - oy) && near, c = own || this.tint([a, b], E && E.b && E.b[a] ? E : B.pos); lay.innerHTML = b === a ? `<circle cx="${ox}" cy="${oy}" r=".43" fill="none" stroke="${own || '#ff5a4d'}" stroke-width=".07"/>` : arrow9(ox, oy, kn ? T[0] : tip[0], kn ? T[1] : tip[1], c, { L: kn }); if (on) raf = requestAnimationFrame(draw); };
    const mv = ev => { if (ev.pointerId !== id) return; to = loc(ev); const s = B.at(ev); if (s >= 0 && s !== b) { b = s; hit.style.opacity = b === a ? 0 : 1; if (b !== a) put(hit, b); } };
    const up = ev => { if (ev.pointerId !== id) return; on = false; cancelAnimationFrame(raf); for (const k of ['pointerup', 'pointercancel']) removeEventListener(k, up); removeEventListener('pointermove', mv); lay.remove(); hit.remove(); if (ev.type === 'pointercancel') return; const u = a === b ? [a] : [a, b], k = u.join(), had = was.some(z => z.join() === k); if (had) { B.user = was.filter(z => z.join() !== k); this.cl.delete(k); snd('wipe'); } else { if (own) this.cl.set(k, own); B.user = [...was, u]; this.K.still = true; } B.paint(); this.K.still = false; if (!had) { const L = this.line(), i = L.findIndex(s => s.u === u); snd('ink', i < 0 ? 0 : i + 1); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); draw();
  }
}
