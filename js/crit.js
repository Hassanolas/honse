// Your match mistakes: the one move that decided a match. What it gave the other side, how they turned it into the win, and the other ways it could have gone.
// Everything said here is read from the finished match, or calculated by the engine. Nothing is guessed.
import { $, $$, esc, icon, clicks, wait, calm } from './ui.js';
import { state, save, xp } from './store.js';
import { typeOf, colorOf, NAME } from './chess.js';
import { matches, idOf, whoIs } from './extra.js';
import { Story, HARD, pct } from './rewatch.js';
import { Stage } from './stage.js';
import { mini, pieceImg } from './board.js';
import { noArrow, headline, caption, walk, reach, settle, swing, swingText } from './coach.js';
import { outcome, Roads } from './whatif.js';
import { scenarios } from './play.js';
import { engine, human } from './brain.js';
import { win } from './engine.js';
import { SKILLS } from './insights.js';
import { now as lesNow } from './learn.js';
import { words } from './say.js';
import { you, here } from './you.js';
import { botById } from './bots.js';
import { foe } from './guide.js';
import { play as snd } from './sound.js';
import { wave, stampOn } from './special.js';

const DRAW = /draw|agreed|stalemate|repetition|insufficient|50move/, day = g => new Date(g.at || g.date * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), ten = p => Math.max(1, Math.min(10, Math.round(p * 10)));
const who = g => { const n = whoIs(g); return n === 'chess.com' ? 'somebody on chess.com' : n; };
let memo = null;
/** the critical move of every match that was not won. oldest first. flag: the clock decided, not the board */
export function crits() {
  const M = matches(), key = M.map(idOf).join(); if (memo && memo.key === key) return memo.L; const L = [];
  for (const g of M) {
    if (g.res === 'win' || g.last) continue; try {
      const S = new Story(g), mine = i => i >= S.b0 && S.S[i] && S.S[i].turn === S.me; let b = S.turn >= 0 && mine(S.turn) && HARD.includes(S.S[S.turn].c) ? S.turn : -1;
      if (b < 0) for (let i = S.b0; i < S.n; i++) if (mine(i) && HARD.includes(S.S[i].c) && S.P[i] >= .35 && S.P[i] - S.P[i + 1] > .1 && (b < 0 || S.P[i] - S.P[i + 1] > S.P[b] - S.P[b + 1])) b = i;
      if (b < 0 || S.pos[b].moves().length < 2) continue; const s = S.S[b], end = S.P[S.n]; L.push({ id: idOf(g), g, S, i: b, s, m: S.mv[b], p: S.pos[b], a: S.P[b], z: S.P[b + 1], no: S.no(b), why: s.why ? words(noArrow(s.why.head)) : 'It slipped away', draw: DRAW.test(g.res), clock: /time|abandon/.test(g.res) && end >= .4 });
    } catch (e) { /* not readable */ }
  }
  memo = { key, L }; return L;
}
const done = id => ((state.crt = state.crt || {})[id] || 0);
const chance = (a, z) => `<span class="ctk9"><b>${pct(a)}%</b>${icon('arrow-right')}<b class="r">${pct(z)}%</b></span>`;
const tile = x => `<button class="ctp9${done(x.id) ? ' ok' : ''}" data-do="crit" data-x="${esc(x.id)}"><span class="bd">${mini(x.S.pos[x.i + 1].fen(), { flip: x.g.me === 'b', last: [x.m.from, x.m.to] })}${done(x.id) ? `<i>${icon('check')}</i>` : ''}</span><b>${esc(x.why)}</b><small>Move ${x.no}, ${day(x.g)}</small>${chance(x.a, x.z)}</button>`;
/** the part on the page with the mistakes. '' when there is no lost match yet */
export function critPart() {
  const L = crits().slice().reverse(); if (!L.length) return ''; const open = L.filter(x => !done(x.id)), x = open[0] || L[0], n = L.length - open.length;
  return `<section class="cth9"><div class="bd">${mini(x.S.pos[x.i + 1].fen(), { flip: x.g.me === 'b', last: [x.m.from, x.m.to] })}</div><div class="tx"><small>Against ${esc(who(x.g))}, ${day(x.g)}</small><h2>${x.draw ? 'The move that cost the win' : 'The move that decided it'}</h2><p>Move ${x.no}. ${esc(x.why)}. Your chances fell from ${pct(x.a)}% to ${pct(x.z)}%.</p><button class="b p big" data-do="crit" data-x="${esc(x.id)}">${icon('play')}${done(x.id) ? 'Look again' : 'See how it happened'}</button></div></section>
    <section class="sec"><h2 class="hrow">Every critical move<small>${n} of ${L.length} understood</small></h2><div class="ctg9">${L.map(tile).join('')}</div></section>`;
}
export const critOf = g => crits().find(x => x.id === idOf(g));

