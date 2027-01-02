// What you see when a game is over. A win: a big scene. A loss or a draw: the newspaper of the next morning. The buttons are always there.
import { verdict } from './rival.js';
import { $, el, esc, icon, wait, calm, pick, hearts } from './ui.js';
import { pieceImg, mini } from './board.js';
import { badge } from './stage.js';
import { CLASS, noArrow } from './coach.js';
import { rich, words } from './say.js';
import { pic, stage, STAGES } from './cast.js';
import { play as snd } from './sound.js';
import { confetti, shake, fxOn } from './fx.js';
import { victim } from './flavor.js';
import { videoCard, funny } from './gotham.js';
import { state } from './store.js';
import { sharePic } from './poster.js';
import { BOARDS } from './boards.js';

const n1 = (n, w) => (n === 1 ? `one ${w}` : `${n} ${w}s`), hero = m => (stage() ? `img/hero/${m === 'hype' ? 'hype' : 'cool'}${stage()}.webp` : `img/hero/${m === 'hype' ? 'hype' : 'cool'}.webp`);
/** "3 blunders and 2 mistakes" */
export const toll = c => { const b = c.blunder || 0, m = (c.mistake || 0) + (c.miss || 0); return b && m ? `${n1(b, 'blunder')} and ${n1(m, 'mistake')}` : b ? n1(b, 'blunder') : m ? n1(m, 'mistake') : ''; };

/** d: {won, lost, bot, acc, delta, prac, floor, cnt, worst, top, goal, vid, why, btn: [[do, symbol, text]], go}. resolves nothing, gives back {root, close} */
export function ending(d) {
  const more = moment => `<div class="kp">${pieceImg(moment.m.piece, 'kpi')}<div><b>${badge(moment.s.c, 's')}${moment.t}</b><span>${rich(esc(moment.s.why ? noArrow(moment.s.why.text) : ''))}</span></div></div>`, order = ['brilliant', 'great', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'mistake', 'miss', 'blunder'].filter(k => d.cnt[k] || k === 'brilliant' || k === 'great');
  const list = [...(d.top ? [{ ...d.top, t: 'Your best moment' }] : []), ...d.worst.map((x, i) => ({ ...x, t: i ? 'And this one' : d.won ? 'What hurt the most' : 'What hurt the most' }))], video = d.vid ? ['GothamChess explains exactly this', videoCard(d.vid)] : (d.cnt.blunder || 0) > 1 ? ['You are not alone. GothamChess watches games like this all the time', videoCard(funny())] : null;
  const foot = `<footer class="fbt">${d.btn.slice(0, 2).map(([k, i, t], n) => `<button class="b${n ? '' : ' p'} big" data-do="${k}">${icon(i)}${esc(t)}</button>`).join('')}${d.btn.length > 2 ? `<div class="fmo">${d.btn.slice(2).map(([k, i, t]) => `<button data-do="${k}">${icon(i)}${esc(t)}</button>`).join('')}</div>` : ''}</footer>`;
  const R = el(d.won ? win(d, list, video, order, more, foot) : paper(d, list, video, foot, order)), back = document.activeElement; document.body.append(R); R.focus({ preventScroll: true }); requestAnimationFrame(() => R.classList.add('on'));
  const close = () => { document.removeEventListener('keydown', key, true); R.classList.remove('on'); setTimeout(() => R.remove(), 260); if (back && back.focus) back.focus({ preventScroll: true }); }, key = e => { if (e.key === 'Escape' && !$('.scrim')) { e.stopPropagation(); close(); } }; document.addEventListener('keydown', key, true);
  R.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; if (b.dataset.do === 'x') return close(); if (b.dataset.do === 'air') return void d.go.air(); if (b.dataset.do === 'pic') return void sharePic(asPicture(d, R)); if (d.go[b.dataset.do]) { close(); d.go[b.dataset.do](); } }); if (d.won) party(R, d); else land(R); return { root: R, close };
}

/** what the picture to send needs: the best moment of a win, or what the newspaper says */
function asPicture(d, R) {
  const x = d.won ? d.top || d.last : d.worst[0] || d.last, q = d.lost ? [`"Good game!" said ${d.bot.name}, and smiled for a long time.`, `"I would do it again," said ${d.bot.name}.`, `${d.bot.name} has already asked for a poster.`] : [`"We are both very tired," said ${d.bot.name}.`];
  return { won: d.won, lost: d.lost, bot: d.bot, col: d.bot.col, me: d.me, pos: x.P.play(x.m), m: x.m, c: x.s.c, acc: d.acc, moves: d.moves, level: d.prac ? null : state.elo, day: new Date().toLocaleDateString('en-GB', { weekday: 'long' }), quote: pick(q), ...(d.won ? {} : { head: $('.np h1', R).textContent, sub: $('.np .sb', R).textContent, why: d.worst[0] && d.worst[0].s.why ? words(noArrow(d.worst[0].s.why.text)) : d.lost ? 'It was close until the end. Then it was not.' : 'Both sides shook hands and went home.', cap: ($('.np .cl small', R) || {}).textContent || '' }) };
}

