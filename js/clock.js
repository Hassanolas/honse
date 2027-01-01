// Beat the clock: for everybody who loses more games to the clock than to the other side. Four parts: fast or slow, seconds per move, one minute left, and where the time went.
import { $, el, esc, icon, wait, clicks, calm } from './ui.js';
import { Pos, other } from './chess.js';
import { Stage } from './stage.js';
import { state, save, xp, getGame } from './store.js';
import { play as snd } from './sound.js';
import { confetti, burst } from './fx.js';
import { engine } from './brain.js';
import { win } from './engine.js';
import { facts } from './coach.js';
import { YOU } from './you.js';
import { roadDone } from './road.js';
import { END } from '../data/starts.js';
import { fresh } from './said.js';
import { Story } from './rewatch.js';
import { stuck } from './pzdata.js';

const M = () => (state.clk = state.clk || {}), shuffle = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
let DATA = null; const data = () => (DATA = DATA || fetch('data/clock.json').then(r => r.json()).catch(e => { DATA = null; throw e; }));
/** how many seconds there are, level by level */
export const FAST = [7, 6, 5, 4, 3], TEN = [20, 15, 12, 10, 8, 7, 6, 5];
/** won positions against the clock: [what stands there, seconds, positions] */
export const LAST_MIN = [['Two rooks', 90, ['8/8/4k3/8/8/3K4/8/R6R w - - 0 1', '8/3k4/8/8/8/8/1K6/R5R1 w - - 0 1']], ['King and queen', 90, ['8/8/3k4/8/8/8/3QK3/8 w - - 0 1', '8/8/8/4k3/8/8/8/KQ6 w - - 0 1']], ['Much more than they have', 120, END.filter(x => x[1] >= 500).map(x => x[0])], ['Two rooks, hurry', 50, ['8/8/3k4/8/8/8/4K3/R6R w - - 0 1']], ['King and queen, hurry', 55, ['8/8/4k3/8/8/8/3QK3/8 w - - 0 1', '7K/8/8/3k4/8/8/8/Q7 w - - 0 1']], ['Much more, and a minute', 60, END.filter(x => x[1] >= 500).map(x => x[0])]];

// ---------- a plan for the clock
const PLAN = [[0, 1], [10, .8], [20, .55], [30, .3], [40, .15], [60, .05]];
/** how much should be left after n moves, as a part of the whole */
export function planAt(n) { for (let i = 1; i < PLAN.length; i++) if (n <= PLAN[i][0]) { const [a, x] = PLAN[i - 1], [b, y] = PLAN[i]; return x + (y - x) * (n - a) / (b - a); } return .05; }
/** one small line next to the clock: seconds behind or ahead of the plan. '' when there is nothing to say */
export function onPlan(left, base, moves) { if (!base || base < 120 || moves < 4 || state.set.tpl === false) return ''; const d = Math.round(left - base * planAt(moves)), t = Math.abs(d), s = t > 59 ? `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` : `${t} s`; return d < -base * .03 ? `<small class="pln late">${s} behind</small>` : d > base * .03 ? `<small class="pln">${s} ahead</small>` : '<small class="pln">on time</small>'; }
/** he won one of the last-minute games */
export function minuteWon(lv) { const m = M(); m.last = Math.max(m.last || 0, lv + 1); save(); }

// ---------- where the time goes, from all games that have a clock
const PARTS = [[0, 5, '1 to 5'], [5, 10, '6 to 10'], [10, 20, '11 to 20'], [20, 30, '21 to 30'], [30, 99, 'after 30']];
export function times() {
  const own = (YOU && YOU.games) || [], had = new Set(own.map(g => g.date)), G = [...own, ...state.games.filter(g => g.bot === 'chesscom' && !had.has(g.date)).slice(-30).map(g => getGame(g.id)).filter(Boolean)].filter(g => g.moves && g.moves.length > 8 && g.moves[0].clk !== undefined && !/\//.test(g.tc || '/')), S = { n: 0, lost: 0, me: [], op: [], big: 0, all: 0, cnt: 0 }; for (const g of G) {
    const [b, i] = g.tc.split('+').map(Number), inc = i || 0, last = { w: b, b }; if (!(b >= 60)) continue; S.n++; if (g.res === 'timeout') S.lost++; g.moves.forEach((m, k) => { const c = k % 2 ? 'b' : 'w', n = k >> 1, s = Math.max(0, last[c] + inc - m.clk); last[c] = m.clk; if (b < 300) return; const mine = c === g.me; (mine ? S.me : S.op).push([n, s]); if (mine) { S.all += s; S.cnt++; if (s > 30) S.big += s; } });
  } if (S.n < 3 || S.me.length < 40) return null; const avg = (L, a, b) => { const x = L.filter(q => q[0] >= a && q[0] < b); return x.length ? x.reduce((s, q) => s + q[1], 0) / x.length : 0; }; S.part = PARTS.map(([a, b, t]) => [t, avg(S.me, a, b), avg(S.op, a, b)]); S.a = avg(S.me, 0, 999); S.b = avg(S.op, 0, 999); S.share = S.all ? S.big / S.all : 0; return S;
}
/** does he need this? */
export const needsClock = () => { const t = times(); return !!t && (t.lost / t.n > .12 || t.a > t.b * 1.35); };

