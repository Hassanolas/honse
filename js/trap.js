// The Trap: a king, and a few pieces that are missing. Put them on the board so that it is checkmate. All of them come from real games (traplv.js).
import { waveG } from './special.js';
import { $, clicks, icon, wait, el } from './ui.js';
import { Grid } from './grid.js';
import LV from './traplv.js';
import { Pos } from './chess.js';
import { ST, shelf, stars, frame } from './heist.js';
import { save, xp } from './store.js';
import { play as snd } from './sound.js';
import { confetti, burst } from './fx.js';
import { src } from './board.js';

const CH = [['One is missing', 0], ['Two of them', 10], ['Two, and it gets tight', 24], ['Three', 32]], NAME = { Q: 'queen', R: 'rook', B: 'bishop', N: 'horse' }, xy = s => [s % 8, s >> 3];
export function trap(host, o, nav) { return new Trap(host, o, nav); }
class Trap {
  constructor(host, o, nav) {
    this.nav = nav; this.o = o; this.on = true; this.host = host; frame(host, 'The Trap'); this.c = $('.ngc', host); this.S0 = ST('trap'); this.g = new Grid($('.ngb', host), { onTap: (x, y) => this.tap(x + 8 * y) });
    clicks(host, { leave: () => nav('fun'), list: () => shelf('The Trap', LV.length, this.S0, CH, i => this.open(i)), pc: k => { if (this.done) return; this.sel = this.sel === +k ? -1 : +k; snd('select'); this.draw(); }, clear: () => { this.put = {}; this.sel = 0; this.bad = null; snd('tab'); this.draw(); this.say('Once more.'); }, hint: () => this.hint(), next: () => this.open(Math.min(LV.length - 1, this.i + 1)), again: () => this.open(this.i) });
    this.key = e => { if (this.done && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); this.open(Math.min(LV.length - 1, this.i + 1)); } }; document.addEventListener('keydown', this.key); this.open(Math.min(LV.length - 1, this.S0.at || 0));
  }
  destroy() { this.on = false; document.removeEventListener('keydown', this.key); }
  say(q, p = '') { $('.mgq', this.host).textContent = q; $('.mgp', this.host).textContent = p; }
  open(i) { this.i = i; this.S0.at = i; save(); const L = (this.L = LV[i]); this.p = new Pos(`${L.f} b - - 0 1`); this.put = {}; this.sel = 0; this.tries = this.helped = 0; this.done = false; this.bad = null; $('.mgl span', this.host).textContent = `${i + 1}`; const c = CH.filter(c => c[1] <= i).pop(); $('.mgk', this.host).textContent = `${c[0]}. Trap ${i + 1} of ${LV.length}`; this.draw(true); this.say(L.h.length > 1 ? `Checkmate with ${L.h.length} pieces.` : `Where does the ${NAME[L.h]} go?`, i === 0 ? 'Tap a square. It has to be checkmate at once: he is attacked, and nothing helps him.' : L.n === 1 ? 'There is only one answer.' : L.n > 40 ? 'There are many answers.' : ''); }
  /** the board with everything that was put on it */
  now() { const q = this.p.clone(); for (const [k, s] of Object.entries(this.put)) q.b[s] = this.L.h[k]; return q; }
  draw(still) {
    const b = this.now().b, L = this.L, used = new Set(Object.values(this.put)); this.g.set([...this.p.b.map((c, s) => c && { id: 's' + s, c, x: s % 8, y: s >> 3 }).filter(Boolean), ...Object.entries(this.put).map(([k, s]) => ({ id: 'h' + k, c: L.h[k], x: s % 8, y: s >> 3, cls: this.done ? '' : 'sel' }))], { still }); void b; const B = this.bad; this.g.marks({ teal: this.hsq !== undefined && this.hsq >= 0 ? [xy(this.hsq)] : [], dot: B ? B.go.map(xy) : [], lit: [...used].map(xy) }); this.g.arrows(B ? B.ar.map(([a, c, col]) => [...xy(a), ...xy(c), col]) : []);
    $('.mgu', this.host).innerHTML = `<div class="tray">${[...L.h].map((c, k) => `<button data-do="pc" data-x="${k}" class="${k in this.put ? 'out' : ''}${k === this.sel && !this.done ? ' on' : ''}" aria-label="${NAME[c]}"><img src="${src(c)}" alt=""></button>`).join('')}</div>`;
    this.c.innerHTML = this.done ? `<button class="b big" data-do="again">${icon('rotate-ccw')}Again</button><button class="b p big" data-do="next">Next${icon('arrow-right')}</button>` : `<button class="b" data-do="clear"${Object.keys(this.put).length ? '' : ' disabled'}>${icon('rotate-ccw')}Clear</button><button class="b" data-do="hint">${icon('lightbulb')}Hint</button>`;
  }
  tap(s) {
    if (this.done) return; const k = Object.keys(this.put).find(k => this.put[k] === s); this.bad = null; this.hsq = -1; if (k !== undefined) { delete this.put[k]; this.sel = +k; snd('tab'); return this.draw(); } if (this.p.b[s]) return snd('bad'); let i = this.sel; if (i < 0 || i >= this.L.h.length) i = [...this.L.h].findIndex((_, q) => !(q in this.put)); if (i < 0) i = 0; this.put[i] = s; snd('move'); this.sel = [...this.L.h].findIndex((_, q) => !(q in this.put)); this.draw(); if (this.sel < 0) this.check();
  }
  /** is he caught? if not, it shows why */
  async check() {
    const q = this.now(), K = q.king('b'), c = q.inCheck(), M = q.moves(); await wait(180); if (!this.on) return; if (c && !M.length) return this.win(); this.tries++; snd('bad'); const run = M.filter(m => m.from === K), cut = M.filter(m => m.from !== K), at = c ? q.attackers(K, 'w') : []; this.bad = !c ? null : { go: run.map(m => m.to), ar: [...at.slice(0, 1).map(s => [s, K, '#ffd34f']), ...cut.slice(0, 3).map(m => [m.from, m.to, '#ff5a4a'])] }; this.sel = 0; this.draw();
    if (!c) this.say(M.length ? 'He is not even attacked.' : 'Stalemate. The king can\'t move, but he is not in check.', 'Checkmate starts with a check.'); else if (run.length) this.say(run.length === 1 ? 'He gets away. One way out!' : `He gets away. ${run.length} ways out.`, 'The green dots show where he can go.'); else this.say(cut[0].to === at[0] ? 'They take your piece.' : 'A piece can block the check.', 'The red arrow shows who helps him.');
  }
  win() {
    this.done = true; { const q9 = this.p.king('b'); waveG(this.g, q9 % 8, q9 >> 3, '#ff6a5e', 'in'); } const k = Math.max(1, 3 - Math.min(2, (this.tries > 1 ? 1 : 0) + (this.tries > 4 ? 1 : 0) + this.helped)), S = this.S0, was = S.st[this.i] || 0; S.st[this.i] = Math.max(was, k); if (!was) { S.n++; xp(2, 'trap'); } save(); this.bad = null; const K = this.p.king('b'), [x, y] = xy(K), [a, b, w] = this.g.center(x, y); burst(a, b, ['#ffd34f', '#fff', '#ff5a4a'], 34, { kind: 'star', v: 8, z: w / 5, g: .06 }); this.draw(); this.g.pop(x, y, 'Checkmate!'); confetti(60); snd('win'); this.say(k === 3 ? 'Snap.' : 'Got him!'); $('.mgp', this.host).innerHTML = stars(k); if (this.o.road) import('./road.js').then(R => R.roadDone(this.o.road, 'win'));
  }
  hint() { if (this.done) return; const L = this.L, a = L.a, free = a.findIndex(([c, s], j) => !Object.entries(this.put).some(([k, q]) => q === s && L.h[k] === c)); if (free < 0) return; this.helped++; const [c, s] = a[free]; for (const k of Object.keys(this.put)) if (this.put[k] === s) delete this.put[k]; this.sel = [...L.h].findIndex((h, k) => h === c && !(k in this.put)); if (this.sel < 0) { this.put = {}; this.sel = [...L.h].indexOf(c); } this.hsq = s; this.bad = null; snd('select'); this.draw(); this.say(`The ${NAME[c]} likes this square.`, 'That is one way. There may be others.'); }
}
