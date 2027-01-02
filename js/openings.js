// Openings: the page with your set, and the trainer. Watch a line with Miku, then play it from memory, then use it in a game.
import { $, esc, icon, wait, clicks, toast } from './ui.js';
import { heroTop, dio } from './dio.js';
import { side } from './lands.js';
import { Pos } from './chess.js';
import { Stage, Explorer } from './stage.js';
import { headline, piece } from './coach.js';
import { mini } from './board.js';
import { REP, lineById } from '../data/repertoire.js';
import { spot, state, save, xp } from './store.js';
import { play as snd } from './sound.js';
import { confetti } from './fx.js';
import { ref } from './talk.js';
import { rewind } from './flavor.js';
import { quip, beat } from './miku.js';
import { roadDone } from './road.js';
import { pieces, rich, words } from './say.js';
import { warm } from './voice.js';
import { videoCard } from './gotham.js';
import { nextBot } from './tower.js';

const GAP = [0, 1, 3, 7, 16, 35]; // days until a line comes back
export const isDue = id => { const b = state.book[id]; return !b || b.due <= Date.now(); };
const CHAIN = REP.flatMap(r => r.lines.map(l => ({ rep: r, line: l })));
/** the one that comes next. everything behind it is locked until it was played from memory once */
export const openNext = () => CHAIN.find(x => !state.book[x.line.id]) || null;
export const lineOpen = id => { if (state.set.lok === 0 || state.book[id] || spot.get('op:' + id)) return true; const n = openNext(); return !n || n.line.id === id; };
const setOpen = r => r.lines.some(l => lineOpen(l.id)), knows = r => r.lines.filter(l => state.book[l.id]).length;
export function dueLines() { const x = CHAIN.filter(c => { const b = state.book[c.line.id]; return b && b.due <= Date.now(); }).sort((a, b) => state.book[a.line.id].due - state.book[b.line.id].due)[0]; return x || openNext(); }
const fenOf = (l, n = 99) => { let p = new Pos(); for (const s of l.moves.split(' ').slice(0, n)) p = p.play(p.parse(s)); return p.fen(); };
const how = id => { const b = state.book[id]; return !b ? ['New', '--mut', 'sparkles'] : isDue(id) ? ['Time to repeat', '--gold', 'repeat'] : ['You know it', '--teal', 'check']; };