export function clock(host, o, nav) { return o.m === 'fast' ? new Fast(host, o, nav) : o.m === 'ten' ? new Ten(host, o, nav) : o.m === 'own' ? new Own(host, o, nav) : page(host, nav); }

function page(host, nav) {
  const qk = quick().length, m = M(), T = times(), top = T ? Math.max(...T.part.flatMap(p => [p[1], p[2]])) : 1, worst = T && [...T.part].sort((a, b) => (b[1] - b[2]) - (a[1] - a[2]))[0], f = Math.min(FAST.length - 1, m.fast || 0), t = Math.min(TEN.length - 1, m.ten || 0), l = Math.min(LAST_MIN.length - 1, m.last || 0), s1 = x => `${x < 9.5 ? x.toFixed(1).replace('.0', '') : Math.round(x)} s`;
  const card = (k, ic, col, h, p, lv, of) => `<button class="lstg ckc" data-do="go" data-x="${k}"><span class="sy" style="background:${col}">${icon(ic)}</span><span><b>${h}</b><small>${p}</small><i class="ckl" aria-label="Level ${lv + 1} of ${of}">${Array.from({ length: of }, (_, i) => `<u class="${i < lv ? 'ok' : i === lv ? 'nw' : ''}"></u>`).join('')}</i></span>${icon('chevron-right')}</button>`;
  host.innerHTML = `<div class="page slim ckp"><header class="pt"><span class="sy" style="background:#5fb7e8">${icon('timer')}</span><div><h1>Beat the clock</h1><p>${T && T.lost ? `${T.lost} of your last ${T.n} games were lost on time. That can be trained.` : 'Think when it matters, play when it doesn\'t.'}</p></div></header>
    ${card('fast', 'zap', '#ffc94d', 'Fast or slow?', `A position for ${FAST[f]} seconds: just play, or stop and think?`, f, FAST.length)}${card('ten', 'hourglass', '#8fca57', `${TEN[t]} seconds a move`, 'Ten positions in a row. A healthy move before the time is up.', t, TEN.length)}${qk ? `<button class="lstg ckc" data-do="go" data-x="own"><span class="sy" style="background:#b98cff">${icon('hand')}</span><span><b>Your own clock</b><small>Mistakes that were too quick, or came after a long think. Now in a fixed order: checks, captures, threats.</small></span>${icon('chevron-right')}</button>` : ''}${card('last', 'flag', '#ff8a5c', 'One minute left', `You are winning, but the clock is nearly empty. Next: ${LAST_MIN[l][0].toLowerCase()}, ${LAST_MIN[l][1]} seconds.`, l, LAST_MIN.length)}
    ${T ? `<section class="sec cky"><h2 class="tpc"><span class="sy" style="background:#b79cf2">${icon('chart-no-axes-column-increasing')}</span>Where your time goes</h2><p class="ckw">${/^after/.test(worst[0]) ? 'After move 30' : `Between moves ${worst[0].replace(' to ', ' and ')}`} you need <b>${s1(worst[1])}</b> for a move, the others need <b>${s1(worst[2])}</b>. ${T.share > .25 ? `And your longest thoughts, the ones over half a minute, eat <b>${Math.round(T.share * 100)}%</b> of all your time.` : ''}</p>
      <div class="ckg" role="table" aria-label="Seconds per move, you and the others"><p class="ckk"><span class="cme"></span>You <span class="cot"></span>The others</p>${T.part.filter(p => p[1]).map(p => `<div role="row"><b role="rowheader">Moves ${p[0]}</b><span role="cell" class="cme" title="You: ${s1(p[1])}"><i style="width:${(100 * p[1] / top).toFixed(1)}%"></i><em>${s1(p[1])}</em></span><span role="cell" class="cot" title="The others: ${s1(p[2])}"><i style="width:${(100 * p[2] / top).toFixed(1)}%"></i><em>${s1(p[2])}</em></span></div>`).join('')}</div></section>` : ''}
    <section class="sec"><h2 class="tpc"><span class="sy" style="background:#39c5bb">${icon('map')}</span>A plan for ten minutes</h2><div class="ckt">${[[10, '8:00'], [20, '5:30'], [30, '3:00'], [40, '1:30']].map(([a, b]) => `<div><small>after move ${a}</small><b>${b}</b></div>`).join('')}</div><p class="note">In a match with a clock you see next to it if you are behind this plan. You can switch that off in Settings, under Board.</p></section>
    <section class="sec"><h2 class="tpc"><span class="sy" style="background:#ff8ac0">${icon('circle-question-mark')}</span>Three questions, five seconds</h2><ol class="ckq"><li><b>Is something of mine attacked?</b></li><li><b>Can I take something, or give a check that wins something?</b></li><li><b>No, twice? Then just play.</b> Bring out a piece, or make your worst piece better.</li></ol></section></div>`;
  clicks(host, { go: k => { if (k === 'last') return nav('game', lastGame(l)); nav('clock', { m: k }); } }); data().catch(() => 0); return {};
}
/** a won position, and hardly any time */
export function lastGame(l) { const [n, sec, L] = LAST_MIN[l], fen = L[Math.floor(Math.random() * L.length)], e = state.elo || 400, me = fen.split(' ')[1]; return { bot: e < 500 ? 'dot' : e < 800 ? 'basil' : 'nettie', me, clock: { base: sec, inc: 0 }, coach: true, fun: 'clock', ckl: l, start: { fen, name: `${n}, ${sec} seconds` } }; }

