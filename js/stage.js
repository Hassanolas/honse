// The screen every board activity uses: a line on top that says what to do, the board, Miku, the buttons and the box to ask her.
// Plus "Show me" (the pieces really move) and the free board where every idea can be tried.
import { vary } from './vary.js';
import { dot9 } from './special.js';
import { $, $$, el, esc, icon, clicks, wait, sheet, toast, copy } from './ui.js';
import { Board, pieceImg } from './board.js';
import { Miku, moodFor, quip, tempo, beat } from './miku.js';
import { typeOf, colorOf, other, NAME } from './chess.js';
import { win } from './engine.js';
import { judge, caption, scoreText, CLASS, walk, headline } from './coach.js';
import { explainMove, surely } from './review.js';
import { engine } from './brain.js';
import { state } from './store.js';
import { ref } from './talk.js';
import { AskBar } from './ask.js';
import { see, bar as lensBar, LENS, eyeOn, safeDot, watch } from './lens.js';

export const badge = (c, x = '') => `<span class="mk ${x}" style="background:${CLASS[c].col}" title="${CLASS[c].name}">${CLASS[c].mark}</span>`;
export const BAD = ['inaccuracy', 'mistake', 'miss', 'blunder'];
/** a mistake of theirs: the red answer of the explanation is the player's own good move, so it is green */
export const mineGreen = ar => ar.map(([a, b, c]) => [a, b, c === 'red' ? 'green' : c]);

