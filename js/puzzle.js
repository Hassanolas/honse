// Doing puzzles. Every puzzle of a round stays open: back, forward, undo, redo, skip. Leaving saves everything, and it goes on in exactly the same position.
import { deal, wave, no, streak9, starsIn } from './special.js';
import { isKept, keepPz } from './ease.js';
import { now as lesNow } from './learn.js';
import { $, $$, esc, icon, wait, toast, clamp, sheet, clicks, copy } from './ui.js';
import { Pos, other } from './chess.js';
import { Stage, Explorer, BAD } from './stage.js';
import { mini } from './board.js';
import { facts, sayFacts, caption, walk, piece, did, sacrifice, fair } from './coach.js';
import { explainMove, surely } from './review.js';
import { engine } from './brain.js';
import { win } from './engine.js';
import { state, save, xp, day, getGame, fetchGame, keepGame, level, spot } from './store.js';
import { FRIENDS } from './build.js';
import { you } from './you.js';
import { play as snd } from './sound.js';
import { confetti, burst, mid } from './fx.js';
import { ref } from './talk.js';
import { say1 } from './persona.js';
import { quip, moodFor, beat } from './miku.js';
import { roadDone } from './road.js';
import { misses, finished, fresh } from './chesscom.js';
import { rage, rewind } from './flavor.js';
import { SKILLS } from './insights.js';
import { honseLine } from './cast.js';
import { moment, fits } from './moments.js';
import { proof } from './play.js';
import { words } from './say.js';
import { videoFor, videoCard } from './gotham.js';
import { talkOf, long, word } from './talklevel.js';
import { P, puzzleData, take, asPz, mine, whichGame, TH, packZ, openZ, levelSet, chair, worldOf, levels, lvDone, stars, daily, stuck } from './pzdata.js';
import { lookFor } from './looks.js';

const LOOK = { rated: ['puzzle', 'var(--grn)'], theme: ['puzzle', 'var(--grn)'], check: ['dumbbell', '#5fb7e8'], daily: ['calendar', '#5fb7e8'], rush: ['timer', 'var(--gold)'], surv: ['heart', '#ff6b7d'], mine: ['rotate-ccw', '#ff8ac0'], after: ['rotate-ccw', '#ff8ac0'], mix: ['sliders-horizontal', '#b79cf2'], set: ['repeat', '#ff8ac0'], lvl: ['layers', 'var(--gold)'], race: ['swords', '#ff8ac0'] };
const CHECK = ['hangingPiece', 'mateIn1', 'fork', 'defensiveMove', 'pin', 'hangingPiece', 'backRankMate', 'pawnEndgame', 'fork', 'mateIn2', 'trappedPiece', 'discoveredAttack'], RUSH = 18e4;
/** one name for every kind of round, so each can wait on its own */
export const keyOf = o => 'pz:' + [o.mode || 'rated', o.theme, o.skill, o.phase, o.road && `${o.road.c}.${o.road.i}`, o.lvl, o.day, o.task, o.game && o.game.id, o.gid].map(x => x ?? '').join('|').replace(/\|+$/, '');
/** what a waiting round is called */
export const nameOf = o => (o.mode === 'lvl' ? `Level ${o.lvl}` : o.mode === 'theme' ? (TH[o.theme] || ['Puzzles'])[0] : { mine: 'My mistakes', after: 'Your last match', rush: 'Rush', surv: 'Survival', daily: 'Puzzle of the day', check: 'Your check-up', mix: 'Your own mix', set: 'The ones you missed' }[o.mode] || 'Puzzles at your level');

export function puzzle(host, o, nav) { return new Puzzle(host, o, nav); }
class Puzzle {
  constructor(host, o, nav) {
    const K = spot.get(keyOf(o)), back = K && !o.fresh && K.log && K.log.length ? K : null; this.o = o = back ? { ...back.o, ...o } : { ...o }; this.nav = nav; this.on = true; this.k = -1; this.log = []; this.lives = 3; this.streak = 0; this.rush = o.mode === 'rush'; this.surv = o.mode === 'surv'; this.rr = Math.max(400, state.puzzle - 260); if (this.surv) this.rr = 420;
    this.st = new Stage(host, { onMove: (m, h) => this.move(m, h), strips: false, bar: false, ask: this.rush ? null : () => this.askCtx() }); this.b = this.st.board; this.st.menu = () => this.menu(); this.ui(); this.st.say({ mood: 'think', head: 'One moment…', instant: true }); $('.hd', this.st.root).addEventListener('click', e => { if (e.target.closest('.ht,.dots') && this.log.length > 1 && !this.rush && !this.fin) this.overview(); });
    this.key = e => { if (e.target.closest && e.target.closest('input,textarea')) return; if (this.xpl) { if (e.key === 'ArrowLeft') this.xpl.step(-1); if (e.key === 'ArrowRight') this.xpl.step(1); return; } if (this.fin || document.querySelector('.scrim')) return; if (e.key === 'Enter' && this.s && this.s.done && !this.rush) { e.preventDefault(); this.next(); } else if (e.target.closest && e.target.closest('.board.kb')) return; else if (e.key === 'ArrowLeft' && !this.rush) this.undo(); else if (e.key === 'ArrowRight' && !this.rush) this.redo(); }; document.addEventListener('keydown', this.key);
    this.hide = () => { if (document.hidden) { this.pause(); this.keep(); } }; document.addEventListener('visibilitychange', this.hide);
    Promise.all([puzzleData(), you()]).then(() => this.open(back));
  }
  destroy() { this.keep(); this.on = false; clearInterval(this.timer); this.st.stopShow(); document.removeEventListener('keydown', this.key); document.removeEventListener('visibilitychange', this.hide); engine().drop('xpl'); }
  get s() { return this.log[this.k]; }
  get me() { return this.s ? this.s.me : 'w'; }
  get good() { return this.log.filter(x => x.dot === 'ok').length; }
  /** how many puzzles this round has. 0: it never ends */
  get n() { const o = this.o; return o.mode === 'check' ? 12 : o.mode === 'daily' ? 1 : this.rush || this.surv ? 0 : o.n || 0; }
  async open(back) {
    const o = this.o; if (!this.on) return;
    if (back) {
      if (back.q) this.queue = back.q.map(openZ).filter(Boolean); if (o.mode === 'after' && !o.game && o.gid) { o.game = getGame(o.gid) || await fetchGame(o.gid); if (!this.on) return; }
      this.log = back.log.map(x => this.unpack(x)).filter(Boolean); if (this.log.length) { Object.assign(this, { k: clamp(back.k, 0, this.log.length - 1), streak: back.streak || 0, lives: back.lives ?? 3, rr: back.rr || this.rr, cr: back.cr, res: back.res, g0: back.g0 }); if (this.rush) { this.left = back.left || RUSH; return this.paused(); } return this.go(this.k, true); }
    }
    const L = o.mode === 'mine' ? mine(o.skill, o.n || 5, o.phase) : o.mode === 'after' ? misses(o.game) : o.mode === 'set' ? (o.zs || []).map(openZ).filter(Boolean) : o.mode === 'lvl' ? levelSet(o.lvl) : o.mode === 'chair' ? chair(o.n || 6) : null; if (L) { this.queue = L; o.n = L.length; }
    if (o.mode === 'after') { o.gid = o.game.id; if (!o.n) return this.finish(); }
    if (L && !o.n) { this.st.head({ ic: 'rotate-ccw', title: 'My mistakes', sub: 'Nothing here yet.' }); this.st.say({ mood: 'happy', head: 'Nothing to fix yet!', text: 'Play a few games first. Then we look at them together.' }); this.st.controls(`<button class="b p big wide" data-do="gp">${icon('swords')}Play a game</button>`, { gp: () => this.nav('play') }); return; }
    if (this.rush) { this.left = RUSH; this.run(); } this.next();
  }

