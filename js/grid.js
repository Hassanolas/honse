// A small board for the small games: any size, pieces with names that walk smoothly, marks, arrows, taps. It wears the same squares and pieces as the big board.
import { el, calm } from './ui.js';
import { src } from './board.js';

const pieceUrl = c => `url("${src(c)}")`;

export class Grid {
  /** w, h: how many squares. onTap(x, y): y counts from the bottom */
  constructor(host, { w = 8, h = 8, onTap = null } = {}) {
    this.w = w; this.h = h; this.P = new Map(); this.onTap = onTap; this.root = el(`<div class="board grd" style="--gw:${w};--gh:${h}"><div class="sqs"></div><div class="marks"></div><div class="pcs"></div><svg class="arr" viewBox="0 0 ${w * 10} ${h * 10}" aria-hidden="true"></svg><div class="tops"></div></div>`); host.append(this.root);
    const q = s => this.root.querySelector(s); this.sq = q('.sqs'); this.mk = q('.marks'); this.pc = q('.pcs'); this.sv = q('.arr'); this.tp = q('.tops'); let s = ''; for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) s += `<i class="${(x + y) % 2 ? 'l' : 'd'}" data-at="${x},${y}"></i>`; this.sq.innerHTML = s;
    this.root.addEventListener('pointerdown', e => { const r = this.root.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * w), y = h - 1 - Math.floor((e.clientY - r.top) / r.height * h); if (this.onTap && x >= 0 && y >= 0 && x < w && y < h) { e.preventDefault(); this.onTap(x, y); } });
  }
  at(x, y) { return `translate(${x * 100}%,${(this.h - 1 - y) * 100}%)`; }
  center(x, y) { const r = this.root.getBoundingClientRect(), s = r.width / this.w; return [r.left + (x + .5) * s, r.top + (this.h - y - .5) * s, s]; }
  /** L: [{ id, c: 'N' white or 'n' black, x, y, cls, n: a small number on it }]. who is not in the list goes */
  set(L, o = {}) {
    const keep = new Set(); for (const q of L) {
      keep.add(q.id); let p = this.P.get(q.id); const neu = !p; if (neu) { p = el('<div class="pc"><em></em></div>'); this.P.set(q.id, p); this.pc.append(p); } p.className = `pc ${q.cls || ''}${o.still || neu ? ' still' : ''}`; if (p.dataset.p !== q.c) { p.dataset.p = q.c; p.style.backgroundImage = q.img ? `url(${q.img})` : pieceUrl(q.c); } const t = this.at(q.x, q.y); if (p.style.transform !== t) { p.style.transform = t; p.style.zIndex = 3; setTimeout(() => { p.style.zIndex = ''; }, 260); } p.firstChild.textContent = q.n || ''; if (neu && !o.still && !calm()) p.animate([{ opacity: 0, translate: '0 -40%' }, { opacity: 1, translate: '0 0' }], { duration: 240, easing: 'ease-out' });
    }
    for (const [id, p] of this.P) if (!keep.has(id)) { this.P.delete(id); if (o.still || calm()) p.remove(); else p.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: .6 }], { duration: 190, fill: 'forwards' }).finished.then(() => p.remove(), () => p.remove()); }
  }
  /** M: { dot, hit, red, lit, teal, wall: [[x, y], ...] } */
  marks(M = {}) { this.mk.innerHTML = Object.entries(M).flatMap(([k, L]) => (L || []).map(([x, y]) => `<i class="g-${k}" style="transform:${this.at(x, y)}"></i>`)).join(''); }
  /** A: [[x1, y1, x2, y2, colour]]. short arrows that do not touch the piece they start from */
  arrows(A = []) {
    const H = this.h * 10; this.sv.innerHTML = A.map(([a, b, c, d, col = '#e5544a']) => { const x1 = a * 10 + 5, y1 = H - b * 10 - 5, x2 = c * 10 + 5, y2 = H - d * 10 - 5, L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L, sx = x1 + ux * 3.4, sy = y1 + uy * 3.4, ex = x2 - ux * 3.2, ey = y2 - uy * 3.2, px = -uy, py = ux; return `<g fill="${col}" stroke="#14181d" stroke-width=".34" stroke-linejoin="round" paint-order="stroke"><path d="M${sx + px * .6} ${sy + py * .6}L${ex + px * .6} ${ey + py * .6}L${ex + px * 1.7} ${ey + py * 1.7}L${x2 - ux * .4} ${y2 - uy * .4}L${ex - px * 1.7} ${ey - py * 1.7}L${ex - px * .6} ${ey - py * .6}L${sx - px * .6} ${sy - py * .6}z"/></g>`; }).join('');
  }
  /** a word that jumps up from a square */
  pop(x, y, t, cls = '') { this.tp.innerHTML = ''; const n = el(`<b class="gpop ${cls}">${t}</b>`); n.style.left = `${(x + .5) * 100 / this.w}%`; n.style.top = `${(this.h - y - .5) * 100 / this.h}%`; this.tp.append(n); setTimeout(() => n.remove(), 1000); }
  /** a small jump towards a square and back: a hit that did not take */
  bump(id, x, y) { const p = this.P.get(id); if (!p || calm()) return; const t = p.style.transform, m = this.at(x, y); p.animate([{ transform: t }, { transform: m, offset: .45 }, { transform: t }], { duration: 300, easing: 'ease-in-out' }); }
}
