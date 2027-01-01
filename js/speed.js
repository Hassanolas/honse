// Speedrun: one fixed course, one clock, and a list of times next to your best run. Like the people who finish games in ten minutes, only with a board.
import { $, el, icon, clicks, wait } from './ui.js';
import { Pos, other } from './chess.js';
import { Board } from './board.js';
import { state, save, xp } from './store.js';
import { play as snd, wake } from './sound.js';
import { confetti, burst } from './fx.js';
import { puzzleData, take, asPz } from './pzdata.js';

/** [name, puzzle theme or positions, how many] */
const COURSE = [['One move', 'mateIn1', 3], ['For free', 'hangingPiece', 2], ['Two rooks', ['8/8/4k3/8/8/3K4/8/R6R w - - 0 1', '8/3k4/8/8/8/8/1K6/R5R1 w - - 0 1', '8/8/3k4/8/8/8/4K3/R6R w - - 0 1'], 1], ['Two at once', 'fork', 2], ['The queen', ['8/8/3k4/8/8/8/3QK3/8 w - - 0 1', '8/8/4k3/8/8/8/3QK3/8 w - - 0 1', '8/8/8/3k4/8/8/3Q4/4K3 w - - 0 1'], 1], ['In two', 'mateIn2', 1]];
const WRONG = 5000, D = () => { const F = (state.fun = state.fun || {}); return (F.spd = F.spd || {}); };
export const spdBest = () => D().pb || 0;
export const clockOf = (ms, cs = true) => { const s = ms / 1000, m = Math.floor(s / 60), r = s - m * 60; return m ? `${m}:${cs ? r.toFixed(2).padStart(5, '0') : String(Math.floor(r)).padStart(2, '0')}` : cs ? r.toFixed(2) : String(Math.floor(r)); };
const delta = ms => `${ms < 0 ? '−' : '+'}${clockOf(Math.abs(ms)).replace(/(\.\d)\d$/, '$1')}`;

