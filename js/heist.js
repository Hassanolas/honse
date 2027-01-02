// The Heist, the screen: get the crown, and don't be seen. The rules are in heistrules.js, the rooms in heistlv.js.
import { waveG } from './special.js';
import { $, $$, el, esc, icon, clicks, calm, wait, sheet } from './ui.js';
import { Grid } from './grid.js';
import * as H from './heistrules.js';
import ROOMS from './heistlv.js';
import { state, save, xp } from './store.js';
import { play as snd } from './sound.js';
import { confetti, burst } from './fx.js';

const LV = [{ w: 5, h: 5, t: 'N', me: [1, 0], goal: [3, 4], back: 0, wl: [[2, 2]], g: [['p', [[2, 3]]]], n: 2, c: 2 }, { w: 5, h: 6, t: 'N', me: [0, 0], goal: [4, 5], back: 0, wl: [[2, 3]], g: [['p', [[1, 3]]], ['p', [[4, 4]]]], n: 3, c: 3 }, ...ROOMS].map(L => { const s = H.solve(L), c = H.solve(L, { clean: true }); return { ...L, n: s ? s.n : L.n, c: c ? c.n : L.c }; });
const CH = [['The side door', 0], ['They walk', 8], ['Another piece plays', 14], ['Long hallways', 20], ['There and back again', 26]], WHO = { N: 'a horse', B: 'a bishop', R: 'a rook', K: 'a king' };
export const ST = k => { const F = (state.fun = state.fun || {}); return (F[k] = F[k] || { n: 0, st: {}, at: 0 }); };
/** the list of rooms or traps, with the stars one has. go(i) opens one */
export function shelf(title, n, S, chapters, go) {
  const open = i => i === 0 || S.st[i] || S.st[i - 1] || S.st[i - 2], d = sheet(`<h2 class="h">${title}</h2>${chapters.map(([t, a], k) => { const b = k < chapters.length - 1 ? chapters[k + 1][1] : n; return `<h3 class="h3">${t}</h3><div class="shf3">${Array.from({ length: b - a }, (_, q) => { const i = a + q, s = S.st[i] || 0; return `<button data-i="${i}" class="${s ? 'ok' : ''}${i === S.at ? ' on' : ''}"${open(i) ? '' : ' disabled'}><b>${i + 1}</b><span>${[1, 2, 3].map(j => `<i class="${j <= s ? 'on' : ''}">${icon('star')}</i>`).join('')}</span></button>`; }).join('')}</div>`; }).join('')}`, { cls: 'wide' }); d.root.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && !b.disabled) { d.close(); go(+b.dataset.i); } });
}
export const stars = k => `<span class="strs3">${[1, 2, 3].map(j => `<i class="${j <= k ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>`;
/** the frame of a small game with levels: board, words, buttons */
export const frame = (host, t) => { host.innerHTML = `<div class="ngh mg"><header class="ngt"><button class="b ic1" data-do="leave" aria-label="Leave">${icon('arrow-left')}</button><b>${t}</b><button class="b s mgl" data-do="list">${icon('layout-grid')}<span></span></button></header><div class="ngb"></div><div class="ngs"><div class="mgx"><small class="mgk"></small><b class="mgq"></b><p class="mgp"></p></div><div class="mgu"></div></div><div class="ngc"></div></div>`; };

