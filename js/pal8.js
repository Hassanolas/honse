// Whoever walks with Honse on the Path: closes their eyes now and then, hops along, and does something else every time somebody taps them.
import { paint, cut } from './cast.js';
import { has } from './lock.js';
import { spotOf } from './alive.js';
import { calm, wait } from './ui.js';
import { fxOn } from './fx.js';

/** what happens on a tap, one after the other: [face, movement, how long the face stays] */
const TAPS = [['wave', 'hop', 2600], ['laugh', 'squash', 2200], ['hype', 'turn', 2400], ['sing', 'dance', 3000], ['sus', 'lean', 2400], ['dizzy', 'roll', 2600], ['angry', 'stomp', 2400], ['love', 'hop', 2600]];
/** the opponents have fewer faces: what comes closest */
const NEAR = { wave: 'happy', laugh: 'happy', hype: 'smug', sing: 'happy', sus: 'look', dizzy: 'shock', angry: 'sulk', love: 'happy', blink: 'blink', gasp: 'shock' };
/** everything moves around the feet, like somebody who stands there */
const K = (...a) => a.map(([o, t]) => ({ offset: o, transform: t }));
const MOVES = {
  hop: [K([0, 'none'], [.14, 'scale(1.1,.86)'], [.4, 'translateY(-34%) scale(.94,1.08)'], [.68, 'translateY(0) scale(1.1,.88)'], [.84, 'scale(.98,1.03)'], [1, 'none']), 720],
  squash: [K([0, 'none'], [.18, 'scale(1.2,.74)'], [.38, 'scale(.9,1.14)'], [.56, 'scale(1.09,.92)'], [.76, 'scale(.98,1.03)'], [1, 'none']), 760],
  turn: [K([0, 'none'], [.12, 'scale(1.08,.88)'], [.3, 'translateY(-26%) scaleX(.1)'], [.42, 'translateY(-32%) scaleX(-1)'], [.56, 'translateY(-26%) scaleX(-.1)'], [.7, 'translateY(-10%) scaleX(1)'], [.82, 'scale(1.1,.88)'], [1, 'none']), 900],
  dance: [K([0, 'none'], [.12, 'rotate(-11deg)'], [.25, 'translateY(-7%)'], [.37, 'rotate(11deg)'], [.5, 'translateY(-7%)'], [.62, 'rotate(-11deg)'], [.75, 'translateY(-7%)'], [.87, 'rotate(9deg)'], [1, 'none']), 1900],
  lean: [K([0, 'none'], [.25, 'rotate(-9deg) translateX(-5%)'], [.75, 'rotate(-9deg) translateX(-5%)'], [1, 'none']), 1700],
  roll: [K([0, 'none'], [.2, 'rotate(15deg)'], [.4, 'rotate(-13deg)'], [.58, 'rotate(10deg)'], [.74, 'rotate(-6deg)'], [.88, 'rotate(3deg)'], [1, 'none']), 1700],
  stomp: [K([0, 'none'], [.16, 'translateY(-12%)'], [.3, 'scale(1.13,.84)'], [.44, 'none'], [.58, 'translateY(-12%)'], [.72, 'scale(1.13,.84)'], [1, 'none']), 860],
  land: [K([0, 'none'], [.3, 'scale(1.1,.88)'], [.65, 'scale(.98,1.04)'], [1, 'none']), 420],
};
export class Pal {
  /** b: the button on the Path, id: who */
  constructor(b, id) {
    this.b = b; this.id = id; this.n = 0; this.im = b.querySelector('img'); this.s = spotOf(id); this.cc = id === 'rook' ? 'rook' : id === 'miku' && has('k') ? '' : null; this.cv = document.createElement('canvas'); this.cv.className = 'pl8'; this.cv.setAttribute('aria-hidden', 'true'); this.bd = document.createElement('span'); this.bd.className = 'bd8'; this.im.replaceWith(this.bd); this.bd.append(this.im, this.cv); this.face('happy'); this.wink();
  }
  /** another face. the old one stays until the new one is there */
  async face(k, ms = 0) {
    clearTimeout(this.t); this.k = k; const back = () => { if (ms) this.t = setTimeout(() => this.b.isConnected && this.face('happy'), ms); };
    if (this.cc !== null) { const ok = await paint(this.cv, this.cc, k === 'blink' ? 'proud' : k).catch(() => false); if (ok && this.k === k) { this.im.style.visibility = 'hidden'; back(); } return; }
    const f = NEAR[k] || k; if (!this.s || f === 'happy') { this.cv.hidden = true; this.im.style.visibility = ''; return back(); } const p = await cut(...this.s(f)); if (!p || this.k !== k) return back(); const c = this.cv; c.width = p.width; c.height = p.height; c.getContext('2d').drawImage(p, 0, 0); c.hidden = false; this.im.style.visibility = 'hidden'; back();
  }
  go(m) { if (calm() || !fxOn()) return; for (const a of this.bd.getAnimations()) a.cancel(); this.bd.animate(MOVES[m][0], { duration: MOVES[m][1], easing: 'ease-in-out' }); }
  tap() { const [f, m, ms] = TAPS[this.n++ % TAPS.length]; this.face(f, ms); this.go(m); return f; }
  /** they arrive next to Honse */
  land() { this.go('land'); this.face('laugh', 1500); }
  /** now and then a glance or closed eyes, never when nobody can see it */
  wink() { this.w = setTimeout(async () => { if (!this.b.isConnected) return; if (!document.hidden && !calm() && this.k === 'happy') { const r = this.b.getBoundingClientRect(); if (r.top > 0 && r.top < innerHeight) { await this.face(Math.random() < .5 ? 'neutral' : 'looku'); await wait(1500); if (['neutral', 'looku'].includes(this.k)) this.face('happy'); } } this.wink(); }, 5000 + Math.random() * 6000); }
  gone() { clearTimeout(this.t); clearTimeout(this.w); this.cv.width = this.cv.height = 0; }
}
