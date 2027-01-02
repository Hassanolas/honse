// Red Thread, the screen: two dolls hang on one thread. Move one, and it drags the other one along. The rules are in threadrules.js, the levels in threadlv.js.
import { waveG } from './special.js';
import { $, $$, el, icon, clicks, calm, wait } from './ui.js';
import { Grid } from './grid.js';
import * as T from './threadrules.js';
import LV from './threadlv.js';
import { ST, shelf, stars, frame } from './heist.js';
import { save, xp } from './store.js';
import { play as snd } from './sound.js';
import { src } from './board.js';

const CH = [['Two of you', 0], ['Don\'t look down', 8], ['They look', 16], ['Scissors', 24], ['A third one', 32]];
const SAY = { 0: ['Two dolls. One thread.', 'Move one doll, and the other one makes the same move. Take every enemy.'], 8: ['There are holes now.', 'Whoever gets dragged can\'t see where it goes.'], 16: ['They opened their eyes.', 'Red squares are attacked. Neither doll may stand there.'], 24: ['Somebody left scissors here.', 'Step on them, and the thread is gone. It never comes back.'], 32: ['A third one.', 'Nobody asked it.'] };
const WON = ['Empty.', 'Nobody claps.', 'Good.', 'Put them back on the shelf.', 'That was everybody.', 'Quiet again.', 'One more line on the wall.', 'The thread holds.'], NAME = { N: 'horse', B: 'bishop', R: 'rook', K: 'king' };
const img = (t, mine) => src(mine ? t : t.toLowerCase(), 'gry', '3d');
/** lines on a wall, five belong together */
const tally = n => { let h = '', x = 0; for (let i = 0; i < n; i++) { const k = i % 5; if (k === 4) { h += `<path d="M${x - 29} 21L${x - 1} 5"/>`; x += 9; } else { h += `<path d="M${x + (i * 7) % 3 * .5} 3l${(i * 5) % 3 * .6 - .6} 19"/>`; x += 7; } } return n ? `<svg class="tly" viewBox="-3 0 ${Math.max(40, x + 4)} 25" aria-label="${n} done">${h}</svg>` : ''; };

