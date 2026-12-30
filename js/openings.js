// Openings: the page with your set, and the trainer. Watch a line with Miku, then play it from memory, then use it in a game.
import { $, esc, icon, wait, clicks } from './ui.js';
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
import { lessonRow } from './learn.js';

const GAP = [0, 1, 3, 7, 16, 35]; // days until a line comes back
export const isDue = id => { const b = state.book[id]; return !b || b.due <= Date.now(); };
export function dueLines() { const known = [], fresh = []; for (const r of REP) for (const l of r.lines) { const b = state.book[l.id]; if (b && b.due <= Date.now()) known.push([b.due, r, l]); else if (!b) fresh.push([0, r, l]); } known.sort((a, b) => a[0] - b[0]); const x = known[0] || fresh[0]; return x ? { rep: x[1], line: x[2] } : null; }
const fenOf = (l, n = 99) => { let p = new Pos(); for (const s of l.moves.split(' ').slice(0, n)) p = p.play(p.parse(s)); return p.fen(); };
const how = id => { const b = state.book[id]; return !b ? ['New', '--mut', 'sparkles'] : isDue(id) ? ['Time to repeat', '--gold', 'repeat'] : ['You know it', '--teal', 'check']; };

/** the page: five openings, each with its lines */
export function openings(host, o, nav) {
  const d = dueLines(), one = o.rep && REP.find(r => r.id === o.rep); host.scrollTop = 0;
  if (one) {
    const r = one; host.innerHTML = `<div class="page"><button class="b g s bck" data-do="up">${icon('arrow-left')}All openings</button><header class="pt"><span class="sy" style="background:${r.col}">${icon('book-open')}</span><div><h1>${r.name}</h1><p class="sub">${r.about}</p></div></header><section class="ideas">${r.ideas.map((t, i) => `<div><span class="sy" style="background:${r.col}">${icon(['flag', 'arrow-right', 'check'][i] || 'check')}</span><p>${t}</p></div>`).join('')}</section>
      <section class="sec"><h2>What can happen</h2><p class="sub">Pick one. Miku shows you every move and tells you why.</p><div class="les wide">${r.lines.map(l => { const [t, c, i] = how(l.id); return `<button data-do="line" data-x="${l.id}">${mini(fenOf(l), { flip: r.me === 'b' })}<b>${esc(l.name)}</b><small>${esc(l.often)}</small><small class="hw" style="color:var(${c})">${icon(i)}${t}</small></button>`; }).join('')}</div></section><section class="sec"><h2>GothamChess about this</h2><div class="yts">${videoCard(r.vid)}</div></section></div>`;
  } else host.innerHTML = `<div class="page"><header class="pt"><span class="sy" style="background:#ff9d6b">${icon('book-open')}</span><div><h1>Openings</h1><p class="sub">How to start a game. Three simple rules first, then a few openings of your own.</p></div></header>${d ? `<button class="contb" style="--c:#ff9d6b" data-do="line" data-x="${d.line.id}"><span class="sy">${icon('book-open')}</span><span><b>${state.book[d.line.id] ? 'Repeat' : 'Learn'}: ${esc(d.line.name)}</b><small>${esc(d.rep.name)}</small></span><i class="b">${icon('play')}Go</i></button>` : ''}
    <section class="sec"><h2>The rules and the traps</h2>${lessonRow('openings')}</section>${[['w', 'When you have the white pieces'], ['b', 'When you have the black pieces']].map(([c, t]) => `<section class="sec"><h2>${t}</h2><div class="ops">${REP.filter(r => r.me === c).map(r => { const k = r.lines.filter(x => state.book[x.id]).length; return `<button data-do="rep" data-x="${r.id}" style="--c:${r.col}">${mini(fenOf(r.lines[0], r.me === 'w' ? 5 : 4), { flip: r.me === 'b' })}<span><b>${r.name}</b><small>${r.about.split('. ')[0].replace(/\.$/, '')}.</small><span class="pr" aria-label="${k} of ${r.lines.length} learned">${r.lines.map((_, i) => `<i class="${i < k ? 'ok' : ''}"></i>`).join('')}</span></span></button>`; }).join('')}</div></section>`).join('')}</div>`;
  clicks(host, { up: () => nav('openings'), rep: x => nav('openings', { rep: x }), line: x => nav('opening', { line: x }), les: x => nav('lesson', { id: x }) });
}