export function heist(host, o, nav) { return new Heist(host, o, nav); }
class Heist {
  constructor(host, o, nav) {
    this.nav = nav; this.o = o; this.on = true; this.host = host; frame(host, 'The Heist'); this.c = $('.ngc', host); this.S0 = ST('heist');
    clicks(host, { leave: () => nav('fun'), list: () => shelf('The Heist', LV.length, this.S0, CH, i => this.open(i)), back: () => this.back(), again: () => this.open(this.i), hint: () => this.hint(), next: () => this.open(Math.min(LV.length - 1, this.i + 1)) });
    this.key = e => { if (this.won && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); this.open(Math.min(LV.length - 1, this.i + 1)); } else if (e.key === 'ArrowLeft' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) this.back(); }; document.addEventListener('keydown', this.key); this.open(Math.min(LV.length - 1, this.S0.at || 0));
  }
  destroy() { this.on = false; document.removeEventListener('keydown', this.key); }
  say(q, p = '') { $('.mgq', this.host).textContent = q; $('.mgp', this.host).textContent = p; }
  open(i) {
    this.i = i; this.S0.at = i; save(); const L = (this.L = LV[i]), b = $('.ngb', this.host); b.innerHTML = ''; b.style.setProperty('--ar', L.w / L.h); this.g = new Grid(b, { w: L.w, h: L.h, onTap: (x, y) => this.tap(x, y) }); this.s = H.begin(L); this.past = []; this.won = this.busy = false; this.hinted = 0; $('.mgl span', this.host).textContent = `${i + 1}`; const c = CH.filter(c => c[1] <= i).pop(); $('.mgk', this.host).textContent = `${c[0]}. Room ${i + 1} of ${LV.length}`;
    this.paint(true); this.draw(); this.say(i === 0 ? 'Get the crown.' : i < 8 ? 'Nobody may see you.' : L.back ? 'The crown, and back to the door.' : `You are ${WHO[L.t]}.`, i === 0 ? 'Red is what they see right after your step. Don\'t stand there.' : i === 8 ? 'These ones walk. The arrow shows their next step. Red is always what they see after it.' : i === 14 ? 'This time you play another piece.' : L.back && !this.S0.bk ? 'Gold first. Then out through the door you came from.' : '');
  }
  paint(still) { const { L, s } = this; this.g.set([{ id: 'me', c: L.t, x: s.me[0], y: s.me[1] }, ...L.g.map((g, i) => { const [x, y] = H.spot(g, s.t); return s.alive[i] ? { id: 'g' + i, c: g[0], x, y } : null; }).filter(Boolean)], { still }); }
  draw(hint) {
    const { L, s } = this, red = new Map(), A = []; L.g.forEach((g, i) => { if (!s.alive[i]) return; for (const q of H.sees(L, i, s.t + 1, s.alive)) red.set(q.join(), q); const [a, b] = H.spot(g, s.t), [c, d] = H.spot(g, s.t + 1); if (a !== c || b !== d) A.push([a, b, c, d, '#f0f4f8']); }); this.M = this.won || s.by >= 0 ? [] : H.moves(L, s.me, s.t, s.alive);
    this.g.marks({ wall: L.wl, see: [...red.values()], goal: s.got ? [] : [L.goal], door: L.back ? [L.me] : [], dot: this.M.filter(m => m.take < 0).map(m => [m.x, m.y]), hit: this.M.filter(m => m.take >= 0).map(m => [m.x, m.y]), teal: hint ? [hint] : [] }); this.g.arrows(A);
    $('.mgu', this.host).innerHTML = `<span>${icon('footprints')}${s.n} of ${L.n}</span><span>${icon('hand')}${s.took ? `${s.took} taken` : 'No piece taken'}</span>${s.got && L.back ? `<span class="gd">${icon('crown')}You have it</span>` : ''}`; this.c.innerHTML = this.won ? `<button class="b big" data-do="again">${icon('rotate-ccw')}Again</button><button class="b p big" data-do="next">Next${icon('arrow-right')}</button>` : `<button class="b" data-do="back"${this.past.length ? '' : ' disabled'}>${icon('undo-2')}Back</button><button class="b" data-do="again"${this.past.length ? '' : ' disabled'}>${icon('rotate-ccw')}Again</button><button class="b" data-do="hint">${icon('lightbulb')}Hint</button>`;
  }
  async tap(x, y) {
    if (this.busy || this.won || this.s.by >= 0) return; const m = this.M.find(m => m.x === x && m.y === y); if (!m) return; this.busy = true; const { L } = this, was = this.s, n = H.step(L, was, m); this.past.push(was); this.g.marks({ wall: L.wl, goal: n.got ? [] : [L.goal], door: L.back ? [L.me] : [] }); this.g.arrows();
    this.s = { ...was, me: n.me, alive: n.alive }; this.paint(); snd(m.take >= 0 ? 'capture' : 'move'); if (n.got && !was.got) { const [a, b, w] = this.g.center(x, y); burst(a, b, ['#ffd34f', '#fff'], 24, { kind: 'star', v: 7, z: w / 5, g: .05 }); snd('star'); } await wait(calm() ? 40 : 230); if (!this.on) return; this.s = n; this.paint(); await wait(calm() ? 30 : 210); if (!this.on) return; this.busy = false;
    if (n.by >= 0) { snd('bad'); const [a, b] = H.spot(L.g[n.by], n.t); this.draw(); this.g.marks({ wall: L.wl, goal: n.got ? [] : [L.goal], red: [n.me] }); this.g.arrows([[a, b, n.me[0], n.me[1], '#ff4a3a']]); this.g.pop(a, b, 'Hey!', 'no'); return this.say('Seen!', 'Go back a step and try another way.'); }
    if (n.won) return this.win(); this.draw(); if (n.got && !was.got && L.back) { this.S0.bk = 1; this.say('You have it. Now out!', 'Back to the door.'); } else if (m.take >= 0) this.say('One less.', 'Nobody heard that.'); else this.say(['Quiet.', 'Keep going.', 'Nobody saw that.', 'Shh.'][n.n % 4]);
  }
  win() {
    this.won = true; waveG(this.g, ...this.L.goal); const { L, s, S0 } = this, k = 1 + (s.took ? 0 : 1) + (s.n <= (s.took ? L.n : L.c) ? 1 : 0), was = S0.st[this.i] || 0; S0.st[this.i] = Math.max(was, this.hinted > 2 ? Math.min(k, 2) : k); if (!was) { S0.n++; xp(3, 'heist'); } save(); this.draw(); confetti(70); snd('win'); this.say(k === 3 ? 'A perfect job.' : 'Got it!', ''); $('.mgp', this.host).innerHTML = `${stars(k)}${s.took ? '<small>Another star if you take no piece.</small>' : s.n > L.c ? `<small>It can be done in ${L.c}.</small>` : ''}`; if (this.o.road) import('./road.js').then(R => R.roadDone(this.o.road, 'win'));
  }
  back() { if (this.busy || !this.past.length) return; this.won = false; this.s = this.past.pop(); snd('tab'); this.paint(); this.draw(); this.say('One step back.'); }
  hint() { if (this.won) return; if (this.s.by >= 0) return this.back(); const r = H.solve(this.L, { from: this.s, clean: !this.s.took }) || H.solve(this.L, { from: this.s }); if (!r) { this.say('There is no way out from here.', 'Go back a few steps.'); return snd('bad'); } this.hinted++; snd('select'); this.draw(r.way[0]); this.say('Here.', `${r.n} more ${r.n === 1 ? 'step' : 'steps'}.`); }
}
