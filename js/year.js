// Your year: everything that happened on the board, told like a story. One big picture after the other. Nothing runs away: the next one comes when the button is pressed.
import { $, $$, el, esc, icon, clicks, wait, calm, clamp, sheet } from './ui.js';
import { state, save, getGame } from './store.js';
import { profile } from './you.js';
import { Pos, START } from './chess.js';
import { Board, mini, src } from './board.js';
import { botById } from './bots.js';
import { tally, worker, hour, hourName, part, opening, yearOf, season, spotOf, monthOf } from './yearmath.js';
import { heat, signs, months } from './charts.js';
import { YT, YR } from './yeartalk.js';
import { co, coName, coachImg, pic, stage } from './cast.js';
import { speak, hush, warm } from './voice.js';
import { play as snd } from './sound.js';
import { music } from './music.js';
import { confetti, burst, fxOn } from './fx.js';
import { moment } from './moments.js';
import { sacrifice, did, headline } from './coach.js';
import { rich, words } from './say.js';
import { yearPic, showPic } from './poster.js';
import { goalCards, pick } from './goal.js';

const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const MIN = 5; // fewer games than that are not a story yet
const num = n => n.toLocaleString('en-GB'), MANY = { p: 'pawns', n: 'horses', b: 'bishops', r: 'rooks', q: 'queen', k: 'king' }, when = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
const vs = x => { const b = botById(x.who); return `${b ? `Against ${b.name}` : 'On chess.com'}, ${when(x.t)}`; }, all = base => [...((base && base.games) || []), ...state.games.map(g => getGame(g.id)).filter(Boolean)];
/** how many games of that year are there? quick, nothing is played through */
export function countIn(base, Y = yearOf()) { const s = new Set(); for (const g of [...((base && base.games) || []), ...state.games]) { const t = g.at || g.date * 1000; if (new Date(t).getFullYear() === Y) s.add(Math.round(t / 1000)); } return s.size + (((state.yt || {})[Y] || {}).n || 0); }
/** the door on Home, in December and January */
export const yearCard = (n, always) => ((always || season()) && n >= MIN ? `<button class="yrc" data-do="go" data-x="year"><i class="yrc-r" aria-hidden="true"></i><span><b class="yrc-n">${yearOf()}</b><b>${(state.seenY || 0) === yearOf() ? 'Your year' : 'Your year is here!'}</b><small>${n} games, told like a story</small></span><em class="yrc-p">${icon('play')}</em><img src="img/hero/hype${stage() || ''}.webp" alt="" loading="lazy"></button>` : '');
/** the row in My games, all year long */
export const yearRow = n => (n >= MIN ? `<button class="yrr" data-do="year">${icon('party-popper')}<span><b>Your ${yearOf()}</b><small>Your best move, your busiest piece and more</small></span>${icon('chevron-right')}</button>` : '');