  // ---------- leaving and coming back
  pack(s) { return { z: packZ(s.z), mv: s.path ? s.path.slice(s.from + 1).map(n => n.m.uci) : [], at: s.path ? s.at - s.from : 0, wr: s.wrong, h: s.hints, d: s.done ? 1 : 0, sc: s.scored ? 1 : 0, dot: s.dot }; }
  unpack(x) {
    const z = openZ(x.z); if (!z) return null; const s = this.slot(z); Object.assign(s, { wrong: x.wr, hints: x.h, done: !!x.d, scored: !!x.sc, dot: x.dot, met: true }); this.way(s); for (const u of x.mv || []) { const n = s.path[s.path.length - 1], m = n.pos.find(u); if (!m) break; const q = n.pos.play(m); s.path.push({ pos: q, m, i: n.i + 1, c: q.turn !== s.me ? 'best' : undefined }); } const l = s.path[s.path.length - 1]; if (s.done && s.path.length > s.from + 1) l.fin = true;
    s.at = clamp(s.from + (x.at || 0), s.from, s.path.length - 1); if (s.done) s.proof = this.prove(s); return s;
  }
  keep() {
    if (this.fin || !this.log.length || this.lives <= 0) return; const o = this.o, s = this.s, { game, zs, fresh: f, ...oo } = o; if (o.mode === 'daily' && s.done) return spot.drop(keyOf(o)); if (this.log.length === 1 && !s.done && !s.wrong && !s.hints && !['mine', 'after'].includes(o.mode) && (!s.path || s.path.length === s.from + 1) && !this.rush) return; const n = this.log[this.k], pos = n.path ? n.path[n.at].pos : new Pos(n.z.fen), [ic, col] = LOOK[o.mode] || LOOK.rated; if (n.done && !this.n && this.k === this.log.length - 1 && !this.rush && !this.surv && this.log.length < 2) return;
    spot.set(keyOf(o), { o: oo, q: this.queue ? this.queue.map(packZ) : null, log: this.log.slice(-40).map(x => this.pack(x)), k: Math.max(0, this.k - Math.max(0, this.log.length - 40)), streak: this.streak, lives: this.lives, rr: this.rr, cr: this.cr, res: this.res, g0: this.g0, left: this.rush ? this.leftNow() : undefined, info: { t: nameOf(o), s: this.n ? `Puzzle ${this.k + 1} of ${this.n}` : `Puzzle ${this.k + 1}`, fen: pos.fen(), flip: this.me === 'b', ic, col } });
  }
  leftNow() { return this.end && this.timer ? Math.max(0, this.end - performance.now()) : this.left; }
  run() { this.end = performance.now() + this.left; clearInterval(this.timer); this.timer = setInterval(() => this.tick(), 200); }
  /** the clock never runs while nobody looks */
  pause() { if (!this.rush || !this.timer || this.fin) return; this.left = this.leftNow(); clearInterval(this.timer); this.timer = 0; this.id++; this.paused(); }
  paused() { this.b.enable(null); this.b.root.classList.add('hush'); this.ui(); this.tick(); this.st.say({ mood: 'happy', head: 'Paused', text: 'Your time stands still. Ready?', instant: true }); this.st.controls(`<button class="b p big wide" data-do="on">${icon('play')}Go on</button>`, { on: async () => { for (const t of ['3', '2', '1']) { this.b.stamp(t, 'great'); snd('tick'); await wait(560); if (!this.on) return; } this.b.root.classList.remove('hush'); this.run(); if (this.s) this.go(this.k); else this.next(); } }); }

