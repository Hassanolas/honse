// The little films at the start of a lesson: the pieces play a scene and talk, the coach tells the story.
// How a film is written: js/filmtext.js
import { el, $, wait, calm, icon } from './ui.js';
import { Pos, sq, typeOf } from './chess.js';
import { acts, alone } from './filmtext.js';
import { pieces } from './say.js';
import { play as snd, blip } from './sound.js';
import { rewind } from './flavor.js';
import { moment, fits } from './moments.js';
import { facts, sayFacts } from './coach.js';
import { spin } from './setfx.js';
import { tempo } from './miku.js';
import { BRUSH } from './brush.js';

const WHO = { p: 'pip', n: 'honse', b: 'basil', r: 'rook', q: 'miku', k: 'kevin' };

export class Film {
  /** st: the stage, s: {fen, beats, last}, me: who the player is */
  constructor(st, s, me) { this.st = st; this.b = st.board; this.s = s; this.me = me; this.on = false; this.i = 0; }
  nap(ms) { return this.fast || !this.on ? Promise.resolve() : new Promise(r => { const t = setTimeout(r, ms * tempo()); this.wake = () => { clearTimeout(t); r(); }; }); }
  gate() { return this.held ? new Promise(r => { this.open = r; }) : null; }
  pause(v = !this.held) { this.held = v; if (!v && this.open) { this.open(); this.open = null; } return v; }
  /** somebody taps: this beat is over quickly, the next one plays normally */
  hurry() { if (!this.on) return; if (this.held) return void this.pause(false); this.fast = true; if (this.st.ro.go) this.st.ro.go(); if (this.wake) this.wake(); }
  stop() { this.on = false; this.b.noFall = false; this.pause(false); if (this.wake) this.wake(); this.quiet(); this.zoom(''); }
  quiet() { this.b.root.querySelectorAll('.bub').forEach(x => x.remove()); }
  bubble(s, t) {
    this.b.root.querySelectorAll(`.bub[data-s="${s}"]`).forEach(x => x.remove()); const [x, y] = this.b.xy(sq(s)), p = this.b.els.get(sq(s)), n = el(`<div class="bub ${x < 2 ? 'l' : x > 5 ? 'r' : ''} ${y < 1 ? 'dn' : ''}" data-s="${s}" style="left:${x * 12.5}%;top:${y * 12.5}%"><span></span></div>`); const S = $('span', n); S.textContent = t; this.b.root.append(n);
    // it stays on the board, and nobody talks over somebody else
    const W = this.b.root.offsetWidth, c8 = W / 8, w = S.offsetWidth, h = S.offsetHeight, l0 = x < 2 ? x * c8 + 4 : x > 5 ? (x + 1) * c8 - 4 - w : (x + .5) * c8 - w / 2, dx = l0 < 4 ? 4 - l0 : l0 + w > W - 4 ? W - 4 - l0 - w : 0; if (dx) { S.style.marginLeft = (x > 5 ? 0 : dx) + 'px'; if (x > 5) S.style.marginRight = -dx + 'px'; S.style.setProperty('--tx', -dx + 'px'); } const top = y < 1 ? (y + .92) * c8 : (y + .08) * c8 - h; n._r = [l0 + dx, top, l0 + dx + w, top + h]; this.b.root.querySelectorAll('.bub').forEach(o => { const r = o._r, q = n._r; if (o !== n && r && r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]) o.remove(); });
    const c = this.pos.b[sq(s)]; for (let k = 0; k < 3; k++) setTimeout(() => { if (this.on) blip(k * 2, WHO[typeOf(c)] || 'pip'); }, k * 90); if (p && !calm()) spin(p, [{ scale: 1 }, { scale: '1.12 .92' }, { scale: '.95 1.1' }, { scale: 1 }], { duration: 380, easing: 'ease-out' });
  }
  zoom(s) { const f = this.b.root.closest('.fit'); if (!f) return; if (!s || calm()) { f.style.transform = ''; return; } const [x, y] = this.b.xy(sq(s)); f.style.transformOrigin = `${(x + .5) * 12.5}% ${(y + .5) * 12.5}%`; f.style.transform = 'scale(1.22)'; }
  open0(fen) { this.pos = new Pos(fen); this.hist = [[this.pos, null]]; this.last = null; this.b.quietCheck = !this.pos.b.includes('k') || !this.pos.b.includes('K'); }
  marks(o) { this.ar = o.ar || this.ar || []; this.li = o.li || this.li || []; this.b.marks({ arrows: this.ar, lit: this.li }); }
  async act([k, a, c, d]) {
    const b = this.b, P = this.pos;
    if (k === 'nap') return this.nap(a); if (k === 'off') { this.ar = []; this.li = []; this.marks({}); return; } if (k === 'zoom') { this.zoom(a); return this.nap(420); }
    if (k === 'bub') { this.bubble(a, c); return this.nap(620 + c.length * 34); }
    if (k === 'ar') { this.marks({ ar: [...(this.ar || []), [a, c, d]] }); snd('select'); return this.nap(480); }
    if (k === 'lit') { this.marks({ li: [...(this.li || []), ...a.map(x => [sq(x), c])] }); return this.nap(380); }
    if (k === 'sign') { if (this.last) { b.judge(this.last.to, a); } return this.nap(720); }
    if (k === 'fx') { if (!this.last || this.fast) { if (this.last && this.pos.inCheck() && !this.pos.moves().length) b.fall(this.pos.king(this.pos.turn)); return; } const m = this.last, q = this.pos, p0 = this.hist[this.hist.length - 2][0]; if (a === 'mate' || (q.inCheck() && !q.moves().length)) { const K = q.king(q.turn); if (!(await moment(b, 'mate', { k: K, by: q.attackers(K, m.piece < 'a' ? 'w' : 'b')[0], me: this.me }))) b.fall(K); return; } if (a === 'brilliant') { await moment(b, 'brilliant', { s: m.to, piece: m.piece }); return; } const y = sayFacts(facts(p0, m, { pv: [m.uci], me: m.piece < 'a' ? 'w' : 'b', line: { cp: 600 } }), 2), f = fits(p0, { pos: q, m, why: y }); if (f) await moment(b, ...f); return; }
    if (k === 'fen') { this.quiet(); this.ar = []; this.li = []; b.root.animate(calm() ? [] : [{ opacity: 1 }, { opacity: .45 }, { opacity: 1 }], { duration: 420, easing: 'ease-in-out' }); this.open0(a); b.set(this.pos, { anim: false, quiet: true }); return this.nap(420); }
    if (k === 'back' || k === 'start') { if (this.hist.length < 2) return; this.quiet(); this.ar = []; this.li = []; this.hist.length = k === 'start' ? 1 : this.hist.length - 1; [this.pos, this.last] = this.hist[this.hist.length - 1]; b.set(this.pos, { quiet: true, last: this.last ? [this.last.from, this.last.to] : null }); rewind(b); snd('rewind'); return this.nap(760); }
    this.quiet(); let q, m; if (k === 'walk') [q, m] = alone(P, a, c, d); else { m = P.parse(a); if (!m) return; q = P.play(m); } this.ar = []; this.li = []; this.pos = q; this.last = m; this.hist.push([q, m]); b.set(q, { move: m, slow: true }); if (!b.quietCheck && !this.nextFx && q.inCheck() && !q.moves().length) setTimeout(() => { if (this.on && this.pos === q) b.fall(q.king(q.turn)); }, 700); if (this.b.quietCheck) snd(m.cap ? 'capture' : 'move'); return this.nap(760);
  }
  /** plays it from beat i. true: it ran to the end */
  async play(i = 0) {
    const id = this.id = (this.id || 0) + 1, B = this.s.beats, ok = () => this.on && this.id === id; this.on = true; this.held = false; this.open0(this.s.fen); this.ar = []; this.li = []; this.b.set(this.pos, { anim: false, quiet: true, last: this.s.last ? this.s.last.split(' ').map(sq) : null }); this.b.enable(null); this.b.noFall = true; this.quiet();
    for (this.i = i; this.i < B.length; this.i++) {
      this.fast = false; const [t, a, m] = B[this.i], text = typeof t === 'function' ? t() : t; await this.gate(); if (!ok()) return false; if (this.onBeat) this.onBeat(this.i);
      const said = text ? this.st.say({ mood: m || (this.i ? 'talk' : 'happy'), hon: false, loud: true, brief: true, head: '', text: pieces(text, this.pos, this.me) }) : null; await this.nap(text ? 420 : 0);
      const A = acts(a); for (const [j, x] of A.entries()) { await this.gate(); if (!ok()) return false; this.nextFx = A[j + 1] && A[j + 1][0] === 'fx'; await this.act(x); } if (!ok()) return false; if (said) await said; if (!ok()) return false; await this.nap(text ? 260 : 420);
    }
    this.on = false; this.b.noFall = false; this.zoom(''); return this.id === id;
  }
}

/** big words over the board for a moment: what comes next */
export async function banner(b, t, ic, sub = '', ms = 1150) { const n = el(`<div class="bnr" aria-hidden="true"><div>${BRUSH()}<span class="bi">${icon(ic)}</span><b></b>${sub ? '<small></small>' : ''}</div></div>`); $('b', n).textContent = t; if (sub) $('small', n).textContent = sub; b.root.append(n); snd('whoosh'); await wait(calm() ? 500 : ms); n.classList.add('out'); setTimeout(() => n.remove(), 300); await wait(160); }
/** the name of the lesson, like at the start of a film */
export async function title(b, t, sub, ic, col) { const n = el(`<div class="ttl" aria-hidden="true" style="--c:${col}"><i></i><i></i><div><span class="bi">${icon(ic)}</span><span class="tb9">${BRUSH()}<b></b></span><small></small></div></div>`); $('b', n).textContent = t; $('small', n).textContent = sub; b.root.append(n); snd('rise'); const done = new Promise(r => { n.addEventListener('pointerdown', r); }); await Promise.race([wait(calm() ? 700 : 1750), done]); n.classList.add('out'); setTimeout(() => n.remove(), 420); await wait(260); }