const lockT = () => { const n = openNext(); toast(n ? `Locked. First: ${n.line.name}` : 'Locked.'); };
/** one line as a card */
const lineCard = (r, l, nx) => { const [t, , ic] = how(l.id), op = lineOpen(l.id), n = nx && nx.line.id === l.id; return `<button class="tl3${n ? ' nxt3' : ''}${op ? '' : ' lkt'}" data-do="${op ? 'line' : 'oplk'}" data-x="${l.id}"><span class="tl3p bd3">${mini(fenOf(l), { flip: r.me === 'b' })}${state.book[l.id] ? `<i class="dnx">${icon(ic)}</i>` : op ? n ? '<i class="nxg9">Next</i>' : '' : `<i class="dnx lkd">${icon('lock')}</i>`}</span><span class="tl3t"><b>${esc(l.name)}</b><small>${esc(state.book[l.id] && isDue(l.id) ? t : l.often)}</small></span></button>`; };
/** one opening as a row */
const setRow = r => { const k = knows(r), n = r.lines.length, op = setOpen(r); return `<button class="${op ? '' : 'lkr'}" style="--c:${r.col}" data-do="${op ? 'rep' : 'oplk'}" data-x="${r.id}"><i class="mn">${mini(fenOf(r.lines[0], r.me === 'w' ? 5 : 4), { flip: r.me === 'b' })}</i><span><b>${esc(r.name)}</b><small>${esc(r.about.split('. ')[0].replace(/\.$/, ''))}</small></span><em>${op ? `${k} of ${n}` : icon('lock')}</em>${op ? icon(k === n ? 'check' : 'chevron-right') : ''}</button>`; };
/** for the Learn page: the next ones */
export function opShelf() {
  const nx = openNext(), r = nx ? nx.rep : REP[0], i = CHAIN.findIndex(c => nx && c.line.id === nx.line.id), L = nx ? CHAIN.slice(Math.max(0, i - 1), Math.max(0, i - 1) + 4) : CHAIN.slice(0, 4), done = CHAIN.filter(c => state.book[c.line.id]).length;
  return `<section class="sec"><h2 class="hrow">Openings and gambits<small>${done} of ${CHAIN.length}</small></h2><div class="shv" style="--n:4">${L.map(c => lineCard(c.rep, c.line, nx)).join('')}</div><div class="lsx"><button data-do="op">${icon('book-open')}<span><b>All ${REP.length} openings</b><small>${nx ? `You are at: ${esc(r.name)}` : 'You know every one of them'}</small></span>${icon('chevron-right')}</button></div></section>`;
}
/** the page: what comes now, and all openings in the order they open */
export function openings(host, o, nav) {
  const d = dueLines(), nx = openNext(), one = o.rep && REP.find(r => r.id === o.rep); host.scrollTop = 0; if (one && !setOpen(one)) { lockT(); setTimeout(() => nav('openings')); return null; }
  const top = (x, page, more = '') => { const rep2 = state.book[x.line.id], l = x.line, f = fenOf(l).split(' ')[0]; return heroTop({ page, k: rep2 ? 'Time to repeat' : 'Next', t: l.name, s: l.often, act: 'line', x: l.id, btn: rep2 ? 'Repeat' : 'Learn it', min: 3, back: side(x.rep.me === 'w' ? 2 : 5), side: dio(f, { flip: x.rep.me === 'b', view: 'lesson' }), col: x.rep.col, cls: 'opm', more }, esc, icon); };
  if (one) {
    const r = one, now1 = r.lines.find(l => state.book[l.id] && isDue(l.id)) || (nx && nx.rep === r && nx.line) || r.lines[0];
    host.innerHTML = `<div class="page mhp">${top({ rep: r, line: now1 }, r.name)}<button class="b g s bck" data-do="up">${icon('arrow-left')}All openings</button>${r.risk ? `<p class="rsk9">${icon('triangle-alert')}${esc(r.risk)}</p>` : ''}
      <section class="sec"><h2>The idea</h2><ol class="idx">${r.ideas.map((t, i) => `<li><i class="nn9">${i + 1}</i><p>${t}</p></li>`).join('')}</ol></section>
      <section class="sec"><h2 class="hrow">What can happen<small>${knows(r)} of ${r.lines.length}</small></h2><div class="shv wrp3" style="--n:3">${r.lines.map(l => lineCard(r, l, nx)).join('')}</div></section>${r.vid ? `<section class="sec"><h2>GothamChess about this</h2><div class="yts">${videoCard(r.vid)}</div></section>` : ''}</div>`;
  } else { const x = d || CHAIN[0], G = [['Your first ones', REP.filter(r => !r.lines[0].id.startsWith('g'))], ['Gambits, and more', REP.filter(r => r.lines[0].id.startsWith('g'))]];
    host.innerHTML = `<div class="page mhp">${top(x, 'Openings')}${G.map(([t, L]) => `<section class="sec"><h2 class="hrow">${t}<small>${L.filter(r => knows(r) === r.lines.length).length} of ${L.length}</small></h2><div class="lsx opx">${L.map(setRow).join('')}</div></section>`).join('')}</div>`; }
  clicks(host, { up: () => nav('openings'), rep: x => nav('openings', { rep: x }), line: x => nav('opening', { line: x }), les: x => nav('lesson', { id: x }), oplk: lockT });
}