// ---------- own mistakes and the clock
/** the mistakes that took less than six seconds, and the ones after a long think, the worst first. from one match or from all of them */
export function quick(game) { const G = game ? [game] : [...((YOU && YOU.games) || []), ...state.games.slice(-25).map(g => getGame(g.id)).filter(g => g && !g.duo)], o = [], done = state.qk || {}; for (const g of G) { try { const S = new Story(g), Q = S.pace(); if (!Q) continue; for (const i of [...Q.quick, ...Q.long]) { const s = S.S[i]; if (s.bestUci && s.bestUci !== s.uci && s.pv && s.pv.length && S.P[i] > .15 && (s.loss || 0) > .07) o.push({ id: `${g.date || g.at}-${i}`, f: S.pos[i].fen(), u: s.uci, pv: s.pv, sec: Q.T[i], long: Q.T[i] >= 20, last: S.mv[i - 1] ? [S.mv[i - 1].from, S.mv[i - 1].to] : null, why: s.why, say: s.bestSay, w: s.loss - (done[`${g.date || g.at}-${i}`] || 0) * 9 }); } } catch (e) { /* this match can't be read */ } } return o.sort((a, b) => b.w - a.w); }

// ---------- what both exercises have in common
class Ex {
  constructor(host, o, nav, { ic, col, title, n }) {
    this.o = o; this.nav = nav; this.on = true; this.i = -1; this.res = []; this.n = n; this.st = new Stage(host, { strips: false, bar: false, onMove: m => this.move && this.move(m) }); this.b = this.st.board; this.b.quietCheck = true; this.st.head({ ic, col, title, sub: '', dots: [n, 0] }); $('.col', this.st.root).append(el('<div class="ckb" role="timer" aria-label="Time left"><i></i><b></b></div>')); dispatchEvent(new Event('resize'));
    this.key = e => this.keys && this.keys(e); document.addEventListener('keydown', this.key);
  }
  destroy() { this.on = false; cancelAnimationFrame(this.raf); clearTimeout(this.to); document.removeEventListener('keydown', this.key); }
  /** the bar runs empty, slowly and without blinking */
  run(sec, out) { const B = $('.ckb', this.st.root), I = $('i', B), T = $('b', B), t0 = performance.now(); this.t0 = t0; cancelAnimationFrame(this.raf); let ls = 99; const f = () => { if (!this.on) return; const l = sec - (performance.now() - t0) / 1000; I.style.transform = `scaleX(${Math.max(0, l / sec)})`; const s = Math.max(0, Math.ceil(l)); if (s !== ls) { ls = s; T.textContent = s; B.classList.toggle('low', s <= 2); if (s <= 2 && s > 0) snd('tick'); } if (l <= 0) return out(); this.raf = requestAnimationFrame(f); }; f(); }
  stop() { cancelAnimationFrame(this.raf); return (performance.now() - this.t0) / 1000; }
  put(x) { const p = new Pos(x.f); this.x = x; this.p = p; this.b.turn(p.turn === 'b'); this.b.set(p, { anim: false, quiet: true, arrows: [], lit: [] }); return p; }
  dots() { this.st.head({ dots: [this.n, this.i, this.res.map(r => (r ? 'ok' : 'no'))] }); }
  over(k, need, L, head, text) {
    const ok = this.res.filter(Boolean).length, m = M(), lv = Math.min(L.length - 1, m[k] || 0), up = ok >= need && lv < L.length - 1; if (up) m[k] = lv + 1; m[k + 'n'] = (m[k + 'n'] || 0) + 1; xp(Math.min(25, ok * 2), 'clock'); roadDone(this.o.road, ok); save(); this.b.enable(null); this.i = this.n; this.dots(); $('.ckb', this.st.root).hidden = true; if (ok >= need) { confetti(70); snd('win'); } else snd('good');
    this.st.say({ mood: ok >= need ? 'hype' : 'talk', loud: true, head: `${ok} of ${this.n}!`, text: `${head(ok, up, L[lv], L[lv + 1])}${text ? ' ' + text : ''}` }); this.st.controls(`<div class="act4 two"><button class="b" data-do="all">${icon('timer')}All exercises</button><button class="b p" data-do="again">${icon(up ? 'arrow-right' : 'rotate-ccw')}${up ? `Now with ${L[lv + 1]} seconds` : 'Once more'}</button></div>`, { all: () => this.nav(this.o.road ? 'path' : 'clock'), again: () => this.nav('clock', { m: k }) });
  }
}

