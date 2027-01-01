// The Last Line, the screen. They come down, turn by turn, and everybody shows where they go next. The rules are in linerules.js.
import { $, el, esc, icon, clicks, calm, wait } from './ui.js';
import { Grid } from './grid.js';
import * as L from './linerules.js';
import { state, save, xp } from './store.js';
import { play as snd } from './sound.js';
import { confetti, burst, ring } from './fx.js';
import { src } from './board.js';

const ST = () => { const F = (state.fun = state.fun || {}); return (F.line = F.line || { n: 0, best: 0 }); }, bare = G => { const { r, ...x } = G; return JSON.parse(JSON.stringify(x)); }, whole = x => ({ ...JSON.parse(JSON.stringify(x)), r: Math.random });
const COL = { out: '#ff5a4a', hit: '#ff5a4a', go: '#f0f4f8' };
export function line(host, o, nav) { return new Line(host, o, nav); }
class Line {
  constructor(host, o, nav) {
    this.nav = nav; this.o = o; this.on = true; this.host = host; const S = ST(); host.innerHTML = `<div class="ngh mg"><header class="ngt"><button class="b ic1" data-do="leave" aria-label="Leave">${icon('arrow-left')}</button><b>The Last Line</b><span class="mgh" aria-label="Hearts"></span></header><div class="ngb"></div><div class="ngs"><div class="mgx"><small class="mgk"></small><b class="mgq"></b><p class="mgp"></p></div><div class="mgu"></div></div><div class="ngc"></div></div>`;
    this.g = new Grid($('.ngb', host), { onTap: (x, y) => this.tap(x, y) }); this.c = $('.ngc', host); this.undo = [];
    clicks(host, { leave: () => nav('fun'), skip: () => this.pass(), enough: () => this.end(), two: () => { this.G.tw--; this.extra = (this.extra || 0) + 1; snd('select'); this.draw(); this.say('Two moves this time.'); }, back: () => this.back(), again: () => this.fresh(), pick: k => this.picked(k) });
    if (S.g) { this.G = whole(S.g); this.undos = S.u || 0; this.paint(); if (S.o) this.reward(S.o); else this.turn('Where were we?'); } else this.fresh();
  }
  destroy() { this.on = false; }
  keep(o) { const S = ST(); S.g = this.G.over ? null : bare(this.G); S.u = this.undos; S.o = o || null; save(); }
  fresh() { ST().n++; this.G = L.start(); this.undos = 1; this.undo = []; const c = $('.mgw', this.host); if (c) c.remove(); this.paint(); this.turn('They come from the top. Don\'t let three of them through.'); }
  say(q, p = '') { $('.mgq', this.host).textContent = q; $('.mgp', this.host).textContent = p; }
  head() { const G = this.G, H = $('.mgh', this.host); H.innerHTML = `${Array.from({ length: Math.max(3, G.hp) }, (_, i) => `<i class="${i < G.hp ? 'on' : ''}">${icon('heart')}</i>`).join('')}`; $('.mgk', this.host).textContent = `Wave ${G.wave}${G.queue.length ? `, ${G.queue.length} more to come` : ''}${ST().best ? `. Best: ${ST().best}` : ''}`; $('.mgu', this.host).innerHTML = Object.entries(G.up).filter(([k]) => L.GIFTS[k] && L.GIFTS[k].ic).map(([k, n]) => `<span title="${esc(L.GIFTS[k].s)}">${icon(L.GIFTS[k].ic)}${esc(L.GIFTS[k].t)}${n > 1 ? ` ${n}` : ''}</span>`).join(''); }
  paint(still) { const G = this.G; this.g.set([...G.me.map(p => ({ id: 'm' + p.id, c: p.t, x: p.x, y: p.y, cls: this.sel === p ? 'sel' : '' })), ...G.foes.map(f => ({ id: 'f' + f.id, c: L.FOES[f.t].c || f.t, x: f.x, y: f.y, cls: `foe${f.hp > 1 ? ' shd' : ''}${f.w ? ' slp' : ''}`, n: f.hp > 1 ? f.hp : f.w ? 'z' : '' }))], { still }); this.head(); }
  /** the marks: where everybody goes next, and what the chosen piece can do */
  draw() {
    const G = this.G, A = [], red = []; this.P = new Map(); for (const f of G.foes) { const q = L.plan(G, f); this.P.set(f.id, q); if (!q) continue; A.push([f.x, f.y, q.x, Math.max(-.45, q.y), q.out ? COL.out : q.hit ? COL.hit : COL.go]); if (q.hit) red.push([q.x, q.y]); } this.g.arrows(A);
    const M = this.sel ? L.moves(G, this.sel).filter(m => !this.chain || m.hit) : []; this.M = M; this.g.marks({ red, lit: this.sel ? [[this.sel.x, this.sel.y]] : [], dot: M.filter(m => !m.hit).map(m => [m.x, m.y]), hit: M.filter(m => m.hit).map(m => [m.x, m.y]) });
    this.c.innerHTML = this.chain ? `<button class="b p big" data-do="enough">${icon('check')}Enough</button>` : `<button class="b" data-do="back"${this.undo.length && this.undos ? '' : ' disabled'}>${icon('undo-2')}Back${this.undos ? `<em class="cn1">${this.undos}</em>` : ''}</button>${G.tw > 0 && !this.extra ? `<button class="b" data-do="two">${icon('chevrons-right')}Twice</button>` : ''}<button class="b" data-do="skip">${icon('hourglass')}Wait</button>`;
  }
  turn(q) { this.busy = false; this.sel = null; this.chain = false; this.snap = bare(this.G); this.paint(); this.draw(); const G = this.G, out = [...this.P.values()].filter(q => q && q.out).length, hit = [...this.P.values()].filter(q => q && q.hit); this.say(q || (out ? (out > 1 ? `${out} of them get through now!` : 'One of them gets through now!') : hit.length ? 'Red: they take your piece next.' : L.frozen(G) ? 'They stand still this time.' : 'Your move.'), q ? 'The arrows show where they go next. Tap a piece of yours.' : ''); this.keep(); }
  tap(x, y) {
    if (this.busy || this.G.over) return; const G = this.G, m = this.sel && this.M.find(m => m.x === x && m.y === y); if (m) return this.go(m); const p = G.me.find(p => p.x === x && p.y === y); if (p && !this.chain) { this.sel = this.sel === p ? null : p; snd('select'); this.paint(); this.draw(); return; }
    const f = G.foes.find(f => f.x === x && f.y === y); if (f && !this.chain) { const q = this.P.get(f.id); this.sel = null; this.paint(); this.draw(); snd('tab'); return this.say(L.FOES[f.t].t, `${f.hp > 1 ? `Needs ${f.hp} hits. ` : ''}${f.w ? `Rests ${f.w === 1 ? 'one turn' : `${f.w} turns`}.` : q && q.out ? 'Gets through with the next step!' : q && q.hit ? 'Takes your piece with the next step.' : q ? 'The arrow shows the next step.' : 'Blocked. Another piece is in the way.'}`); } if (this.sel && !this.chain) { this.sel = null; this.paint(); this.draw(); }
  }
  async go(m) {
    this.busy = true; const G = this.G, p = this.sel; if (!this.chain && !this.extra2) this.undo = [this.snap]; const r = L.move(G, p, m.x, m.y), [x, y, w] = this.g.center(m.x, m.y); this.g.marks(); this.g.arrows();
    if (r.hurt) { this.g.bump('m' + p.id, m.x, m.y); snd('capture'); await wait(140); this.g.pop(m.x, m.y, 'Shield!', 'no'); ring(x, y, '#9fd6ff', w * .9, 6, .4); this.paint(); await wait(200); return this.end(); }
    this.paint(); snd(r.took ? 'capture' : 'move'); if (r.took) { this.run = (this.run || 0) + 1; burst(x, y, ['#ffd34f', '#fff', '#ff8a5a'], 12 + this.run * 6, { kind: 'star', v: 5 + this.run, z: w / 6, g: .08 }); if (this.run > 1) this.g.pop(m.x, m.y, `${this.run} in a row!`); } if (r.queen) { this.g.pop(m.x, m.y, 'A queen!'); snd('promote'); } await wait(r.took ? 210 : 120); if (!this.on) return;
    if (r.again) { this.busy = false; this.chain = true; this.draw(); return this.say('Take another one!', 'A piece may move again after every capture.'); } this.end();
  }
  pass() { if (this.busy) return; this.undo = [this.snap]; this.sel = null; this.end(); }
  /** your turn is over: now they move */
  async end() {
    const G = this.G; this.busy = true; this.chain = false; this.sel = null; this.run = 0; if (this.extra) { this.extra--; this.extra2 = true; this.busy = false; this.paint(); this.draw(); return this.say('One more move!'); } this.extra2 = false; this.c.innerHTML = ''; this.g.marks(); this.g.arrows(); await wait(160); if (!this.on) return; const ice = L.frozen(G), ev = L.foesMove(G);
    for (const e of ev) if (e.k === 'out' || e.k === 'gate') { const q = this.g.P.get('f' + e.f.id); if (q && !calm()) q.style.transform = this.g.at(e.f.x, -1); } this.paint(); if (ice) this.say('Frozen. Enemies don\'t move this turn.');
    for (const e of ev) { if (e.k === 'hit') { const [x, y, w] = this.g.center(e.p.x, e.p.y); snd('capture'); burst(x, y, ['#ff5a4a', '#fff'], 16, { v: 6, z: w / 8 }); this.g.pop(e.p.x, e.p.y, 'Lost', 'no'); } else if (e.k === 'out') { snd('bad'); const h = $('.mgh', this.host); if (!calm()) h.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 300 }); this.g.pop(e.f.x, 0, 'Through!', 'no'); } else if (e.k === 'gate') { this.g.pop(e.f.x, 0, 'The gate held!'); snd('good'); } }
    await wait(ev.some(e => e.k !== 'new') ? 520 : 260); if (!this.on) return; if (G.over) return this.lost(); if (G.clear) { xp(2, 'line'); snd('star'); confetti(40); return this.reward(L.offer(G)); } this.turn();
  }
  back() { if (!this.undo.length || !this.undos || this.busy) return; this.undos--; this.G = whole(this.undo.pop()); this.extra = 0; this.extra2 = false; snd('tab'); this.turn('Back again.'); }
  reward(O) {
    this.keep(O); this.busy = true; this.c.innerHTML = ''; this.g.marks(); this.g.arrows(); this.say(`Wave ${this.G.wave} is over.`, 'Take one thing.'); const n = el(`<div class="mgw"><h2>Take one</h2><div>${O.map(k => { const g = L.GIFTS[k]; return `<button data-do="pick" data-x="${k}"><i>${g.c ? `<img src="${src(g.c)}" alt="">` : icon(g.ic)}</i><b>${esc(g.t)}</b><small>${esc(g.s)}</small></button>`; }).join('')}</div></div>`); $('.ngb', this.host).append(n);
  }
  picked(k) { const n = $('.mgw', this.host); if (!n) return; n.remove(); snd('unlock'); L.take(this.G, k); L.nextWave(this.G); this.undos = Math.min(3, this.undos + 1); this.undo = []; this.turn(this.G.wave % 5 ? `Wave ${this.G.wave}.` : 'A strong enemy is coming.'); }
  lost() {
    const S = ST(), w = this.G.wave, first = w > (S.best || 0); S.best = Math.max(S.best || 0, w); this.keep(); xp(Math.min(20, w * 2), 'line'); this.busy = true; snd(first ? 'win' : 'lose'); if (first && w > 2) confetti(90); this.say(this.G.hp <= 0 ? 'They got through.' : 'All enemies are gone.', ''); this.c.innerHTML = `<button class="b big" data-do="leave">${icon('arrow-left')}Done</button><button class="b p big" data-do="again">${icon('rotate-ccw')}Again</button>`;
    $('.ngb', this.host).append(el(`<div class="mgw end"><small>You held the line for</small><strong>${w}</strong><b>${w === 1 ? 'wave' : 'waves'}</b><p>${this.G.took} of them taken${first && S.n > 1 ? '. Your best!' : S.best > w ? `. Your best is ${S.best}` : ''}</p></div>`)); if (this.o.road) import('./road.js').then(R => R.roadDone(this.o.road, 'ok'));
  }
}