const say = k => (co() === 'rook' ? YR[k] || YT[k] : YT[k]);
/** the pages. each one: k, two colours, what is on it, what happens on it, what the coach says */
function pages(T) {
  const L = [], add = (k, bg, html, talk, run = null, o = {}) => L.push({ k, bg, html, talk, run, ...o }), big = (n, w) => `<b class="yr-n" data-n="${n}">0</b><h2>${w}</h2>`;
  add('start', '#0c5361', `<div class="yr-dg" aria-label="${T.Y}">${[...String(T.Y)].map((d, i) => `<b style="--i:${i}">${d}</b>`).join('')}</div><h1>Your year</h1><img class="yr-hero" src="img/hero/hype${stage() || ''}.webp" alt="">`, 'start', async (r, ok) => { if (calm()) return; for (let i = 0; i < 4 && ok(); i++) { await wait(i ? 170 : 430); snd(i === 3 ? 'boom' : 'land'); } if (ok()) confetti(90); }, { btn: 'Let\'s go' });
  add('games', '#ffc94d', `<div class="yr-rain" aria-hidden="true">${Array.from({ length: 12 }, (_, i) => `<img src="${src('pnbrqk'[(i * 5) % 6][i % 2 ? 'toUpperCase' : 'toLowerCase']())}" alt="" style="--x:${(i * 37 + 6) % 94}%;--d:${(i * 1.7) % 7}s;--t:${7 + (i * 3) % 5}s">`).join('')}</div><div class="yr-2"><div>${big(T.n, 'games')}<div class="yr-chips">${[['w', 'trophy', 'won'], ['d', 'minus', 'drawn'], ['l', 'graduation-cap', 'lost']].filter(x => T[x[0]]).map(([k, i, t]) => `<span>${icon(i)}<b>${T[k]}</b>${t}</span>`).join('')}${T.run > 1 ? `<span>${icon('flame')}<b>${T.run}</b>wins in a row</span>` : ''}</div><p>${num(T.mv)} moves, and all of them were yours.</p></div>${T.at.length > 3 ? `<div class="yr-wall" style="--n:${T.at.length > 24 ? 7 : T.at.length > 12 ? 5 : 4}" aria-label="How your games ended">${T.at.slice(-35).map(([t, w, f, me], i) => `<span class="${w}" style="--i:${i}" title="${when(t)}">${mini(f, { flip: me === 'b' })}</span>`).join('')}</div>` : ''}</div>`, T.n >= 15 ? 'many' : 'few');
  const [mo, mn] = monthOf(T); if (T.M.filter(m => m[0] + m[1] + m[2]).length > 1) add('months', '#2b6f8f', `<h2 class="yr-kk">Your busiest month</h2><b class="yr-w">${MON[mo]}</b><p>${mn} games. ${T.M[mo][0] ? `${T.M[mo][0]} of them won.` : ''}</p>${months(T.M)}`, 'months');
  if (T.by.n > 9) add('hop', '#7cc8ee', `${big(T.by.n, 'jumps')}<p>That is how often your horses jumped.</p><div class="yr-hop" aria-hidden="true"><i></i><img class="f" src="img/land/fence.webp" alt=""><img class="f f2" src="img/land/bush.webp" alt=""><img class="h" src="${pic('honse', 'hype')}" alt=""></div>`, 'hop');
  const [wk, wn] = worker(T); if (wn > 4) add('staff', '#7c2a45', `<h2 class="yr-kk">Employee of the year</h2><div class="yr-fr"><img src="${src(wk.toUpperCase())}" alt=""></div><h2>Your ${MANY[wk]}</h2><p>${wk === 'q' || wk === 'k' ? (wk === 'q' ? 'She' : 'He') : 'They'} took ${wn} pieces.</p><div class="yr-row">${['q', 'r', 'b', 'n', 'p', 'k'].filter(k => k !== wk).map(k => `<span><img src="${src(k.toUpperCase())}" alt="${MANY[k]}"><b>${T.took[k]}</b></span>`).join('')}</div>`, wk === 'r' && co() === 'rook' ? 'me' : 'staff', async (r, ok) => { await wait(420); if (!ok()) return; snd('great'); if (fxOn()) { const q = $('.yr-fr', r).getBoundingClientRect(); burst(q.left + q.width / 2, q.top + q.height / 2, ['#ffd35a', '#fff3c0', '#fff'], 34, { kind: 'star', v: 7, z: 10, g: .03, d: 1.2 }); } });
  const scene = (h, x) => `<h2 class="yr-kk">${h}</h2><div class="yr-bd"></div><div class="yr-cap"><small>${vs(x)}</small><p></p></div>`;
  if (T.best) add('best', '#0d6f69', scene(T.best.c !== 'brilliant' && T.best.mate ? 'Your best moment' : 'Your best move', T.best), T.best.c === 'brilliant' ? 'brilliant' : T.best.mate ? 'mate' : 'great', (r, ok) => best(r, ok, T.best));
  if (T.worst) add('worst', '#1b1b20', scene('And then this happened', T.worst), ['savage', 'brutal'].includes(state.set.roast || 'savage') ? 'savage' : 'worst', (r, ok) => worst(r, ok, T.worst));
  const sg = Object.values(T.sg).reduce((a, b) => a + b, 0); if (sg > 49) add('signs', '#35406f', `<h2 class="yr-kk">All your moves, sorted</h2>${signs(T.sg)}`, 'signs');
  const [sp, sn] = spotOf(T); if (sn > 5) add('heat', '#123f3a', `<div class="yr-2"><div><h2 class="yr-kk">Your favourite square</h2>${big(sn, 'visits')}<p>That is how often you put a piece on the bright one.</p><div class="yr-sw" role="group"><button data-do="ht" data-x="sq" aria-pressed="true">${icon('footprints')}Where you go</button><button data-do="ht" data-x="gone" aria-pressed="false">${icon('skull')}Where they get you</button></div></div><div class="yr-ht">${heat(T.sq)}</div></div>`, 'heat');
  const h = hour(T), top = Math.max(...T.H); add('hours', { night: '#141a4a', morning: '#e8894f', noon: '#3f9fdc', evening: '#6a3a86' }[part(h)], `<div class="yr-sky ${part(h)}" aria-hidden="true"><i></i>${part(h) === 'night' ? Array.from({ length: 26 }, (_, i) => `<u style="left:${(i * 41 + 7) % 98}%;top:${(i * 23 + 4) % 62}%;--d:${(i % 7) * .4}s"></u>`).join('') : ''}</div><h2 class="yr-kk">Most of the time you play around</h2><b class="yr-w">${hourName(h)}</b><div class="yr-hr" role="img" aria-label="Your games over the day, most of them around ${hourName(h)}">${T.H.map((n, i) => `<i class="${i === h ? 'on' : ''}" style="--h:${Math.round(100 * n / top)}%;--i:${i}"></i>`).join('')}</div><div class="yr-ax" aria-hidden="true"><span>midnight</span><span>noon</span><span>midnight</span></div>`, part(h));
  if (T.walk.k > 9) { const q = Math.round(T.walk.q / 7); add('king', '#9a3f35', `<img class="yr-kv" src="img/cast/kevin_panic.webp" alt="">${big(T.walk.k, 'squares')}<p>That is how far your king walked.</p>${q > 1 ? `<p class="yr-sm"><img src="${src('Q')}" alt="">Your queen: ${num(T.walk.q)} squares. That is ${q} times across the whole board!</p>` : ''}`, 'king'); }
  const two = T.quick && T.long && T.quick.t !== T.long.t, card = (i, n, t, x) => `<div class="yr-c2">${icon(i)}<b>${n} moves</b><span>${t}</span><small>${vs(x)}</small></div>`; if (T.long && T.long.n > 24) add('long', '#3a7d44', `<h2 class="yr-kk">${two ? 'Slow and fast' : 'The long one'}</h2>${card('hourglass', T.long.n, 'Your longest game', T.long)}${two ? card('zap', T.quick.n, 'Your fastest win', T.quick) : ''}`, two && T.quick.n < 25 ? 'long' : 'long1');
  const o = opening(T); if (o) { let P = new Pos(START); for (const u of o.u) { const m = P.find(u); if (!m) break; P = P.play(m); } add('book', '#efe2c4', `<h2 class="yr-kk">Your favourite opening</h2><div class="yr-mn">${mini(P.fen(), { flip: o.me === 'b' })}</div><h2>${esc(o.name)}</h2><p>${o.n} games, ${o.w ? `${o.w} of them won.` : 'and the first win with it is still waiting.'}</p>`, 'book'); }
  const did2 = here(T.Y); if (did2.length > 1) add('here', '#5a3fa0', `<h2 class="yr-kk">Together with ${coName()}</h2><div class="yr-gr">${did2.slice(0, 6).map(([i, n, t]) => `<span>${icon(i)}<b>${num(n)}</b>${t}</span>`).join('')}</div>`, 'here');
  add('goal', '#d9577d', `<h2 class="yr-kk">${T.Y + 1}</h2><h2>What do you want?</h2>${goalCards((state.goal || {}).y === T.Y + 1 ? state.goal.k : '')}`, 'goal', null, { btn: 'Next' });
  add('end', '#0c5361', '<h2 class="yr-kk">That was your year!</h2><div class="yr-pic"><div class="spin"></div></div><div class="yr-act"><button class="b" data-do="send">' + `${icon('share')}Save or send it</button><button class="b" data-do="again">${icon('repeat')}Once more</button><button class="b" data-do="cnt">${icon('info')}How was this counted?</button></div>`, 'end', (r, ok) => end(r, ok, T), { btn: 'All your stats' }); return L;
}
/** where every number comes from */
function counted(T) {
  const b = T.n - T.cc, r = (i, t, p) => `<div class="cnr">${icon(i)}<div><b>${t}</b><p>${p}</p></div></div>`;
  sheet(`<h2 class="h">How was this counted?</h2><p class="sub">No guessing. Every number comes from your real games.</p>${r('swords', `${T.n} games`, `All your games of ${T.Y} that Honse knows: ${T.cc} from chess.com, ${b} from here. Games with less than two moves each don't count.`)}${r('chess-knight', `${num(T.by.n)} jumps, ${num(T.walk.k)} squares`, 'Every move of your horses, and every step of your king. Castling counts as two squares.')}${r('trophy', 'Who took the most', 'Every piece you took, by the one who took it.')}${r('gem', 'Your best move', 'Brilliant moves come first, then checkmates, then great moves. The bigger the piece in it, the better.')}${r('circle-alert', 'The one that went wrong', 'The blunder that cost you the most. The engine measured how much.')}${r('grid-3x3', 'The squares', 'Every square you moved to, always seen from your side. The other button shows where your pieces were taken.')}${r('clock', 'The time of day', 'When each game was over, in your own time.')}${Object.keys((state.yt || {})[T.Y] || {}).length ? r('archive', 'Old games', 'Only your newest 60 games from here are kept. What was in the older ones is still counted, but they are not on the wall.') : ''}`, { cls: 'wide' });
}
/** what was done in here, only what there is */
function here(Y) {
  const c = (state.fun || {}).cnt || {}, D = Object.keys(state.days || {}).filter(k => k.startsWith(Y + '-') && state.days[k].xp).length, was = (state.yb || {})[Y] || {}, less = (k, v) => Math.max(0, v - (was[k] || 0));
  return [['puzzle', less('puz', Math.max((state.puz.seen || []).length, c.pz || 0)), 'puzzles'], ['graduation-cap', less('done', Object.keys(state.done).length), 'lessons'], ['castle', less('top', Object.values(state.tower).filter(t => t.w).length), 'opponents beaten'], ['rotate-ccw', less('mine', Object.keys(state.mineDone || {}).length), 'mistakes repaired'], ['book-open', less('book', Object.keys(state.book).length), 'opening lines'], ['flame', D, D === 1 ? 'day' : 'days']].filter(x => x[1] > 0);
}
/** at the first visit of a new year: what was there before does not count for it */
export function newYear(d = new Date()) { const Y = d.getFullYear(); state.yb = state.yb || {}; if (state.yb[Y]) return; const c = (state.fun || {}).cnt || {}, old = Object.keys(state.days || {}).some(k => +k.slice(0, 4) < Y); state.yb[Y] = old ? { puz: Math.max((state.puz.seen || []).length, c.pz || 0), done: Object.keys(state.done).length, top: Object.values(state.tower).filter(t => t.w).length, mine: Object.keys(state.mineDone || {}).length, book: Object.keys(state.book).length } : {}; save(); }

/** plays what came before, slowly. gives back the board and the position in front of the move */
async function before(r, ok, x) {
  $('.yr-bd', r).innerHTML = ''; const b = new Board($('.yr-bd', r)); b.turn(x.me === 'b'); b.noFall = true; let P = new Pos(x.f); b.set(P, { anim: false, quiet: true }); b.enable(null); await wait(900);
  for (const u of x.pre) { if (!ok()) return null; const m = P.find(u); if (!m) break; P = P.play(m); b.set(P, { move: m }); await wait(700); } await wait(450); return ok() ? [b, P] : null;
}
const tell = (r, h) => { const p = $('.yr-cap p', r); if (!p) return; p.innerHTML = h; if (h && !calm()) p.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 260 }); };
/** a scene is over: it can be watched again */
const over = (r, ok) => { if (ok() && !$('.yr-re', r)) $('.yr-bd', r).append(el(`<button class="yr-re" data-do="re" aria-label="Watch it again">${icon('repeat')}</button>`)); };
async function best(r, ok, x) {
  const z = await before(r, ok, x); if (!z) return; const [b, P] = z, m = P.find(x.u), Q = P.play(m), c = x.mate && x.c !== 'brilliant' ? 'great' : x.c; b.marks({ arrows: [[m.from, m.to, 'green']] }); await wait(900); if (!ok()) return; b.set(Q, { move: m, slow: true }); await wait(640); if (!ok()) return; b.judge(m.to, c, { big: 'soft' });
  if (x.mate) { const k = Q.king(Q.turn), by = Q.attackers(k, x.me)[0]; if (!(await moment(b, 'mate', { k, by, me: x.me }))) b.fall(k); } else if (c === 'brilliant') await moment(b, 'brilliant', { s: m.to, piece: m.piece, t: sacrifice(P, m) === 'r' ? 'THE ROOOOK!!' : 'BRILLIANT!!' });
  if (ok()) tell(r, `${esc(words(headline(P, m, x.me)))}. ${x.mate ? 'Checkmate!' : { brilliant: 'Brilliant!', great: 'A great move!' }[c] || 'The best move there was!'}`); over(r, ok);
}
/** the first sentences of an explanation, as many as fit */
const short = (t, n) => { let o = ''; for (const s of String(t || '').match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || []) { if (words(o + s).length > n) break; o += s; } return o.trim(); };
async function worst(r, ok, x) {
  const z = await before(r, ok, x); if (!z) return; const [b, P] = z, m = P.find(x.u), Q = P.play(m), small = innerHeight < 640, t = (x.why && x.why.text) || '', green = /green arrow/.test(t), w = x.b && x.b !== x.u ? P.find(x.b) : null; b.set(Q, { move: m, slow: true }); await wait(660); if (!ok()) return; b.judge(m.to, 'blunder');
  const say1 = `${did(P, m, x.me)}. ${green ? '' : short(t, small ? 70 : 118)}`.trim(); tell(r, rich(say1)); await wait(1300); if (!ok()) return; if (!green && x.why && x.why.ar && x.why.ar.length) b.marks({ arrows: x.why.ar }); await wait(clamp(words(say1).length * 62, 1500, 6200)); if (!ok()) return; if (!w) return over(r, ok);
  b.set(P, { quiet: true }); await wait(500); if (!ok()) return; b.marks({ arrows: [[w.from, w.to, 'green']] }); snd('select'); tell(r, (green && rich(short(t, small ? 84 : 150))) || 'Better was the green arrow!'); over(r, ok);
}
async function end(r, ok, T) { snd('brilliant'); confetti(160); const B = await yearPic({ ...T, piece: worker(T), hour: hourName(hour(T)), part: part(hour(T)) }); if (!ok()) return; T.pic = B; const u = URL.createObjectURL(B); $('.yr-pic', r).innerHTML = `<img src="${u}" alt="Your year in one picture">`; }
/** a number that counts up, with a tick that gets higher */
async function count(n, ok) {
  const to = +n.dataset.n; if (calm()) { n.textContent = num(to); return; } const t0 = performance.now(), D = clamp(600 + to * 7, 900, 1900); let last = -1, beat = 0;
  await new Promise(done => { const f = t => { if (!ok()) return done(); const p = Math.min(1, (t - t0) / D), v = Math.round(to * (1 - (1 - p) ** 3)); if (v !== last) { n.textContent = num(v); last = v; if (t - beat > 75) { beat = t; snd('combo', 1 + p * 8); } } if (p < 1) requestAnimationFrame(f); else done(); }; requestAnimationFrame(f); });
  if (!ok()) return; n.animate([{ scale: 1 }, { scale: 1.16, offset: .35 }, { scale: 1 }], { duration: 380, easing: 'ease-out' }); snd('star');
}

