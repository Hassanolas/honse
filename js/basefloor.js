// A floor as squares and flat pictures: for One Chain, and for the flat look of the Basement.
import { $, $$, el, wait, calm } from './ui.js';
import { SPIDER, HELM, CANDLE, CHEST } from './basepics.js';
import { chip } from './sets.js';
import { fxOn } from './fx.js';
import { state } from './store.js';
import * as B from './base.js';

/** records of the games */
export const fun = () => { const f = (state.fun = state.fun || {}); f.base = f.base || {}; return f; };

/** what the horse is made of */
const COAT = { '': ['gry', 'ink', 'w'], paper: ['pap', '2d', 'w'], iron: ['p3', 'gold', 'w'], shadow: ['gry', 'ink', 'b'], merry: ['toy', '3d', 'w'] };
export const coat = h => chip(...(COAT[h] || COAT['']), 'N');
/** a room as squares and pictures. the same one for the Basement and for One Chain */
export class Floor {
  constructor(host, o = {}) { this.o = o; this.root = el('<div class="bsb"><div class="bs-fl"></div><svg class="bs-ink" aria-hidden="true"></svg><div class="bs-lt"></div><svg class="bs-gz" aria-hidden="true"></svg><div class="bs-pc"></div><div class="bs-tx"></div></div>'); host.append(this.root); this.fl = $('.bs-fl', this.root); this.pc = $('.bs-pc', this.root); this.lt = $('.bs-lt', this.root); this.tx = $('.bs-tx', this.root); this.ink = $('.bs-ink', this.root); this.gz = $('.bs-gz', this.root); this.map = new Map(); this.me = null; this.fl.addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (c && this.o.tap) { const [x, y] = c.dataset.c.split(',').map(Number); this.o.tap(x, y); } }); }
  look(t) { if (t === 's') return SPIDER; if (t === 'w') return CANDLE; if (t === 'x') return CHEST; const [s, k] = { d: ['toy', 'P'], C: ['gry', 'R'], S: ['gry', 'Q'], H: ['gry', 'N'] }[t] || ['gry', t.toUpperCase()]; return `<i class="chp" style="${chip(s, 'ink', 'b', k)}"></i>`; }
  piece(f) { const n = f.big ? 2 : 1; return el(`<div class="bp${f.big ? ' bg' : ''}${f.t === 'H' ? ' shd' : ''}${'wx'.includes(f.t) ? ' thg' : ''}" style="--dl:-${(f.id * .37 % 2.6).toFixed(2)}s;width:${100 * n / this.w}%;height:${100 * n / this.h}%">${this.look(f.t)}${f.helm ? HELM : ''}<b class="zz">z<b>z</b></b>${f.hp ? `<span class="hpb">${'<i></i>'.repeat(f.max)}</span>` : ''}</div>`); }
  pos(e, x, y) { e.style.left = `${100 * x / this.w}%`; e.style.top = `${100 * y / this.h}%`; }
  /** build everything new */
  load(R) {
    this.w = R.w; this.h = R.h; this.root.style.setProperty('--w', R.w); this.root.style.setProperty('--h', R.h); this.fl.innerHTML = Array.from({ length: R.w * R.h }, (_, i) => { const x = i % R.w, y = (i - x) / R.w, ho = R.holes.includes(i); return `<button class="bc${(x + y) % 2 ? ' dk' : ''}${ho ? ' ho' : ''}" data-c="${x},${y}" aria-label="${ho ? 'A hole' : `Square ${x + 1}, ${y + 1}`}" tabindex="-1"></button>`; }).join(''); this.pc.innerHTML = this.tx.innerHTML = this.ink.innerHTML = this.gz.innerHTML = ''; for (const q of [this.ink, this.gz]) q.setAttribute('viewBox', `0 0 ${R.w} ${R.h}`); this.map.clear(); const put = (i, h) => { const c = this.fl.children[i]; if (c) c.insertAdjacentHTML('beforeend', h); }; (R.spikes || []).forEach(i => put(i, `<svg class="spk" viewBox="0 0 40 40"><path d="M4 36l5-24 5 24zM15 36l5-28 5 28zM26 36l5-24 5 24z"/></svg>`)); (R.crack || []).forEach(i => put(i, '<svg class="crk" viewBox="0 0 40 40"><path d="M3 9l12 6-4 9 11 4 3 10M15 15l11-5 11 5M22 28l12-3"/></svg>')); (R.lamps || []).forEach(i => put(i, '<i class="lmp"></i>')); this.spikes(B.spiked(R), true);
    this.me = el(`<div class="bp me" style="width:${100 / R.w}%;height:${100 / R.h}%"><i class="chp" style="${coat(this.o.coat)}"></i></div>`); this.pos(this.me, R.me.x, R.me.y); this.pc.append(this.me); for (const f of R.foes) this.add(f); this.light(R.me.x, R.me.y);
  }
  add(f, come) { const e = this.piece(f); this.pos(e, f.x, f.y); this.pc.append(e); this.map.set(f.id, e); this.dress(f); if (come && !calm()) e.animate([{ transform: 'translateY(-160%) scale(1.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.5,0,.9,.6)' }); return e; }
  dress(f) { const e = this.map.get(f.id); if (!e) return; e.classList.toggle('slp', f.zz > 0 || !!f.doze); e.classList.toggle('mad', !!f.mad); $$('.hpb i', e).forEach((q, i) => q.classList.toggle('off', i >= f.hp)); }
  /** in or out of the floor */
  spikes(up) { this.root.classList.toggle('up', up); }
  /** red lines from everybody who sees him. L: who */
  gaze(L, me) { this.gz.innerHTML = L.map(f => { const q = f.big ? 1 : .5; return `<line x1="${f.x + q}" y1="${f.y + q}" x2="${me.x + .5}" y2="${me.y + .5}"/>`; }).join(''); for (const [id, e] of this.map) e.classList.toggle('see', L.some(f => f.id === id)); }
  /** ink on the floor, and it stays */
  splat(x, y, red) { const n = 9, k = .22 + Math.random() * .16, P = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, d = k * (.65 + Math.random() * .8); return `${(x + .5 + Math.cos(a) * d).toFixed(2)} ${(y + .55 + Math.sin(a) * d * .8).toFixed(2)}`; }), dot = Array.from({ length: 4 }, () => { const a = Math.random() * 6.283, d = k * (1.4 + Math.random()); return `<circle cx="${(x + .5 + Math.cos(a) * d).toFixed(2)}" cy="${(y + .55 + Math.sin(a) * d * .8).toFixed(2)}" r="${(.02 + Math.random() * .035).toFixed(3)}"/>`; }).join(''); if (this.ink.childElementCount > 40) this.ink.firstElementChild.remove(); this.ink.insertAdjacentHTML('beforeend', `<g class="${red ? 'rd' : ''}"><path d="M${P.join('L')}Z" stroke-linejoin="round"/>${dot}</g>`); }
  /** a board breaks away */
  fall(i) { const c = this.fl.children[i]; if (!c) return; const q = $('.crk', c); if (q) q.remove(); if (!calm()) { const g = el('<i class="brd"></i>'); c.append(g); setTimeout(() => g.remove(), 620); } setTimeout(() => c.classList.add('ho'), 60); }
  /** the room opens like an eye, from where he stands */
  iris(x, y, shut) { if (calm()) return Promise.resolve(); const c = `${100 * (x + .5) / this.w}% ${100 * (y + .5) / this.h}%`, a = [{ clipPath: `circle(0% at ${c})` }, { clipPath: `circle(150% at ${c})` }]; return this.root.animate(shut ? a.reverse() : a, { duration: shut ? 380 : 620, easing: 'cubic-bezier(.5,0,.2,1)', fill: shut ? 'forwards' : 'none' }).finished.catch(() => 0); }
  /** what would be possible from there? small rings, before he goes */
  peek(L) { $$('.pkn', this.fl).forEach(x => x.remove()); (L || []).forEach(([x, y, f]) => { const c = this.cell(x, y); if (c) c.insertAdjacentHTML('beforeend', `<i class="pkn${f ? ' tk' : ''}"></i>`); }); }
  light(x, y) { this.lt.style.setProperty('--x', `${100 * (x + .5) / this.w}%`); this.lt.style.setProperty('--y', `${100 * (y + .5) / this.h}%`); }
  cell(x, y) { return this.fl.children[y * this.w + x]; }
  mid(x, y) { const r = this.root.getBoundingClientRect(), s = r.width / this.w; return [r.left + (x + .5) * s, r.top + (y + .5) * s, s]; }
  /** red squares, where he can go, whom he can take, the door */
  paint({ red = new Set(), go = [], exit = null, want = '' } = {}) {
    const G = new Map(go.map(([x, y, f]) => [y * this.w + x, f || 1])); [...this.fl.children].forEach((c, i) => { const g = G.get(i), r = red.has(i); c.classList.toggle('q-r', r); c.classList.toggle('q-g', !!g && g === 1); c.classList.toggle('q-t', !!g && g !== 1); c.classList.toggle('q-x', !!exit && exit[1] * this.w + exit[0] === i); c.classList.toggle('q-w', want === 'free' && !c.classList.contains('ho')); });
    this.pc.classList.toggle('wf', want === 'foe');
  }
  async jump(from, to, as, take) {
    const m = this.me, s = this.root.clientWidth / this.w, dx = (from[0] - to[0]) * s, dy = (from[1] - to[1]) * s, far = Math.hypot(dx, dy), slide = as && !'nHkdp'.includes(as); this.pos(m, ...to); this.light(...to); if (calm()) return; const ms = slide ? 150 + far * .35 : 250; m.style.zIndex = 9;
    m.animate(slide ? [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }] : [{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx / 2}px,${dy / 2 - s * .85}px) scale(1.28) rotate(${dx > 0 ? -7 : 7}deg)`, offset: .5, easing: 'cubic-bezier(.5,0,.9,.7)' }, { transform: 'none' }], { duration: ms, easing: slide ? 'cubic-bezier(.5,0,.8,1)' : 'cubic-bezier(.2,.7,.4,1)' });
    if (slide && fxOn()) for (let i = 1; i < 4; i++) { const g = m.cloneNode(true); g.classList.add('gst'); this.pos(g, from[0] + (to[0] - from[0]) * i / 4, from[1] + (to[1] - from[1]) * i / 4); this.pc.append(g); g.animate([{ opacity: .4 }, { opacity: 0 }], { duration: 330, delay: i * 25, fill: 'both' }); setTimeout(() => g.remove(), 460); } await wait(ms * (take ? .86 : 1)); m.style.zIndex = '';
  }
  /** breaks into pieces */
  crack(f, soft) { const e = this.map.get(f.id); if (!e) return; this.map.delete(f.id); if (calm()) return void e.remove(); const n = f.big ? 16 : 10; $$('.hpb,.zz,.hlm', e).forEach(x => x.remove()); for (let i = 0; i < n; i++) { const g = i / n * 6.283, h = (i + 1) / n * 6.283, q = e.cloneNode(true); q.classList.add('shrd'); q.style.clipPath = `polygon(50% 55%,${50 + 90 * Math.cos(g)}% ${55 + 90 * Math.sin(g)}%,${50 + 90 * Math.cos(h)}% ${55 + 90 * Math.sin(h)}%)`; this.pc.append(q); const m = (g + h) / 2, d = (soft ? 26 : 60) + Math.random() * (soft ? 30 : 110); q.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(m) * d}%,${Math.sin(m) * d + (soft ? 60 : 30)}%) rotate(${(Math.random() - .5) * 420}deg) scale(.6)`, opacity: 0 }], { duration: 420 + Math.random() * 320, fill: 'forwards', easing: 'cubic-bezier(.12,.7,.4,1)' }); setTimeout(() => q.remove(), 800); } e.remove(); }
  pop(x, y, t, c = '') { const e = el(`<b class="bt ${c}" style="left:${100 * (x + .5) / this.w}%;top:${100 * (y + .3) / this.h}%">${t}</b>`); this.tx.append(e); setTimeout(() => e.remove(), 1000); }
}