class Own extends Ex {
  constructor(host, o, nav) {
    const L = quick(o.game).slice(0, 8); super(host, o, nav, { ic: 'hand', col: '#b98cff', title: 'Your own clock', n: L.length }); this.L = L; this.sec = 10; if (!L.length) { this.st.say({ mood: 'happy', head: 'Nothing here!', text: 'No mistake of yours was too quick, and none came after a long think.' }); return; } this.put(L[0]);
    this.st.say({ mood: 'happy', loud: true, head: 'Your own matches.', text: `${L.some(x => x.long) ? 'You thought for a long time, and it still went wrong. So now we look in a fixed order: checks, captures, threats.' : `Played in a few seconds. This time the pieces are locked for ${this.sec} seconds. Only look.`}` }); this.st.controls(`<button class="b p big wide" data-do="go">${icon('play')}Start</button>`, { go: () => this.next(), next: () => this.next() });
  }
  /** the fixed order: what gives check, what can be taken, what they want. everything the board really has, and no more */
  order(k) {
    const p = this.p, me = p.turn, B = $('.ckb', this.st.root); B.hidden = true; const M = p.moves(), A = k === 0 ? M.filter(m => p.play(m).inCheck()).map(m => [m.from, m.to, 'gold']) : k === 1 ? M.filter(m => m.cap).map(m => [m.from, m.to, 'green']) : (() => { const q = p.pass(); return p.inCheck() ? [] : q.moves().filter(m => m.cap && q.seeMove(m) > 0).map(m => [m.from, m.to, 'red']); })(), n = A.length, T = [[n ? `${n} ${n === 1 ? 'check' : 'checks'}.` : 'No check.', n ? 'Where can the king go after each one?' : 'Good. Then the next question.'], [n ? `${n} ${n === 1 ? 'capture' : 'captures'}.` : 'Nothing to take.', n ? 'What do they take back? Count both sides.' : 'Good. Then the last question.'], [n ? `They want to take something.` : 'They threaten nothing.', n ? 'Move it, protect it, or do something bigger.' : 'So you have time for your own plan.']][k];
    this.b.marks({ arrows: A.slice(0, 9), lit: [] }); snd('tick'); this.st.say({ mood: ['point', 'think', 'sus'][k], head: T[0], text: T[1], instant: true }); this.st.controls(`<div class="act4 two"><button class="b" data-do="back9"${k ? '' : ' disabled'}>${icon('arrow-left')}Back</button><button class="b p" data-do="fwd9">${['Captures', 'Their threats', 'Now I play'][k]}${icon('arrow-right')}</button></div>`, { back9: () => this.order(k - 1), fwd9: () => (k < 2 ? this.order(k + 1) : this.free9()) });
  }
  free9() { this.b.marks({ arrows: [], lit: [] }); this.live = true; this.b.enable(this.p.turn); this.st.controls(`<button class="b" data-do="see9">${icon('eye')}Look once more</button>`, { see9: () => { if (!this.live) return; this.live = false; this.b.enable(null); this.order(0); } }); this.st.say({ mood: 'point', head: 'Now you.', text: 'Is one of those checks or captures really good? If not, make your worst piece better.', instant: true }); }
  put(x) { const p = super.put(x); if (x.last) this.b.set(p, { anim: false, quiet: true, last: x.last, arrows: [], lit: [] }); return p; }
  next() {
    if (!this.on) return; if (++this.i >= this.n) { const ok = this.res.filter(Boolean).length; xp(Math.min(25, ok * 3), 'clock'); save(); this.b.enable(null); this.i = this.n; this.dots(); $('.ckb', this.st.root).hidden = true; if (ok * 3 >= this.n * 2) confetti(70); snd(ok ? 'win' : 'good'); this.st.say({ mood: ok * 2 >= this.n ? 'hype' : 'talk', loud: true, head: `${ok} of ${this.n}!`, text: ok * 2 >= this.n ? 'You can see these. Checks, captures, threats. Always in that order.' : 'Those are hard even with time. They come back in your mistakes until they stick.' }); const g = this.o.game; return this.st.controls(`<div class="act4 two"><button class="b" data-do="all">${icon(g ? 'arrow-left' : 'timer')}${g ? 'Back to the match' : 'All exercises'}</button><button class="b p" data-do="again">${icon('rotate-ccw')}Once more</button></div>`, { all: () => (g ? this.nav('review', { game: g }) : this.nav('clock')), again: () => this.nav('clock', this.o) }); }
    this.dots(); const x = this.L[this.i], p = this.put(x), i = this.i; this.live = false; if (x.long) return this.order(0); $('.ckb', this.st.root).hidden = false; this.st.controls(''); this.st.say({ mood: 'think', head: `${x.sec < 1.5 ? 'One second' : `${Math.round(x.sec)} seconds`}, back then.`, text: 'What do they attack? What can you take? Is there a check?', instant: true }); this.run(this.sec, () => { if (!this.on || this.i !== i) return; this.stop(); this.live = true; this.b.enable(p.turn); snd('good'); this.st.say({ mood: 'point', head: 'Now.', text: 'Take as long as you like.', instant: true }); });
  }
  move(m) { if (this.live) this.done(m); }
  async done(m) {
    this.live = false; this.b.enable(null); const x = this.x, p = this.p, i = this.i, q = p.play(m), mate = !q.moves().length && q.inCheck(); this.b.set(q, { move: m }); let ok = mate || m.uci === x.pv[0]; if (!ok && m.uci !== x.u && q.moves().length) { const [a, b] = await Promise.all([engine().look(p.fen(), { depth: 13, multipv: 1, prio: 6 }), engine().look(q.fen(), { depth: 13, multipv: 1, prio: 6 })]); if (!this.on || this.i !== i) return; ok = !!(a && b && a.lines[0] && b.lines[0]) && win(a.lines[0]) - (1 - win(b.lines[0])) < .06; }
    this.res[i] = ok; this.dots(); snd(ok ? 'good' : 'bad'); stuck(x.id, ok); if (ok) { (state.qk = state.qk || {})[x.id] = 1; (state.mineDone = state.mineDone || {})[x.id] = Date.now(); } save(); this.b.judge(m.to, ok ? 'best' : 'mistake', { big: false }); const B = p.find(x.pv[0]), f = B && facts(p, B, { pv: x.pv, me: p.turn })[0]; if (!ok) { await wait(900); if (!this.on || this.i !== i) return; this.b.set(p, { anim: false, quiet: true }); if (B) this.b.marks({ arrows: [[B.from, B.to, 'green']] }); }
    this.st.say({ mood: ok ? 'hype' : 'oops', badge: ok ? 'best' : undefined, loud: true, head: ok ? fresh(['There it is.', 'You see it, when you look.', 'That was all.', 'Yes. That one.']) : m.uci === x.u ? 'The same one again!' : 'Not that one.', text: esc(ok ? (x.say && x.say.text) || (f && f.text) || '' : `The green arrow was better. ${(x.say && x.say.text) || (f && f.text) || ''}`) }); this.st.controls(`<button class="b p big wide" data-do="next">${i + 1 < this.n ? 'Next' : 'How did I do?'}${icon('arrow-right')}</button>`, { next: () => this.next() });
  }
}