  // ---------- the line on top, the row of tools, the menu
  askCtx() { const s = this.s, z = s && s.z, p = this.b.pos; return !z || !p ? null : { pos: p, me: this.me, secret: !s.done, note: z.mine ? `This position comes from the student's own game (${whichGame(z.g).text}). They played ${z.s.uci} there, which was a ${z.s.c}.` : `A puzzle${this.o.theme && TH[this.o.theme] ? ` about: ${TH[this.o.theme][0]}` : ''}.`, last: s.at > s.from && s.path[s.at].m ? s.path[s.at].m.uci : '', hint: () => !s.done && this.hint(), best: () => !s.done && this.solution(), tryit: () => { this.touch(); this.explore(true); } }; }
  /** looked it up: that one does not count as solved alone */
  touch() { const s = this.s; if (!s.done && !s.wrong) { s.wrong = .5; this.streak = 0; this.score(false); } }
  ui() {
    const o = this.o, [ic, col] = LOOK[o.mode] || LOOK.rated, s = this.s, z = s && s.z, L = this.log;
    if (this.rush || this.surv) { if (this.rush) this.st.head({ ic, title: 'Rush', sub: 'Three minutes, three lives.', col }); else this.st.head({ ic, col, title: this.fin ? 'Survival' : (s && s.task) || 'Survival', sub: s && s.me && !this.fin ? `You are ${s.me === 'w' ? 'white' : 'black'}.` : 'No clock, three lives.' }); this.st.extra.innerHTML = `<div class="big3"><div>${this.rush ? '<span class="v" id="rt">3:00</span>' : `<span class="v">${z ? Math.round(z.rating) : ''}</span><small>how hard</small>`}</div><div style="text-align:center"><span class="v" id="rs">${this.good}</span><small>solved</small></div><div class="hts" aria-label="Lives left: ${this.lives}">${[0, 1, 2].map(i => `<span class="${i < this.lives ? '' : 'e'}">${icon('heart')}</span>`).join('')}</div></div>`; return; }
    const n = this.n, k = this.k + 1, side = s && s.me ? `You are ${s.me === 'w' ? 'white' : 'black'}. ` : '', where = z && z.mine ? `From ${whichGame(z.g).when}. ` : side, lv = o.mode === 'lvl' ? `Level ${o.lvl}. ` : '', dots = L.map(x => x.dot || (x.met ? 'open' : ''));
    this.st.head({ ic, col, title: (s && s.task) || 'Find the best move', sub: `${esc(lv || where)}${n > 1 ? `Puzzle ${clamp(k, 1, n)} of ${n}` : o.mode === 'theme' ? TH[o.theme] ? TH[o.theme][0] : '' : o.mode === 'rated' ? `Your level: ${state.puzzle}` : o.mode === 'mix' ? `Puzzle ${Math.max(1, k)}` : ''}`, dots: n > 1 ? [n, k - 1, dots] : L.length > 1 ? [Math.min(15, L.length), Math.min(14, k - 1), dots.slice(-15)] : null });
    const st9 = this.sk9; this.sk9 = this.streak; this.st.extra.innerHTML = this.streak > 1 ? `<span class="combo ${this.streak > 4 ? 'hot' : ''}">${icon('flame')}${this.streak} in a row</span>` : ''; if (this.streak > 1 && this.streak > (st9 || 0)) streak9(this.st.extra, this.streak);
  }
  tick() { const s = Math.max(0, this.leftNow() / 1000), t = $('#rt', this.st.root); if (t) t.textContent = `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`; if (!this.timer) return; if (s < 10 && s > 0 && Math.floor(s) !== this.ls) { this.ls = Math.floor(s); snd('tick'); } if (s <= 0) this.finish(); }
  tools() {
    const s = this.s, o = this.o; if (this.fin || !s || !s.path || this.rush || o.mode === 'check') return this.st.tools(null); const e = s.path.length - 1, fw = this.k < this.log.length - 1, on = !this.solv, h = s.path[s.at], play = on && !s.done && !!h && !h.fin;
    this.st.tools([['prev', 'arrow-left', 'Previous', on && this.k > 0], ['undo', 'undo-2', 'Undo', on && (!!s.bad || s.at > s.from)], ['redo', 'redo-2', 'Redo', on && (s.at < e || (!s.bad && !!s.was))], ['hint', 'lightbulb', 'Hint', play], ['sol', 'eye', 'Solution', play], this.surv ? ['nx', 'arrow-right', 'Next', on && s.done] : ['nx', fw || s.done ? 'arrow-right' : 'skip-forward', fw || s.done ? 'Next' : 'Skip', on && (o.mode !== 'daily' || s.done)]], { prev: () => this.go(this.k - 1), undo: () => this.undo(), redo: () => this.redo(), nx: () => this.next(true) });
  }
  controls(a) { this.st.controls(a, { hint: () => this.hint(), sol: () => this.solution(), next: () => this.next(), try: () => this.explore(), stop: () => this.nav('puzzles'), again: () => this.again(), retry: () => this.back(), skip: () => { if (this.skipIntro) this.skipIntro(); }, share: () => this.share() }); this.tools(); }
  menu() {
    const o = this.o, s = this.s, L = []; if (this.fin || this.rush) return L; if (s && s.z) { const k = s.z.fen + (s.z.moves || [s.z.id, s.z.i]).join(' '), on = isKept(k); L.push(['bookmark', on ? 'Don\'t keep it any more' : 'Keep this puzzle', on ? '' : 'To try it again some day', () => keepPz(k, packZ(s.z))]); } if (this.log.length > 1) L.push(['layout-grid', 'All puzzles of this round', 'Jump to any of them', () => this.overview()]); if (s && s.path && !this.xpl) L.push(['hand', 'Free board', 'Try anything from this position', () => { this.touch(); this.explore(true); }]);
    if (s && s.path) L.push(['repeat', 'This puzzle from the start', '', () => this.again()]); if (s && s.done && !this.xpl) L.push(['split', 'Look around', 'Go through the solution, or try something else', () => this.explore()]); if (o.mode === 'rated') { const h = state.puz.hard || 0; for (const [v, t] of [[-1, 'Easier puzzles'], [0, 'Puzzles at my level'], [1, 'Harder puzzles']]) if (v !== h) L.push([v < 0 ? 'leaf' : v ? 'flame' : 'gauge', t, 'From the next one on', () => { state.puz.hard = v; save(); toast(t); }]); }
    if (['theme', 'rated', 'mix', 'mine'].includes(o.mode) && !o.road && this.log.length) L.push(['sparkles', 'Start a new round', 'This one is put away', () => { this.fin = true; spot.drop(keyOf(o)); this.nav('puzzle', { ...o, game: undefined, fresh: 1 }); }]); return L;
  }
  /** all puzzles of this round as small boards. tap one, and you are there */
  overview() {
    const n = this.n, d = sheet(`<h2 class="h">This round</h2><p class="sub">Tap a puzzle to go there. Nothing gets lost.</p><div class="rnd">${this.log.map((x, i) => { const p = x.path ? x.path[x.at].pos : new Pos(x.z.fen); return `<button data-i="${i}" class="${i === this.k ? 'on' : ''}">${mini(p.fen(), { flip: x.me === 'b' })}<span><b>${i + 1}</b>${x.dot ? `<i class="${x.dot}">${icon(x.dot === 'ok' ? 'check' : x.dot === 'half' ? 'lightbulb' : 'x')}</i>${x.dot === 'ok' ? 'Solved' : x.dot === 'half' ? 'With help' : x.done ? 'Missed' : 'Try again'}` : x.done ? 'Seen' : 'Still open'}</span></button>`; }).join('')}${n ? Array.from({ length: Math.max(0, n - this.log.length) }, (_, i) => `<div class="nx"><span><b>${this.log.length + i + 1}</b></span></div>`).join('') : ''}</div>`, { cls: 'wide' }); d.root.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { d.close(); this.go(+b.dataset.i); } });
  }

  // ---------- from one to the next
  slot(z) { return { z, path: null, from: 0, at: 0, wrong: 0, hints: 0, done: false, scored: false, dot: undefined, said: null, task: '', proof: null, bad: null, was: null, met: false, me: z.mine ? new Pos(z.fen).turn : other(new Pos(z.fen).turn), line: z.mine ? z.s.pv : z.moves }; }
  /** the puzzle that comes after the last one, or nothing */
  fetch() {
    const o = this.o, k = this.log.length, not = new Set(this.log.map(x => x.z.id)); if (this.n && k >= this.n) return null; if (this.queue) return this.queue[k] || null;
    if (o.mode === 'check') { const r = take(CHECK[k], this.aim(k), 1, 60, not)[0], z = asPz(r); z.want = CHECK[k]; return z; } if (o.mode === 'daily') return daily(o.day ? new Date(o.day + 'T12:00') : new Date());
    const hard = { [-1]: -190, 1: 210 }[o.mode === 'rated' ? state.puz.hard || 0 : 0] || 0, at = this.rush || this.surv ? this.rr : o.mode === 'mix' ? (o.lv === 'mine' ? state.puzzle : +o.lv) : o.theme ? Math.min(state.puzzle, 900) : state.puzzle + hard, r = take(o.mode === 'mix' ? o.th : o.theme, at, 1, 110, not)[0]; if (!r) { state.puz.seen = []; return asPz(take(null, at, 1)[0]); } return asPz(r);
  }
  next(skipped) {
    if (!this.on || this.fin) return; const o = this.o; if (this.surv && this.lives <= 0) return this.finish(); if (this.k < this.log.length - 1) return this.go(this.k + 1); const z = this.fetch();
    if (!z) { const i = this.log.findIndex(x => !x.done); if (i >= 0 && i !== this.k && !this.told) { this.told = true; toast(`Puzzle ${i + 1} is still open`); return this.go(i); } return this.finish(); }
    if (skipped === true && this.s && !this.s.done) snd('tab'); this.leave(); this.log.push(this.slot(z)); this.k = this.log.length - 1; if (this.log.length > 60 && !this.n) { this.log.shift(); this.k--; } this.begin(); this.keep();
  }
  /** her words stay with the puzzle */
  leave() { if (this.st.showing) this.st.stopShow(); if (this.xpl) { this.xpl.close(true); this.xpl = null; } const s = this.s; if (s && s.met) s.said = this.st.ro.keep(); }
  /** to any puzzle of the round: it stands there the way it was left */
  go(k, first) {
    if (k < 0 || k >= this.log.length || !this.on) return; if (k !== this.k || first) { this.leave(); if (!first) snd('tab'); } this.k = k; const s = this.s; this.id = (this.id || 0) + 1; if (!s.path) return this.begin(); this.b.turn(s.me === 'b'); if (s.bad) { this.put(); this.b.set(s.bad.q, { quiet: true, last: [s.bad.m.from, s.bad.m.to] }); if (s.said) this.st.ro.put(s.said); this.bad(s); return this.ui(); }
    this.put(); if (s.said && !first) this.st.ro.put(s.said); else this.st.say(first ? { mood: 'happy', head: s.done ? 'You are back!' : 'We go on where you stopped!', text: s.done ? 'Press Next for a new one.' : 'What is your move?', instant: true } : { mood: 'point', head: s.done ? 'Solved already!' : 'Your turn!', text: s.done ? '' : 'What is your move?', instant: true });
  }
  /** the board, the buttons and the title for the place we are at. how: 'back', 'fwd' or nothing */
  put(how) {
    const s = this.s, n = s.path[s.at], mv = how === 'fwd' && n.m; this.b.noFall = true; this.b.set(n.pos, { quiet: !mv, move: mv || null, last: n.m ? [n.m.from, n.m.to] : null, slow: !!mv }); if (n.c && n.m && s.at > s.from) { this.b.badge = { sq: n.m.to, c: n.c }; this.b.paint(); } if (how === 'back') { rewind(this.b); snd('rewind'); }
    s.task = s.done ? s.task || 'Solved!' : s.z.mine ? 'What would you play now?' : s.z.own9 ? 'Punish yourself' : 'Find the best move'; this.ui(); this.b.enable(n.fin || n.pos.turn !== s.me ? null : s.me); if (s.done) this.doneBtns(s.dot === 'no' && this.o.mode === 'check'); else this.normal();
  }
  undo() {
    const s = this.s; if (!s || !s.path || this.xpl || this.fin) return; if (this.st.showing) return void this.st.stopShow(); if (s.bad) return this.back(); let j = s.at - 1; if (!s.done) while (j > s.from && s.path[j].pos.turn !== s.me) j--; if (j < s.from) return; this.id++; s.at = j; this.put('back'); this.tell('back');
  }
  redo() {
    const s = this.s; if (!s || !s.path || this.xpl || this.fin || s.bad) return; if (this.st.showing) return void this.st.stopShow(); const e = s.path.length - 1; if (s.at >= e) { if (s.was) { this.id++; s.bad = s.was; s.was = null; this.b.set(s.bad.q, { move: s.bad.m, slow: true }); this.b.badge = { sq: s.bad.m.to, c: s.bad.c }; if (s.bad.ar) this.b.marks({ arrows: s.bad.ar }); else this.b.paint(); this.st.ro.put(s.bad.said); this.bad(s); this.ui(); } return; }
    let j = s.at + 1; if (!s.done) while (j < e && s.path[j].pos.turn !== s.me) j++; this.id++; s.at = j; this.put('fwd'); this.tell('fwd');
  }
  tell(d) { const s = this.s, n = s.path[s.at], P = s.at && s.path[s.at - 1].pos; this.st.say({ mood: 'point', head: s.at === s.from ? 'Here it started' : d === 'back' ? 'Back one move!' : 'And forward!', text: n.m && s.at > s.from ? n.say || esc(caption({ pos: P, m: n.m, next: n.pos }, s.me)) : n.pos.turn === s.me ? 'What is your move?' : '', instant: true }); this.keep(); }
  again() { const s = this.s; if (!s.path) return; if (this.st.showing) this.st.stopShow(); if (this.xpl) { this.xpl.close(true); this.xpl = null; } s.bad = s.was = null; s.at = s.from; s.path.length = s.from + 1; this.id++; this.put('back'); this.normal(); this.st.say({ mood: 'point', head: 'Once more!', text: 'What is your move?', instant: true }); this.keep(); }

  // ---------- one puzzle
  /** everything before this puzzle: the player's own game, or the one move that led here */
  way(s) {
    const z = s.z; if (z.mine) { let q = new Pos(z.g.fen || undefined); s.path = [{ pos: q }]; for (const x of z.g.steps.slice(0, z.i)) { const m = q.find(x.uci); if (!m) break; q = q.play(m); s.path.push({ pos: q, m, c: x.c, say: x.why ? esc(x.why.text) : '' }); } s.from = s.path.length - 1; s.path[s.from].i = 0; }
    else { const q = new Pos(z.fen), m = q.find(z.moves[0]); s.path = [{ pos: q }, { pos: q.play(m), m, i: 1 }]; s.from = 1; } s.at = s.from;
  }
  async begin() {
    this.solv = 0;
    if (this.st.showing) this.st.stopShow(); const s = this.s, z = s.z, o = this.o, id = this.id = (this.id || 0) + 1, same = () => this.on && this.id === id; this.st.ro.xt.innerHTML = ''; this.way(s); const p = s.path[s.from].pos, last = s.path[s.from].m, ls = last ? [last.from, last.to] : null; this.b.turn(s.me === 'b'); s.met = true;
    if (z.mine) {
      s.task = 'Watch what happened'; this.ui(); this.controls(`<button class="b p" data-do="skip">${icon('skip-forward')}Skip the replay</button>`); await this.replay(s, p, same); if (!same()) return;
      s.task = 'What would you play now?'; this.ui(); this.b.set(p, { quiet: true, last: ls }); rewind(this.b); snd('rewind'); this.st.say({ mood: 'point', head: 'Your turn!', text: 'You get a second chance. Find a better move.', loud: true });
    } else {
      s.task = z.own9 ? 'Punish yourself' : 'Find the best move'; this.ui(); this.b.set(s.path[0].pos, { anim: false, quiet: true }); if (!this.rush) deal(this.b); this.normal(); await wait(this.rush ? 260 : 820); if (!same()) return; this.b.set(p, { move: last, slow: !this.rush }); const k = this.k, th = o.theme || (o.mode === 'lvl' && worldOf(o.lvl).th.length === 1 && worldOf(o.lvl).th[0]), kinds = o.theme ? [o.theme] : th && o.lvl % 10 ? [th] : null;
      if (!this.rush) this.st.say({ mood: 'think', head: `You have the ${s.me === 'w' ? 'white' : 'black'} pieces`, text: z.own9 ? k ? `${esc(z.from[0].toUpperCase() + z.from.slice(1))}. What did they do to you?` : `This was ${esc(z.from)}. You just saw your own mistake. Now you sit on their side: what do you do to yourself?` : kinds ? `${k ? '' : `The trick here: <b>${TH[th] ? TH[th][0].toLowerCase() : 'tactics'}</b>. `}${lookFor(kinds, z.themes, k)}` : o.mode === 'check' && k < 1 ? 'No hints this time, so I can see what you already know. Find the best move!' : k < 2 ? 'Find the best move! Look at every check, then every capture, then every threat.' : 'Find the best move!' }); else if (k < 1) this.st.say({ mood: 'happy', head: 'Go go go!', text: 'Find the best move, as fast as you can!', instant: true });
    }
    this.b.enable(s.me); this.normal();
  }
  normal() { const s = this.s; if (s.done && !this.rush) { const q = s.path[s.at]; if (q.fin || s.at !== s.from) return this.doneBtns(); } this.controls(this.rush || this.o.mode === 'check' ? `<button class="b" data-do="stop">${icon('x')}Stop</button>` : ''); }
  /** the last moves of the player's own game, the mistake, and what it cost */
  async replay(s, p, same) {
    const z = s.z, w = whichGame(z.g), pre = s.path.slice(0, s.from + 1).map(x => x.pos), n = pre.length, from = Math.max(0, n - 4), W = z.s.why || {}, m = p.find(z.s.uci), miss = /^(miss|better|worse|early|king|weak)/.test(W.k || ''), rep = z.s.reply && z.s.reply[0], b = this.b, af = this.o.mode === 'after', hd = af ? (this.k > 0 ? 'The next moment!' : 'Let\'s look at your match!') : 'This is your own game!'; let skip = false; const go = new Promise(r => { this.skipIntro = () => { skip = true; if (this.st.ro.go) this.st.ro.go(); r(); }; }), ok = () => same() && !skip, nap = ms => Promise.race([beat(ms), go]);
    b.enable(null); b.set(pre[from], { anim: false, quiet: true }); const said = this.st.say({ mood: 'happy', hon: 'think', loud: true, head: hd, text: `It is ${esc(w.text)}. You had the ${w.side} pieces. Watch what happened!`, aloud: `${hd} You had the ${w.side} pieces. Watch what happened!` }); await Promise.race([said, go]);
    for (let j = from + 1; j < n && ok(); j++) { b.set(pre[j], { move: s.path[j].m, slow: true }); await nap(1800); } if (!ok() || !m) return;
    b.marks({ arrows: [[m.from, m.to, 'orange']] }); this.st.say({ mood: 'think', head: 'And then…', text: `${esc(did(p, m, s.me))}.` }); await nap(1700); if (!ok()) return; const q = p.play(m); b.set(q, { move: m, slow: true }); await nap(1000); if (!ok()) return; b.judge(m.to, z.s.c, { big: z.s.c === 'blunder' });
    const rg = af ? rage({ why: W, c: z.s.c, drop: z.s.drop }, this.k) : null, r = rep && !miss ? q.find(rep) : null; if (r) b.marks({ arrows: [[r.from, r.to, 'red']] });
    const t = this.st.say({ mood: rg ? 'snap' : miss ? 'shock' : moodFor(z.s.c), hon: rg ? 'scream' : 'shock', big: !!rg, line: rg ? honseLine('snap') : '', loud: true, badge: z.s.c, head: rg ? esc(rg.head) : miss ? 'You missed something!' : quip(z.s.c === 'miss' ? 'mistake' : z.s.c), text: miss ? 'There was a much better move here.' : esc(W.text || 'That cost you a lot.') }); if (r) { await nap(1900); if (!ok()) return; const over = q.play(r); b.set(over, { move: r, slow: true }); } await Promise.race([t, go]); if (ok()) await nap(r ? 1300 : 700);
  }
  why(p, m, rest) { const s = this.s, B = s.z.mine && p === s.path[s.from].pos && m.uci === s.z.s.bestUci && s.z.s.bestSay; if (B) { const y = this.why0(p, m, rest); return y && y.text === B.text ? y : { head: B.head, text: B.text, kinds: [], ar: y && y.ar }; } return this.why0(p, m, rest); }
  why0(p, m, rest) { const s = this.s, mate = (s.z.themes || []).find(t => /^mateIn/.test(t)) || (s.z.s && s.z.s.line && s.z.s.line.mate > 0), n = Math.ceil(rest.length / 2); return sayFacts(facts(p, m, { pv: rest, me: s.me, last: s.path[s.at].m, line: mate ? { mate: n } : { cp: 600 } }), 2); }
  /** the trick behind the first move, for the end of a puzzle with more than one move */
  idea(s) { const h = s.path[s.from], L = s.line.slice(h.i), m = h.pos.find(L[0]); if (s.z.mine || L.length < 3 || !m) return ''; const mt = (s.z.themes || []).find(t => /^mateIn/.test(t)), w = sayFacts(facts(h.pos, m, { pv: L, me: s.me, last: h.m, line: mt ? { mate: Math.ceil(L.length / 2) } : { cp: 600 } }), 1), k = w && w.kinds[0]; return ['fork', 'skewer', 'pin', 'disc', 'removeDef', 'pinnedDef', 'trap', 'sac', 'mateThreat', 'promo', 'stopMate'].includes(k) ? `The idea: ${w.lead} ` : ''; }
  /** what "Show me" plays: the whole idea from the start */
  prove(s) { const own = s.z.mine, i = s.path[s.from].i; return { pos: s.path[s.from].pos, line: s.line.slice(i, i + (own ? 5 : 7)), me: s.me }; }
  async move(m, how) {
    const s = this.s, h = s && s.path && s.path[s.at]; if (!h || h.fin || s.bad || this.fin) return; if (this.st.showing) this.st.stopShow(); const id = this.id, same = () => this.on && this.id === id, z = s.z, p = h.pos, want = s.line[h.i], q = p.play(m), mate = q.inCheck() && !q.moves().length, was = s.done; this.b.enable(null); let ok = m.uci === want || mate, also = false, A = null;
    if (!ok && !this.rush) { this.b.set(q, { move: m, dropped: how && how.dropped }); this.st.say({ mood: 'think', head: 'Hmm…', instant: true }); A = await engine().look(p.fen(), { depth: 12, multipv: 4, prio: 6, tag: 'pz' }); if (!same()) return; const l = A && A.lines.find(x => x.uci === m.uci); if (l && z.mine && win(A.lines[0]) - win(l) < .05) { ok = true; also = true; } }
    if (!ok) return this.miss(m, how, p, q, A, same);
    const y = also ? null : this.why(p, m, s.line.slice(h.i)); s.was = null; s.path.length = s.at + 1; s.path.push({ pos: q, m, c: 'best', i: h.i + 1, say: y ? esc(y.text) : '' }); s.at++; const show = mate && !this.rush && this.o.mode !== 'check' && (s.wrong ? .25 : .6) > Math.random(), over = mate || also || h.i + 1 >= s.line.length || z.mine; this.b.noFall = show || was; this.b.set(q, { move: m, dropped: how && how.dropped });
    if (!over) { // their answer belongs to the puzzle at once, so leaving in between loses nothing
      const r = q.find(s.line[h.i + 1]), q2 = q.play(r); s.path.push({ pos: q2, m: r, i: h.i + 2 }); s.at++; this.keep(); this.b.judge(m.to, 'best', { big: false }); if (!this.rush) { this.tools(); this.st.say({ mood: 'happy', head: quip('best'), text: 'Yes! And it goes on.' }); await beat(1150); if (!same()) return; this.b.marks({ arrows: [[r.from, r.to, 'red']] }); await beat(900); } else await wait(280); if (!same()) return; this.b.set(q2, { move: r, slow: !this.rush }); if (!this.rush) this.st.say({ mood: 'point', head: 'And now?', text: 'What is your next move?', instant: true }); this.b.enable(s.me); this.tools(); return; }
    s.path[s.at].fin = true; s.done = true; if (!was && !s.wrong) wave(this.b, m.to); this.b.judge(m.to, was || s.wrong || s.hints ? 'best' : (z.rating || 0) > state.puzzle + 150 ? 'great' : 'best'); if (!was) { if (s.dot === undefined) s.dot = s.wrong ? 'half' : 'ok'; else if (s.dot === 'no' && s.wrong && this.o.mode !== 'check') s.dot = 'half'; if (!s.wrong) { this.streak++; this.score(true); } } if (z.mine) { state.mineDone = state.mineDone || {}; state.mineDone[z.id] = Date.now(); if (!was) stuck(z.id, !s.wrong && !s.hints); save(); }
    if (this.rush) { this.ui(); this.rr += 26; const [x, yy] = mid(this.st.extra); burst(x, yy, ['#ffc94d', '#fff'], 12, { kind: 'star', g: .03 }); await wait(420); if (same()) this.next(); return; } if (this.surv && !was) this.rr += 32;
    s.task = s.wrong ? 'You found it' : 'Solved!'; this.ui(); this.tools(); const c = this.streak > 3 ? 'hype' : 'happy'; s.proof = also ? null : this.prove(s); this.keep();
    const sac = !s.wrong && !mate && !z.mine && (z.themes || []).includes('sacrifice') && sacrifice(p, m), scene = was ? null : mate ? (show ? ['mate', { k: q.king(q.turn), by: q.attackers(q.king(q.turn), s.me)[0], me: s.me }] : null) : sac ? ['brilliant', { s: m.to, piece: m.piece, t: sac === 'r' ? 'THE ROOOOK!!' : 'BRILLIANT!!' }] : also ? null : fits(p, { pos: q, m, why: y }); if (scene) { const big = ['mate', 'brilliant'].includes(scene[0]), run = moment(this.b, ...scene); if (big) { await run; if (!same()) return; } }
    this.st.say({ mood: c, hon: 'hype', line: Math.random() < .4 ? honseLine(s.wrong ? 'good' : 'top') : '', badge: 'best', loud: true, head: s.wrong ? 'There it is!' : quip('best'), text: talkOf().my === 'all' && !also ? long(p, m, { me: s.me, last: h.m, why: y, pv: s.line.slice(h.i), line: { cp: 600 } }) : `${talkOf().my === 'none' ? '' : y ? esc(this.idea(s)) + esc(y.text) + word(y.kinds) : also ? 'Also strong! That works just as well.' : ''}${this.streak === 5 && !was ? ref('great', true) : ''}`, extra: y && talkOf().my !== 'all' ? `<button class="b s more1" data-do="more">${icon('book-open')}More</button>` : '' }); this.st.map.more = () => this.st.say({ mood: 'talk', badge: 'best', head: 'The long version', text: long(p, m, { me: s.me, last: h.m, why: y, pv: s.line.slice(h.i), line: { cp: 600 } }), brief: true }); if (y && y.ar) this.b.marks({ arrows: y.ar }); this.doneBtns();
  }
  /** a wrong move: she explains it, shows it when you want, and you try again */
  async miss(m, how, p, q, A, same) {
    const s = this.s, h = s.path[s.at], z = s.z, was = s.done; if (!was) { s.wrong++; this.streak = 0; if (s.dot === undefined) s.dot = 'no'; this.score(false); }
    if (this.rush) { s.done = true; this.b.set(q, { move: m, dropped: how && how.dropped }); this.b.judge(m.to, 'miss', { big: true }); this.lives--; this.ui(); if (this.lives <= 0) { await wait(700); return this.finish(); } await wait(800); if (same()) this.next(); return; }
    const over = !q.moves().length, B = over ? { lines: [] } : await engine().look(q.fen(), { depth: 12, multipv: 2, prio: 6, tag: 'pz' }); if (!same()) return; const lm = h.m, v = A && B ? await surely(p, m, A.lines, B.lines, { last: lm }, engine(), { prio: 6, tag: 'pz' }) : null; if (!same()) return; if (v) { A = { ...A, lines: v.before }; B.lines = v.after; } const j = v ? v.j : { c: 'mistake' }, x = v ? await explainMove(p, m, A.lines, B.lines, { me: s.me, last: lm, engine: engine(), judged: { ...j, c: BAD.includes(j.c) ? j.c : 'inaccuracy' }, prio: 6, tag: 'pz' }) : null; if (!same()) return;
    const w = x && x.why, real = w && !/^(miss|better|worse|early|king|weak)/.test(w.k), c = v ? fair(p, m, B.lines, s.me, { real, A: j.after }) : 'other', pr = real ? proof(p, m, w, { best: A.lines[0].pv, reply: x.reply || (B.lines[0] ? B.lines[0].pv : []) }) : null, ar = real && w.ar ? w.ar : null; this.b.judge(m.to, c, { big: true }); if (ar) this.b.marks({ arrows: ar });
    if (this.o.mode === 'check' || (this.surv && !was)) { const chk = !this.surv; s.done = true; if (chk) (this.res = this.res || {})[z.want] = 0; else { this.lives--; snd('mistake'); } s.task = 'Not this time'; const g = p.find(s.line[h.i]); this.b.marks({ arrows: [...(ar || []), [g.from, g.to, 'green']] }); s.path.length = s.at + 1; for (const e of walk(p, s.line.slice(h.i), 9)) s.path.push({ pos: e.next, m: e.m, i: s.path[s.path.length - 1].i + 1 }); s.path[s.path.length - 1].fin = true; s.proof = this.prove(s); this.ui(); this.keep(); this.st.say({ mood: chk ? 'neutral' : this.lives ? 'think' : 'sad', head: chk ? 'Okay, noted!' : this.lives ? 'One life gone!' : 'That was your last life!', text: chk ? 'The green arrow is the move I was looking for. No problem, now I know what to teach you.' : `${real ? `${esc(w.text)} ` : ''}The green arrow shows what was there.`, loud: true }); return this.doneBtns(true); }
    s.bad = { m, q, c, ar }; s.task = 'Not that one'; this.ui(); s.bad.pr = pr ? { ...pr, me: s.me } : null; const said = this.st.say({ mood: real ? 'shock' : 'think', hon: 'shock', loud: true, head: real ? say1('wrong') || 'Wait, not there!' : 'Good try! There is something better.', text: real ? esc(w.text) : `${s.wrong > 1 ? 'Press Hint, and I show you which piece it is.' : 'Look at every check, and then at every capture.'}${ref('retry')}` }); this.bad(s); s.bad.said = this.st.ro.keep(); said.then(y => { if (y && s.bad) s.bad.said = this.st.ro.keep(); }); this.keep();
  }
  /** buttons while a wrong move stands on the board */
  bad(s) { const pr = s.bad.pr; this.controls(`${pr ? `<button class="b g2" data-do="showit">${icon('play')}Show me</button>` : ''}<button class="b p" data-do="retry">${icon('undo-2')}Try again</button>`); if (pr) this.st.map.showit = () => this.st.show(pr); this.b.enable(null); }
  back() { const s = this.s; if (!s.bad) return; if (this.st.showing) this.st.stopShow(); this.id++; s.was = s.bad; s.bad = null; this.put('back'); { const f9 = s.was.m.from; setTimeout(() => { if (this.on && this.s === s) no(this.b, f9); }, 230); } this.st.say({ mood: 'point', head: 'Try again!', text: 'Take your time.', instant: true }); }
  doneBtns(plain) {
    const s = this.s, n = this.n, o = this.o, last = o.mode === 'daily' || (n && this.k >= n - 1 && !this.log.some((x, i) => i !== this.k && !x.done)) || (this.surv && this.lives <= 0); this.controls(`${s.proof ? `<button class="b g2" data-do="showit">${icon('play')}Show me</button>` : ''}<button class="b p" data-do="next">${this.surv && this.lives <= 0 ? 'See how far' : last ? 'Finish' : 'Next'}${icon('arrow-right')}</button>`); if (s.proof) this.st.map.showit = () => this.st.show({ ...s.proof, max: 7 });
  }
  score(ok) {
    const s = this.s, z = s.z; if (s.scored) return; s.scored = true; if (!z.mine && z.id) { state.puz.seen.push(z.id); if (state.puz.seen.length > 2500) state.puz.seen.splice(0, 500); const e = 1 / (1 + 10 ** ((z.rating - state.puzzle) / 400)), n = state.puz.hist.length, k = n < 15 ? 48 : 24; if (this.o.mode === 'rated' || (this.o.mode === 'daily' && !this.o.day)) { const d = Math.round(k * ((ok ? 1 : 0) - e)); state.puzzle = clamp(state.puzzle + d, 250, 2600); } state.puz.hist.push([Date.now(), ok ? 1 : 0, z.rating, z.themes.slice(0, 3).join()]); if (state.puz.hist.length > 400) state.puz.hist.shift(); state.puz.all = (state.puz.all || 0) + (ok ? 1 : 0); }
    for (const t of z.themes || []) { const x = state.skills[t] = state.skills[t] || [0, 0]; x[ok ? 0 : 1]++; } xp(ok ? 5 : 2, 'puz');
  }
  hint() {
    const s = this.s; if (s.bad) this.back(); const h = s.path[s.at], m = h && !h.fin && h.pos.find(s.line[h.i]); if (!m) return; s.hints++; if (s.hints % 2) { this.b.marks({ lit: [[m.from, 'teal']], arrows: [] }); this.st.say({ mood: 'point', head: 'Psst! This one!', text: `It is ${esc(piece(h.pos, m.from, 'your'))}. Where does it go?`, loud: true }); } else { this.b.marks({ arrows: [[m.from, m.to, 'green']] }); this.st.say({ mood: 'point', head: 'There!', text: 'Look at the arrow. Why does that work?', loud: true }); } this.touch(); this.keep();
  }
  async solution() {
    const s = this.s; if (s.bad) this.back(); const h = s.path[s.at]; if (!h || h.fin) return; if (!s.done) { this.score(false); if (s.dot === undefined) s.dot = 'no'; s.wrong++; this.streak = 0; } this.b.enable(null); s.task = 'The solution'; const id = ++this.id, same = () => this.on && this.id === id, L = s.line.slice(h.i), own = s.z.mine, W = walk(h.pos, L, own ? 3 : 9), i0 = s.at; s.path.length = i0 + 1;
    let nn = 0; for (const e of W) { const y = e.pos.turn === s.me ? this.why(e.pos, e.m, L.slice(nn)) : null; s.path.push({ pos: e.next, m: e.m, i: h.i + ++nn, say: y ? esc(y.text) : '', y }); } s.path[s.path.length - 1].fin = true; s.done = true; s.proof = this.prove(s); s.at = s.path.length - 1; this.keep(); s.at = i0; this.ui();
    this.solv = id; this.controls(`<button class="b p" data-do="skip2">${icon('skip-forward')}Faster</button>`); let skip = false; this.st.map.skip2 = () => { skip = true; if (this.st.ro.go) this.st.ro.go(); };
    let n = 0; for (const e of W) { if (!same()) return; const my = e.pos.turn === s.me, y = s.path[i0 + n + 1].y; if (!skip) { this.b.marks({ arrows: [[e.m.from, e.m.to, my ? 'green' : 'red']], lit: [] }); const t = this.st.say({ mood: 'point', head: my ? (n ? 'Then you go on' : 'You play this') : 'They answer', text: y ? esc(y.lead || y.text) : esc(caption(e, s.me)), loud: my && !n }); await (skip ? 0 : beat(1500)); if (!same()) return; this.b.set(e.next, { move: e.m, slow: true }); if (!skip) await Promise.all([t, beat(1600)]); } else this.b.set(e.next, { quiet: true, last: [e.m.from, e.m.to] }); if (!same()) return; n++; s.at = i0 + n; } if (!same()) return;
    s.task = 'The solution'; this.solv = 0; this.st.say({ mood: 'happy', head: 'That was it!', text: 'Want to do it yourself once?', instant: true }); this.controls(`<button class="b" data-do="again">${icon('hand')}Do it myself</button><button class="b p" data-do="next">Next${icon('arrow-right')}</button>`); this.st.map.showit = () => this.st.show({ ...s.proof, max: 7 });
  }
  /** the free board. fresh: from the position that stands there now */
  explore(fresh) {
    const s = this.s; if (this.xpl || !s.path) return; if (this.st.showing) this.st.stopShow(); if (s.bad) this.back(); this.id++; const own = s.z.mine && s.from > 0, was = s.done; this.xpl = new Explorer(this.st, { path: s.path, at: was && !fresh ? s.from : s.at, me: s.me, title: fresh ? 'Try anything' : 'Look around', exit: 'Back to it', onExit: () => { this.xpl = null; this.put(); this.st.say(was ? { mood: 'happy', head: 'Solved already!', text: 'Take the next one, or do it once more from the start.', instant: true } : { mood: 'point', head: 'Back in the puzzle!', text: 'What is your move?', instant: true }); } });
    this.xpl.open({ mood: 'happy', loud: true, head: fresh ? 'Show me!' : 'Here the puzzle started', text: fresh ? 'Move any piece. I play the best answer and tell you what happens.' : `Press <b>Play</b> for the solution. ${own ? '<b>Undo</b> goes back through your whole game. ' : ''}Or grab any piece and try something else!` });
  }
  /** how hard the next puzzle of the check-up is. for friends it follows them, because nobody knows yet how good they are */
  aim(k = this.log.length) { if (!FRIENDS) return 565 + k * 45; if (k) { const s = k < 5 ? 1 : k < 9 ? .75 : .5; this.cr = clamp(this.cr + (this.good > this.g0 ? 150 : -115) * s, 380, 1650); } else this.cr = 650; this.g0 = this.good; return Math.min(1520, this.cr); }
  share() { const t = `Honse puzzle of the day ♞ ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} ${this.log[0] && this.log[0].dot === 'ok' ? '🟩' : '🟥'}`; copy(t); }

  // ---------- the end of a round
  /** the end of an after-match round: what to take away */
  after() {
    const g = this.o.game, n = this.o.n, won = g.res === 'win', f = {}; g.steps.forEach(s => { if (s.turn === g.me && BAD.includes(s.c) && s.why && s.why.skill) f[s.why.skill] = (f[s.why.skill] || 0) + 1; }); const t = Object.entries(f).filter(([k]) => SKILLS[k] && k !== 'plans').sort((x, y) => y[1] - x[1])[0], nx = fresh().find(x => x.id !== g.id), vid = t && videoFor(t[0]), good = this.good; finished(g.id); xp(12); snd('win'); if (n && good === n) confetti(90);
    this.st.head({ ic: 'check', title: 'That was your match', sub: esc(whichGame(g).text.replace(/^y/, 'Y')), dots: null, col: '#ff8ac0' }); this.st.extra.innerHTML = vid ? `<div class="gvc"><b>GothamChess explains exactly this:</b>${videoCard(vid)}</div>` : '';
    this.st.say({ mood: !n ? 'mind' : good >= n * .6 ? 'hype' : 'happy', loud: true, line: honseLine(n && good < n ? 'good' : 'top'), head: n ? (good === n ? 'You fixed all of them!' : good ? 'You fixed some of them!' : 'Now you know them!') : won ? 'Nothing to fix!' : 'No big mistakes!', text: `${n ? '' : 'I went through every move of yours and found no big mistake. '}${t ? `What hurt you the most: <b>${SKILLS[t[0]].name.toLowerCase()}</b>. ${SKILLS[t[0]].tip}` : ''}${ref(won ? 'win' : 'lose')}` });
    this.controls(`<div class="act4 two">${nx ? `<button class="b p" data-do="nxg">${icon('arrow-right')}Next game</button>` : t ? `<button class="b p" data-do="fix">${icon('graduation-cap')}Train that</button>` : ''}<button class="b" data-do="all">${icon('list')}Every move</button><button class="b" data-do="rcp">${icon('film')}Watch the recap</button><button class="b" data-do="hm">${icon('house')}Home</button></div>${g.bot === 'chesscom' ? `<button class="b g s wide" data-do="help">${g.coached ? 'Counted as: played with help' : 'I had help in this game'}</button>` : ''}`);
    Object.assign(this.st.map, { nxg: () => { const G = getGame(nx.id); G ? this.nav('puzzle', { mode: 'after', game: G }) : this.nav('games'); }, fix: () => this.nav('lesson', { id: lesNow(SKILLS[t[0]].lesson) }), rcp: () => this.nav('review', { game: g, show: true }), all: () => this.nav('review', { game: g }), hm: () => this.nav('home'), help: (_, b) => { g.coached = !g.coached; keepGame(g); b.textContent = g.coached ? 'Okay. This game does not count for you' : 'I had help in this game'; } });
  }
  finish() {
    if (this.fin) return; this.fin = true; clearInterval(this.timer); this.timer = 0; if (this.st.showing) this.st.stopShow(); this.b.enable(null); this.st.tools(null); const o = this.o, good = this.good, all = this.log.length, no = this.log.filter(x => x.dot && x.dot !== 'ok'), dots = this.log.map(x => x.dot || 'open'); spot.drop(keyOf(o)); if (o.mode === 'after') return this.after(); if (o.task) xp(12, o.task); roadDone(o.road, good); this.st.extra.innerHTML = '';
    if (o.mode === 'check') { state.check = { at: Date.now(), ok: good, n: 12 }; if (FRIENDS) { this.aim(12); state.puzzle = clamp(Math.round(this.cr), 400, 1600); if (!state.base) level(clamp((this.cr - 450) * .95, 150, 1200)); } else state.puzzle = clamp(Math.round(380 + good * 55), 400, 1100); xp(20); save(); snd('win'); confetti(70); this.st.head({ ic: 'check', title: 'Check-up done', sub: `${good} of 12 right.${FRIENDS ? ` Your level: ${state.elo}` : ''}`, dots: [12, 12, dots] }); this.st.say({ mood: good > 8 ? 'hype' : 'happy', loud: true, head: good > 9 ? 'Wow, you see a lot!' : good > 5 ? 'A solid base!' : 'Good to know!', text: good > 9 && !FRIENDS ? 'You know much more than your level says. Your games go wrong somewhere else: attention, not knowledge.' : good > 5 ? 'Now I know where to start. Your plan is ready.' : 'We start with the simple things. They win the most games!' }); this.st.controls(`<button class="b p big wide" data-do="hm">${icon('house')}See my plan</button>`, { hm: () => this.nav('home') }); return; }
    if (this.rush || this.surv) { const id = this.rush ? 'rush' : 'surv', r = state.puz.best[id] || 0, nw = good > r; if (nw) state.puz.best[id] = good; xp(8); if (nw) confetti(90); snd(nw ? 'win' : 'good'); this.ui(); this.st.extra.innerHTML = ''; this.st.say({ mood: nw ? 'hype' : 'happy', loud: true, head: nw ? 'A new record!' : this.rush ? 'Time is up!' : 'That was it!', text: `You solved <b>${good}</b>. ${nw ? '' : `Your record is ${r}.`}` }); }
    else if (o.mode === 'daily') { const d = o.day || day(), C = state.puz.cal = state.puz.cal || {}; if (C[d] !== 'ok') C[d] = dots[0]; if (!o.day || o.day === day()) state.puz.daily = day(); save(); snd('win'); confetti(70); this.st.head({ title: o.day && o.day !== day() ? 'That day is done' : 'Done for today', sub: '' }); this.st.say({ mood: 'hype', loud: true, head: o.day && o.day !== day() ? 'That day is done!' : 'Done for today!', text: 'Come back tomorrow for the next one.' }); }
    else if (o.mode === 'lvl') { const L = lvDone(), s = good === all ? 3 : good >= all * .6 ? 2 : 1, first = !L[o.lvl]; L[o.lvl] = Math.max(L[o.lvl] || 0, s); xp(first ? 20 : 8); save(); snd('win'); if (s === 3) confetti(100); this.st.head({ ic: 'layers', title: `Level ${o.lvl} done`, sub: `${good} of ${all} without help.`, dots: [all, all, dots] }); this.st.extra.innerHTML = `<div class="strs" aria-label="${s} of 3 stars">${[1, 2, 3].map(i => `<i class="${i <= s ? 'on' : ''}" style="--i:${i}">${icon('star')}</i>`).join('')}</div>`; starsIn(this.st.extra, this.b); this.st.say({ mood: s === 3 ? 'hype' : 'happy', loud: true, head: s === 3 ? 'Three stars!' : s === 2 ? 'Two stars!' : 'Level done!', text: s === 3 ? 'Every single one without help!' : 'Solve them all without help for three stars.' }); }
    else { snd('win'); if (good === all) confetti(80); this.st.head({ title: 'Round done', sub: '', dots: [all, all, dots] }); this.st.say({ mood: good >= all * .7 ? 'hype' : 'happy', loud: true, head: good === all ? 'A perfect round!' : 'Round done!', text: good === all ? 'Every single one without help!' : 'The ones you missed are the ones that make you better.' }); }
    const miss = no.length && !this.rush ? `<button class="b" data-do="miss">${icon('rotate-ccw')}${no.length === 1 ? 'The missed one again' : `The ${no.length} missed ones again`}</button>` : '', M = { hm: () => this.nav('home'), stop: () => this.nav('puzzles'), share: () => this.share(), rd: () => this.nav('path'), miss: () => this.nav('puzzle', { mode: 'set', zs: no.map(x => packZ(x.z)), n: no.length, fresh: 1 }), nl: () => this.nav('puzzle', { mode: 'lvl', lvl: o.lvl + 1 }), re: () => (o.task ? this.nav('home') : o.mode === 'daily' ? this.nav('puzzle', { mode: 'rated' }) : this.nav('puzzle', { ...o, game: undefined, fresh: 1, n: o.mode === 'mine' ? 5 : o.n })) };
    if (o.then) { save(); this.st.say({ mood: 'hype', loud: true, head: 'Warm.', text: `${good} of ${all}. Now the real thing.` }); return this.st.controls(`<button class="b p big wide" data-do="mtch">${icon('swords')}To the match</button>`, { mtch: () => this.nav('game', o.then) }); }
    if (o.road) { this.st.controls(`<button class="b p big wide" data-do="rd">${icon('map')}Back to the road</button>${miss ? `<div class="act4 two" style="margin-top:10px">${miss}</div>` : ''}`, M); save(); return; }
    if (o.mode === 'lvl') return this.st.controls(`<div class="act4 two">${o.lvl < levels() ? `<button class="b p" data-do="nl">${icon('arrow-right')}Level ${o.lvl + 1}</button>` : ''}${miss || `<button class="b" data-do="re">${icon('repeat')}Again</button>`}<button class="b" data-do="stop">${icon('layers')}All levels</button><button class="b" data-do="hm">${icon('house')}Home</button></div>`, { ...M, stop: () => this.nav('levels') });
    this.st.controls(`<div class="act4 two"><button class="b p" data-do="re">${icon(o.task ? 'arrow-right' : 'repeat')}${o.task ? 'Go on' : o.mode === 'daily' ? 'More puzzles' : 'Another round'}</button>${miss}${o.mode === 'daily' ? `<button class="b" data-do="share">${icon('copy')}Copy result</button>` : `<button class="b" data-do="stop">${icon('puzzle')}All puzzles</button>`}<button class="b" data-do="hm">${icon('house')}Home</button></div>`, M);
  }
}