export function thread(host, o, nav) { return new Thread(host, o, nav); }
class Thread {
  constructor(host, o, nav) {
    this.nav = nav; this.o = o; this.on = true; this.host = host; frame(host, 'Red Thread'); host.firstElementChild.classList.add('rth'); this.c = $('.ngc', host); this.S0 = ST('thread');
    clicks(host, { leave: () => nav('fun'), list: () => shelf('Red Thread', LV.length, this.S0, CH, i => this.open(i)), back: () => this.back(), again: () => this.open(this.i), hint: () => this.hint(), next: () => this.open(Math.min(LV.length - 1, this.i + 1)) });
    this.key = e => { if (this.won && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); this.open(Math.min(LV.length - 1, this.i + 1)); } else if (e.key === 'ArrowLeft' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) this.back(); }; document.addEventListener('keydown', this.key); this.open(Math.min(LV.length - 1, this.S0.at || 0));
  }
  destroy() { this.on = false; cancelAnimationFrame(this.raf); document.removeEventListener('keydown', this.key); }
  say(q, p = '') { $('.mgq', this.host).textContent = q; $('.mgp', this.host).textContent = p; }
  open(i) {
    this.i = i; this.S0.at = i; save(); const L = (this.L = LV[i]), b = $('.ngb', this.host); b.innerHTML = ''; b.style.setProperty('--ar', L.w / L.h); this.g = new Grid(b, { w: L.w, h: L.h, onTap: (x, y) => this.tap(x, y) }); const root = this.g.root; root.classList.add('thb');
    root.append(el(`<svg class="thl" viewBox="0 0 ${L.w * 100} ${L.h * 100}" aria-hidden="true"></svg>`)); this.sv = $('.thl', root); this.s = T.begin(L); this.past = []; this.sel = -1; this.won = this.busy = false; this.hinted = 0; $('.mgl span', this.host).textContent = `${i + 1}`; const c = CH.filter(c => c[1] <= i).pop(); $('.mgk', this.host).innerHTML = `${c[0]}${tally(Object.keys(this.S0.st).length)}`;
    this.paint(true); this.draw(); this.say(...(SAY[i] || [L.e.length > 4 ? 'So many of them.' : ['Again.', 'Take everybody.', 'They wait.', 'Nobody moves but you.'][i % 4], i < 3 ? 'Tap one of the white ones first.' : ''])); this.line();
  }
  who(j) { return this.L.d[j][0]; }
  paint(still) { const { L, s } = this; this.g.set([...L.d.map((d, j) => ({ id: 'd' + j, c: d[0], img: img(d[0], true), x: s.d[j][0], y: s.d[j][1], cls: j === this.sel ? 'sel' : '' })), ...L.e.map((e, j) => (s.a[j] ? { id: 'e' + j, c: e[0].toLowerCase(), img: img(e[0], false), x: e[1], y: e[2] } : null)).filter(Boolean)], { still }); }
  /** the thread between two dolls hangs down a little. k: how much it swings */
  line(k = 0, ends = null) {
    const { L, s } = this; if (s.cut && !this.fall) { this.sv.innerHTML = ''; return; } const P = ends || s.d.map(([x, y]) => [x * 100 + 50, (L.h - 1 - y) * 100 + 62]); let h = ''; for (let j = 0; j < P.length - 1; j++) { const [a, b] = P[j], [c, d] = P[j + 1], far = Math.hypot(c - a, d - b), sag = Math.max(14, 62 - far * .09) + k * 26, w = Math.sin(k * 7) * 14 * Math.abs(k), p = `M${a.toFixed(1)} ${b.toFixed(1)}C${(a + (c - a) * .25 + w).toFixed(1)} ${(b + (d - b) * .25 + sag).toFixed(1)} ${(a + (c - a) * .75 + w).toFixed(1)} ${(b + (d - b) * .75 + sag).toFixed(1)} ${c.toFixed(1)} ${d.toFixed(1)}`; h += `<path class="sh" d="${p}" transform="translate(5 9)"/><path d="${p}"/><circle cx="${a}" cy="${b}" r="5"/><circle cx="${c}" cy="${d}" r="5"/>`; } this.sv.innerHTML = h;
  }
  /** the thread follows the dolls while they fly, and swings out */
  swing(from, ms = 620) { cancelAnimationFrame(this.raf); const { L } = this, to = this.s.d; if (calm()) return this.line(); const t0 = performance.now(), ez = t => 1 - (1 - t) ** 3, f = t => { if (!this.on) return; const q = Math.min(1, (t - t0) / ms), m = ez(Math.min(1, q / .42)), P = to.map(([x, y], j) => { const [a, b] = from[j]; return [(a + (x - a) * m) * 100 + 50, (L.h - 1 - (b + (y - b) * m)) * 100 + 62]; }); this.line(Math.cos(q * 11) * (1 - q) * .9, P); if (q < 1) this.raf = requestAnimationFrame(f); else this.line(); }; this.raf = requestAnimationFrame(f); }
  /** cut: both halves fall down */
  drop(from) { const P = from.map(([x, y]) => [x * 100 + 50, (this.L.h - 1 - y) * 100 + 62]); this.sv.innerHTML = P.slice(1).map(([c, d], j) => { const [a, b] = P[j], x = (a + c) / 2, y = (b + d) / 2; return `<path d="M${a} ${b}Q${(a + x) / 2} ${(b + y) / 2 + 30} ${x} ${y}"/><path d="M${c} ${d}Q${(c + x) / 2} ${(d + y) / 2 + 30} ${x} ${y}"/>`; }).join(''); if (calm()) { this.sv.innerHTML = ''; return; } for (const p of $$('path', this.sv)) p.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(90px)', opacity: 0 }], { duration: 700, easing: 'ease-in', fill: 'forwards' }); setTimeout(() => { if (this.s.cut) this.sv.innerHTML = ''; }, 720); }
  draw(hint) {
    const { L, s } = this, red = new Map(); if (L.eyes) L.e.forEach((e, j) => { if (s.a[j]) for (const q of T.looks(L, s, j)) red.set(q.join(), q); }); this.M = this.won || this.sel < 0 ? [] : T.moves(L, s, this.sel); const ok = this.M.filter(m => m.r.ok), no = this.M.filter(m => !m.r.ok), on = (x, y) => L.e.some((e, j) => s.a[j] && e[1] === x && e[2] === y);
    this.g.marks({ wall: L.wl, hole: L.ho, see: [...red.values()], cut: L.sc && !s.cut ? [L.sc] : [], dot: ok.filter(m => !on(m.x, m.y)).map(m => [m.x, m.y]), hit: ok.filter(m => on(m.x, m.y)).map(m => [m.x, m.y]), no: no.map(m => [m.x, m.y]), teal: hint ? [hint] : [] }); this.paint();
    $('.mgu', this.host).innerHTML = `<span>${icon('footprints')}${s.n} of ${L.n}</span><span>${icon('swords')}${s.a.reduce((a, b) => a + b, 0)} left</span>${s.cut ? `<span class="gd">${icon('scissors')}Free</span>` : ''}`;
    this.c.innerHTML = this.won ? `<button class="b big" data-do="again">${icon('rotate-ccw')}Again</button><button class="b p big" data-do="next">Next${icon('arrow-right')}</button>` : `<button class="b" data-do="back"${this.past.length ? '' : ' disabled'}>${icon('undo-2')}Back</button><button class="b" data-do="again"${this.past.length ? '' : ' disabled'}>${icon('rotate-ccw')}Again</button><button class="b" data-do="hint">${icon('lightbulb')}Hint</button>`;
  }
  async tap(x, y) {
    if (this.busy || this.won) return; const { L, s } = this, m = this.M.find(m => m.x === x && m.y === y), j = s.d.findIndex(q => q[0] === x && q[1] === y); if (!m || !m.r.ok) { if (j >= 0) { this.sel = this.sel === j ? -1 : j; snd('select'); return this.draw(); } if (m) { snd('bad'); const o = m.r.who !== this.sel, who = L.d[m.r.who][0]; this.g.marks({ wall: L.wl, hole: L.ho, red: m.r.at[0] >= 0 && m.r.at[0] < L.w && m.r.at[1] >= 0 && m.r.at[1] < L.h ? [m.r.at] : [] }); this.g.bump('d' + m.r.who, Math.max(-.3, Math.min(L.w - .7, m.r.at[0])), Math.max(-.3, Math.min(L.h - .7, m.r.at[1]))); this.busy = true; setTimeout(() => { this.busy = false; if (this.on && !this.won) this.draw(); }, 620); return this.say(m.r.why === 'hole' ? (o ? `The ${NAME[who]} would fall.` : 'That is a hole.') : m.r.why === 'seen' ? (o ? `They would see the ${NAME[who]}.` : 'They would see you there.') : o ? `The ${NAME[who]} has no room over there.` : 'No room.', o ? 'It goes the same way as you.' : ''); } this.sel = -1; return this.draw(); }
    this.busy = true; const from = s.d.map(q => [...q]), r = m.r; this.past.push(s); this.s = r.s; this.g.marks({ wall: L.wl, hole: L.ho, cut: L.sc && !r.s.cut ? [L.sc] : [] }); this.paint(); snd(r.took.length ? 'capture' : 'move'); if (r.snip) { snd('slam'); this.drop(from); } else if (!r.s.cut) this.swing(from); await wait(calm() ? 40 : 330); if (!this.on) return; this.busy = false;
    if (r.won) return this.win(); this.draw(); this.say(r.snip ? 'Snip.' : r.took.length > 1 ? 'Two at once.' : r.took.length ? ['One less.', 'Gone.', 'Next.'][r.s.n % 3] : ['Hm.', 'It drags.', 'The other one says nothing.', 'Go on.'][r.s.n % 4], r.snip ? 'The thread is cut. Each doll moves alone now.' : '');
  }
  win() { this.won = true; waveG(this.g, (this.g.w - 1) / 2, (this.g.h - 1) / 2, '#ff8a80'); this.sel = -1; const { L, s, S0 } = this, k = Math.max(1, (s.n <= L.n ? 3 : s.n <= L.n + 2 ? 2 : 1) - (this.hinted > 2 ? 1 : 0)), was = S0.st[this.i] || 0; S0.st[this.i] = Math.max(was, k); if (!was) { S0.n++; xp(3, 'thread'); } save(); this.draw(); snd('win'); const all = Object.keys(S0.st).length; this.say(this.i === LV.length - 1 ? 'The shelf is full.' : WON[this.i % WON.length]); $('.mgp', this.host).innerHTML = `${stars(k)}${s.n > L.n ? `<small>It can be done in ${L.n}.</small>` : ''}`; const c = CH.filter(c => c[1] <= this.i).pop(); $('.mgk', this.host).innerHTML = `${c[0]}${tally(all)}`; const t = $('.tly path:last-child', this.host); if (t && !was && !calm()) { const n = t.getTotalLength(); t.style.strokeDasharray = n; t.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: 420, easing: 'ease-out' }); } if (this.o.road) import('./road.js').then(R => R.roadDone(this.o.road, 'win')); }
  back() { if (this.busy || !this.past.length) return; this.won = false; const from = this.s.d.map(q => [...q]); this.s = this.past.pop(); this.sel = -1; snd('tab'); this.paint(); this.draw(); if (!this.s.cut) this.swing(from, 420); this.say('Back.'); }
  hint() { if (this.won || this.busy) return; const r = T.solve(this.L, { from: this.s, cap: 2e5 }); if (!r) { snd('bad'); return this.say('There is no way out from here.', 'Go back a few steps.'); } this.hinted++; const [j, x, y] = r.way[0]; this.sel = j; snd('select'); this.draw([x, y]); this.say(`The ${NAME[this.who(j)]}. There.`, `${r.n} more.`); }
}