export class Stage {
  /** ask: () => what the question box needs to know about the position. false: no box */
  constructor(host, { onMove, strips = true, bar = true, cls = '', ask = null } = {}) {
    host.innerHTML = ''; this.root = el(`<div class="stage ${cls}${strips ? '' : ' nostrip'}"><header class="hd"><button class="leave" aria-label="Leave">${icon('arrow-left')}</button><span class="sy"></span><div class="ht"><h1></h1><p></p></div><span class="dots"></span><span class="me7" hidden></span><button class="more" aria-label="Tools">${icon('ellipsis')}<span>Tools</span></button></header><div class="col"><div class="strip top"></div><div class="mid">${bar && state.set.evb !== 0 ? '<div class="ev" title="Who is winning" aria-hidden="true"><i></i></div>' : ''}<div class="fit"></div></div><div class="strip bot"></div></div><div class="rt"><div class="sc"></div><div class="tb" role="toolbar" aria-label="Tools" hidden></div><div class="ctl"></div><div class="lowr"></div><div class="xtra"></div><div class="mvs" role="list" aria-label="Your moves so far"></div><div class="ask"></div></div></div>`); host.append(this.root);
    this.ro = new Miku($('.sc', this.root)); this.ro.box.addEventListener('click', () => { if (this.showing && this.hurry) this.hurry(); }); this.board = new Board($('.fit', this.root), { onMove, onTap: s => { if (this.held) { this.stopShow(); return true; } return this.onTap && this.onTap(s); } }); this.ctl = $('.ctl', this.root); this.tb = $('.tb', this.root); this.extra = $('.xtra', this.root); this.low = $('.lowr', this.root); this.mvs = $('.mvs', this.root); this.ev = $('.ev', this.root); this.map = {}; this.run = 0;
    clicks(this.root, new Proxy({}, { get: (_, k) => this.map[k] })); $('.leave', this.root).addEventListener('click', () => this.root.dispatchEvent(new CustomEvent('leave', { bubbles: true })));
    this.board.onink = L => this.ink9(L); this.sp9 = e => { if (!this.root.isConnected) return document.removeEventListener('keydown', this.sp9), document.removeEventListener('keyup', this.sp9); if (e.code !== 'Space' || e.repeat || e.target.closest('input,textarea,button,a,[contenteditable]')) return; if (e.type === 'keyup') return this.board.ink.peek(false); if (this.board.cur >= 0 || this.board.ink.line().length < 1) return; e.preventDefault(); this.board.ink.peek(true); }; document.addEventListener('keydown', this.sp9); document.addEventListener('keyup', this.sp9);
    this.board.onpos = () => { this.lensDraw(false); this.eyesDraw(); const l9 = this.board.last && this.board.last.join(); if (l9 && l9 !== this.l9) this.ro.glance(); this.l9 = l9; }; this.board.root.addEventListener('pointerdown', () => { const t9 = Date.now(); if (t9 - (this.g9 || 0) > 6000) { this.g9 = t9; this.ro.glance(1500); } }); Object.assign(this.map, { look: () => this.look(), lens: k => this.look(k) }); $('.more', this.root).addEventListener('click', e => { e.stopPropagation(); this.openMenu(); }); this.root.addEventListener('ping', e => this.board.ping(e.detail)); if (ask) this.asker = new AskBar($('.ask', this.root), this, ask); else $('.ask', this.root).remove(); if (Stage.onNew) Stage.onNew(this);
  }
  /** "Look": another way of seeing the board. it stays on while the game goes on. off: this board may not help (a game against a friend) */
  look(k) {
    if (this.nolook || !this.board.pos) return; const B = this.board; if (k === undefined) { if (this.lens) return this.look(''); if (this.helped) this.helped(); return this.say({ mood: 'point', head: 'How do you want to look?', text: '', instant: true, extra: lensBar('') }); }
    this.lens = k === this.lens ? '' : k; this.lsq = -1; $$('[data-do=look]', this.root).forEach(b => b.classList.toggle('p', !!this.lens)); if (this.helped && this.lens) this.helped(); if (!this.held2) { this.held2 = B.o.onTap; B.o.onTap = s => { if (this.lens === 'count' && B.pos && B.pos.b[s]) { this.lsq = s; this.lensDraw(true); return B.sel < 0 && !B.pos.moves(s).length; } return this.held2(s); }; }
    if (!this.lens) { B.lz = null; B.paint(); return this.say({ mood: 'neutral', head: 'Back to normal.', text: '', instant: true, extra: lensBar('') }); } return this.lensDraw(true);
  }
  /** what stays on the board without a word (js/lens.js). eyes: this board wants it, a match does */
  eyesDraw() { const B = this.board; if (!this.eyes || this.nolook || !B.pos) { B.safe = null; return; } const me = this.meOf ? this.meOf() : B.flip ? 'b' : 'w'; B.safe = eyeOn('vsq') ? safeDot : null; if (!eyeOn('vat') && !eyeOn('vhg')) return; B.ws = watch(B.pos, me, B.last); if (B.ws.cls.length || B.ws.ar.length) B.paint(); }
  /** away with it, without a word */
  lensOff() { const B = this.board; this.lens = ''; $$('[data-do=look]', this.root).forEach(b => b.classList.remove('p')); B.lz = null; B.marks({ arrows: [], lit: [] }); B.paint(); }
  async lensDraw(tell) {
    const B = this.board, P = B.pos, k = this.lens; if (!k || !P) return; if (k === 'want' && tell) this.say({ mood: 'think', head: 'Let me look…', text: '', instant: true, extra: lensBar(k) }); const me = this.meOf ? this.meOf() : B.flip ? 'b' : 'w', r = await see(k, P, me, { sq: this.lsq }); if (this.lens !== k || B.pos !== P) return; B.lz = r; B.paint(); if (tell) return this.say({ mood: k === 'danger' ? 'sus' : 'point', head: r.head, text: r.text, instant: true, extra: lensBar(k) });
  }
  /** the line on top: where am I, what do I do. dots: [how many, which one now, [results]] */
  head({ ic, title, sub, dots, col }) {
    if (ic) $('.hd .sy', this.root).innerHTML = icon(ic); if (col) $('.hd .sy', this.root).style.background = col; if (title !== undefined) { const h = $('.hd h1', this.root); h.textContent = title; h.dataset.l = title.length > 21 ? 2 : title.length > 14 ? 1 : 0; } if (sub !== undefined) $('.hd p', this.root).innerHTML = sub; const d = $('.hd .dots', this.root);
    const w9 = dots ? $$('i', d).map(i => i.className) : null; if (dots !== undefined) d.innerHTML = !dots ? '' : dots[0] > 15 ? `<i class="bar"><b style="width:${Math.max(4, 100 * dots[1] / dots[0])}%"></b></i>` : Array.from({ length: dots[0] }, (_, i) => `<i class="${i === dots[1] ? 'nw' : ''} ${dots[2] && dots[2][i] ? dots[2][i] : i < dots[1] && !dots[2] ? 'ok' : ''}"></i>`).join(''); if (w9) dot9(d, w9);
  }
  /** which colour is yours: a small white or black sign with your king, there as long as the board is. '' takes it away */
  side(c) { const m = $('.me7', this.root); if (!m || m.dataset.c === (c || '')) return; m.dataset.c = c || ''; m.hidden = !c; if (!c) return; m.title = m.ariaLabel = `You play ${c === 'w' ? 'white' : 'black'}`; m.role = 'img'; m.innerHTML = `${pieceImg(c === 'w' ? 'K' : 'k')}<b>You</b>`; }
  say(o) { this.root.classList.remove('hushd'); return this.ro.say(vary(o)); }
  /** wait until she is done and everybody could read it */
  async done() { for (;;) { const c = this.ro.cur; await c; if (this.showing) { await this.showing; await wait(1500); } if (c === this.ro.cur && !this.showing) return; } }
  /** the game waits while she talks. one button, always at the same place, goes on at once. tap: nothing goes on without it. and when somebody presses anything in her box, they want to know more: then it waits for the button, too */
  async pause(ok, tap = false) {
    let go; const hit = new Promise(r => { go = r; }), t = setInterval(() => { if (!ok()) go(); }, 250), id = this.pz = (this.pz || 0) + 1; this.stay = false; const box = $('.coach', this.root), more = e => { const b = e.target.closest('button'); if (b && !b.matches('.goon,[data-do=again],.mute,.prv')) this.stay = true; }; if (box) box.addEventListener('click', more, true);
    const soft = async () => { await this.done(); if (this.root.classList.contains('sk')) await wait(2600); /* she asked something */ while (this.stay && this.pz === id) await wait(150); };
    this.controls(`<button class="b p goon" data-do="goon">Go on${icon('arrow-right')}</button>`, { goon: () => { if (this.showing) this.stopShow(); this.ro.skip(); go(); } });
    await Promise.race([hit, tap ? new Promise(() => {}) : soft()]); clearInterval(t); if (box) box.removeEventListener('click', more, true); this.stay = false; if (this.pz === id && $('.goon', this.ctl)) this.controls('');
  }
  /** something from outside slides in for a while: a video that fits. it covers nothing that is needed */
  card(html, ms = 18000) { $$('.vcd', this.root).forEach(c => c.remove()); if (!html) return; const c = el(`<div class="vcd">${html}<button class="crx" aria-label="Close">${icon('x')}</button></div>`), bye = () => { c.classList.add('out'); setTimeout(() => c.remove(), 300); }; $('.crx', c).addEventListener('click', bye); this.root.append(c); setTimeout(bye, ms); }
  controls(html, map = {}) { this.ctl.innerHTML = html; Object.assign(this.map, map); }
  /** the row that is always there: [[key, symbol, word, can it do something now, 'p' when it stands out]]. null: no row, then the other buttons take its place. else they stand in her box */
  tools(l, map = {}) {
    const T = this.tb; if (!l) { T.hidden = true; T.innerHTML = ''; delete T.dataset.k; return this.seat(); } Object.assign(this.map, map); const k = l.map(x => x[0]).join(); if (T.dataset.k !== k || !T.firstChild) { T.dataset.k = k; T.innerHTML = l.map(([d, ic, t, , p]) => `<button data-do="${d}" class="${p || ''}">${icon(ic)}<span>${t}</span></button>`).join(''); } T.hidden = false;
    l.forEach(([, ic, t, on, p], i) => { const b = T.children[i]; b.disabled = !on; b.classList.toggle('p', p === 'p'); const s = $('span', b); if (s.textContent !== t) { s.textContent = t; const v = $('.ic', b); if (v) v.outerHTML = icon(ic); } }); this.seat();
  }
  /** where the other buttons stand: in her box, or in the place of the row */
  seat() { const inn = !this.tb.hidden; this.root.classList.toggle('tls', inn); if (inn ? this.ctl.parentNode !== this.ro.slot : this.ctl.parentNode === this.ro.slot) { if (inn) this.ro.slot.append(this.ctl); else this.tb.after(this.ctl); } }
  /** a button that can't do anything right now looks like it */
  can(k, on) { $$(`[data-do="${k}"]`, this.root).forEach(b => { b.disabled = !on; }); }
  /** what is behind the three dots: what this board can do, and what every board can do */
  openMenu() {
    const L = [...(this.menu ? this.menu() : []), ...(this.common ? this.common(this) : [])], d = sheet(`<h2 class="h">Tools</h2><div class="mnu tlz8">${L.map(([ic, t, s], i) => `<button data-i="${i}">${icon(ic)}<span><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span></button>`).join('')}</div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { d.close(); L[+b.dataset.i][3](); } });
  }
  /** for every board */
  common() {
    const B = this.board; return [['pencil', 'Draw on the board', 'Arrows and marks. Or hold your finger on an empty square', () => this.draw9(true)], ...(this.nolook ? [] : [['eye', 'Look at the board', 'Danger, who rules which square, who is alone, and more', () => this.look()]]), ['refresh-cw', 'Turn the board around', '', () => { B.turn(!B.flip); if (this.turned) this.turned(); }], ...(Stage.extra ? Stage.extra(this) : []), ...(Stage.quiet ? [[state.set.q8 ? 'volume-2' : 'volume-x', state.set.q8 ? 'Sound back on' : 'Quiet now', 'All sounds with one tap', () => Stage.quiet()]] : []), ...(Stage.only ? [['maximize-2', 'Only the board', 'Everything else goes away', () => Stage.only(true)]] : []), ...(Stage.keys && matchMedia('(hover: hover) and (pointer: fine)').matches ? [['keyboard', 'Keys', 'What the keyboard can do', () => Stage.keys()]] : []), ['copy', 'Copy this position', 'For chess.com or anywhere else', () => { const f = B.pos && B.pos.fen(); if (f) copy(f); }]];
  }
  /** a small bar for a plan that was drawn: see how the board would be then, ask the coach, wipe it. ask9: what the coach does with it */
  ink9(L) {
    const act = $('.act', this.low), low = act && act.offsetParent ? this.low : act && this.tb && !this.tb.hidden && this.tb.offsetParent ? this.tb : null, M = low || $('.mid', this.root), o = $('.pl9', this.root), n = L.length, ask = this.ask9 && this.ask9(); if (state.set.pln === 0 || n < (ask ? 1 : 2)) { if (o) o.remove(); return; } const k = `${n}${ask ? 1 : 0}`; if (o && o.dataset.k === k) return; if (o) o.remove(); const d = el(`<div class="pl9${low ? ' lo9' : ''}" data-k="${k}"><button data-k="see" title="Hold it. Or hold the space bar">${icon('eye')}<span>Hold to see it</span></button>${ask ? `<button data-k="ask">${icon('message-circle-question-mark')}<span>Does it work?</span></button>` : ''}<button data-k="wipe" aria-label="Wipe it">${icon('x')}</button></div>`), I = this.board.ink, s = d.firstElementChild, off = () => I.peek(false);
    s.addEventListener('pointerdown', e => { e.preventDefault(); try { s.setPointerCapture(e.pointerId); } catch (q) { /* fine */ } I.peek(true); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) s.addEventListener(t, off); s.addEventListener('contextmenu', e => e.preventDefault()); d.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b === d) return; if (b.dataset.k === 'wipe') I.wipe(); else if (b.dataset.k === 'ask' && this.onask9) this.onask9(); }); M.append(d);
  }
  /** the pen: everything on the board draws until it is put away */
  draw9(on) { const B = this.board; B.pen = on; B.sel = -1; B.paint(); $$('.pnp9', this.root).forEach(x => x.remove()); if (!on) return; const d = el(`<div class="pnp9"><span>${icon('pencil')}Drawing</span><button data-k="c" aria-label="Wipe it">${icon('trash-2')}</button><button data-k="x">${icon('check')}Done</button></div>`); d.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; if (b.dataset.k === 'c') B.ink.wipe(); else this.draw9(false); }); $('.mid', this.root).append(d); }
  /** the names above and below. only what really changed is drawn again, and a face that is already there stays there */
  strip(where, html) {
    const e = $('.strip.' + where, this.root), K = (this.stK = this.stK || {}), R = /(data-c="\w">)([^<]*)/g, key = html.replace(R, '$1');
    if (K[where] === key && e.firstChild) { const m = [...html.matchAll(R)][0], c = m && $('.clk', e); if (c && c.textContent !== m[2]) c.textContent = m[2]; return; }
    K[where] = key; const old = new Map($$('img', e).map(i => [i.getAttribute('src'), i])); e.innerHTML = html;
    $$('img', e).forEach(i => { const o = old.get(i.getAttribute('src')); if (o && o.className === i.className) { old.delete(i.getAttribute('src')); i.replaceWith(o); } });
  }
  score(l, turn) { if (!this.ev) return; const w = l ? (turn === 'w' ? win(l) : 1 - win(l)) : .5; this.ev.style.setProperty('--v', (Math.max(.03, Math.min(.97, w)) * 100).toFixed(1) + '%'); this.ev.classList.toggle('flip', this.board.flip); }
  /** the game as a row of small pictures: [{m, c, mine}]. tapping one goes there */
  moves(list, cur, act = 'goto') {
    this.mvs.innerHTML = list.map((x, i) => `<button data-do="${act}" data-x="${i}" class="${i === cur ? 'on' : ''}${x.mine === false ? ' tmv' : ''}${x.w !== undefined ? ' cv9' : ''}"${x.w !== undefined ? ` style="--w:${(x.w * 100).toFixed(0)}%"` : ''} aria-label="${x.m ? esc(`${x.mine === false ? 'Their' : 'Your'} ${NAME[typeOf(x.m.piece)]}${x.c ? ', ' + CLASS[x.c].name : ''}`) : ''}">${x.m ? pieceImg(x.m.piece, 'mp') : ''}${x.m && x.m.cap ? pieceImg(x.m.cap, 'mc') : ''}${x.c ? badge(x.c, 's') : ''}</button>`).join('');
    const o = $('.on', this.mvs); if (o) { const r = this.mvs; r.scrollTop = Math.max(0, o.offsetTop - r.clientHeight + 50); r.scrollLeft = o.offsetLeft - r.clientWidth / 2; }
  }
  /**
   * Show me: the pieces really move, calmly, one after the other. The last position stays until the player has seen enough, nothing jumps away by itself.
   * pos: where it starts, line: moves (uci), me, texts: own words for some steps, by: which button started it
   * kind: 'after' (what was played and what comes next), 'better' (what would have been better) or nothing (just a line)
   */
  show({ pos, line, me, texts = {}, max = 7, kind = '', by = 'showit' }) {
    const key = kind + line.join(); if (this.showing) { const same = this.shown === key; this.stopShow(); if (same) return null; } const W = walk(pos, line, max); if (!W.length) return null; this.shown = key;
    const id = ++this.run, B = this.board, r = this.ro, ok = () => id === this.run && this.root.isConnected, was = { pos: B.pos, last: B.last, free: B.free, arrows: B.arrows, lit: B.lit, extra: B.extra, badge: B.badge }, said = r.keep(), all = () => $$(`[data-do="${by}"]`, this.root), face = all().map(b => b.innerHTML);
    const label = (ic, t, c) => all().forEach((b, i) => { b.innerHTML = ic ? `${icon(ic)}<span class="sma">${t}</span>` : face[i] || face[0]; b.classList.toggle('stop', c === 'stop'); b.classList.toggle('okay', c === 'okay'); }), nap = ms => new Promise(res => { const t = setTimeout(res, ms * tempo()); this.hurry = () => { clearTimeout(t); res(); }; }); let end, mine = r.n;
    const HEAD = (i, my) => (kind === 'after' ? (i === 0 ? (my ? 'You played this' : 'They played this') : i === 1 ? (my ? 'Now you can do this!' : 'Now they can do this!') : my ? 'Then you' : 'Then they') : kind === 'better' ? (i === 0 ? (my ? 'This was better' : 'Better for them was this') : my ? 'Then you' : 'Then they') : i === 0 ? (my ? 'You play this' : 'They play this') : i === 1 ? (my ? 'You answer' : 'They answer') : my ? 'Then you' : 'Then they');
    const p = this.showing = new Promise(res => { end = res; }); this.root.classList.add('demo'); label('x', 'Stop', 'stop'); B.enable(null);
    this.unshow = seen => { this.unshow = this.hurry = this.showing = null; this.held = false; this.root.classList.remove('demo', 'held'); B.set(was.pos, { last: was.last, quiet: true }); Object.assign(B, { arrows: was.arrows, lit: was.lit, extra: was.extra, badge: was.badge }); B.paint(); B.enable(was.free); if (r.n === mine) r.put(said); if (by === 'showit') label('rotate-ccw', '<u>Show me </u>again'); else label(); end(seen); };
    (async () => {
      const back = was.pos !== pos; B.set(pos, { quiet: true, slow: true }); await nap(back ? 900 : 350);
      for (let i = 0; i < W.length; i++) {
        if (!ok()) return; const s = W[i], my = s.pos.turn === me; B.marks({ arrows: [[s.m.from, s.m.to, my ? 'green' : 'red']], lit: [] });
        const t = this.say({ mood: my ? 'point' : 'shock', hon: my ? 'think' : 'shock', head: HEAD(i, my), text: esc(texts[i] || caption(s, me)), mute: true, demo: true }); mine = r.n; await nap(1500); if (!ok()) return;
        B.set(s.next, { move: s.m, slow: true }); const n = nap(1700), h = this.hurry; await Promise.race([Promise.all([t, n]), new Promise(res => { this.hurry = () => { if (h) h(); res(); }; })]);
      }
      if (!ok()) return; this.held = true; this.root.classList.add('held'); if (r.n === mine) { if (r.go) r.go(); if (kind === 'better') { const my = W[0].pos.turn === me; this.say({ mood: 'point', hon: 'think', head: HEAD(0, my), text: esc(texts[0] || caption(W[0], me)), mute: true, demo: true, instant: true }); mine = r.n; } else r.put(said); } label('check', 'Got it!', 'okay');
    })(); return p;
  }
  /** the end of it, at once: everything stands where it stood before */
  stopShow() { const p = this.showing; if (p) { this.run++; if (this.ro.go) this.ro.go(); this.unshow(!!this.held); } return Promise.resolve(p); }
}

/** taken pieces for a strip */
/** from: how the game began, when it wasn't the normal way */
export function taken(pos, c, from) { const n = { p: 8, n: 2, b: 2, r: 2, q: 1 }, foe = other(c), have = {}; if (from) { for (const t in n) n[t] = 0; for (const x of from.b) if (x && colorOf(x) === foe && typeOf(x) !== 'k') n[typeOf(x)]++; } for (const x of pos.b) if (x && colorOf(x) === foe) have[typeOf(x)] = (have[typeOf(x)] || 0) + 1; let h = ''; for (const t of 'qrbnp') for (let i = have[t] || 0; i < n[t]; i++) h += pieceImg(foe === 'w' ? t.toUpperCase() : t, 'tk'); const W = { p: 1, n: 3, b: 3, r: 5, q: 9 }; let d = 0; for (const x of pos.b) if (x && W[typeOf(x)]) d += W[typeOf(x)] * (colorOf(x) === c ? 1 : -1); return `<span class="tkn${h ? ' has' : ''}">${h}</span>${d > 0 ? `<b class="tkd" title="Worth more than the other side">+${d}</b>` : ''}`; }

/** who has more, in words */
export const lead = (pos, me) => { const b = pos.balance(me), a = Math.abs(b); return a < .5 ? 'You both have the same.' : `${b > 0 ? 'You have' : 'They have'} ${a < 2 ? 'a little more' : a < 5 ? 'clearly more' : 'much more'}.`; };

/** The free board: go through moves and try your own, without touching the real game.
 *  root: one position. or path: [{pos, m, c, say}] with everything that led here and what came after, at: where to start in it */
export class Explorer {
  constructor(st, { root, me, path = null, at = null, title = 'Try it out', exit = 'Back to it', onExit, enemy = true, more = [] }) {
    this.more = more; this.st = st; this.me = me; this.enemy = enemy; this.onExit = onExit; this.nodes = path && path.length ? path.map(n => ({ ...n })) : [{ pos: root }]; this.i = this.base = at === null ? this.nodes.length - 1 : Math.max(0, Math.min(this.nodes.length - 1, at)); this.title = title; this.exitText = exit; this.run = 0; if (st.showing) st.stopShow();
    $$('.pl9', st.root).forEach(x => x.remove()); if (st.board.user.length) { st.board.user = []; st.board.paint(); } const hd = $('.hd', st.root); this.keep = { ctl: st.ctl.innerHTML, tb: st.tb.innerHTML, tk: st.tb.dataset.k || '', th: st.tb.hidden, mvs: st.mvs.innerHTML, map: { ...st.map }, onMove: st.board.o.onMove, onTap: st.onTap, free: st.board.free, extra: st.extra.innerHTML, hd: hd.innerHTML }; st.root.classList.add('exploring'); st.onTap = null; st.head({ ic: 'hand', title, sub: 'Nothing here counts.', dots: null, col: 'var(--gold)' });
    st.board.o.onMove = (m, h) => this.user(m, h); this.ui();
  }
  ui() { this.st.controls(''); Object.assign(this.st.map, { xb: () => this.step(-1), xf: () => this.step(1), xp: () => (this.playing ? this.stop() : this.auto(true)), xx: () => this.close(), goto: x => { this.stop(); this.show(+x + 1); } }); this.list(); }
  /** a button that can't do anything right now looks like it */
  buttons() { this.st.tools([['xb', 'undo-2', 'Undo', this.i > 0], ['xf', 'redo-2', 'Redo', this.i < this.nodes.length - 1], ['xp', this.playing ? 'pause' : 'play', this.playing ? 'Stop' : 'Play it', this.nodes.length > 1], ...this.more, ['xx', 'check', this.exitText, true, 'p']]); }
  list() { this.st.moves(this.nodes.slice(1).map((n, k) => ({ m: n.m, c: n.c, mine: this.nodes[k].pos.turn === this.me })), this.i - 1); this.buttons(); }
  /** put the board on the starting point and say something */
  open(o) { const n = this.nodes[this.i]; this.st.board.set(n.pos, { quiet: true, last: n.m ? [n.m.from, n.m.to] : null }); this.st.board.enable('both'); this.list(); this.rate(this.i); return this.st.say(o); }
  /** play a line (uci) from the starting point with captions */
  async line(uci, { say, first } = {}) { this.stop(); this.nodes = this.nodes.slice(0, this.base + 1); const R = this.nodes[this.base]; for (const s of walk(R.pos, uci, 10)) this.nodes.push({ pos: s.next, m: s.m, cap: caption(s, this.me) }); this.i = this.base; this.head = say; this.st.board.set(R.pos, { anim: false, quiet: true, arrows: first || [] }); this.st.board.enable('both'); this.list(); if (say) await this.st.say({ mood: 'point', head: esc(this.title), text: say }); else await wait(500); if (!this.dead) this.auto(); }
  async auto(restart) { if (this.nodes.length < 2) return; const id = ++this.run; this.playing = true; this.ui(); if (restart && this.i >= this.nodes.length - 1) this.show(this.base < this.nodes.length - 1 ? this.base : 0); while (this.i < this.nodes.length - 1) { if (this.i > this.base) await beat(1500); if (id !== this.run) return; const n = this.nodes[this.i + 1]; if (n.m) this.st.board.marks({ arrows: [[n.m.from, n.m.to, this.nodes[this.i].pos.turn === this.me ? 'green' : 'red']] }); await beat(1300); if (id !== this.run) return; this.show(this.i + 1); await this.st.ro.cur; if (id !== this.run) return; } this.playing = false; if (id === this.run) this.ui(); }
  stop() { this.run++; if (this.playing) { this.playing = false; this.ui(); } }
  step(d) { this.stop(); const j = this.i + d; if (j >= 0 && j < this.nodes.length) this.show(j); }
  rate(j) { const n = this.nodes[j]; if (!n.pos.moves().length) return this.st.score(n.pos.inCheck() ? { mate: -1 } : { cp: 0 }, n.pos.turn); engine().look(n.pos.fen(), { depth: 10, prio: 2, tag: 'xpl' }).then(r => { if (r && this.i === j && this.nodes[j] === n) this.st.score(r.lines[0], n.pos.turn); }); }
  show(j) {
    const prev = this.i, n = this.nodes[j], over = !n.pos.moves().length, P = j && this.nodes[j - 1].pos; this.i = j; if (n.m && !n.cap && !n.say) n.cap = caption({ pos: P, m: n.m, next: n.pos }, this.me); this.st.board.set(n.pos, { move: j === prev + 1 ? n.m : null, last: n.m ? [n.m.from, n.m.to] : null, quiet: j !== prev + 1, slow: true }); this.st.board.enable('both'); this.list();
    const end = j === this.nodes.length - 1 && j > this.base; if (n.c && n.m) { this.st.board.badge = { sq: n.m.to, c: n.c }; this.st.board.paint(); }
    this.st.say({ mood: end ? 'talk' : 'point', head: n.m ? esc(headline(P, n.m, this.me)) : 'The start', text: (n.say || (n.cap ? esc(n.cap) : '') || 'Go forward, or grab a piece and try something.') + (end && !n.say && !over ? ` <b>${lead(n.pos, this.me)}</b>` : ''), instant: !this.playing }); this.rate(j);
  }
  push(m) { const p = this.nodes[this.i].pos, n = { pos: p.play(m), m }; this.nodes = this.nodes.slice(0, this.i + 1); this.nodes.push(n); this.i++; return n; }
  async user(m, how = {}) {
    this.stop(); const id = ++this.run, st = this.st, P = this.nodes[this.i].pos, prev = this.nodes[this.i].m, n = this.push(m); st.board.set(n.pos, { move: m, dropped: how.dropped }); this.list(); st.board.enable('both');
    if (!n.pos.moves().length) { this.rate(this.i); const k = n.pos.inCheck(); st.say({ mood: k ? 'hype' : 'shock', head: k ? 'Checkmate!' : 'Stalemate!', text: k ? 'That ends the game on the spot.' : 'No legal move and no check: that is a draw.', loud: true }); return; }
    st.say({ mood: 'think', head: 'Hmm, let me see…', instant: true }); const e = engine(), a = await e.look(P.fen(), { depth: 12, multipv: 3, prio: 4, tag: 'xpl' }), b = await e.look(n.pos.fen(), { depth: 12, multipv: 3, prio: 4, tag: 'xpl' }); if (id !== this.run || !a || !b) return;
    const v = await surely(P, m, a.lines, b.lines, { last: prev }, e, { prio: 4, tag: 'xpl' }), j = v.j, x = await explainMove(P, m, v.before, v.after, { me: this.me, last: prev, engine: e, judged: j, prio: 4, tag: 'xpl' }); if (id !== this.run) return;
    n.c = j.c; n.say = (x.why ? esc(x.why.text) : '') + (this.nodes.length > 10 && !this.rab ? ((this.rab = 1), ref('rabbit', true)) : ''); this.list(); st.board.judge(m.to, j.c, { big: false }); st.score(v.after[0], n.pos.turn); if (x.why && x.why.ar) st.board.marks({ arrows: P.turn === this.me ? x.why.ar : mineGreen(x.why.ar) }); const bad = BAD.includes(j.c);
    const said = st.say({ mood: moodFor(j.c), badge: j.c, head: bad ? esc(x.why ? x.why.head : quip(j.c)) : quip(j.c), text: n.say, loud: bad && j.c !== 'inaccuracy' });
    if (this.enemy && P.turn === this.me && v.after[0]) { await said; if (id !== this.run) return; const r = n.pos.find(v.after[0].uci); if (!r) return; st.board.marks({ arrows: [[r.from, r.to, 'red']] }); await wait(800); if (id !== this.run) return; const s = { pos: n.pos, m: r, next: n.pos.play(r) }, k = this.push(r); k.cap = caption(s, this.me); st.board.set(k.pos, { move: r, arrows: [], slow: true }); st.board.enable('both'); this.list(); const c = await e.look(k.pos.fen(), { depth: 10, prio: 3, tag: 'xpl' }); if (id === this.run && c) { st.score(c.lines[0], k.pos.turn); st.say({ mood: 'point', head: 'And they answer', text: `${esc(k.cap)} <b>${scoreText(c.lines[0], k.pos.turn, this.me)}.</b> Your move again.` }); } }
  }
  close(quiet) { this.dead = true; this.stop(); engine().drop('xpl'); const st = this.st, k = this.keep; st.root.classList.remove('exploring'); st.board.o.onMove = k.onMove; st.onTap = k.onTap; st.map = k.map; st.ctl.innerHTML = k.ctl; st.tb.innerHTML = k.tb; st.tb.dataset.k = k.tk; st.tb.hidden = k.th; st.seat(); st.mvs.innerHTML = k.mvs; st.extra.innerHTML = k.extra; const h = $('.hd', st.root), t = document.createElement('div'); t.innerHTML = k.hd; for (const c of ['.sy', '.ht', '.dots']) $(c, h).replaceWith($(c, t)); if (!quiet && this.onExit) this.onExit(k.free); }
}
