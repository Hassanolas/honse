// "What if": the futures of a game, on the board itself. Every idea is a road with a number and a colour. Tap one and it is played,
// turn any road into another one by moving a piece, and ask what they could answer instead. Nothing here counts.
import { $, $$, el, esc, icon, wait } from './ui.js';
import { Explorer, badge } from './stage.js';
import { pieceImg } from './board.js';
import { engine, human } from './brain.js';
import { win } from './engine.js';
import { typeOf, colorOf, other, rank, file, VAL, NAME } from './chess.js';
import { swing, swingText, settle, reach, standing, piece, caption, headline, noArrow, capT, CLASS } from './coach.js';
import { play as snd } from './sound.js';

const COL = ['#ffc83d', '#3fd0c0', '#b391ff', '#7db4ff'], BADC = '#ff5f52', OWN = '#ff8fc7', PLAN = '#ffffff';
const ten = p => Math.max(1, Math.min(10, Math.round(p * 10))), lvl = l => Math.max(600, Math.min(2400, l));

/** how a road ends, in words. only what is really on the board in the end, and what the engine says about it */
export function outcome(root, line, l, me) {
  const S = settle(root, line), end = S.end; if (!end.moves().length) return end.inCheck() ? (end.turn === me ? 'This ends in checkmate against you.' : 'This ends in checkmate. You win.') : 'This ends in a draw.';
  const w = swing(root, end, me), t = swingText(w), g = l && l.cp !== undefined ? standing(l, root.turn, me) : ''; const a = w.net >= .9 && t ? `In the end you win ${t}.` : w.net <= -.9 ? `In the end you lose ${swingText(swing(root, end, other(me)))}.` : 'Nobody loses anything.';
  return `${a}${g ? ` After it ${g}.` : ''}`;
}

/**
 * what is still to do in this position: short jobs a beginner can work off one after the other. [{k, t, sq, ar, m}]
 * every job is read from the board. now: one of its moves is as good as the best one, checked with the engine
 */