export function opening(host, o, nav) { return new Opening(host, o, nav); }
class Opening {
  constructor(host, o, nav) {
    const { rep, line } = lineById(o.line); this.o = o; this.rep = rep; this.line = line; this.nav = nav; this.on = true; this.me = rep.me; this.pos = [new Pos()]; this.mv = []; for (const s of line.moves.split(' ')) { const p = this.pos[this.pos.length - 1], m = p.parse(s); this.mv.push(m); this.pos.push(p.play(m)); }
    this.st = new Stage(host, { onMove: (m, h) => this.move(m, h), strips: false, bar: false, ask: () => this.askCtx() }); this.b = this.st.board; this.b.turn(this.me === 'b'); warm(Object.keys(line.n).map(k => words(this.txt(+k)))); this.start(!o.road && (o.drill || (state.book[line.id] && isDue(line.id))) ? 'drill' : 'learn');
  }
  destroy() { this.keep(); this.on = false; this.st.stopShow(); }
  keep() { const n = this.i; if (this.fin || !n || n >= this.mv.length) return; spot.set('op:' + this.line.id, { o: { line: this.line.id, road: this.o.road }, mode: this.mode, i: n, err: this.err, info: { t: this.line.name, s: `Opening, move ${Math.ceil((n + 1) / 2)}`, fen: this.pos[n].fen(), flip: this.me === 'b', ic: 'book-open', col: this.rep.col } }); }
  /** back to my move before, and forward again as far as we were */
  undo() { if (this.xpl || !this.i) return; if (this.st.showing) return void this.st.stopShow(); let j = this.i - 1; while (j > 0 && this.pos[j].turn !== this.me) j--; if (this.pos[j].turn !== this.me && j === 0) return; this.top = Math.max(this.top || 0, this.i); this.go(j, 1); }
  redo() { if (this.xpl) return; let j = this.i + 1; const e = Math.min(this.top || 0, this.mv.length); while (j < e && this.pos[j].turn !== this.me) j++; if (j > e) return; this.go(j); }
  go(j, back) { const id = ++this.id, m = j ? this.mv[j - 1] : null; this.fin = false; this.i = j; this.b.set(this.pos[j], { quiet: true, last: m ? [m.from, m.to] : null }); if (back) { rewind(this.b); snd('rewind'); } if (!$('[data-do=help]', this.st.ctl)) this.ctl(); this.step(id); }
  tools() { let j = this.i - 1; while (j > 0 && this.pos[j].turn !== this.me) j--; this.st.tools([['undo', 'undo-2', 'Undo', j >= 0 && this.pos[j].turn === this.me], ['redo', 'redo-2', 'Redo', this.i < (this.top || 0)]], { undo: () => this.undo(), redo: () => this.redo() }); }
  askCtx() { return { pos: this.b.pos, me: this.me, secret: this.mode === 'drill', note: `The student is learning an opening line: ${this.rep.name}, "${this.line.name}". The whole line: ${this.mv.map(m => m.uci).join(' ')}.`, tryit: () => this.explore() }; }
  explore() { if (this.xpl) return; const i = this.i, id = ++this.id; this.xpl = new Explorer(this.st, { path: this.pos.slice(0, i + 1).map((pos, k) => (k ? { pos, m: this.mv[k - 1] } : { pos })), me: this.me, title: 'Show Miku a move', exit: 'Back to the opening', onExit: () => { this.xpl = null; this.b.set(this.pos[i], { quiet: true }); this.step(id); } }); this.xpl.open({ mood: 'happy', head: 'Show me!', text: 'Move any piece. I play the best answer and tell you what happens.', loud: true }); }
  async start(mode) {
    const K = !this.on2 && !this.o.fresh && spot.get('op:' + this.line.id); this.on2 = true; this.fin = false; this.top = 0; this.mode = mode; this.i = 0; this.err = 0; if (K && K.i < this.mv.length) { this.mode = K.mode; this.i = K.i; this.err = K.err || 0; const id = this.id = (this.id || 0) + 1, m = this.mv[K.i - 1]; this.b.set(this.pos[K.i], { anim: false, quiet: true, last: m ? [m.from, m.to] : null }); this.head(); this.ctl(); this.st.say({ mood: 'happy', head: 'We go on where you stopped!', instant: true }); await wait(900); if (this.on && id === this.id) this.step(id); return; } const id = this.id = (this.id || 0) + 1; this.b.set(this.pos[0], { anim: false, quiet: true }); this.head(); const said = this.st.say({ mood: mode === 'learn' ? 'happy' : 'think', head: mode === 'learn' ? esc(this.line.name) : 'Now from memory!', loud: true, text: mode === 'learn' ? 'Follow the green arrows. I tell you why every move is good.' : 'No arrows this time. You know this one!' });
    this.ctl(); await said; if (this.on && id === this.id) this.step(id);
  }
  ctl() {
    this.st.controls(`<div class="act4 two"><button class="b" data-do="help">${icon('lightbulb')}${this.mode === 'learn' ? 'Say it again' : 'Show me'}</button><button class="b" data-do="stop">${icon('x')}Leave</button></div>`, { rd: () => this.nav('path'), stop: () => (this.o.road ? this.nav('path') : this.nav('openings', { rep: this.rep.id })), help: () => { if (!this.mine()) return; if (this.mode === 'drill') this.err++; this.arrow(); this.note(); }, drill: () => this.start('drill'), learn: () => this.start('learn'), spar: () => this.spar(), next: () => { const d = dueLines(); if (d) this.nav('opening', { line: d.line.id }); else this.nav('openings'); } });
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
    this.fin = true; spot.drop('op:' + this.line.id); this.b.enable(null); const l = this.line, ok = this.err === 0, end = esc(pieces(l.end, this.pos[this.mv.length], this.me)); if (this.mode === 'learn') { snd('good'); this.st.say({ mood: 'happy', loud: true, head: 'That is the whole opening!', text: `${end} <b>Now once from memory!</b>` }); const rd = this.o.road; roadDone(rd, this.err); this.st.controls(`<button class="b p big wide" data-do="${rd ? 'rd' : 'drill'}">${rd ? `${icon('map')}Back to the road` : `${icon('dumbbell')}From memory`}</button><div class="act4 two"><button class="b" data-do="learn">${icon('repeat')}Show me once more</button><button class="b" data-do="${rd ? 'drill' : 'stop'}">${rd ? `${icon('dumbbell')}From memory` : `${icon('book-open')}All openings`}</button></div>`); return; }
    const b = state.book[l.id] || { box: 0 }; b.box = ok ? Math.min(5, b.box + 1) : Math.max(1, b.box - 1); b.due = Date.now() + GAP[b.box] * 864e5; b.t = Date.now(); b.err = this.err; state.book[l.id] = b; xp(ok ? 15 : 8, 'line'); if (ok) { confetti(80); snd('win'); } else snd('good');
    this.st.say({ mood: ok ? 'hype' : 'happy', loud: true, head: ok ? 'All from memory! Wow!' : 'Almost! That was close.', text: `${ok ? 'You know this one now.' : 'Let\'s try it again tomorrow.'}${ref('book')}` }); this.st.controls(`<button class="b p big wide" data-do="spar">${icon('swords')}Use it in a game</button><div class="act4 three"><button class="b" data-do="next">${icon('arrow-right')}Next opening</button><button class="b" data-do="drill">${icon('repeat')}Again</button><button class="b" data-do="stop">${icon('book-open')}All openings</button></div>`);
  }
  spar() { const n = Math.min(this.mv.length, this.me === 'w' ? 6 : 5); this.nav('game', { bot: nextBot().id, me: this.me, clock: null, coach: true, start: { name: this.line.name, moves: this.mv.slice(0, n).map(m => m.uci) } }); }
}
