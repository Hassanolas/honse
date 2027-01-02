// The chess board: drag or tap to move, animated pieces, arrows, badges and effects.
import { lift } from './special.js';
import { touched } from './touches.js';
import { sq, nameOf, file, rank, colorOf, typeOf, NAME, dist } from './chess.js';
import { el, $, $$, icon, calm } from './ui.js';
import { play as snd } from './sound.js';
import { burst, ring, shake, mid, fxOn } from './fx.js';
import { CLASS } from './coach.js';
import { SETS, single, styleOf, cut } from './sets.js';
import { state } from './store.js';
import { walk, land, gone, gait, spin, arrive } from './setfx.js';
import { take, startle, crownOff, actsOn } from './acts.js';
import { Ideas, Keyed, arrow9 } from './ideas.js';

let SET = 'p3', STY = '3d', INK = {}, job = 0;
const fresh = () => { $$('.pc').forEach(p => { p.style.backgroundImage = pieceUrl(p.dataset.k || p.dataset.p); }); $$('img[data-pc]').forEach(i => { const u = src(i.dataset.pc); if (i.getAttribute('src') !== u) i.src = u; }); $$('mini-board').forEach(m => { if (m.again) m.again(); }); };
/** set, style and, when somebody wants them, own colours for both sides: {w, b} */
export function setPieces(s, st, col) { SET = SETS[s] ? s : 'p3'; STY = styleOf(SET, st); const id = ++job, own = col && !SETS[SET].secret ? col : null; if (!own && single(SET, STY)) { INK = {}; return fresh(); } Promise.all(['w', 'b'].map(c => cut(SET, STY, c, own && own[c]))).then(([w, b]) => { if (id !== job) return; INK = { w, b }; fresh(); }).catch(() => { if (id === job) { INK = {}; fresh(); } }); }
export const src = (p, set = SET, st = STY) => { const c = colorOf(p) || 'w', k = p.toUpperCase(); return set === SET && INK[c] ? INK[c][k] : (single(set, st) || single('p3', '3d'))(c, k); };
const pieceUrl = p => `url("${src(p)}")`;
export const pieceImg = (p, c = '') => `<img class="${c}" data-pc="${p}" src="${src(p)}" alt="" draggable="false" decoding="sync">`;
const COL = { green: '#58c26b', red: '#f0453a', orange: '#ffb02e', blue: '#4aa3ff', teal: '#1fbfb0' };

