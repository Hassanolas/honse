// The fight at the end of a lesson: Honse against somebody from the tower. Every right move is a hit, every wrong one costs a heart.
import { el, $, wait, calm, icon, pick, esc, hearts } from './ui.js';
import { botById } from './bots.js';
import { pic, stage } from './cast.js';
import { play as snd, babble } from './sound.js';
import { shake, burst, ring, confetti, fxOn } from './fx.js';
import { sayAs } from './voice.js';
import { BRUSH } from './brush.js';

/** the white cut between the two of them */
export const CUT = '<svg class="vsx9" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 63Q46 47.600 100 35Q54 50.400 0 63Z"/></svg>';

const POW = ['BONK!', 'POW!', 'KICK!', 'BAM!', 'THWACK!', 'NEIGH!'], AU = ['OUCH!', 'OOF!', 'AU!', 'CRUNCH!'];
/** three hearts in a row. n: how many are still there */

export class Fight {
  constructor(st, who, { hp = 3, me = 3 } = {}) { this.st = st; this.bot = botById(who) || botById('pip'); this.who = this.bot.id; this.hp = hp; this.me = me; this.all = 3; this.top = Math.max(3, hp); this.k = Math.floor(Math.random() * POW.length); this.lines = {}; }
  face(m) { return `img/bots/${this.who}_${m}.webp`; }
  /** one of their sentences, and never the same twice in a row */
  line(k) { const S = this.bot.say || {}, l = S[k] || S.take || ['...'], o = l.filter(x => x !== this.lines[k]), t = pick(o.length ? o : l); return (this.lines[k] = t); }
  /** the two of them and their hearts, on top of the board */
  hud() {
    const h = $('.hd', this.st.root); let f = $('.fhd', h); if (!f) { f = el('<div class="fhd"></div>'); $('.dots', h).after(f); this.st.root.classList.add('fight'); }
    f.innerHTML = `<img src="${pic('honse', this.me > 1 ? 'cool' : 'sad')}" alt="Honse">${hearts(this.me, this.all)}<b>${this.time !== undefined ? `<span class="ftm${this.time < 6 ? ' low' : ''}">${this.time}</span>` : 'VS'}</b>${hearts(this.hp, this.top)}<img class="r" src="${this.face(this.hp > 1 ? 'neutral' : 'sad')}" alt="${esc(this.bot.name)}">`;
  }
  /** how many seconds are left in this round. nothing: no clock */
  clock(t) { this.time = t; const b = $('.fhd b', this.st.root); if (b) { b.innerHTML = t === undefined ? 'VS' : `<span class="ftm${t < 6 ? ' low' : ''}">${t}</span>`; if (t !== undefined && t < 6 && t > 0) snd('tick'); } }
  layer(cls) { const n = el(`<div class="fgt ${cls}" aria-hidden="true"></div>`); this.st.root.append(n); return n; }
  async say(n, k, ms = 900) { const t = this.line(k), b = $('.fsy', n); if (!b) return; b.classList.add('on'); const v = sayAs(this.who, t); babble(b, t, this.who, 26, v); const s = await Promise.race([v, wait(700).then(() => 0)]); await wait(Math.max(ms, Math.min(2600, (s || t.length * 42) + 250))); }
  /** both come in from the side */
  async intro() {
    this.hud(); const n = this.layer('vs'), c = this.bot.col; n.innerHTML = `<div class="vsl"><img src="${pic('honse', 'hype')}" alt=""><b>Honse</b></div><div class="vsr" style="--c:${c}"><img src="${this.face('neutral')}" alt=""><b>${esc(this.bot.name)}</b><p class="fsy"></p></div>${CUT}<strong>${BRUSH()}VS</strong>`; snd('boss'); await wait(calm() ? 200 : 520); if (fxOn()) shake(n, .8); snd('slam'); let tap; const off = new Promise(r => { tap = r; n.addEventListener('pointerdown', r); }); await Promise.race([this.say(n, 'hi', 1300), off]); tap(); n.classList.add('out'); await wait(320); n.remove();
  }
  /** they crash into each other in front of the board. won: who falls back */
  async crash(won, word, ko, soft) {
    const n = this.layer(`cr${won ? ' won' : ''}${ko ? ' ko' : ''}${soft ? ' soft' : ''}`); n.innerHTML = `<div class="fstr"><img class="a" src="${pic('honse', won || soft ? 'angry' : 'shock')}" alt=""><img class="z" src="${this.face(won ? 'sad' : soft ? 'neutral' : 'happy')}" alt=""><em></em><p class="fsy"></p></div>`; const a = $('.a', n), z = $('.z', n), w = $('em', n), S = $('.fstr', n); snd('whoosh'); if (calm()) { w.innerHTML = BRUSH() + esc(word); w.classList.add('on'); this.hud(); await wait(700); n.remove(); return; }
    const T = (e, k, ms, o = {}) => e.animate(k, { duration: ms, fill: 'forwards', easing: 'cubic-bezier(.5,0,.9,.5)', ...o }); T(a, [{ transform: 'translateX(-120%)' }, { transform: 'translateX(18%) rotate(9deg)' }], 230); T(z, [{ transform: 'translateX(120%)' }, { transform: 'translateX(-18%) rotate(-9deg)' }], 230); await wait(225);
    snd(won ? 'slam' : soft ? 'land' : 'blunder'); if (!won && !soft) snd('boom'); shake(this.st.root, won ? 1 : 1.5); const r = S.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; ring(x, y, won ? '#ffd35a' : '#f0453a', r.width * .5, 12, .6); burst(x, y, won ? ['#ffffff', '#ffe9b0', '#c9ccd2'] : ['#f0453a', '#fff', '#7d1713'], 40, { kind: 'star', v: 9, z: 13, g: .07, d: 1 }); w.innerHTML = BRUSH() + esc(word); w.classList.add('on'); this.hud();
    const lo = won ? z : a, up = won ? a : z, d = won ? 1 : -1; T(up, [{ transform: `translateX(${18 * d}%) rotate(${9 * d}deg)` }, { transform: `translateX(${4 * d}%) scale(1.12)` }], 260, { easing: 'ease-out' }); T(lo, [{ transform: `translateX(${-18 * d}%) rotate(${-9 * d}deg)` }, { transform: `translate(${ko ? 160 * d : 26 * d}%,${ko ? -190 : -8}%) rotate(${ko ? 820 * d : 20 * d}deg)`, offset: ko ? 1 : .5 }, ...(ko ? [] : [{ transform: `translate(${14 * d}%,0) rotate(${8 * d}deg)` }])], ko ? 1100 : 560, { easing: 'cubic-bezier(.1,.8,.4,1)' });
    if (ko) { confetti(won ? 110 : 0); snd(won ? 'win' : 'lose'); await wait(1250); } else await Promise.race([soft ? wait(620) : this.say(n, won ? 'lost' : 'take', 700), new Promise(q => n.addEventListener('pointerdown', q))]); n.classList.add('out'); await wait(240); n.remove();
  }
  /** a right answer. true: that was the last heart */
  async hit() { this.hp = Math.max(0, this.hp - 1); if (!this.hp) { await this.crash(true, 'K.O.!', true); return true; } await this.crash(true, POW[this.k++ % POW.length]); return false; }
  /** not bad, but not the hit either: nobody loses anything */
  async block() { await this.crash(false, 'BLOCKED!', false, true); }
  /** a wrong one. true: Honse is down */
  async ouch() { this.me = Math.max(0, this.me - 1); if (!this.me) { await this.crash(false, 'K.O.!', true); return true; } await this.crash(false, pick(AU)); return false; }
  off() { this.st.root.classList.remove('fight'); $('.fhd', this.st.root)?.remove(); this.st.root.querySelectorAll('.fgt').forEach(x => x.remove()); }
}
export { stage };