export function jobs(P, me) {
  const J = [], my = P.pieces(me), home = me === 'w' ? 0 : 7, M = P.turn === me ? P.moves() : [], K = P.king(me), ph = P.phase(), nm = s => piece(P, s, 'your'), foe = other(me);
  if (P.inCheck()) return J; const H = P.hanging(me).filter(h => h.gain >= .9)[0]; if (H) J.push({ k: 'save', t: `Look after ${nm(H.sq)}. They can win it.`, sq: [H.sq], m: M.filter(m => { const Q = P.play(m); return !Q.hanging(me).some(h => h.gain >= .9); }) });
  const take = P.hanging(foe).filter(h => h.gain >= .9)[0]; if (take) J.push({ k: 'take', t: `Win ${piece(P, take.sq, 'their')}.`, sq: [take.sq], m: M.filter(m => m.to === take.sq) });
  if (ph !== 'endgame') {
    const sl = my.filter(s => 'nb'.includes(typeOf(P.b[s])) && rank(s) === home); if (sl.length) J.push({ k: 'out', t: sl.length === 1 ? `Bring out ${nm(sl[0])}. It still stands where it started.` : `Bring out your ${sl.length === 2 ? 'two' : sl.length === 3 ? 'three' : 'four'} sleeping pieces. They still stand where they started.`, sq: sl, m: M.filter(m => sl.includes(m.from)) });
    const can = new RegExp(me === 'w' ? '[KQ]' : '[kq]').test(P.castle || ''); if (can && file(K) === 4) J.push({ k: 'castle', t: 'Castle. Your king still stands in the middle.', sq: [K], m: M.filter(m => m.from === K && Math.abs(file(m.to) - 4) === 2) });
    if (!sl.length && !(can && file(K) === 4)) { const open = f => !my.some(s => typeOf(P.b[s]) === 'p' && file(s) === f), R = my.filter(s => typeOf(P.b[s]) === 'r' && !open(file(s))), F = [0, 1, 2, 3, 4, 5, 6, 7].filter(open), mv = M.filter(m => R.includes(m.from) && F.includes(file(m.to)) && rank(m.to) === rank(m.from)); if (mv.length) J.push({ k: 'rook', t: 'Put a rook on a line without your own pawns. There it sees much more.', sq: [mv[0].from], m: mv }); }
  }
  const dir = me === 'w' ? 1 : -1, free = my.filter(s => typeOf(P.b[s]) === 'p' && !P.pieces(foe).some(t => typeOf(P.b[t]) === 'p' && Math.abs(file(t) - file(s)) <= 1 && (rank(t) - rank(s)) * dir > 0)).sort((a, b) => (rank(b) - rank(a)) * dir)[0];
  if (free !== undefined && ph !== 'opening') J.push({ k: 'free', t: `Push ${nm(free)}. None of their pawns can stop it any more.`, sq: [free], m: M.filter(m => m.from === free) });
  if (ph === 'endgame') { const mid = s => Math.max(Math.abs(file(s) - 3.5), Math.abs(rank(s) - 3.5)); if (mid(K) > 1.5) J.push({ k: 'king', t: 'Walk your king to the middle. With few pieces left he is a strong fighter.', sq: [K], m: M.filter(m => m.from === K && mid(m.to) < mid(K)) }); }
  if (P.balance(me) >= 2.5) J.push({ k: 'trade', t: 'You have more. Swap pieces for pieces of the same worth whenever you can.', sq: [], m: M.filter(m => m.cap && typeOf(m.cap) !== 'p' && Math.abs(VAL[typeOf(m.cap)] - VAL[typeOf(m.piece)]) < .6) });
  return J;
}
/** the jobs in the right order: first what works right now */
export async function plan(P, me, lines, e, o) {
  const J = jobs(P, me); if (!J.length || !lines.length) return []; const E = win(lines[0]), good = new Map(lines.filter(l => E - win(l) <= .05).map(l => [l.uci, l])), rest = [...new Set(J.flatMap(j => j.m.map(m => m.uci)))].filter(u => !lines.some(l => l.uci === u)).slice(0, 14);
  if (rest.length) { const r = await e.look(P.fen(), { depth: 13, time: 900, multipv: Math.min(6, rest.length), only: rest, ...o }); if (r) for (const l of r.lines) if (E - win(l) <= .05) good.set(l.uci, l); }
  for (const j of J) { const b = j.m.filter(m => good.has(m.uci)).sort((a, c) => win(good.get(c.uci)) - win(good.get(a.uci)))[0]; j.now = b || null; } return [...J.filter(j => j.now), ...J.filter(j => !j.now && !['save', 'take'].includes(j.k))].slice(0, 3);
}