export class Board {
  /** opts: onMove(move, how), canGrab(sq) */
  constructor(host, opts = {}) {
    this.o = opts; this.pos = null; this.flip = false; this.free = null; this.sel = -1; this.els = new Map(); this.user = []; this.extra = {}; this.cur = -1; this.arrows = []; this.lit = []; this.last = null; this.badge = null;
    this.root = el(`<div class="board" tabindex="0" role="application" aria-label="Chess board. Arrow keys move the cursor, Enter picks up and puts down a piece."><div class="sqs"></div><div class="marks"></div><div class="pcs"></div><div class="tops"></div></div>`);
    host.append(this.root); this.sqs = $('.sqs', this.root); this.mk = $('.marks', this.root); this.pcs = $('.pcs', this.root); this.co9 = new Keyed(this.root, ''); this.ink = new Ideas(this); this.tops = $('.tops', this.root);
    this.root.addEventListener('pointerdown', e => this.down(e)); this.root.addEventListener('contextmenu', e => e.preventDefault()); this.root.addEventListener('keydown', e => this.key(e));
    this.root.addEventListener('blur', () => { this.cur = -1; this.paint(); });
    this.squares();
  }
  xy(s) { return this.flip ? [7 - file(s), rank(s)] : [file(s), 7 - rank(s)]; }
  at(e) { const r = this.root.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); if (x < 0 || x > 7 || y < 0 || y > 7) return -1; return this.flip ? y * 8 + 7 - x : (7 - y) * 8 + x; }
  center(s) { const r = this.root.getBoundingClientRect(), [x, y] = this.xy(s), w = r.width / 8; return [r.left + (x + .5) * w, r.top + (y + .5) * w, w]; }
  squares() { let h = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const f = this.flip ? 7 - x : x, r = this.flip ? y : 7 - y, d = (x + y) % 2; h += `<i class="${d ? 'd' : 'l'}">${x === 0 && state.set.names ? `<b class="r">${r + 1}</b>` : ''}${y === 7 && state.set.names ? `<b class="f">${'abcdefgh'[f]}</b>` : ''}</i>`; } this.sqs.innerHTML = h; }
  turn(flip) { if (this.flip === flip) return; this.flip = flip; this.squares(); for (const [s, p] of this.els) this.put(p, s); this.paint(); }
  put(p, s) { const [x, y] = this.xy(s); p.style.transform = `translate(${x * 100}%,${y * 100}%)`; }
  /** a piece puts its clothes on. skin: somebody decided that everybody looks different today */
  wear(p, c) { p.dataset.p = c; if (this.skin) p.dataset.k = this.skin(c); else delete p.dataset.k; p.style.backgroundImage = pieceUrl(p.dataset.k || c); }
  redress() { for (const p of this.els.values()) this.wear(p, p.dataset.p); }
  make(c, s) { const p = el(`<div class="pc" data-p="${c}"></div>`); this.wear(p, c); this.put(p, s); this.pcs.append(p); return p; }

  /** show a position. o.move: the move that led here (animated), o.quiet: no sound */
  set(pos, o = {}) {
    const m = o.move, old = this.pos; this.root.classList.toggle('slow', !!o.slow); this.pos = pos; if (!(this.early && m && this.sel >= 0 && m.to !== this.sel)) this.sel = -1; this.last = m ? [m.from, m.to] : o.last || null; this.badge = null; this.arrows = o.arrows || []; this.lit = o.lit || []; this.extra = {}; this.spy = -1; this.user = this.ink.next(m, old, pos); this.lz = null; this.ws = null; this.promoOff(); if (this.onpos) queueMicrotask(() => this.onpos());
    const anim = o.anim !== false && !calm(), next = new Map(), now = performance.now(), quick = now - (this.tSet || 0) < 380; let show = null; this.tSet = now; if (this.act) this.act.end();
    if (m && old && this.els.has(m.from)) {
      const p = this.els.get(m.from), foe = m.enp ? m.to + (m.piece === 'P' ? -8 : 8) : m.to;
      if (m.cap && this.els.has(foe)) { const d = this.els.get(foe); this.els.delete(foe); const [cx, cy, w] = this.center(foe); if (anim && !o.quiet && !o.slow && !quick && !this.rush && actsOn() !== 'off') { show = { p, a: m.piece, v: m.cap, ai: p.style.backgroundImage, vi: d.style.backgroundImage, from: this.xy(m.from), to: this.xy(m.to), at: foe === m.to ? null : this.xy(foe), dropped: !!o.dropped }; d.remove(); } else { const pop = () => { if (!anim) return d.remove(); gone(d, cx, cy, w, colorOf(m.cap)); }; if (o.slow && anim) setTimeout(pop, 380); else pop(); } }
      this.els.delete(m.from); this.els.set(m.to, p);
      if (m.castle) { const h = m.piece === 'K' ? 0 : 56, a = m.castle === 'k' ? h + 7 : h, b = m.castle === 'k' ? h + 5 : h + 3; const r = this.els.get(a); if (r) { this.els.delete(a); this.els.set(b, r); if (anim && !o.quiet) { r.classList.add('top'); setTimeout(() => r.classList.remove('top'), 420); spin(r, [{ translate: '0 0', scale: '1 1' }, { translate: '0 -78%', scale: '1.12 1.12', offset: .45 }, { translate: '0 0', scale: '1.12 .86', offset: .8 }, { translate: '0 0', scale: '1 1' }], { duration: 400, easing: 'ease-in-out' }); } } }
      if (m.promo) this.wear(p, pos.b[m.to]);
    }
    // match what is there with what should be there
    const want = new Map(); pos.b.forEach((c, s) => c && want.set(s, c)); const spare = [];
    for (const [s, p] of this.els) if (want.get(s) === p.dataset.p) { next.set(s, p); want.delete(s); } else spare.push([s, p]);
    for (const [s, c] of want) { let bi = -1, bd = 99; spare.forEach(([a, p], i) => { if (p && p.dataset.p === c && dist(a, s) < bd) { bd = dist(a, s); bi = i; } }); if (bi >= 0) { next.set(s, spare[bi][1]); spare[bi][1] = null; } else { const p = this.make(c, s); if (anim && old) spin(p, [{ opacity: 0, scale: .5 }, { opacity: 1, scale: 1 }], { duration: 220 }); next.set(s, p); } }
    for (const [, p] of spare) if (p) { p.classList.add('gone'); setTimeout(() => p.remove(), 160); }
    this.els = next;
    for (const p of next.values()) if (p.classList.contains('fallen')) { p.classList.remove('fallen'); p.getAnimations().forEach(x => x.cancel()); }
    for (const [s, p] of next) { p.classList.toggle('still', !anim || !!(o.dropped && m && s === m.to)); this.put(p, s); }
    if (m && next.get(m.to)) { const p = next.get(m.to); p.classList.add('top'); setTimeout(() => p.classList.remove('top'), o.slow ? 620 : 260); if (anim && gait() !== 'none') { const ms = o.slow ? 540 : gait() === 'quick' ? 90 : 190, f = this.center(m.from); if (!o.dropped && !show) { const [x0, y0] = this.xy(m.from), [x1, y1] = this.xy(m.to); walk(p, ms, x1 - x0, y1 - y0); } if (!o.quiet && !show && old && !this.rush && !quick) try { touched(this, old, pos, m, o.dropped ? 0 : ms); } catch (e) { /* a board with its own rules */ } if (!o.quiet && !show) setTimeout(() => { if (this.pos === pos) { const [x, y, w] = this.center(m.to); land(x, y, w, o.dropped ? null : f); } }, o.dropped ? 20 : ms - 40); } }
    if (show) { show.p.classList.add('still'); const hit = take(this, show); setTimeout(() => { if (this.pos === pos) this.noise(m, pos, o); }, Math.max(0, hit - 20)); }
    if (m && !o.quiet && !show) { if (o.slow && anim) setTimeout(() => { if (this.pos === pos) this.noise(m, pos, o); }, 400); else this.noise(m, pos, o); }
    this.nu = m && anim && !o.dropped && !show && gait() !== 'none' ? m.to : -1; this.paint(); return this;
  }
  noise(m, pos, o) {
    const chk = pos.inCheck(), over = !pos.moves().length; snd(m.promo ? 'promote' : chk ? 'check' : m.castle ? 'castle' : m.cap ? 'capture' : 'move'); if (state.set.buzz && navigator.vibrate) try { navigator.vibrate(chk ? [14, 30, 14] : m.cap ? 18 : 8); } catch (e) { /* not here */ }
    if (m.promo && fxOn()) { const q = this.els.get(m.to); if (q && !calm()) spin(q, [{ scale: '1 1', translate: '0 0' }, { scale: '.1 1.1', translate: '0 -34%', offset: .18 }, { scale: '1.1 1.1', translate: '0 -46%', offset: .34 }, { scale: '.1 1.2', translate: '0 -46%', offset: .48 }, { scale: '1.34 1.34', translate: '0 -30%', offset: .68 }, { scale: '1.16 .84', translate: '0 0', offset: .86 }, { scale: '1 1', translate: '0 0' }], { duration: 760, easing: 'ease-in-out' }); const [x, y, w] = this.center(m.to); ring(x, y, '#ffd35a', w * 1.6); burst(x, y, ['#ffd35a', '#fff'], 22, { kind: 'star', z: w / 6, g: .03 }); }
    if (chk && !over && !o.slow) startle(this, pos.king(pos.turn));
    if (over && chk && !this.noFall) setTimeout(() => this.fall(pos.king(pos.turn)), o.dropped ? 60 : 230);
  }
  fall(k) { const p = this.els.get(k); if (!p) return; if (this.act) this.act.end(); crownOff(this, k); const [x, y, w] = this.center(k); shake(this.root, 1.1); ring(x, y, '#f0453a', w * 3, 10, .7); burst(x, y, ['#f0453a', '#ffd35a', '#fff'], 34, { v: w / 9, z: w / 7 }); const t = p.style.transform, z = this.xy(k)[0] > 5 ? -1 : 1, a = (d, e) => ({ transform: `${t} rotate(${d * z}deg)`, ...(e ? { easing: e } : {}) }); p.classList.add('fallen'); if (calm()) p.style.transform = a(86).transform; else p.animate([a(0, 'ease-out'), { ...a(-9, 'ease-in-out'), offset: .17 }, { ...a(7, 'cubic-bezier(.7,0,.9,.5)'), offset: .34 }, { ...a(88, 'ease-out'), offset: .62 }, { ...a(74, 'ease-in'), offset: .74 }, { ...a(87, 'ease-out'), offset: .86 }, { ...a(83, 'ease-in'), offset: .93 }, a(86)], { duration: 900, fill: 'forwards' }); }

  /** a new game begins */
  enter() { if (!arrive(this.els, s => this.xy(s))) return; for (const t of [190, 290, 385, 480]) setTimeout(() => this.root.isConnected && snd('land'), t); }

  /** the king stays down, without a show */
  lay(k) { const p = this.els.get(k); if (!p) return; p.classList.add('fallen', 'still'); this.put(p, k); p.style.transform += ` rotate(${this.xy(k)[0] > 5 ? -86 : 86}deg)`; }

  // ---- marks
  paint() {
    let h = ''; const Z = this.lz; const put = (s, c, x = '') => { const [a, b] = this.xy(s); h += `<i class="${c}" style="transform:translate(${a * 100}%,${b * 100}%);${x}"></i>`; };
    if (this.last) for (const s of this.last) put(s, s === this.nu ? 'last nu' : 'last'); this.nu = -1; if (this.ws && !Z) for (const [s, c] of this.ws.cls) put(s, 'lz ' + c); if (Z) for (const [s, c, x] of Z.cls) put(s, 'lz ' + c, x || '');
    const x = this.extra; (x.danger || []).forEach(s => put(s, 'danger')); (x.guard || []).forEach(s => put(s, 'guard')); (x.free || []).forEach(s => put(s, 'freeP'));
    for (const l of this.lit) { const [s, c] = Array.isArray(l) ? l : [l, 'orange']; put(s, 'lit', `--c:${COL[c] || c}`); }
    if (this.badge) { const c = CLASS[this.badge.c]; put(this.badge.sq, 'tint', `--c:${c.col}`); }
    if (this.pos && this.pos.inCheck() && !this.quietCheck) put(this.pos.king(this.pos.turn), 'chk');
    if (this.plan) for (const s of this.plan) put(s, 'plan');
    if (this.sel >= 0) { put(this.sel, 'sel'); if (this.early) { for (const t of this.pos.dream(this.sel)) if (state.set.dots !== 0) put(t, 'dot'); } else if (this.o.dots !== false && state.set.dots !== 0) for (const m of this.pos.moves(this.sel)) if (!m.promo || m.promo === 'q') put(m.to, (m.cap ? 'cap' : 'dot') + (this.safe ? this.safe(this.pos, m) : '')); }
    if (this.cur >= 0) put(this.cur, 'cur');
    if (this.spy >= 0 && !this.spyAll && this.pos.b[this.spy]) { const s = this.spy; put(s, 'spy9'); for (const t of this.reach(s)) put(t, this.pos.b[t] ? 'rcb9' : 'rcd9'); } this.mk.innerHTML = h; this.draw();
    const b = this.badge; this.tops.innerHTML = b ? (() => { const [a, c] = this.xy(b.sq), k = CLASS[b.c]; return `<span class="bdg${a === 7 ? ' in' : ''}${c === 0 ? ' dn' : ''}" style="left:${(a + 1) * 12.5}%;top:${c * 12.5}%;background:${k.col}">${k.mark}</span>`; })() : ''; if (Z) this.tops.insertAdjacentHTML('beforeend', Z.tag.map(([s, t, c]) => { const [a, r] = this.xy(s); return `<div class="lzt ${c}" style="left:${a * 12.5}%;top:${r * 12.5}%"><span>${t}</span></div>`; }).join(''));
  }
  draw() {
    const A = [...(this.ws && !this.lz && !this.arrows.length ? this.ws.ar : []), ...this.arrows, ...(this.lz ? this.lz.ar : [])], n = v => (typeof v === 'string' ? sq(v) : v), N = {};
    this.co9.draw(A.map(([a, b, c = 'orange']) => { a = n(a); b = n(b); const [x1, y1] = this.xy(a).map(v => v + .5), [x2, y2] = this.xy(b).map(v => v + .5), dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1), k = `${a}-${b}-${c}-${this.flip}`; if (N[k] || a === b) return null; N[k] = 1; return [k, arrow9(x1, y1, x2, y2, COL[c] || c, { L: (dx === 1 && dy === 2) || (dx === 2 && dy === 1) })]; }).filter(Boolean)); this.ink.sync();
  }
  marks({ arrows, lit, extra } = {}) { if (arrows) this.arrows = arrows; if (lit) { this.lit = lit; if (lit.length === 1 && this.free) { const s9 = Array.isArray(lit[0]) ? lit[0][0] : lit[0], c9 = this.pos && this.pos.b[s9]; if (c9) lift(this, s9); } } if (extra) this.extra = extra; this.paint(); }
  /** little stars to collect */
  stars(l) { $$('.str', this.tops).forEach(x => x.remove()); for (const s of l) { const [a, b] = this.xy(s); this.tops.append(el(`<i class="str" style="left:${a * 12.5}%;top:${b * 12.5}%">${icon('star')}</i>`)); } }
  /** light up pieces for a moment: somebody is talking about them */
  ping(sqs) { for (const x of sqs) { const s = typeof x === 'string' ? sq(x) : x, p = this.els.get(s); if (!p) continue; const [a, b] = this.xy(s), i = el(`<i class="png" style="left:${a * 12.5}%;top:${b * 12.5}%"></i>`); this.tops.append(i); setTimeout(() => i.remove(), 1500); /* the piece itself stays still: a whole sentence of them made the board wobble */ } }
  clear() { this.arrows = []; this.lit = []; this.extra = {}; this.user = []; this.badge = null; this.paint(); }
  /** pop a judgement badge on a square, with the right amount of drama */
  judge(s, c, { big = true } = {}) {
    this.badge = { sq: s, c }; this.paint(); const [x, y, w] = this.center(s), k = CLASS[c].col;
    snd({ brilliant: 'brilliant', great: 'great', tricky: 'good', best: 'best', excellent: 'good', good: '', book: '', forced: '', inaccuracy: 'bad', mistake: 'mistake', miss: 'mistake', blunder: 'blunder', decent: 'select', other: 'select' }[c]); if (!big) return;
    if (c === 'brilliant') { ring(x, y, k, w * 2.6, 9, .8); setTimeout(() => ring(x, y, '#fff', w * 1.7, 5, .6), 120); burst(x, y, [k, '#c8fff6', '#fff'], 40, { kind: 'star', v: w / 9, z: w / 6, g: .02, d: 1.2 }); if (big !== 'soft') this.stamp('Brilliant!!', c); } else if (c === 'great') { ring(x, y, k, w * 1.8, 7, .6); burst(x, y, [k, '#fff'], 18, { kind: 'star', z: w / 7, g: .02 }); } else if (c === 'best') ring(x, y, k, w * 1.2, 5, .45);
    else if (c === 'blunder') { shake(this.root, 1); ring(x, y, k, w * 2.2, 8, .55); burst(x, y, [k, '#7d1713', '#ffb3a8'], 24, { v: w / 11, z: w / 8 }); this.stamp('Blunder', c); } else if (c === 'decent') { ring(x, y, k, w * 1.2, 5, .45); this.stamp('Decent!', c); } else if (c === 'mistake' || c === 'miss') shake(this.root, .4, true);
  }
  stamp(t, c) { if (!fxOn()) return; const s = el(`<div class="stamp ${c}">${t}</div>`); this.root.append(s); setTimeout(() => s.remove(), 1300); }

  // ---- input
  /** while the other side thinks: c may already say what they play next. it happens the moment it is legal */
  ahead(c) { this.pre = c; if (!c && this.plan) { this.plan = null; this.paint(); } }
  get early() { return !this.free && !!this.pre; }
  /** the planned move, if it can be played now. forgets it either way */
  planned() { const p = this.plan; this.plan = null; this.pre = null; if (!p) return null; const m = this.pos.moves(p[0]).find(z => z.to === p[1] && (!z.promo || z.promo === 'q')); this.paint(); if (!m) snd('select'); return m || null; }
  goes(a, b) { return this.early ? (this.pos.dream(a).includes(b) ? [{ from: a, to: b, early: true }] : []) : this.pos.moves(a).filter(m => m.to === b); }
  can(s) { const p = this.pos && this.pos.b[s]; if (p && this.o.lock && this.o.lock(s)) return false; if (this.early) return !!p && colorOf(p) === this.pre; return p && this.free && (this.free === 'both' || this.free === colorOf(p)) && colorOf(p) === this.pos.turn && this.pos.moves(s).length > 0; }
  /** where a piece of the side that is not to move could go */
  reach(s) { const Q = this.pos.pass(), L = Q.moves(s).map(m => m.to); return [...new Set(L)]; }
  enable(c) { this.free = c; if (c && (this.plan || this.pre)) { this.plan = null; this.pre = null; } this.root.classList.toggle('on', !!c); if (!c) { this.sel = -1; this.paint(); } else if (this.sel >= 0) this.paint(); }
  down(e) {
    if (this.act) this.act.end();
    this.root.classList.remove('kb');
    if (e.button === 2 && this.sel >= 0 && !this.pen) { e.preventDefault(); this.sel = -1; this.paint(); return; } if (e.button === 2 || (this.pen && !e.button)) { e.preventDefault(); return this.sketch(e); } if (e.button) return; const s = this.at(e); if (s < 0) return; if (this.pick9) { const f = this.pick9; if (this.pos && this.pos.b[s]) { this.pick9 = null; return f(s); } return; } const drawn = this.user; if (this.sel < 0 && !this.want && this.ink.has(s)) { e.preventDefault(); return this.ink.sketch(e, true); } if (drawn.length && !this.can(s) && !(this.sel >= 0 && this.goes(this.sel, s).length)) this.ink.wipe();
    if (this.o.onTap && this.o.onTap(s) === true) return; if (e.pointerType === 'touch' && this.sel < 0 && !this.can(s)) this.press(e, drawn); if (this.early && this.plan) { this.plan = null; this.paint(); }
    if (this.want) { const w = this.want; $$('.sure', this.root).forEach(x => x.remove()); this.lit = []; if (s === w.to) return this.choose([w], true); this.want = null; const p = this.els.get(w.from); if (p) this.put(p, w.from); this.paint(); }
    if (this.sel >= 0 && s !== this.sel) { const m = this.goes(this.sel, s); if (m.length) { e.preventDefault(); return this.choose(m, false); } }
    if (!this.can(s)) { const p = this.pos && this.pos.b && this.pos.b[s], sp = this.spy; this.spy = this.onspy && p && sp !== s && !this.early && (this.spyAll || (this.free && colorOf(p) !== this.pos.turn)) ? s : -1; if (this.sel >= 0 || sp !== this.spy) { this.sel = -1; this.paint(); } if (this.spy >= 0) { snd('select'); this.onspy(s); } return; } this.spy = -1;
    e.preventDefault(); this.root.focus({ preventScroll: true }); const again = this.sel === s; this.sel = s; this.cur = -1; this.paint(); snd('select');
    const p = this.els.get(s), id = e.pointerId, r = this.root.getBoundingClientRect(), w = r.width / 8, touch = e.pointerType === 'touch', x0 = e.clientX, y0 = e.clientY; let moved = false;
    const mv = ev => { if (ev.pointerId !== id || state.set.grab === 'tap') return; if (!moved && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 5) return; moved = true; p.classList.add('drag'); const k = touch ? 1.7 : 1.12; p.style.transform = `translate(${ev.clientX - r.left - w / 2}px,${ev.clientY - r.top - w / 2 - (touch ? w * .75 : 0)}px) scale(${k})`; const o = this.at(ev); if (o !== this.over) { this.over = o; $('.over', this.mk)?.remove(); if (o >= 0) { const [a, b] = this.xy(o); this.mk.insertAdjacentHTML('beforeend', `<i class="over" style="transform:translate(${a * 100}%,${b * 100}%)"></i>`); } } };
    const up = ev => { if (ev.pointerId !== id) return; removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); p.classList.remove('drag'); this.over = -1; $('.over', this.mk)?.remove(); if (this.sel !== s) return; if (moved) { const o = ev.type === 'pointerup' ? this.at(ev) : -1, m = o < 0 ? [] : this.goes(s, o); if (m.length) { if (m[0].early) this.put(p, s); return this.choose(m, true); } this.put(p, s); if (o !== s) { this.sel = -1; this.paint(); } } else if (again) { this.sel = -1; this.paint(); } };
    addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  choose(list, dropped) {
    if (list[0].early) { this.sel = -1; this.plan = [list[0].from, list[0].to]; snd('select'); this.paint(); return; }
    if (list.length > 1) { if (state.set.autoq) { const q = list.find(m => m.promo === 'q'); if (q) list = [q]; } if (list.length > 1) return this.promo(list, dropped); }
    // ask once more, for everybody who drops pieces on the wrong square
    if (state.set.sure && !this.o.nosure) { const m = list[0]; if (this.want && this.want.uci === m.uci) { this.want = null; } else { this.want = m; const p = this.els.get(m.from); if (p) this.put(p, m.to); this.sel = -1; this.lit = [[m.from, 'teal'], [m.to, 'teal']]; this.paint(); this.sure(m, dropped); return; } }
    this.sel = -1; this.o.onMove && this.o.onMove(list[0], { dropped });
  }
  sure(m, dropped) {
    $$('.sure', this.root).forEach(x => x.remove()); const [x, y] = this.xy(m.to), d = el(`<div class="sure" style="left:${Math.max(0, Math.min(5, x - 1)) * 12.5}%;${y > 3 ? `bottom:${(8 - y) * 12.5 + 1}%` : `top:${(y + 1) * 12.5 + 1}%`}"><button data-y aria-label="Yes, play it">${icon('check')}</button><button data-n aria-label="No, take it back">${icon('x')}</button></div>`), was = this.pos, off = () => { d.remove(); this.lit = []; }; this.root.append(d); d.addEventListener('pointerdown', e => e.stopPropagation());
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || this.pos !== was) return off(); off(); if (b.hasAttribute('data-y')) { this.want = null; this.o.onMove && this.o.onMove(m, { dropped: true }); } else { this.want = null; const p = this.els.get(m.from); if (p) this.put(p, m.from); this.paint(); } });
  }
  promo(list, dropped) {
    const s = list[0].to, [x, y] = this.xy(s), w = this.pos.turn === 'w', top = y < 4;
    const d = el(`<div class="promo" style="left:${x * 12.5}%;${top ? 'top:0' : 'bottom:0'}">${(top ? 'qrbn' : 'nbrq').split('').map(t => `<button data-t="${t}" aria-label="${NAME[t]}">${pieceImg(w ? t.toUpperCase() : t)}</button>`).join('')}</div>`), sh = el('<div class="pshade"></div>'); this.root.append(sh, d);
    const done = t => { this.promoOff(); const m = list.find(z => z.promo === t); if (m) { this.sel = -1; this.o.onMove && this.o.onMove(m, { dropped: false }); } else { this.sel = -1; for (const [q, p] of this.els) this.put(p, q); this.paint(); } };
    sh.addEventListener('pointerdown', e => { e.stopPropagation(); done(null); }); d.addEventListener('pointerdown', e => e.stopPropagation()); d.addEventListener('click', e => { const b = e.target.closest('button'); if (b) done(b.dataset.t); }); $('button', d).focus({ preventScroll: true });
  }
  promoOff() { this.want = null; $$('.promo,.pshade,.sure', this.root).forEach(x => x.remove()); }
  /** an arrow or a ring by hand: right mouse button, the pen, or a finger that stays for a moment. see ideas.js */
  sketch(e) { this.ink.sketch(e); }
  press(e, drawn) { const id = e.pointerId, x = e.clientX, y = e.clientY, off = ev => { if (ev && ev.pointerId !== id) return; if (ev && ev.type === 'pointermove' && Math.hypot(ev.clientX - x, ev.clientY - y) < 9) return; clearTimeout(t); for (const k of ['pointerup', 'pointercancel', 'pointermove']) removeEventListener(k, off); }, t = setTimeout(() => { off(); this.user = drawn; if (navigator.vibrate) try { navigator.vibrate(10); } catch (q) { /* not here */ } this.sketch(e); }, 380); for (const k of ['pointerup', 'pointercancel', 'pointermove']) addEventListener(k, off); }
  key(e) {
    const D = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!this.free) return;
    if (D) { this.root.classList.add('kb'); e.preventDefault(); e.stopPropagation(); if (this.cur < 0) this.cur = this.sel >= 0 ? this.sel : sq(this.flip ? 'd7' : 'e2'); else { const [x, y] = this.xy(this.cur), a = Math.max(0, Math.min(7, x + D[0])), b = Math.max(0, Math.min(7, y + D[1])); this.cur = this.flip ? b * 8 + 7 - a : (7 - b) * 8 + a; } this.paint(); const c = this.pos.b[this.cur]; this.root.setAttribute('aria-label', nameOf(this.cur) + (c ? `, ${colorOf(c) === 'w' ? 'white' : 'black'} ${NAME[typeOf(c)]}` : ', empty')); } else if ((e.key === 'Enter' || e.key === ' ') && this.cur >= 0) { e.preventDefault(); if (this.o.onTap && this.o.onTap(this.cur) === true) return; const m = this.sel >= 0 ? this.pos.moves(this.sel).filter(z => z.to === this.cur) : []; if (m.length) this.choose(m, false); else { this.sel = this.can(this.cur) ? this.cur : -1; this.paint(); } } else if (e.key === 'Escape' && this.sel >= 0) { this.sel = -1; this.paint(); }
  }
}