export function opening(host, o, nav) { if (!o.road && !o.drill && !lineOpen(o.line)) { lockT(); setTimeout(() => nav('openings')); return null; } return new Opening(host, o, nav); }
class Opening {
  constructor(host, o, nav) {
    const { rep, line } = lineById(o.line); this.o = o; this.rep = rep; this.line = line; this.nav = nav; this.on = true; this.me = rep.me; this.pos = [new Pos()]; this.mv = []; for (const s of line.moves.split(' ')) { const p = this.pos[this.pos.length - 1], m = p.parse(s); this.mv.push(m); this.pos.push(p.play(m)); }
    this.st = new Stage(host, { onMove: (m, h) => this.move(m, h), strips: false, bar: false, ask: () => this.askCtx() }); this.b = this.st.board; this.b.turn(this.me === 'b'); this.st.side(this.me); warm(Object.keys(line.n).map(k => words(this.txt(+k)))); this.start(!o.road && (o.drill || (state.book[line.id] && isDue(line.id))) ? 'drill' : 'learn');
  }
  destroy() { this.keep(); this.on = false; this.st.stopShow(); }
  keep() { const n = this.i; if (this.fin || !n || n >= this.mv.length) return; spot.set('op:' + this.line.id, { o: { line: this.line.id, road: this.o.road }, mode: this.mode, i: n, err: this.err, info: { t: this.line.name, s: `Opening, move ${Math.ceil((n + 1) / 2)}`, fen: this.pos[n].fen(), flip: this.me === 'b', ic: 'book-open', col: this.rep.col } }); }
  /** back to my move before, and forward again as far as we were */
  undo() { if (this.xpl || !this.i) return; if (this.st.showing) return void this.st.stopShow(); let j = this.i - 1; while (j > 0 && this.pos[j].turn !== this.me) j--; if (this.pos[j].turn !== this.me && j === 0) return; this.top = Math.max(this.top || 0, this.i); this.go(j, 1); }
  redo() { if (this.xpl) return; let j = this.i + 1; const e = Math.min(this.top || 0, this.mv.length); while (j < e && this.pos[j].turn !== this.me) j++; if (j > e) return; this.go(j); }
  go(j, back) { const id = ++this.id, m = j ? this.mv[j - 1] : null; this.fin = false; this.i = j; this.b.set(this.pos[j], { quiet: true, last: m ? [m.from, m.to] : null }); if (back) { rewind(this.b); snd('rewind'); } this.ctl(); this.step(id); }
  tools() { let j = this.i - 1; while (j > 0 && this.pos[j].turn !== this.me) j--; const L = this.mode === 'learn'; this.st.tools([['undo', 'undo-2', 'Undo', j >= 0 && this.pos[j].turn === this.me], ['redo', 'redo-2', 'Redo', this.i < (this.top || 0)], ['help', L ? 'volume-2' : 'lightbulb', L ? 'Say it again' : 'Show me', this.mine()], [L ? 'drill' : 'learn', L ? 'dumbbell' : 'graduation-cap', L ? 'From memory' : 'With arrows', true]], { undo: () => this.undo(), redo: () => this.redo() }); }
  askCtx() { return { pos: this.b.pos, me: this.me, secret: this.mode === 'drill', note: `The student is learning an opening line: ${this.rep.name}, "${this.line.name}". The whole line: ${this.mv.map(m => m.uci).join(' ')}.`, tryit: () => this.explore() }; }
  explore() { if (this.xpl) return; const i = this.i, id = ++this.id; this.xpl = new Explorer(this.st, { path: this.pos.slice(0, i + 1).map((pos, k) => (k ? { pos, m: this.mv[k - 1] } : { pos })), me: this.me, title: 'Show me a move', exit: 'Back to it', onExit: () => { this.xpl = null; this.b.set(this.pos[i], { quiet: true }); this.step(id); } }); this.xpl.open({ mood: 'happy', head: 'Show me!', text: 'Move any piece. I play the best answer and tell you what happens.', loud: true }); }
  async start(mode) {
    const K = !this.on2 && !this.o.fresh && spot.get('op:' + this.line.id); this.on2 = true; this.fin = false; this.top = 0; this.mode = mode; this.i = 0; this.err = 0; if (K && K.i < this.mv.length) { this.mode = K.mode; this.i = K.i; this.err = K.err || 0; const id = this.id = (this.id || 0) + 1, m = this.mv[K.i - 1]; this.b.set(this.pos[K.i], { anim: false, quiet: true, last: m ? [m.from, m.to] : null }); this.head(); this.ctl(); this.st.say({ mood: 'happy', head: 'We go on where you stopped!', instant: true }); await wait(900); if (this.on && id === this.id) this.step(id); return; } const id = this.id = (this.id || 0) + 1; this.b.set(this.pos[0], { anim: false, quiet: true }); this.head(); const said = this.st.say({ mood: mode === 'learn' ? 'happy' : 'think', head: mode === 'learn' ? esc(this.line.name) : 'Now from memory!', loud: true, text: mode === 'learn' ? 'Follow the green arrows. I tell you why every move is good.' : 'No arrows this time. You know this one!' });
    this.ctl(); await said; if (this.on && id === this.id) this.step(id);
  }
  ctl() {
    this.tools(); this.st.controls('', { rd: () => this.nav('path'), stop: () => (this.o.road ? this.nav('path') : this.nav('openings', { rep: this.rep.id })), help: () => { if (!this.mine()) return; if (this.mode === 'drill') this.err++; this.arrow(); this.note(); }, drill: () => this.start('drill'), learn: () => this.start('learn'), spar: () => this.spar(), next: () => { const d = dueLines(); if (d) this.nav('opening', { line: d.line.id }); else this.nav('openings'); } });
  }
  head() { this.st.head({ ic: 'book-open', col: this.rep.col, title: this.line.name, sub: `${esc(this.rep.name)}. ${this.mode === 'learn' ? 'Miku shows you' : 'From memory'}.`, dots: [this.mv.length, Math.min(this.i, this.mv.length)] }); }
  mine() { return this.pos[this.i] && this.i < this.mv.length && this.pos[this.i].turn === this.me; }
  /** the comment on half move k, with real pieces in it */
  txt(k) { const t = this.line.n[k]; if (!t) return ''; const my = this.pos[k - 1].turn === this.me; return esc(pieces(t, my ? this.pos[k - 1] : this.pos[k], this.me)); }
  note() { const m = this.mv[this.i], P = this.pos[this.i]; return this.st.say({ mood: 'point', loud: true, head: 'Your move', text: this.txt(this.i + 1) || `Now ${esc(piece(P, m.from, 'your'))}.` }); }
  arrow() { const m = this.mv[this.i]; if (m) this.b.marks({ arrows: [[m.from, m.to, 'green']] }); }
  async step(id) {
    const ok = () => this.on && id === this.id; if (!ok()) return; this.head(); this.tools(); this.keep(); if (this.i >= this.mv.length) return this.finish();
    if (this.mine()) { this.b.enable(this.me); if (this.mode === 'learn') { this.arrow(); this.note(); } else this.st.say({ mood: 'think', head: 'Your move', text: this.i > 1 && this.line.n[this.i] ? this.txt(this.i) : 'What do you play now?', instant: true }); return; }
    const m = this.mv[this.i]; await wait(this.i ? 700 : 250); if (!ok()) return; this.b.marks({ arrows: [[m.from, m.to, 'red']] }); await beat(900); if (!ok()) return; this.i++; this.b.set(this.pos[this.i], { move: m, slow: true }); if (this.mode === 'learn' && this.line.n[this.i]) { await wait(450); if (!ok()) return; await this.st.say({ mood: 'neutral', loud: true, head: esc(headline(this.pos[this.i - 1], m, this.me)), text: this.txt(this.i) }); if (!ok()) return; } this.step(id);
  }
  async move(m, how) {
    const w = this.mv[this.i], id = this.id, P = this.pos[this.i]; if (!w) return; this.b.enable(null); if (m.uci !== w.uci) { this.err++; this.b.set(P.play(m), { move: m, dropped: how && how.dropped }); await wait(250); if (id !== this.id) return; this.b.judge(m.to, 'other', { big: false }); await this.st.say({ mood: 'think', loud: true, head: 'Not in this opening!', text: `Here it is ${esc(piece(P, w.from, 'your'))} that moves. Look at the arrow.` }); if (id !== this.id) return; this.b.set(P, { quiet: true }); rewind(this.b); this.arrow(); this.b.enable(this.me); return; }
    this.i++; this.b.set(this.pos[this.i], { move: m, dropped: how && how.dropped }); this.b.judge(m.to, 'book', { big: false }); snd('good'); this.head(); if (this.mode === 'learn') this.st.say({ mood: 'happy', head: quip('best'), instant: true }); await wait(this.mode === 'learn' ? 800 : 400); if (id === this.id) this.step(id);
  }
  finish() {
    this.fin = true; spot.drop('op:' + this.line.id); this.b.enable(null); this.st.tools(null); const l = this.line, ok = this.err === 0, end = esc(pieces(l.end, this.pos[this.mv.length], this.me)); if (this.mode === 'learn') { snd('good'); this.st.say({ mood: 'happy', loud: true, head: 'That is the whole opening!', text: `${end} <b>Now once from memory!</b>` }); const rd = this.o.road; roadDone(rd, this.err); this.st.controls(`<button class="b p big wide" data-do="${rd ? 'rd' : 'drill'}">${rd ? `${icon('map')}Back to the road` : `${icon('dumbbell')}From memory`}</button><div class="act4 two"><button class="b" data-do="learn">${icon('repeat')}Once more</button><button class="b" data-do="${rd ? 'drill' : 'stop'}">${rd ? `${icon('dumbbell')}From memory` : `${icon('book-open')}All openings`}</button></div>`); return; }
    const b = state.book[l.id] || { box: 0 }; b.box = ok ? Math.min(5, b.box + 1) : Math.max(1, b.box - 1); b.due = Date.now() + GAP[b.box] * 864e5; b.t = Date.now(); b.err = this.err; state.book[l.id] = b; xp(ok ? 15 : 8, 'line'); if (ok) { confetti(80); snd('win'); } else snd('good');
    this.st.say({ mood: ok ? 'hype' : 'happy', loud: true, head: ok ? 'All from memory! Wow!' : 'Almost! That was close.', text: `${ok ? 'You know this one now.' : 'Let\'s try it again tomorrow.'}${ref('book')}` }); this.st.controls(`<button class="b p big wide" data-do="spar">${icon('swords')}Use it in a game</button><div class="act4 three"><button class="b" data-do="next">${icon('arrow-right')}Next opening</button><button class="b" data-do="drill">${icon('repeat')}Again</button><button class="b" data-do="stop">${icon('book-open')}All openings</button></div>`);
  }
  spar() { const n = Math.min(this.mv.length, this.me === 'w' ? 6 : 5); this.nav('game', { bot: nextBot().id, me: this.me, clock: null, coach: true, start: { name: this.line.name, moves: this.mv.slice(0, n).map(m => m.uci) } }); }
}