/** Esnoh: did they fall for it, and how many hearts he has left */
const rvBox = o => { if (!o) return ''; const [h, t] = verdict(o); return `<div class="rvx5 ${o.k}"><img src="img/bots/rv_${o.face}.webp" alt="Esnoh"><span><b>${h}</b><small>${esc(t)}</small></span>${hearts(o.hp, o.all)}</div>`; };
// ---------- the win
/** the whole match as one line, and from where on it was won */
function course(d) {
  const L = d.curve || []; if (L.length < 6) return ''; let k = -1; for (let i = L.length - 1; i >= 0 && L[i].w > .7; i--) k = i; const X = i => (i / (L.length - 1) * 300).toFixed(1), Y = w => (6 + (1 - w) * 68).toFixed(1), P = L.map((p, i) => `${X(i)} ${Y(p.w)}`), t = k > 0 ? `From move ${L[k].n} on you were clearly ahead.` : k === 0 ? 'You were ahead the whole time.' : 'It was close until the very end.';
  return `<div class="crs9"><svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path class="a" d="M0 80L${P.join('L')}L300 80z"/><path class="h" d="M0 40H300"/><path class="l" d="M${P.join('L')}"/></svg>${k > 0 ? `<i style="left:${X(k) / 3}%;top:${(Y(L[k].w) * 1.4).toFixed(0)}px"></i>` : ''}<p>${t}</p></div>`;
}
function win(d, list, video, order, more, foot) {
  const nums = [[d.acc, 'accuracy', ''], d.prac ? null : [state.elo, `your level${d.delta ? `, ${d.delta > 0 ? '+' : ''}${d.delta}` : ''}`, 't'], d.first && d.floor && !d.prac ? [d.floor, 'new floor!', 'g'] : d.tally && d.tally.w + d.tally.l > 1 ? [`${d.tally.w} : ${d.tally.l}`, `you and ${esc(d.bot.name)}`, 'g'] : null].filter(x => x && x[0] !== null && x[0] !== undefined);
  return `<div class="fin wn" role="dialog" aria-modal="true" aria-label="You beat ${esc(d.bot.name)}" tabindex="-1"><button class="fcx" data-do="x" aria-label="Back to the board">${icon('x')}</button><div class="fsc"><div class="ry"></div><h1><span>YOU BEAT</span><b>${esc(d.bot.name.toUpperCase())}!</b></h1><img class="fh" src="${hero('hype')}" alt="Honse"><img class="fo" src="img/bots/${d.bot.pic || d.bot.id}_sad.webp" alt="${esc(d.bot.name)}"></div>
    <section class="fpn"><div class="fnu">${nums.map(([v, t, c]) => `<div class="${c}"><b data-n="${v}">${v}</b><small>${t}</small></div>`).join('')}</div>${count(d, order)}${d.prize ? `<div class="prz8"><i class="bth" style="background:conic-gradient(${BOARDS[d.prize.id][2]} 25%,${BOARDS[d.prize.id][1]} 0 50%,${BOARDS[d.prize.id][2]} 0 75%,${BOARDS[d.prize.id][1]} 0)"></i><span><b>${d.prize.first ? `You won: ${esc(d.prize.name)}!` : 'Again!'}</b><small>${d.prize.first ? `A new board, and a crown over their door. ${d.prize.n} of ${d.prize.all}.` : `${d.prize.n} of ${d.prize.all} crowns are yours.`}</small></span></div>` : d.ask ? `<button class="prz8" data-do="last">${icon(d.ask.ic)}<span><b>${esc(d.bot.name)} wants one last fight</b><small>${d.ask.how}</small></span></button>` : ''}${rvBox(d.rv)}${d.prac && !d.prize ? '<p class="note">This was practice, so your level stays the same.</p>' : ''}
    ${course(d)}${d.larp || ''}<div class="fls">${list.map(more).join('')}${d.goal ? `<div class="goal ${d.goal.met ? 'ok' : 'no'}">${icon(d.goal.met ? 'check' : 'target')}<span><b>${d.goal.met ? 'Mission done!' : `Mission: ${d.goal.t}.`}</b> ${d.goal.end}</span></div>` : ''}${video ? `<div class="gvc"><b>${video[0]}:</b>${video[1]}</div>` : ''}</div></section>${foot}</div>`;
}
async function party(R, d) {
  snd('stage'); confetti(150); if (calm()) return; const h = $('h1', R), b = $('h1 b', R), A = { easing: 'cubic-bezier(.2,1.5,.4,1)', fill: 'backwards' };
  $('.fh', R).animate([{ transform: 'translateY(46%) scale(.8)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 620, ...A }); $('span', h).animate([{ transform: 'scale(3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: 240, ...A }); b.animate([{ transform: 'scale(4) rotate(-9deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 400, delay: 620, ...A }); $('.fo', R).animate([{ transform: 'translateX(140%) rotate(50deg)' }, { transform: 'none' }], { duration: 620, delay: 1050, ...A }); setTimeout(() => { if (R.isConnected) { snd('slam'); if (fxOn()) shake($('.fsc', R), .8); } }, 780); setTimeout(() => R.isConnected && confetti(110), 1500);
  await wait(700); for (const x of R.querySelectorAll('[data-n]')) { const to = +x.dataset.n, t0 = performance.now(), from = x.closest('.t') && d.delta ? to - d.delta : 0, f = t => { const u = Math.min(1, (t - t0) / 1100); x.textContent = Math.round(from + (to - from) * (1 - (1 - u) ** 3)); if (u < 1 && R.isConnected) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}

// ---------- the newspaper
const HEAD = {
  queen: ['Queen vanishes without a trace', 'Queen last seen all alone', 'The queen is gone. So is the game.'], rook: ['Tower falls, neighbours in shock', 'Rook stolen from under his nose'], bishop: ['Bishop vanishes in broad daylight', 'Bishop goes for a walk, never comes back'], knight: ['Horse loses horse', 'Knight rides off and never returns'], pawn: ['Small pawn, big tragedy', 'It all began with one pawn'],
  mate: ['King found without a way out', 'Checkmate shocks the whole kingdom', 'Royal family asks for privacy'], miss: ['The winning move was right there', 'Golden chance walks past unseen'], time: ['Clock wins, everybody else loses', 'Time runs out, king still standing'], hits: ['Three checks, one broken heart', 'King\'s heart gives up'], candles: ['Third candle goes out, so does the hope'], bed: ['King falls asleep, and wins', 'Too late: Kevin is already in bed'], none: ['A close fight with the wrong ending', 'So near, and yet so checkmated'], draw: ['Nobody wins. Everybody is tired.', 'Peace talks end in a draw'],
};
const PLACE = { queen: 'where the queen', rook: 'where the rook', bishop: 'where the bishop', knight: 'where the knight', pawn: 'where the pawn' };
/** one of each, never the same twice */
const two = (a, b) => { const x = pick(a); return [x, pick(b.filter(y => y !== x))]; };
const AD = { queen: ['Lost: one queen. Very dear to us. Reward: the whole game.'], rook: ['Lost: one rook, heavy, does not float.'], bishop: ['Lost: one bishop, last seen on a diagonal.'], knight: ['Lost: one knight. Answers to an L-shaped whistle.'], pawn: ['Lost: one pawn. He had big plans.'], any: ['Wanted: a safe square. Any colour. Urgent.', 'For sale: one opening book, never opened.', 'Lessons with Miku. Bring your own leek.'] };
const SKY = a => (a === null ? 'no data today' : a >= 85 ? 'sunny all day' : a >= 70 ? 'mostly sunny' : a >= 55 ? 'cloudy with some light' : 'storm warning');
const count = (d, order) => `<div class="fqs">${order.map(k => `<span class="${d.cnt[k] ? '' : 'nix'}" title="${CLASS[k].name}">${badge(k)}${d.cnt[k] || 0}</span>`).join('')}</div>`;
function paper(d, list, video, foot, order) {
  const w = d.worst[0], why = w && w.s.why, v = why ? victim(why) : null, k = !d.lost ? 'draw' : d.why === 'time' ? 'time' : HEAD[d.why] ? d.why : why && /^(allowMate|allow_mateN)/.test(why.k) ? 'mate' : why && /^(miss)/.test(why.k) ? 'miss' : v && HEAD[v] ? v : d.why === 'checkmate' ? 'mate' : 'none', cost = toll(d.cnt), me = STAGES[stage()].name, day = new Date().toLocaleDateString('en-GB', { weekday: 'long' });
  const because = d.lost ? (cost ? `You lost because of <b>${cost}</b>${d.why === 'time' ? ', and because the clock ran out' : ''}.` : d.why === 'time' ? 'No blunders and no big mistakes. Only the clock was faster.' : d.why === 'resigned' ? 'No big mistakes, but you gave up.' : `No blunders and no big mistakes. ${esc(d.bot.name)} was just stronger today.`) : cost ? `It was a draw, after <b>${cost}</b> of yours.` : 'And you made no big mistake at all.';
  const cap = !w ? '' : PLACE[v] && k === v ? `The last place ${PLACE[v]} was seen alive.` : k === 'mate' ? 'The moment before everything went dark.' : k === 'miss' ? 'Everybody saw it. Almost everybody.' : 'The moment that decided it.', pos = w ? mini(w.P.play(w.m).fen(), { flip: d.me === 'b', last: [w.m.from, w.m.to] }) : '', ad = [...two(AD[v] || AD.any, AD.any)], up = d.delta || 0, x2 = list[1];
  return `<div class="fin pa" role="dialog" aria-modal="true" aria-label="${d.lost ? `${esc(d.bot.name)} won this one` : 'A draw'}" tabindex="-1"><button class="fcx" data-do="x" aria-label="Back to the board">${icon('x')}</button><div class="fpp"><article class="np"><div class="ms">The Honse Times</div><div class="dt"><span>${day}</span><span>Extra edition</span><span>Free</span></div><h1>${pick(HEAD[k])}</h1><p class="sb">${because}</p>
    <div class="cl">${pos ? `<div><div class="ph">${pos}</div><small>${cap}</small></div>` : `<div><img class="pq" src="${pic('honse', 'sad')}" alt=""><small>${esc(me)}, this morning.</small></div>`}<div>${why ? `<p>${rich(esc(noArrow(why.text)))}</p><small>Miku, our chess expert</small>` : `<p>${d.lost ? 'It was close until the end.' : 'Both sides shook hands and went home.'}</p>`}<div class="bx"><b>${d.acc === null ? '–' : d.acc}</b>accuracy, ${SKY(d.acc)}</div></div></div>
    ${count(d, order)}<div class="lw"><img src="${pic('honse', 'sad')}" alt=""><p><b>${d.prac ? `${esc(me)} was only practising.` : up < 0 ? `${esc(me)} drops to level ${state.elo}.` : `${esc(me)} is at level ${state.elo} now.`}</b> ${esc(d.bot.name)} ${d.lost ? pick(['is telling everybody about it.', 'has already asked for a poster.', 'could not stop smiling.']) : 'went home without a word.'}${d.tally && d.tally.w + d.tally.l > 1 ? ` Between the two of them it is now ${d.tally.w} to ${d.tally.l}.` : ''}</p></div>
    ${d.row > 2 ? `<div class="x2 tlt9"><b>${d.row === 3 ? 'Three' : d.row} in a row</b><p>${pick(['Nobody plays better after that. Drink something. The board waits.', 'This is the point where people lose two hundred more. Go outside for a moment.', 'You are not playing them any more. You are playing the last match again.'])}</p><button class="b s" data-do="air">${icon('wind')}One minute of air</button></div>` : ''}${rvBox(d.rv)}${d.larp || ''}${d.goal ? `<div class="x2 ms2"><b>${d.goal.met ? 'At least this worked' : 'The mission'}: ${d.goal.t}</b><p>${d.goal.end}</p></div>` : ''}${x2 ? `<div class="x2"><b>Also in this game</b><p>${rich(esc(x2.s.why ? noArrow(x2.s.why.text) : ''))}</p></div>` : ''}<div class="ad">${ad.map(t => { const [a, b] = t.split(': '); return `<span>${b ? `<b>${a}:</b> ${b}` : t}</span>`; }).join('')}</div>${video ? `<div class="vd"><b>${video[0]}</b>${video[1]}</div>` : ''}</article></div>${foot}</div>`;
}
/** it comes spinning towards you, like in the old films */
function land(R) { const p = $('.np', R); snd('whoosh'); if (calm()) return; p.animate([{ transform: 'rotate(-1090deg) scale(.03)', opacity: 0 }, { opacity: 1, offset: .2 }, { transform: 'rotate(-1.2deg) scale(1.05)', offset: .9 }, { transform: 'rotate(-1.2deg) scale(1)' }], { duration: 1050, easing: 'cubic-bezier(.25,.7,.35,1)' }); setTimeout(() => { if (!R.isConnected) return; snd('slam'); if (fxOn()) shake(R, .7); }, 930); }