export class Roads extends Explorer {
  /** get(part): gives the roads, part is called with the first ones already */
  constructor(st, { game, get, lvl: L, ...o }) { super(st, { ...o, title: 'What if…?' }); st.root.classList.add('roads9'); this.g = game; this.L = L || 600; this.R = []; this.rd = -1; this.ov = true; this.got = false; this.root = this.nodes[this.base].pos; const dn = Object.create(st.board); this.tap0 = st.board.o.onTap; st.board.o.onTap = s => this.tapped(s); this.begin(get); }
  get P0() { return this.root; }
  async begin(get) {
    this.st.head({ ic: 'split' }); this.st.board.set(this.root, { quiet: true }); this.st.board.enable('both'); this.list(); this.rate(this.base); this.st.say({ mood: 'think', head: 'Let me look ahead…', text: '', instant: true });
    const L = await get(x => { if (!this.dead && x.length) this.take(x); }); if (this.dead) return; this.got = true; if (!L && !this.R.length) return this.st.say({ mood: 'sad', head: 'That did not work.', text: 'Try again in a moment.', instant: true }); if (L) this.take(L); if (this.ov && !this.touched) this.over();
    const r = await engine().look(this.root.fen(), { depth: 14, time: 900, multipv: 5, prio: 4, tag: 'xpl' }), J = r && !this.dead ? await plan(this.root, this.me, r.lines, engine(), { prio: 4, tag: 'xpl' }) : []; if (this.dead || !J.length) return; this.J = J; this.buttons();
  }
  take(L) { const own = this.R.filter(r => r.own); let g = 0; this.R = L.map(s => { const bad = /^Tempt|^Weak/.test(s.tag); return { ...s, bad, col: bad ? BADC : COL[g++ % COL.length] }; }); for (const r of own) if (!this.R.some(x => x.uci === r.uci)) this.R.push(r); this.R.forEach((r, i) => { r.m = this.root.find(r.uci); r.n = i + 1; }); if (this.ov) this.board(); this.buttons(); }
  /** all roads at once */
  over() { this.stop(); this.run++; this.ov = true; this.rd = -1; this.pl = false; this.alt = null; this.nodes = this.nodes.slice(0, this.base + 1); this.i = this.base; const B = this.st.board; B.set(this.root, { quiet: true, anim: false }); B.enable('both'); this.board(); this.list(); this.rate(this.base); const good = this.R.filter(r => !r.bad && !r.own).length, bad = this.R.filter(r => r.bad).length; this.st.say({ mood: 'point', head: this.got ? 'Where do you want to go?' : 'Let me look ahead…', text: this.R.length ? `${good === 1 ? 'One good way' : `${['No', 'One', 'Two', 'Three', 'Four', 'Five'][good] || good} good ways`}${bad ? `, and ${bad === 1 ? 'one trap' : `${['', 'one', 'two', 'three'][bad] || bad} traps`} in <b class="cr">red</b>` : ''}. Tap a number, and I play it. Or move any piece yourself.` : '', instant: true }); }
  /** the arrows and the numbers */
  board() {
    const B = this.st.board; this.pins([]); if (!this.ov) return; B.marks({ arrows: this.R.filter(r => r.m).map(r => [r.m.from, r.m.to, r.col]), lit: [] }); this.pins(this.R.filter(r => r.m).map(r => [r.m.to, r.n, r.col, () => this.pick(r)]));
  }
  pins(L) { const B = this.st.board; $$('.pin9', B.root).forEach(x => x.remove()); const at = {}; for (const [s, t, c, go] of L) { const [x, y] = B.xy(s), k = at[s] = (at[s] || 0) + 1, b = el(`<button class="pin9" style="left:${(x + 1) * 12.5 - .5 - (k - 1) * 5.2}%;top:${y * 12.5 + .5}%;--c:${c}" aria-label="Way ${t}">${t}</button>`); b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); }); b.addEventListener('pointerup', e => { e.stopPropagation(); go(); }); b.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); B.root.append(b); } }
  tapped(s) { if (this.ov && this.st.board.sel < 0) { const r = this.R.filter(x => x.m && x.m.to === s); if (r.length === 1 && !this.st.board.can(s)) { this.pick(r[0]); return true; } } if (this.alt) { const a = this.alt.filter(x => x.m.to === s); if (a.length === 1 && this.st.board.sel < 0) { this.answer(a[0]); return true; } } return false; }
  async pick(r) {
    this.touched = true; this.ov = false; this.pl = false; this.alt = null; this.rd = r.n; this.pins([]); snd('ink', Math.min(6, r.n)); const P = this.root, n = Math.max(3, Math.min(7, reach(P, r.line, 7) + 1)), who = r.p !== null && r.p !== undefined && r.p >= .15 ? ` About ${ten(r.p)} of 10 people at your level play this.` : ''; r.end = r.end || outcome(P, r.line, r.l, this.me);
    await this.line(r.line.slice(0, n), { say: `${esc(noArrow(r.text || ''))}${who}`, first: [[r.m.from, r.m.to, r.col]] }); if (this.dead || this.rd !== r.n) return;
  }
  /** the last picture of a road says how it ends */
  show(j) {
    const r = this.R.find(x => x.n === this.rd), n = this.nodes[j]; this.pins([]); this.alt = null; if (this.ov && j === this.base) return this.over(); if (r && r.end && j === this.nodes.length - 1 && j > this.base && !n.fin && !n.say && !n.branch) { n.fin = 1; n.say = `${esc(n.cap || caption({ pos: this.nodes[j - 1].pos, m: n.m, next: n.pos }, this.me))} <b>${esc(r.end)}</b>`; }
    if (j < this.base) this.ov = false; super.show(j); if (j === this.base && !this.playing) this.over();
  }
  ui() { this.st.controls(''); Object.assign(this.st.map, { xb: () => this.step(-1), xf: () => this.step(1), xp: () => (this.playing ? this.stop() : this.auto(true)), xx: () => this.close(), rall: () => this.over(), rpl: () => this.jobs(), rth: () => this.them(), rd: n => { const r = this.R.find(x => x.n === +n); if (r) this.pick(r); }, goto: x => { this.stop(); this.show(+x + 1); } }); this.list(); }
  buttons() {
    const T = this.st.tb, n = this.nodes && this.nodes[this.i], left = this.nodes.length - 1 - this.i, th = n && n.pos.turn !== this.me && n.pos.moves().length && !this.ov; if (!this.R) return super.buttons(); T.hidden = false; delete T.dataset.k; const on = k => `aria-pressed="${k}"`, W = r => (r.own ? 'Yours' : r.bad ? 'Trap' : r.n === 1 ? 'Best' : 'Good');
    const h = `<div class="rds9">${this.R.length ? this.R.map(r => `<button data-do="rd" data-x="${r.n}" style="--c:${r.col}" ${on(this.rd === r.n)} aria-label="${esc(`Way ${r.n}: ${W(r)}`)}"><i>${r.n}</i>${r.m ? pieceImg(r.m.piece, 'rpi') : ''}<span>${W(r)}</span></button>`).join('') : '<span class="rdw"><span class="spin"></span></span>'}${this.J ? `<button data-do="rpl" class="rpl" ${on(!!this.pl)}>${icon('list-checks')}<span>Plan</span></button>` : ''}</div>${this.ov ? '' : `<div class="rdc9"><button data-do="rall">${icon('split')}<span>All</span></button><button data-do="xb" aria-label="Back" ${this.i > 0 ? '' : 'disabled'}>${icon('chevron-left')}</button><button data-do="xp" aria-label="${this.playing ? 'Stop' : 'Play it'}" ${this.nodes.length - 1 > this.base ? '' : 'disabled'}>${icon(this.playing ? 'pause' : 'play')}</button><button data-do="xf" aria-label="Forward" ${left ? '' : 'disabled'}>${icon('chevron-right')}</button><button data-do="rth" ${on(!!this.alt)} ${th ? '' : 'disabled'}><span>Other answers</span></button></div>`}<div class="rdc9"><button data-do="xx" class="p">${icon('check')}<span>${this.back9 || "Back to your game"}</span></button></div>`;
    if (T.innerHTML !== h && this.h9 !== h) { this.h9 = h; T.innerHTML = h; } this.st.seat();
  }
  /** what is still to do, as a short list */
  jobs() { const J = this.J; if (!J) return; this.touched = true; this.over(); this.pl = true; this.pins([]); this.st.board.marks({ arrows: J.filter(j => j.now).map((j, i) => [j.now.from, j.now.to, COL[i]]), lit: J.filter(j => !j.now).flatMap(j => j.sq.map(s => [s, '#ffffff'])) }); this.pins(J.filter(j => j.now).map((j, i) => [j.now.to, J.indexOf(j) + 1, COL[i], () => { this.mine(j.now); }])); this.st.say({ mood: 'talk', head: J.length === 1 ? 'Your next job' : 'What you can work on', text: J.map((j, i) => `<span class="job9"><b>${i + 1}</b>${esc(j.t)}${j.now ? '' : ' <em>Not right now, but soon.</em>'}</span>`).join(''), instant: true }); this.buttons(); }
  /** a move by hand. a road that is there already is simply taken */
  mine(m) { const r = this.R.find(x => x.uci === m.uci); return r ? this.pick(r) : this.user(m, {}); }
  async user(m, how = {}) {
    this.touched = true; const at = this.i, root = this.i === this.base && this.ov; this.pins([]); this.alt = null; this.pl = false; if (root) { const r = this.R.find(x => x.uci === m.uci); if (r) { this.ov = false; return this.pick(r); } } this.ov = false; if (!root) this.rd = -1; await super.user(m, how); const n = this.nodes[at + 1]; if (this.dead || !n || n.m !== m || !n.c || !root) return;
    n.branch = 1; const r = { uci: m.uci, own: true, bad: ['mistake', 'blunder', 'miss', 'inaccuracy'].includes(n.c), c: n.c, p: null, line: this.nodes.slice(at + 1).map(x => x.m.uci), title: headline(this.root, m, this.me), text: n.say ? n.say.replace(/<[^>]+>/g, '') : '', col: OWN, l: null, m, n: this.R.length + 1 }; if (!this.R.some(x => x.uci === r.uci)) { this.R.push(r); this.rd = r.n; this.buttons(); }
  }
  /** what people at their level answer here, as often as they really do */
  async them() {
    const n = this.nodes[this.i], id = ++this.run; this.playing = false; if (!n || n.pos.turn === this.me) return; if (this.alt) { this.alt = null; this.pins([]); this.st.board.marks({ arrows: [] }); return this.buttons(); } this.st.say({ mood: 'think', head: 'What could they do?', text: '', instant: true }); const h = await human(this.nodes.slice(0, this.i + 1).map(x => x.pos), lvl(this.L)).catch(() => null); if (id !== this.run || this.dead) return; const L = ((h && h.list) || []).filter(x => x.p >= .05).slice(0, 4); if (!L.length) return this.st.say({ mood: 'talk', head: 'I can\'t tell.', text: 'Move one of their pieces yourself, and I go on from there.', instant: true });
    this.alt = L.map((x, i) => ({ ...x, n: i + 1 })); this.st.board.marks({ arrows: this.alt.map((x, i) => [x.m.from, x.m.to, i ? '#ff9a8f' : BADC]) }); this.pins(this.alt.map(x => [x.m.to, x.n, BADC, () => this.answer(x)])); const t = this.alt.map(x => `<span class="job9"><b>${x.n}</b>${esc(capT(piece(n.pos, x.m.from, 'their')))} ${x.m.cap && !x.m.enp ? `takes ${esc(piece(n.pos, x.m.to, 'your'))}` : x.m.promo ? 'becomes a queen' : ''}: ${x.p < .1 ? 'rarely' : `${ten(x.p)} of 10`}</span>`.replace(/ : /, ': ')).join(''); this.st.say({ mood: 'point', head: 'How people like them answer', text: t, instant: true }); this.buttons();
  }
  /** they answer something else, and the best reply follows */
  async answer(x) { const P = this.nodes[this.i].pos; this.alt = null; this.pins([]); this.rd = -1; const id = ++this.run, n = this.push(x.m); n.branch = 1; this.st.board.set(n.pos, { move: x.m, slow: true }); this.st.board.enable('both'); n.cap = caption({ pos: P, m: x.m, next: n.pos }, this.me); this.list(); this.st.say({ mood: 'think', head: esc(headline(P, x.m, this.me)), text: esc(n.cap), instant: true }); const r = await engine().look(n.pos.fen(), { depth: 14, time: 1200, multipv: 1, prio: 4, tag: 'xpl' }); if (id !== this.run || this.dead || !r || !r.lines.length) return; await wait(1100); if (id !== this.run || this.dead) return; const l = r.lines[0], k = Math.max(1, Math.min(5, reach(n.pos, l.pv, 5))); let p = n.pos; const at = this.i; for (const u of l.pv.slice(0, k)) { const m = p.find(u); if (!m) break; const q = p.play(m); this.nodes.push({ pos: q, m, branch: 1, cap: caption({ pos: p, m, next: q }, this.me) }); p = q; } const z = this.nodes[this.nodes.length - 1]; if (this.nodes.length - 1 > at) z.say = `${esc(z.cap)} <b>${esc(outcome(n.pos, l.pv, l, this.me))}</b>`; this.list(); this.auto(); }
  close(q) { const B = this.st.board; this.pins([]); B.o.onTap = this.tap0; this.st.root.classList.remove('roads9'); this.h9 = ''; super.close(q); }
}