// ---------- fast or slow?
class Fast extends Ex {
  constructor(host, o, nav) {
    super(host, o, nav, { ic: 'zap', col: '#ffc94d', title: 'Fast or slow?', n: 12 }); this.sec = FAST[Math.min(FAST.length - 1, M().fast || 0)]; this.st.say({ mood: 'happy', loud: true, head: 'Fast or slow?', text: 'You see a position for a few seconds. Can you just play here, or do you have to stop and think? Look at what can be taken.' });
    this.st.controls(`<button class="b p big wide" data-do="go">${icon('play')}Start, ${this.sec} seconds each</button>`, { go: () => this.start(), fast: () => this.say(0), slow: () => this.say(1), next: () => this.next() }); this.keys = e => { if (this.live && e.key === 'ArrowLeft') this.say(0); if (this.live && e.key === 'ArrowRight') this.say(1); if (!this.live && e.key === 'Enter') { const b = $('[data-do=next]', this.st.root); if (b) b.click(); } };
    data().then(d => { if (!this.on) return; const C = shuffle(d.filter(x => !x.k)), K = shuffle(d.filter(x => x.k)); this.L = shuffle([...C.slice(0, 6), ...K.slice(0, 6)]); this.put(this.L[0]); });
  }
  async start() { if (!this.L) { await data(); await wait(30); } this.next(); }
  next() {
    if (!this.on) return; if (++this.i >= this.n) return this.over('fast', 10, FAST, (ok, up, a, b) => (up ? `You see it in ${a} seconds. Next time you get ${b}.` : ok >= 10 ? 'You know at a glance when it matters!' : 'Ten right ones, and the next level opens.'), 'Save your time for the positions where it matters.');
    this.dots(); const p = this.put(this.L[this.i]); this.live = true; this.st.say({ mood: 'think', head: p.turn === 'w' ? 'You are white.' : 'You are black.', text: '', instant: true }); this.st.controls(`<div class="act4 two"><button class="b big" data-do="fast">${icon('zap')}Just play</button><button class="b big" data-do="slow">${icon('hand')}Stop and think</button></div>`); this.run(this.sec, () => this.say(-1));
  }
  say(a) {
    if (!this.live) return; this.live = false; const t = this.stop(), x = this.x, p = this.p, ok = a === x.k; this.res[this.i] = ok; this.dots(); snd(ok ? 'good' : 'bad'); let why = ''; if (x.k) { const m = p.find(x.pv[0]), f = m && facts(p, m, { pv: x.pv, me: p.turn })[0]; if (m) this.b.marks({ arrows: [[m.from, m.to, 'green']] }); why = `One move is much better than all the others here. ${f ? f.text : ''}`; } else why = 'Nobody can win anything right now, and at least six moves are all fine. Play one and save your time.';
    this.st.say({ mood: ok ? 'happy' : a < 0 ? 'shock' : 'oops', badge: ok ? 'best' : undefined, head: ok ? fresh(x.k ? ['Right, stop here!', 'Yes! This one needs a look.', 'Good eyes! Think here.'] : ['Right, just play!', 'Yes! No need to think here.', 'Exactly. Save that time!']) : a < 0 ? 'Too late!' : x.k ? 'Stop! Look again.' : 'No need to think here.', text: esc(why), brief: ok }); this.st.controls(`<button class="b p big wide" data-do="next">${this.i + 1 < this.n ? 'Next' : 'How did I do?'}${icon('arrow-right')}</button>`); this.spent = (this.spent || 0) + t;
  }
}