export function speed(host, o, nav) { return new Run(host, nav); }
class Run {
  constructor(host, nav) {
    this.nav = nav; this.on = true; this.host = host; host.innerHTML = `<div class="spd9"><header><button class="b ic1" data-do="leave" aria-label="Leave">${icon('arrow-left')}</button><div><small>Speedrun</small><b class="sgn9">Ready?</b></div><button class="b ic1" data-do="again" aria-label="From the start">${icon('rotate-ccw')}</button></header><div class="sbd9"></div><div class="srt9"><ol class="spl9"></ol><div class="stm9" role="timer"><b>0.00</b><small></small></div></div></div>`;
    this.b = new Board($('.sbd9', host), { onMove: m => this.move(m), nosure: true }); this.b.noFall = true; this.b.set(new Pos('8/8/4k3/8/8/3K4/8/R6R w - - 0 1'), { anim: false, quiet: true }); clicks(host, { leave: () => nav('fun'), again: () => this.ready(), go: () => this.start() });
    this.key = e => { if (e.target.closest && e.target.closest('input,textarea')) return; if (e.key === 'r' || e.key === 'R') this.ready(); else if (e.key === ' ' && !this.t0) { e.preventDefault(); this.start(); } }; document.addEventListener('keydown', this.key); this.ready();
  }
  destroy() { this.on = false; cancelAnimationFrame(this.raf); document.removeEventListener('keydown', this.key); }
  async ready() {
    const id = this.id = (this.id || 0) + 1; cancelAnimationFrame(this.raf); this.t0 = 0; this.pen = 0; this.sp = []; this.k = 0; this.n = 0; this.b.enable(null); this.list(); $('.stm9 b', this.host).textContent = '0.00'; $('.stm9 small', this.host).textContent = D().pb ? `Best ${clockOf(D().pb)}` : ''; $('.sgn9', this.host).textContent = 'Ready?';
    const d = D(); $$off(this.host); await puzzleData(); if (!this.on || this.id !== id) return; const at = Math.min(900, Math.max(420, (state.puzzle || 500) - 60)), used = new Set(); this.runs = COURSE.map(([, w, n]) => { if (Array.isArray(w)) return [{ fen: w[Math.floor(Math.random() * w.length)], mate: 1 }]; const L = take(w, at, 24, 140, used).map(asPz).filter(z => z.moves.length <= (w === 'mateIn2' ? 4 : w === 'mateIn1' ? 2 : 4)).slice(0, n); L.forEach(z => used.add(z.id)); return L; });
    this.show(this.runs[0][0], true); const c = el(`<div class="sgo9"><p>${d.n ? `Run ${d.n + 1}` : 'Ten boards. One clock. A wrong move costs five seconds.'}</p><button class="b p big" data-do="go">${icon('play')}Go</button></div>`); $('.sbd9', this.host).append(c);
  }
  list() {
    const d = D(); let was = 0; $('.spl9', this.host).innerHTML = COURSE.map(([t], i) => { const mine = this.sp[i], best = d.sp && d.sp[i], seg = mine !== undefined ? mine - was : 0, gold = mine !== undefined && (!d.g || d.g[i] === undefined || seg < d.g[i]); if (mine !== undefined) was = mine; return `<li class="${i === this.k && this.t0 ? 'nw' : ''}${gold ? ' gd' : ''}"><span>${t}</span><em class="${mine !== undefined && best !== undefined ? (mine <= best ? 'up' : 'dn') : ''}">${mine !== undefined && best !== undefined ? delta(mine - best) : ''}</em><b>${mine !== undefined ? clockOf(mine, mine < 6e4) : best !== undefined ? clockOf(best, best < 6e4) : '–'}</b></li>`; }).join('');
  }
  start() {
    if (this.t0 || !this.runs) return; wake(); const c = $('.sgo9', this.host); if (c) c.remove(); snd('start'); this.t0 = performance.now(); this.list(); this.show(this.runs[0][0]); const T = $('.stm9 b', this.host), best = D().pb, f = () => { if (!this.on || !this.t0) return; const t = this.now(); T.textContent = clockOf(t); T.classList.toggle('late', !!best && t > best); this.raf = requestAnimationFrame(f); }; f();
  }
  now() { return performance.now() - this.t0 + this.pen; }
  /** the next board. still: only to look at, before the clock runs */
  async show(z, still) {
    const id = this.at = (this.at || 0) + 1; this.z = z; this.i = 0; let p = new Pos(z.fen); this.me = z.mate ? p.turn : other(p.turn); this.b.turn(this.me === 'b'); $('.sgn9', this.host).textContent = this.t0 ? COURSE[this.k][0] : 'Ready?'; this.b.set(p, { anim: false, quiet: true }); this.p = p; if (still) return; if (!z.mate) { const m = p.find(z.moves[0]); await wait(140); if (!this.on || this.at !== id) return; this.p = p = p.play(m); this.b.set(p, { move: m, quiet: true }); this.i = 1; } this.b.enable(this.me);
  }
  miss(ms, t) { this.pen += ms; snd('bad'); const e = el(`<i class="pen9">+${ms / 1000}</i>`); $('.stm9', this.host).append(e); setTimeout(() => e.remove(), 900); if (t) $('.sgn9', this.host).textContent = t; }
  async move(m) {
    if (!this.t0) return; const id = this.at, q = this.p.play(m), over = !q.moves().length, mate = over && q.inCheck(), ok = () => this.on && this.at === id && this.t0; if (this.z.mate) {
      this.p = q; this.b.set(q, { move: m, quiet: false }); if (mate) return this.done(m); if (over || q.b.filter(Boolean).length < 3) { this.miss(10000, over ? 'Stalemate. Once more' : 'Gone. Once more'); return this.show(this.z); } this.b.enable(null); await wait(110); if (!ok()) return; const r = flee(q); this.p = q.play(r); this.b.set(this.p, { move: r, quiet: true }); if (this.p.b.filter(Boolean).length < 3) { this.miss(10000, 'Gone. Once more'); return this.show(this.z); } return this.b.enable(this.me);
    }
    if (m.uci !== this.z.moves[this.i] && !mate) { this.miss(WRONG); this.b.set(this.p, { anim: false, quiet: true }); return this.b.enable(this.me); } this.p = q; this.b.set(q, { move: m }); this.i++; if (mate || this.i >= this.z.moves.length) return this.done(m); this.b.enable(null); await wait(150); if (!ok()) return; const r = q.find(this.z.moves[this.i++]); this.p = q.play(r); this.b.set(this.p, { move: r, quiet: true }); this.b.enable(this.me);
  }
  async done(m) {
    this.b.enable(null); const [x, y, w] = this.b.center(m.to); burst(x, y, ['#fff', '#ffc94d'], 8, { z: w / 9, g: .03 }); this.n++; if (this.n < this.runs[this.k].length) { const id = ++this.at; await wait(90); return this.on && this.at === id && this.t0 && this.show(this.runs[this.k][this.n]); }
    const t = this.now(); this.sp.push(t); snd('good'); this.k++; this.n = 0; if (this.k >= COURSE.length) return this.end(t); this.list(); const id = ++this.at; await wait(120); if (this.on && this.at === id && this.t0) this.show(this.runs[this.k][0]);
  }
  end(t) {
    const d = D(), pb = !d.pb || t < d.pb, was = d.pb; cancelAnimationFrame(this.raf); this.t0 = 0; this.at++; this.list(); $('.stm9 b', this.host).textContent = clockOf(t); let a = 0; const seg = this.sp.map(x => { const s = x - a; a = x; return s; }); d.g = seg.map((s, i) => Math.round(Math.min(s, (d.g && d.g[i]) || 1e9))); d.n = (d.n || 0) + 1; if (pb) { d.pb = Math.round(t); d.sp = this.sp.map(Math.round); } save(); xp(pb ? 15 : 8, 'speed'); $('.sgn9', this.host).textContent = pb ? 'New best!' : 'Done'; $('.stm9 small', this.host).textContent = pb ? (was ? `${clockOf(was - t)} faster than ever` : 'Your first time') : `Best ${clockOf(d.pb)}`;
    if (pb) { confetti(120); snd('win'); } else snd('star'); const sum = d.g.reduce((x, y) => x + y, 0), c = el(`<div class="sgo9 fin8"><h2>${clockOf(t)}</h2><p>${pb ? was ? 'A new best.' : 'Now you have something to beat.' : `${clockOf(t - d.pb)} too slow.`}${d.n > 1 ? `<br>All your best parts together: ${clockOf(sum)}.` : ''}</p><button class="b p big" data-do="again">${icon('rotate-ccw')}Again</button></div>`); $('.sbd9', this.host).append(c);
  }
}
const $$off = h => h.querySelectorAll('.sgo9').forEach(x => x.remove());
/** the lonely king: takes what nobody protects, otherwise he stays in the middle as long as he can */
function flee(p) { const L = p.moves(), f = s => { const x = s & 7, y = s >> 3; return Math.abs(x - 3.5) + Math.abs(y - 3.5); }; return L.map(m => [(m.cap ? -20 : 0) + f(m.to) + Math.random() * .4, m]).sort((a, b) => a[0] - b[0])[0][1]; }