/** a small still board, e.g. on cards. it paints itself: one picture instead of up to 32, so long lists scroll smoothly */
export function mini(fen, { flip = false, last = null, cls = '', set = null } = {}) {
  const rows = fen.split(' ')[0].split('/').map(r => r.replace(/\d/g, d => '.'.repeat(+d))); let h = '', l = ''; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const f = flip ? 7 - x : x, r = flip ? 7 - y : y; h += rows[r][f] || '.'; if (last && last.includes((7 - r) * 8 + f)) l += `${y * 8 + x} `; }
  return `<mini-board class="mini ${cls}" aria-hidden="true" data-b="${h}"${l ? ` data-l="${l.trim()}"` : ''}${set ? ` data-set="${set}"` : ''}></mini-board>`;
}
if (typeof customElements !== 'undefined') {
  const IM = new Map(), SP = new Map(), load = u => { let i = IM.get(u); if (!i) { i = new Image(); i.src = u; i.ok = i.decode().catch(() => 0); IM.set(u, i); } return i; };
  /** a piece in exactly the size that is needed, made once */
  const small = (u, px) => { const k = px + u; let c = SP.get(k); if (!c) { const i = load(u); if (!i.complete || !i.naturalWidth) return null; if (SP.size > 400) SP.clear(); c = document.createElement('canvas'); c.width = c.height = px; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(i, 0, 0, px, px); SP.set(k, c); } return c; };
  const RO = new ResizeObserver(L => { for (const x of L) x.target.draw(x.contentRect.width); });
  customElements.define('mini-board', class extends HTMLElement {
    connectedCallback() { if (!this.cv) { this.textContent = ''; this.append(this.cv = document.createElement('canvas')); } RO.observe(this); }
    disconnectedCallback() { RO.unobserve(this); }
    again() { this.id1 = null; this.draw(this.clientWidth); }
    draw(w) {
      const n = Math.round(w * Math.min(3, devicePixelRatio || 1) / 8), B = this.dataset.b, S = this.dataset.set, id = n + B; if (!n || this.id1 === id) return; const U = [...B].map(c => (c === '.' ? null : S ? src(c, S, '2d') : src(c))), P = U.map(u => u && small(u, n));
      if (P.some((p, i) => U[i] && !p)) return void Promise.all(U.filter(Boolean).map(u => load(u).ok)).then(() => { if (this.isConnected && !this.id1) this.draw(this.clientWidth); });
      this.id1 = id; const c = this.cv; c.width = c.height = n * 8; const g = c.getContext('2d'); g.fillStyle = '#ffd34f77'; for (const i of (this.dataset.l || '').split(' ').filter(Boolean)) g.fillRect(i % 8 * n, (i >> 3) * n, n, n); P.forEach((p, i) => { if (p) g.drawImage(p, i % 8 * n, (i >> 3) * n); });
    }
  });
}