/** what happened between the move and the end, as a few stops: [{j: how many moves are played, t, x, ic}] */
export function stops(c) {
  const { S, i } = c, P = S.P, n = S.n, me = S.me, op = S.op, o = [], add = (w, j, ic, t, x) => { if (j > i + 1 && j <= n && !o.some(q => Math.abs(q.j - j) < 2 && q.w >= w)) o.push({ w, j, ic, t, x }); }, X = S.trade(i), qn = (p, k) => p.b.some(x => x && colorOf(x) === k && typeOf(x) === 'q'), cnt = (a, b) => `Your chances fell from ${pct(a)}% to ${pct(b)}%.`;
  if (X.d <= -1 && Object.keys(X.mine).length) { const f = S.mv[i + 1] && S.mv[i + 1].cap ? S.follow(i + 1) : null; add(9, X.j, 'heart-crack', 'This is what it cost', `You lost ${S.words(X.mine)}${Object.keys(X.theirs).length ? ` for ${S.words(X.theirs)}` : ', and got nothing for it'}.${f && f.cap > 1 ? ` The same ${NAME[typeOf(S.mv[i + 1].piece)]} took ${f.cap} more of yours later.` : ''}`); }
  for (let k = i + 1; k < n; k++) {
    const s = S.S[k], a = S.pos[k], b = S.pos[k + 1], d = P[k] - P[k + 1], no = S.no(k);
    if (s.turn === me && HARD.includes(s.c) && d >= .1) add(5 + d * 4, k + 1, 'trending-down', s.why ? words(noArrow(s.why.head)) : 'Another mistake', `On move ${no} you made it easier for them. ${cnt(P[k], P[k + 1])}`);
    if (s.turn === op && -d >= .12 && P[k + 1] >= .35) { const r = S.S[k + 1], lost = r && P[k + 1] - P[k + 2] >= .1; add(7, k + 1, 'undo-2', 'Your opponent gave you a chance', `Move ${no} was a mistake of your opponent. You were back at ${pct(P[k + 1])}%.${lost ? ' One move later it was gone again.' : ''}`); }
    if (S.mv[k].promo && s.turn === op) add(8, k + 1, 'crown', 'Their pawn arrives', `On move ${no} it becomes a ${NAME[S.mv[k].promo] || 'queen'}.`);
    if ((qn(a, 'w') || qn(a, 'b')) && !qn(b, 'w') && !qn(b, 'b') && b.balance(me) <= -1.5) add(6, k + 1, 'repeat', 'The queens leave the board', 'Your opponent has more pieces than you. With every trade that counts more, and your chances for a surprise get smaller.');
  }
  const Z = S.pos[n], r = c.g.res, L = o.filter(q => q.j < n).sort((a, b) => b.w - a.w).slice(0, 4).sort((a, b) => a.j - b.j), last = S.mv[n - 1], nL = S.no(Math.max(0, n - 1));
  let E; if (Z.inCheck() && !Z.moves().length) { const f = S.mv[i + 1] ? S.follow(i + 1) : { mate: -1 }; E = ['crown', 'Checkmate', `Move ${nL}. ${f.mate === n - 1 ? `The same ${NAME[typeOf(S.mv[i + 1].piece)]} that answered your mistake gives checkmate.` : `Their ${NAME[typeOf(last.piece)]} gives checkmate.`}`]; } else if (c.draw) E = ['flag', 'Only a draw', `It ends after move ${nL}. Before your mistake you were at ${pct(c.a)}%.`]; else if (/time/.test(r)) E = ['clock', 'Your time runs out', `It ends on move ${nL}. On the board you were at ${pct(P[n])}%${P[n] >= .4 ? ', so the clock decided this match' : ', so it was nearly lost there, too'}.`]; else if (/resign/.test(r)) E = ['flag', 'You give up', `It ends on move ${nL}. Your chances were at ${pct(P[n])}%.`]; else E = ['flag', 'The end', `It ends on move ${nL}. Your chances were at ${pct(P[n])}%.`];
  return [...L, { j: n, ic: E[0], t: E[1], x: E[2], end: 1 }];
}