// ---------- so many seconds for a move
class Ten extends Ex {
  constructor(host, o, nav) {
    super(host, o, nav, { ic: 'hourglass', col: '#8fca57', title: `${TEN[Math.min(TEN.length - 1, M().ten || 0)]} seconds`, n: 10 }); this.sec = TEN[Math.min(TEN.length - 1, M().ten || 0)]; this.st.say({ mood: 'happy', loud: true, head: `${this.sec} seconds a move.`, text: 'Ten positions, one move in each. It does not have to be the best one. It only has to be healthy, and in time.' });
    this.st.controls(`<button class="b p big wide" data-do="go">${icon('play')}Start</button>`, { go: () => this.start() }); data().then(d => { if (!this.on) return; const C = shuffle(d.filter(x => !x.k)), K = shuffle(d.filter(x => x.k)); this.L = shuffle([...C.slice(0, 7), ...K.slice(0, 3)]); this.put(this.L[0]); });
  }
  async start() { if (!this.L) { await data(); await wait(30); } this.st.controls(''); this.next(); }
  next() {
    if (!this.on) return; if (++this.i >= this.n) { const a = (this.spent || 0) / this.n; return this.over('ten', 8, TEN, (ok, up, x, y) => (up ? `That works with ${x} seconds. Now try ${y}!` : ok >= 8 ? 'That is real speed chess!' : 'Eight healthy moves in time, and the next level opens.'), `You needed ${a.toFixed(1)} seconds for a move.`); }
    this.dots(); const p = this.put(this.L[this.i]); this.live = true; this.st.say({ mood: 'neutral', head: p.turn === 'w' ? 'White to move. Go!' : 'Black to move. Go!', text: '', instant: true }); this.b.enable(p.turn); this.run(this.sec, () => this.done(null));
  }
  move(m) { if (this.live) this.done(m); }
  async done(m) {
    this.live = false; this.spent = (this.spent || 0) + Math.min(this.sec, this.stop()); this.b.enable(null); const x = this.x, p = this.p, i = this.i; let ok = false, loss = 1; if (m) { this.b.set(p.play(m), { move: m }); ok = x.ok.includes(m.uci); if (!ok) { const q = p.play(m), [a, b] = await Promise.all([engine().look(p.fen(), { depth: 10, multipv: 1, prio: 6 }), q.moves().length ? engine().look(q.fen(), { depth: 10, multipv: 1, prio: 6 }) : null]); if (!this.on || this.i !== i) return; loss = a && a.lines[0] ? win(a.lines[0]) - (b && b.lines[0] ? 1 - win(b.lines[0]) : 1) : 0; ok = loss <= .07; } }
    this.res[i] = ok; this.dots(); snd(ok ? 'good' : 'bad'); if (m) { this.b.judge(m.to, ok ? 'good' : loss > .22 ? 'blunder' : 'mistake', { big: false }); if (ok && !calm()) { const [u, v, w] = this.b.center(m.to); burst(u, v, ['#8fca57', '#fff'], 9, { kind: 'star', z: w / 8, g: .03 }); } }
    let text = ''; if (!ok) { const bm = p.find(x.pv[0]), f = bm && facts(p, bm, { pv: x.pv, me: p.turn })[0]; if (bm) { this.b.set(p, { anim: false, quiet: true }); this.b.marks({ arrows: [[bm.from, bm.to, 'green']] }); } text = `${!m ? 'The time is up. The green arrow was fine.' : x.k ? 'There was something much better, look at the green arrow.' : 'That one gives something away. The green arrow was healthy.'} ${f ? f.text : ''}`; }
    this.st.say({ mood: ok ? 'happy' : 'oops', head: ok ? fresh(['Healthy, and in time!', 'That works. Next!', 'Quick and clean!', 'Good enough is good!', 'See? No drama.']) : m ? 'Too quick!' : 'Too slow!', text: esc(text), instant: ok }); if (ok) { await wait(650); if (this.on && this.i === i) this.next(); } else { this.st.controls(`<button class="b p big wide" data-do="next">Next${icon('arrow-right')}</button>`, { go: () => this.start(), next: () => { this.st.controls(''); this.next(); } }); }
  }
}