export function year(host, o, nav) {
  let on = true, at = -1, run = 0, L = [], T = null, XY = [50, 85]; const root = el(`<div class="yr"><div class="yr-top"><button data-do="bk" aria-label="Back">${icon('arrow-left')}</button><div class="yr-pg" aria-hidden="true"></div><button data-do="out" aria-label="Close">${icon('x')}</button></div><div class="yr-st"></div><div class="yr-ft"><span class="yr-co"></span><p class="yr-say" role="status"></p><button class="b p big" data-do="nx"></button></div></div>`); host.append(root);
  const st = $('.yr-st', root), leave = () => root.dispatchEvent(new CustomEvent('leave', { bubbles: true }));
  const show = (i, back) => {
    if (i < 0 || !on) return; if (i >= L.length) return nav('me', { to: 'stats' }); const id = ++run, ok = () => on && id === run, x = L[i], olds = $$('.ys', st), old = olds.length, bye = () => olds.forEach(q => q.remove()); at = i; hush(); const s = el(`<section class="ys y-${x.k}" style="--c:${x.bg}"><div class="yr-in">${x.html}</div></section>`); root.dataset.k = x.k; st.append(s);
    if (old) { if (calm()) bye(); else { snd('whoosh'); const c = `${XY[0]}% ${XY[1]}%`; s.animate([{ clipPath: `circle(0 at ${c})` }, { clipPath: `circle(150vmax at ${c})` }], { duration: back ? 420 : 620, easing: 'cubic-bezier(.5,0,.3,1)' }).finished.then(bye, bye); } }
    $('.yr-pg', root).innerHTML = L.map((_, k) => `<i class="${k < i ? 'ok' : k === i ? 'nw' : ''}"></i>`).join(''); $('.yr-say', root).textContent = say(x.talk); $('.yr-co', root).innerHTML = coachImg(co(), { worst: 'shock', savage: 'shock', king: 'shock', start: 'hype', end: 'hype', best: 'happy', night: 'think', goal: 'point' }[x.talk] || 'happy'); $('[data-do=nx]', root).innerHTML = `${x.btn || 'Next'}${icon(x.k === 'end' ? 'chart-no-axes-column-increasing' : 'arrow-right')}`; $('[data-do=bk]', root).style.visibility = i ? '' : 'hidden';
    setTimeout(() => { if (!ok()) return; speak(say(x.talk)); $$('.yr-n', s).forEach(n => count(n, ok)); if (x.run) x.run(s, ok); }, old && !calm() ? 380 : 260); if (L[i + 1]) warm([say(L[i + 1].talk)]);
  };
  const go = (d, e) => { if (e && e.clientX) { const r = root.getBoundingClientRect(); XY = [100 * (e.clientX - r.left) / r.width, 100 * (e.clientY - r.top) / r.height].map(Math.round); } else XY = d > 0 ? [92, 90] : [8, 6]; show(at + d, d < 0); };
  let last = null; root.addEventListener('pointerdown', e => { last = e; }, true);
  clicks(root, { cnt: () => counted(T), ht: k => { const s = $('.ys:last-child', st); snd('tap'); $$('[data-do=ht]', s).forEach(x => x.setAttribute('aria-pressed', x.dataset.x === k)); $('.yr-ht', s).innerHTML = heat(T[k], k === 'gone'); const n = Math.max(...T[k]), e = $('.yr-n', s); e.textContent = num(n); e.nextElementSibling.textContent = k === 'gone' ? (n === 1 ? 'time' : 'times') : 'visits'; $('.yr-in p', s).textContent = k === 'gone' ? 'That is how often a piece of yours was taken on the bright one.' : 'That is how often you put a piece on the bright one.'; }, nx: () => go(1, last), bk: () => go(-1, last), out: leave, again: () => { XY = [50, 60]; show(0); }, re: () => { const x = L[at], s = $('.ys:last-child', st), id = ++run; hush(); tell(s, ''); x.run(s, () => on && id === run); }, send: () => { if (T && T.pic) showPic(T.pic, { head: `Your ${T.Y}`, name: `honse-${T.Y}.jpg`, text: `My ${T.Y} in chess!`, alt: 'Your year in one picture' }); }, goal: (k, b) => { pick(k, T.Y + 1); snd('good'); $$('[data-do=goal]', root).forEach(x => x.setAttribute('aria-pressed', x === b)); $('.yr-say', root).textContent = say('picked'); speak(say('picked')); if (fxOn()) { const q = b.getBoundingClientRect(); burst(q.left + q.width / 2, q.top + q.height / 2, ['#ffd35a', '#fff', '#39c5bb'], 26, { kind: 'star', v: 6, z: 9, g: .04, d: 1 }); } } });
  // a finger to the left or right does the same as the buttons
  let sx = null; st.addEventListener('pointerdown', e => { sx = e.target.closest('button') ? null : [e.clientX, e.clientY, e.timeStamp]; }); st.addEventListener('pointerup', e => { if (!sx) return; const dx = e.clientX - sx[0], dy = e.clientY - sx[1]; sx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.6) { last = null; go(dx < 0 ? 1 : -1); } }); st.addEventListener('pointercancel', () => { sx = null; });
  const key = e => { if (document.querySelector('.scrim')) return; if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'Escape') leave(); }; document.addEventListener('keydown', key); music('concert', 'menu');
  profile(getGame).then(({ base }) => { if (!on) return; const Y = o.y || yearOf(); T = { Y, ...tally(all(base), Y, (state.yt || {})[Y]) }; if (T.n < 1) { st.innerHTML = `<section class="ys" style="--c:#0c5361"><div class="yr-in"><h2 class="yr-kk">${Y}</h2><h2>Nothing here yet</h2><p>Play a few games, then this page has something to tell.</p></div></section>`; $('.yr-ft', root).remove(); return; } L = pages(T); state.seenY = Y; save(); show(0); });
  return { destroy() { on = false; run++; document.removeEventListener('keydown', key); }, get at() { return at; }, get L() { return L.map(x => x.k); }, get T() { return T; }, show };
}