// ---------- the lesson
export function crit(host, o, nav) { return new Crit(host, o, nav); }
class Crit {
  constructor(host, o, nav) {
    this.nav = nav; this.on = true; this.run = 0; this.st = new Stage(host, { onMove: m => this.tried(m), cls: 'crt9', strips: false, ask: () => ({ pos: this.b.pos, me: this.c ? this.c.g.me : 'w', last: '', note: 'The student looks back at the critical move of a finished game.' }) }); this.b = this.st.board; this.st.head({ ic: 'rotate-ccw', col: '#ff8ac0', title: 'The critical move', sub: '' }); this.st.root.addEventListener('leave', e => { e.stopPropagation(); this.nav('mistakes'); });
    const go = () => { if (!this.on) return; const L = crits(), c = L.find(x => x.id === o.id) || L[L.length - 1]; if (!c) return nav('mistakes'); this.start(c); }; if (here() || crits().some(x => x.id === o.id)) go(); else you().then(() => { memo = null; go(); });
    this.key = e => { if (this.xpl || (e.target.closest && e.target.closest('input,textarea'))) return; const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0; if (d) { e.preventDefault(); this.step(d); } }; document.addEventListener('keydown', this.key);
  }
  destroy() { this.on = false; this.run = -1; if (this.xpl) this.xpl.dead = true; document.removeEventListener('keydown', this.key); engine().drop('crit'); engine().drop('xpl'); }
  start(c) {
    this.c = c; this.b.turn(c.g.me === 'b'); this.st.side(c.g.me); this.v = null; this.way = null; this.solved = !!done(c.id); this.fails = 0; this.K = [['before'], ['played'], ['gift'], ...stops(c).map(x => ['stop', x]), ['ways'], ['you'], ['keep']]; this.k = 0; this.get(); this.show();
    this.st.head({ sub: esc(`Against ${who(c.g)}, ${day(c.g)}`) });
  }
  /** the other ways are calculated while the first pages are read */
  async get() {
    const c = this.c, P = c.p, hist = c.S.pos.slice(0, c.i + 1), last = c.i ? c.S.mv[c.i - 1] : null, L = await scenarios(P, hist, { me: c.g.me, last, prio: 4, tag: 'crit' }).catch(() => null); if (!this.on || this.c !== c) return; const W = [], seen = new Set();
    const me = c.m.uci, put = (w, x) => { if (!seen.has(w.uci + (w.alt || ''))) { seen.add(w.uci + (w.alt || '')); W.push({ ...w, ...x }); } };
    for (const x of (L || [])) if (x.uci !== me && !/^Tempt|^Weak/.test(x.tag)) put(x, { k: x.tag === 'Best move' ? 'best' : 'good', t: x.tag === 'Best move' ? 'The best move' : 'Also good', v: win(x.l) });
    const own = (L || []).find(x => x.uci === me); put({ uci: me, line: [me, ...(c.s.reply || [])], p: own ? own.p : null, text: c.s.why ? c.s.why.text : '' }, { k: 'you', t: 'What you played', v: c.z });
    for (const x of (L || [])) if (x.uci !== me && /^Tempt/.test(x.tag)) put(x, { k: 'bad', t: win(((L || [])[0] || x).l) - win(x.l) >= .2 ? 'Another trap' : 'Not as good', v: win(x.l) });
    this.W = W; if (this.K[this.k][0] === 'ways' && this.way === null) this.show();
    /* and when the other side doesn't find the answer */
    const Q = c.S.pos[c.i + 1], r0 = (c.s.reply || [])[0]; if (!Q || !Q.moves().length || !r0) return; const h = await human([...hist, Q], Math.max(600, Math.min(2400, c.g.opp || state.elo + 200))).catch(() => null); if (!this.on || this.c !== c || !h) return; const see = h.list.find(x => x.m.uci === r0), alt = h.list.find(x => x.m.uci !== r0); if (!alt) return; const r = await engine().look(Q.play(alt.m).fen(), { depth: 13, time: 900, multipv: 1, prio: 4, tag: 'crit' }); if (!this.on || this.c !== c || !r || !r.lines.length) return;
    const v = win(r.lines[0]); put({ uci: me, alt: alt.m.uci, line: [me, alt.m.uci, ...r.lines[0].pv], p: null, text: see ? `About ${ten(see.p)} of 10 people at their level find the right answer. This is what most of the others play.` : 'This is what most people at their level play instead.' }, { k: 'luck', t: 'If they miss it', v }); this.W.sort((a, b) => 'best good you luck bad'.indexOf(a.k) - 'best good you luck bad'.indexOf(b.k)); if (this.K[this.k][0] === 'ways' && this.way === null) this.show();
  }
  /** what is shown of it: the best, one or two more, what was played, and the worst trap */
  list() { const W = this.W; if (!W) return null; const g = W.filter(w => w.k === 'good').slice(0, 1), b = W.filter(w => w.k === 'bad').sort((x, y) => x.v - y.v).slice(0, 1); return W.filter(w => !/good|bad/.test(w.k) || g.includes(w) || b.includes(w)); }
  say(o) { return this.st.say({ instant: false, ...o }); }
  step(d) { const k = this.k + d; if (!this.c || k < 0) return; if (k >= this.K.length) return this.nav('mistakes'); this.k = k; this.way = null; this.show(); snd('tab'); }
  nextText() { const a = this.K[this.k][0], b = this.K[this.k + 1]; return !b ? 'Done' : a === 'before' ? 'What I played' : a === 'played' ? 'What it gave your opponent' : a === 'gift' ? 'How your opponent won' : b[0] === 'ways' ? 'The other ways' : b[0] === 'you' ? 'My turn' : 'Next'; }
  tools() { this.st.tools([['cb', 'chevron-left', 'Back', this.k > 0], ['cn', 'chevron-right', this.nextText(), true, 'p']], { cb: () => this.step(-1), cn: () => this.step(1), way: x => this.play(+x), all: () => this.show(), own: () => this.free(), stop: x => { const q = this.K.findIndex(z => z[0] === 'stop' && z[1].j === +x); if (q >= 0) { this.k = q; this.way = null; this.show(); } }, fight: () => this.fight(), less: x => this.nav('lesson', { id: x }), pz: x => this.nav('puzzle', { mode: 'theme', theme: x, n: 8 }), crit: x => this.nav('crit', { id: x }), see: () => this.nav('review', { game: this.c.g, at: this.c.i }) }); }
  /** both sides: whose match it is right now */
  meter(v) {
    const was = this.v; this.v = v; const box = $('.ctm9', this.st.extra), h = `<div class="ctm9"><span><small>You</small><b>${pct(v)}%</b></span><i style="--v:${pct(v)}%"><u></u></i><span><small>${esc(whoIs(this.c.g) === 'chess.com' ? 'Your opponent' : whoIs(this.c.g))}</small><b>${100 - pct(v)}%</b></span></div>`; if (!box) { this.st.low.innerHTML = ''; this.st.extra.innerHTML = h + '<div class="ctw9"></div>'; } else { $('i', box).style.setProperty('--v', `${pct(v)}%`); const B = $$('b', box), a = was === null ? v : was, t0 = performance.now(), id = this.mt = (this.mt || 0) + 1, f = t => { const k = calm() ? 1 : Math.min(1, (t - t0) / 700), q = a + (v - a) * (1 - (1 - k) ** 3); if (id !== this.mt || !box.isConnected) return; B[0].textContent = `${pct(q)}%`; B[1].textContent = `${100 - pct(q)}%`; if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); } this.st.ev && this.st.ev.style.setProperty('--v', `${Math.max(3, Math.min(97, this.c.g.me === 'w' ? v * 100 : 100 - v * 100))}%`);
  }
  under(h) { const b = $('.ctw9', this.st.extra); if (b && b.innerHTML !== h) b.innerHTML = h; }
  /** the way from the move to the end, as a line with stops */
  trail(j) { const L = this.K.filter(x => x[0] === 'stop').map(x => x[1]); return `<div class="cts9" style="--n:${L.length + 1}"><span class="on x">${icon('circle-alert')}<small>Move ${this.c.no}</small></span>${L.map(x => `<button data-do="stop" data-x="${x.j}" class="${x.j <= j ? 'on' : ''}${x.j === j ? ' now' : ''}" aria-label="${esc(x.t)}">${icon(x.ic)}<small>Move ${this.c.S.no(Math.max(0, x.j - 1))}</small></button>`).join('')}</div>`; }
  put(j, o = {}) { const S = this.c.S, m = j ? S.mv[j - 1] : null; this.b.set(S.pos[j], { last: m ? [m.from, m.to] : null, quiet: true, arrows: [], ...o }); this.at = j; }
  /** the real match goes on from where the board stands, quickly */
  async film(j, id) { const S = this.c.S; if (j - this.at > 24 || calm()) { this.put(j); return true; } const ms = j - this.at > 12 ? 150 : j - this.at > 6 ? 240 : 420; while (this.at < j) { const m = S.mv[this.at]; this.b.set(S.pos[this.at + 1], { move: m, arrows: [], quiet: this.at + 1 < j }); this.at++; await wait(ms); if (id !== this.run) return false; } return true; }
  async show() {
    const id = ++this.run, c = this.c, S = c.S, [k, x] = this.K[this.k], foe9 = whoIs(c.g) === 'chess.com' ? 'them' : whoIs(c.g); if (this.xpl) return; this.b.enable(null); this.b.marks({ arrows: [], lit: [] }); this.b.badge = null; this.st.root.dataset.ct = k; this.tools();
    if (k === 'before') { this.put(c.i); this.meter(c.a); this.under(this.trail(-1)); return void this.say({ mood: 'point', head: `Move ${c.no}. It is your turn.`, text: `${c.a >= .65 ? 'You were winning here.' : c.a >= .45 ? 'Everything was still open here.' : 'You were a bit behind here, but it was not lost.'} ${c.clock ? 'The next move was your most expensive one, even if the clock ended the match.' : c.draw ? 'The next move cost you the win.' : 'The next move decided the match.'}` }); }
    if (k === 'played') { const ready = this.at === c.i; if (!ready) this.put(c.i); await wait(calm() ? 0 : 350); if (id !== this.run) return; this.b.set(S.pos[c.i + 1], { move: c.m, slow: true }); this.at = c.i + 1; this.meter(c.z); this.under(this.trail(-1)); this.b.badge = { sq: c.m.to, c: c.s.c }; this.b.paint(); const t = c.s.why ? esc(noArrow(c.s.why.text)) : 'It made your position worse.'; snd(c.s.c === 'blunder' ? 'blunder' : 'bad'); return void this.say({ mood: 'shock', badge: c.s.c, head: `${esc(headline(c.p, c.m, S.me))}.`, text: `${t} <b>That one move cost you ${pct(c.a) - pct(c.z)} of 100.</b>` }); }
    if (k === 'gift') return this.gift(id, foe9);
    if (k === 'stop') { const back = x.j < this.at || this.at < c.i + 1; if (back) this.put(c.i + 1); this.under(this.trail(x.j)); this.say({ mood: x.end ? 'sad' : x.ic === 'undo-2' ? 'sus' : 'talk', head: esc(x.t), text: esc(x.x), instant: true }); const fine = await this.film(x.j, id); if (!fine) return; this.meter(x.end && !c.draw && S.pos[S.n].inCheck() && !S.pos[S.n].moves().length ? 0 : S.P[x.j]); if (x.end) { await wait(calm() ? 0 : 500); if (id !== this.run) return; if (!c.draw) stampOn(this.b, 'LOST'); this.say({ mood: 'sad', head: esc(x.t), text: `${esc(x.x)} ${this.chain()}`, instant: true }); } return; }
    if (k === 'ways') return this.ways();
    if (k === 'you') return this.mine();
    return this.keep();
  }
  /** the whole story in one sentence */
  chain() { const c = this.c; return c.clock ? '' : `<b>It started on move ${c.no}.</b>`; }
  /** what the move was worth for the other side */
  async gift(id, foe9) {
    const c = this.c, S = c.S, P = c.p, Q = S.pos[c.i + 1], op = S.op, line = (c.s.reply || []), T = walk(Q, line, Math.max(1, Math.min(6, reach(P, [c.m.uci, ...line], 7)))), end = T.length ? T[T.length - 1].next : Q, full = settle(P, [c.m.uci, ...line]).end, w = swing(P, full, op), mate = T.some(t => t.next.inCheck() && !t.next.moves().length && t.pos.turn === op), won = swingText(w), X = S.trade(c.i), nx = S.S[c.i + 1], saw = nx && nx.uci === line[0], up = S.P[c.i + 2] === undefined ? c.z : S.P[c.i + 2];
    this.put(c.i + 1); this.meter(c.z); this.under(this.trail(-1)); const a = 100 - pct(c.a), z = 100 - pct(c.z), they = foe9 === 'them' ? 'they' : foe9;
    const t = `${mate ? 'It lets your opponent force checkmate.' : w.net >= .9 && won ? `With the right answer it wins ${won} for your opponent.` : X.d <= -1 && Object.keys(X.mine).length ? `It cost you ${S.words(X.mine)}${Object.keys(X.theirs).length ? ` for ${S.words(X.theirs)}` : ''}.` : 'Nothing is taken at once. But your best chance is gone, and now it is your opponent\'s turn.'} Their chances went from ${a}% to <b>${z}%</b>. ${!nx ? '' : saw ? `And ${they} saw it.` : up <= c.a - .1 ? `In the match ${they} played something else, and that was strong enough, too.` : `In the match ${they} didn't find it.`}`;
    this.say({ mood: 'think', head: z >= 80 ? 'For them it was a present' : 'For them it was a big step', text: t }); await wait(calm() ? 300 : 1300); for (const s of T) { if (id !== this.run) return; this.b.marks({ arrows: [[s.m.from, s.m.to, s.pos.turn === op ? 'red' : 'green']] }); await wait(calm() ? 500 : 900); if (id !== this.run) return; this.b.set(s.next, { move: s.m, arrows: [], slow: true }); await wait(calm() ? 400 : 700); } if (id === this.run) this.at = -1; void end;
  }
  /** all the ways at once, the good ones and the bad ones */
  ways() {
    const c = this.c, W = this.list(); this.put(c.i); this.meter(c.a); if (!W) { this.under('<div class="ctr9 wt"><span class="spin"></span></div>'); return void this.say({ mood: 'think', head: 'Let me look at the other ways…', text: '', instant: true }); }
    const best = W.find(w => w.k === 'best'), n = this.W.filter(w => /best|good/.test(w.k)).length, h = `<div class="ctr9">${W.map((w, q) => `<button data-do="way" data-x="${q}" class="w-${w.k}">${pieceImg(c.p.find(w.uci).piece, 'pi')}<span><b>${esc(w.t)}</b><small>${w.p ? (w.p < .06 ? 'Rare at your level' : `${ten(w.p)} of 10 at your level`) : w.k === 'luck' ? 'A wrong answer' : esc(headline(c.p, c.p.find(w.uci), c.S.me))}</small></span><i style="--v:${pct(w.v)}%"><u></u></i><em>${pct(w.v)}%</em></button>`).join('')}<button class="ow" data-do="own">${icon('hand')}<span><b>Try any move yourself</b></span></button></div>`; this.under(h); this.b.marks({ arrows: W.filter(w => w.k !== 'luck').map(w => { const m = c.p.find(w.uci); return [m.from, m.to, w.k === 'you' || w.k === 'bad' ? 'red' : w.k === 'best' ? 'green' : 'gold']; }) });
    this.say({ mood: 'point', head: 'The other ways', text: `${best ? `The best move keeps you at ${pct(best.v)}%. ` : ''}${n > 1 ? `There were ${['', 'one', 'two', 'three', 'four'][n] || n} good moves. ` : n === 1 ? 'There was only this one good move. ' : ''}Tap one, and I play it.`, instant: true });
  }
  async play(q) {
    const id = ++this.run, c = this.c, w = (this.list() || [])[q]; if (!w) return; this.way = q; this.b.marks({ arrows: [], lit: [] }); this.put(c.i); $$('.ctr9 button', this.st.extra).forEach((b, i) => b.classList.toggle('now', i === q)); const P = c.p, n = Math.max(2, Math.min(7, reach(P, w.line, 7) + 1)), T = walk(P, w.line, n); this.meter(c.a);
    this.say({ mood: w.k === 'you' || w.k === 'bad' ? 'sus' : w.k === 'luck' ? 'shock' : 'happy', head: esc(w.t), text: esc(noArrow(w.text || '')), instant: true }); await wait(calm() ? 700 : 1500); for (const s of T) { if (id !== this.run) return; this.b.marks({ arrows: [[s.m.from, s.m.to, s.pos.turn === c.S.me ? 'green' : 'red']] }); await wait(800); if (id !== this.run) return; this.b.set(s.next, { move: s.m, arrows: [], slow: true }); if (s === T[0] || (w.alt && s === T[1])) this.meter(s === T[0] && w.alt ? c.z : w.v); await wait(900); }
    if (id !== this.run) return; this.at = -1; this.say({ mood: 'talk', head: esc(w.t), text: `${esc(caption(T[T.length - 1], c.S.me))} <b>${esc(outcome(P, w.line, null, c.S.me))} You are at ${pct(w.v)}%.</b>`, instant: true });
  }
  /** any move, with everything the free board can do */
  free() { const c = this.c; this.run++; this.put(c.i); const last = c.i ? c.S.mv[c.i - 1] : null; this.st.extra.hidden = true; this.xpl = new Roads(this.st, { game: this, me: c.S.me, lvl: state.elo || 600, path: [{ pos: c.p }], get: part => scenarios(c.p, c.S.pos.slice(0, c.i + 1), { me: c.S.me, last, part }), onExit: () => { this.xpl = null; if (!this.on) return; this.st.extra.hidden = false; this.v = null; this.st.extra.innerHTML = ''; this.st.head({ ic: 'rotate-ccw', col: '#ff8ac0', title: 'The critical move', sub: esc(`Against ${who(c.g)}, ${day(c.g)}`) }); this.show(); } }); this.xpl.back9 = 'Back to the lesson'; this.xpl.buttons(); }
  /** the same position once more: they find a better move */
  mine() { const c = this.c; this.put(c.i); this.meter(c.a); this.under(this.trail(-1)); this.fails = 0; this.b.enable(c.S.me); this.say({ mood: 'happy', head: 'Your turn again', text: 'The same position. Play a better move this time.' }); }
  async tried(m) {
    if (!this.c || this.xpl || this.K[this.k][0] !== 'you') return; const id = ++this.run, c = this.c, P = c.p, Q = P.play(m); this.b.enable(null); this.b.set(Q, { move: m, arrows: [] }); if (m.uci === c.m.uci) { await wait(500); if (id !== this.run) return; return this.again(id, 'That is the same move.', 'This is exactly what you played back then. Something else.'); }
    this.say({ mood: 'think', head: 'Hmm, let me see…', text: '', instant: true }); const good = (this.W || []).find(w => w.uci === m.uci && !w.alt), [a, b] = good ? [null, null] : await Promise.all([engine().look(P.fen(), { depth: 14, time: 900, multipv: 1, prio: 5, tag: 'crit' }), Q.moves().length ? engine().look(Q.fen(), { depth: 14, time: 900, multipv: 1, prio: 5, tag: 'crit' }) : null]); if (id !== this.run) return;
    const E = this.W && this.W.find(w => w.k === 'best') ? this.W.find(w => w.k === 'best').v : a ? win(a.lines[0]) : c.a, v = good ? good.v : !Q.moves().length ? (Q.inCheck() ? 1 : .5) : b ? 1 - win(b.lines[0]) : 0, top = E - v <= .02, fine = E - v <= .08; this.meter(v);
    if (fine) { this.solved = true; wave(this.b, m.to, '#9fe8b0'); this.b.badge = { sq: m.to, c: top ? 'best' : 'good' }; this.b.paint(); snd('great'); if (!done(c.id)) { state.crt[c.id] = Date.now(); save(); xp(10, 'game'); } return void this.say({ mood: 'hype', badge: top ? 'best' : 'good', head: top ? 'That is the move!' : 'That works, too!', text: `${good && good.text ? esc(noArrow(good.text)) : ''} You would be at ${pct(v)}% now, and not at ${pct(c.z)}%.`, loud: true }); }
    const r = b && b.lines[0] && Q.find(b.lines[0].uci); if (r) this.b.marks({ arrows: [[r.from, r.to, 'red']] }); snd('bad'); await wait(900); if (id !== this.run) return; this.again(id, 'Not this one.', `${r ? `They answer like this, and you` : 'You'} are at ${pct(v)}%.`);
  }
  async again(id, head, text) { const c = this.c, best = this.W && this.W.find(w => w.k === 'best'), m = best && c.p.find(best.uci); this.fails++; this.say({ mood: 'sus', head, text: `${text}${m && this.fails === 2 ? ' Look at the piece that is lit up.' : m && this.fails > 2 ? ' The green arrow shows it.' : ' Try again.'}`, instant: true }); await wait(calm() ? 900 : 1700); if (id !== this.run) return; this.put(c.i); this.meter(c.a); if (m && this.fails === 2) this.b.marks({ lit: [m.from] }); else if (m && this.fails > 2) this.b.marks({ arrows: [[m.from, m.to, 'green']] }); this.b.enable(c.S.me); }
  /** what to take along, and where to go from here */
  keep() {
    const c = this.c, k = c.s.why && SKILLS[c.s.why.skill] ? c.s.why.skill : null, K = k ? SKILLS[k] : null, L = crits(), open = L.filter(x => !done(x.id) && x.id !== c.id), same = k ? L.filter(x => x.s.why && x.s.why.skill === k).length : 0, nx = open[open.length - 1]; this.put(c.i + 1); this.b.badge = { sq: c.m.to, c: c.s.c }; this.b.paint(); this.meter(c.z);
    this.under(`<div class="ctr9 ctz9"><button data-do="fight">${icon('swords')}<span><b>Play it again from here</b><small>The same position, before your mistake</small></span></button>${K ? `<button data-do="less" data-x="${lesNow(K.lesson)}">${icon('graduation-cap')}<span><b>The lesson for it</b><small>${esc(K.name)}</small></span></button><button data-do="pz" data-x="${K.themes[0]}">${icon('puzzle')}<span><b>Eight puzzles of this kind</b></span></button>` : ''}${nx ? `<button data-do="crit" data-x="${esc(nx.id)}">${icon('rotate-ccw')}<span><b>The next critical move</b><small>${esc(nx.why)}</small></span></button>` : ''}</div>`);
    this.say({ mood: 'thumb', head: 'Take this with you', text: `${K ? `<b>${esc(K.tip)}</b>` : '<b>Before every move, ask what your opponent wants to do next.</b>'}${same > 1 ? ` This kind of mistake decided ${same} of your ${L.length} lost or drawn matches.` : ''}` });
  }
  fight() { const c = this.c, b = botById(c.g.bot); this.nav('game', { bot: b && !b.secret ? b.id : foe().id, me: c.g.me, clock: null, coach: true, fun: 'free', leave: 'mistakes', start: { fen: c.p.fen(), name: 'your critical move' } }); }
}
