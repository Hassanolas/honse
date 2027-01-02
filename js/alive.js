// The one you play against, in the small picture beside the board: looks at the board while it thinks, blinks, and has a face for what just happened.
// Nothing here knows more than the player does: only things that are already on the board or were already said out loud.
import { state } from './store.js';
import { calm } from './ui.js';
import { cut } from './cast.js';

export const aliveOn = () => state.set.alv9 !== 0;
/** do bodies go along while somebody talks? usually not: only mouths and words move, everything else stands still */
export const swayOn = () => !!state.set.swy9 && !calm();
/** the extra faces: one sheet for six people, each has a row */
const X = ['blink', 'look', 'shock', 'smug', 'sulk'], WHO = ['pip', 'sam', 'dot', 'gus', 'nettie', 'boris', 'vera', 'otto', 'sable', 'mort', 'nova', 'fish', 'rook', 'cond', 'nobody', 'hush', 'basil', 'mare', 'neigh', 'kevin', 'miku', 'rv'], ROWS = 6;
/** where the face is, for those who carry it higher than the others */
const LOW9 = { hush: '12%', mare: '12%', neigh: '2%', rv: '4%', nobody: '-4%', cond: '-26%', miku: '-4%', nova: '-4%' };
/** who can't close their eyes (or has none to close) */
const STARE = ['gus', 'basil', 'mare', 'rv'];
/** what the sign over their head means for the face */
const SAYS = { sweat: 'shock', vein: 'sulk', wow: 'shock', note: 'smug', dots: 'look' };
/** where the extra faces of somebody are, for other pages. null: has none */
export const spotOf = id => { const i = WHO.indexOf(id); return i < 0 ? null : k => [`img/bots/x${Math.floor(i / ROWS) + 1}.webp`, (i % ROWS) * X.length + Math.max(0, X.indexOf(k === 'neutral' || k === 'looku' ? 'look' : k)), X.length, ROWS]; };
/** how the body goes along. slow and small */
const MOVE = {
  shock: [[{ transform: 'none' }, { transform: 'translateY(-7%) scale(1.05)', offset: .3 }, { transform: 'translateY(0) scale(1)' }], 620],
  sulk: [[{ transform: 'none' }, { transform: 'translateY(6%) rotate(-3deg)', offset: .4 }, { transform: 'none' }], 1100],
  smug: [[{ transform: 'none' }, { transform: 'rotate(-5deg) translateY(-2%)', offset: .45 }, { transform: 'none' }], 1200],
  look: [[{ transform: 'none' }, { transform: 'translateY(5%) scale(1.03)', offset: .5 }, { transform: 'none' }], 1300],
  happy: [[{ transform: 'none' }, { transform: 'translateY(-9%)', offset: .25 }, { transform: 'none', offset: .5 }, { transform: 'translateY(-6%)', offset: .72 }, { transform: 'none' }], 980],
  sad: [[{ transform: 'none' }, { transform: 'translateY(8%)', offset: .5 }, { transform: 'none' }], 1400],
};
/** the same small movements for any picture */
export const go = (e, m) => { const A = MOVE[m]; if (!A || !swayOn() || !e || !e.animate) return; for (const a of e.getAnimations()) a.cancel(); e.animate(A[0], { duration: A[1], easing: 'ease-in-out' }); };

export class Alive {
  /** root: the stage, id: whose pictures */
  constructor(root, id) { this.root = root; this.id = id; this.i = WHO.indexOf(id); this.base = 'neutral'; this.now = ''; this.cv = document.createElement('canvas'); this.cv.className = 'al9'; this.cv.setAttribute('aria-hidden', 'true'); if (this.i >= 0 && aliveOn()) { this.blink(); setTimeout(() => this.i >= 0 && X.forEach(k => this.get(k)), 1500); } }
  get(k) { return cut(`img/bots/x${Math.floor(this.i / ROWS) + 1}.webp`, (this.i % ROWS) * X.length + X.indexOf(k), X.length, ROWS); }
  /** the line with the name was written again: the face goes back where it was. mood: how they feel about the match */
  hang(mood) { const was = this.base; this.base = mood; const a = this.root.querySelector('.avw .ava'); if (!a) return; this.ava = a; if (LOW9[this.id] !== undefined) a.style.setProperty('--fy', LOW9[this.id]); if (this.cv.parentNode !== a) a.append(this.cv); if (this.now && this.cv._k === this.now) a.classList.add('x9'); else this.rest(); if (was !== mood && !this.now && mood !== 'neutral') go(this.cv, mood); }
  /** every face is drawn in the size the screen shows it: that keeps the lines sharp */
  draw(p, k) { const c = this.cv, a = this.ava, w = Math.min(300, Math.round((a && a.clientWidth || 54) * 1.36 * Math.max(1, devicePixelRatio || 1))); if (c._k === k && c.width === w) return; c.width = c.height = w; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(p, 0, 0, w, w); c._k = k; }
  /** the usual face */
  rest() { const a = this.ava, im = a && a.querySelector('img'); if (!im) return; const f = () => { if (this.now || !im.isConnected || !im.naturalWidth || this.i < 0 || !aliveOn()) return; this.draw(im, im.src); a.classList.add('x9'); }; if (im.complete) f(); else { a.classList.remove('x9'); im.addEventListener('load', f, { once: true }); } }
  /** a face for a while. '': back to the usual one */
  async face(k, ms = 0) {
    clearTimeout(this.t); if (this.i < 0 || !aliveOn()) return; const a = this.ava; if (k && !X.includes(k)) { this.now = ''; this.rest(); if (a) go(this.cv, k); return; }
    this.now = k; if (!k) return this.rest(); const p = await this.get(k); if (!p || this.now !== k) return; const c = this.cv; this.draw(p, k); if (this.ava) this.ava.classList.add('x9'); if (k !== 'blink') go(c, k);
    if (ms) this.t = setTimeout(() => { if (this.now === k) this.face(''); }, ms);
  }
  /** the sign over the head changed */
  sign(k, ms) { const f = SAYS[k]; if (f) this.face(f, k === 'dots' ? 0 : Math.max(1600, ms || 0)); else if (!k && this.now === 'look') this.face(''); }
  /** they made a move. cap: what they took, check: and it is check */
  moved(cap, check) { if (cap || check) this.face('smug', cap === 'q' || check ? 2600 : 1700); }
  /** their eyes close for a moment, now and then */
  blink() { clearTimeout(this.b); this.b = setTimeout(async () => { if (!this.cv.isConnected && this.ava) return; if (!this.now && this.base === 'neutral' && !STARE.includes(this.id) && !calm() && !document.hidden && aliveOn()) { await this.face('blink'); if (this.now === 'blink') this.t = setTimeout(() => { if (this.now === 'blink') this.face(''); }, 130); } this.blink(); }, 2800 + Math.random() * 4200); }
  gone() { clearTimeout(this.t); clearTimeout(this.b); this.i = -1; this.cv.width = this.cv.height = 0; }
}
