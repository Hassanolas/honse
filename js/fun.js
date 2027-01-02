// All games in one place: the one that helps most, the three big ones, and one door each for strange rules, the middle of a game, a friend, and a free board.
import { has } from './lock.js';
import { heroTop } from './dio.js';
import { LANDS, side } from './lands.js';
import { rv, rvOn } from './rival.js';
import { src as psrc } from './board.js';
import { pic } from './cast.js';
import { $, esc, icon, clicks, sheet, toast } from './ui.js';
import { state } from './store.js';
import { BOTS } from './bots.js';
import { diff } from './tower.js';
import { KINDS, LEAVE, funGame } from './variants.js';
import { fun } from './basefloor.js';
import { soloDone, N } from './solo.js';
import { can, user } from './cloud.js';
import { waits, waitRow, waitClicks } from './resume.js';
import { MODES, bestMode, habit, worst, helps, poster, foe } from './guide.js';
import { practice } from './starts.js';
import { doll, owns } from './maker.js';
import { trophy, cupsWon } from './cup.js';
import { PEOPLE } from './park.js';
import { simBest } from './simul.js';
import { mastersDone } from './masters.js';
import { mini } from './board.js';
import { twists } from './find.js';
import { you, here } from './you.js';

/** the three big ones, with the best result so far */
export const covers = () => { const F = fun(), r = F.ride || {}, b = F.base || {}, s = soloDone(), one = (k, best) => { const M = MODES[k]; return `<button class="fnc" data-do="mode" data-x="${k}"><img src="img/fun/${M.pic}.webp" alt="">${best ? `<i class="rcd">${best}</i>` : ''}<span><b>${M.t}</b><small>Good for ${M.gd}</small></span></button>`; }; const t = Object.keys((F.td && F.td.st) || {}).length; return `<div class="fng">${one('td', t ? `Night ${Math.min(12, t + 1)}` : 'New')}${one('ride', r.pts ? `Best: ${r.pts}` : '')}${one('base', b.w ? `Back up ${b.w === 1 ? 'once' : b.w + ' times'}` : b.deep ? `Room ${b.deep}` : '')}${one('solo', s ? `${s} of ${N}` : '')}</div>`; };
/** the small ones: a few minutes each */
const SMALL = ['whowin', 'gte', 'speed', 'thread', 'neigh', 'line', 'heist', 'trap', 'rush'];
/** games that rest. they still work, but nobody has to look at them any more */
const ASIDE = ['shuffle', 'queens', 'bishops'];
/** who should play against you? */
export function against(title, text, go, pickNear = true) {
  const L = BOTS.filter(b => !b.secret && b.id !== 'fish'), near = [...L].sort((a, b) => Math.abs(a.lvl - state.elo - 60) - Math.abs(b.lvl - state.elo - 60))[0]; const d = sheet(`<h2 class="h">${title}</h2><p class="sub">${text}</p><div class="agl">${L.map(b => `<button data-b="${b.id}" class="${pickNear && b === near ? 'on' : ''}"><img src="img/bots/${b.id}_neutral.webp" alt="" loading="lazy"><b>${esc(b.name)}</b><small>${diff(b)[0]}</small></button>`).join('')}</div>`, { cls: 'wide' });
  const o = $('.agl .on', d.root); if (o) requestAnimationFrame(() => o.scrollIntoView({ block: 'center' })); d.root.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) { d.close(); go(b.dataset.b); } });
}
/** on top the game that helps this player most, then the three big ones, and four doors for everything else */
export function games(host, o, nav) {
  let alive = true; const draw = () => {
    const W = waits('base ride solo free pass room'), k0 = bestMode(), T = MODES[k0], row = (k, i, c, t, s) => `<button class="lstg" data-do="${k}"><span class="sy" style="background:${c}">${icon(i)}</span><span><b>${t}</b><small>${s}</small></span>${icon('chevron-right')}</button>`;
    const tile = (k, M) => `<button class="tl3" style="--c:${M.col}" data-do="mode" data-x="${k}"><span class="tl3p">${poster(M) || `<span class="ics">${icon(M.ic)}</span>`}</span><span class="tl3t"><b>${M.t}</b><small>${M.s}</small></span></button>`, seen = rvOn() && rv().met, L9 = (k, i, t, s) => `<button data-do="${k}">${icon(i)}<span><b>${t}</b><small>${s}</small></span>${icon('chevron-right')}</button>`;
    const back = T.art ? side(LANDS.findIndex(l => l.n === T.art[0])) : T.pic ? `<img class="cv big" src="img/fun/${T.pic}.webp" alt="">` : side(4), who = T.art ? `<img class="who${T.art[1].length < 2 ? ' pc3' : ''}" src="${T.art[1].length < 2 ? psrc(T.art[1]) : T.art[1]}" alt="">` : T.pic ? '' : `<img class="who" src="img/bots/${foe().id}_happy.webp" alt="">`;
    host.innerHTML = `<div class="page mhp funp">${heroTop({ page: 'Games', k: 'Good for you right now', t: T.t, s: habit(worst(T.sk)) || `Good for ${T.gd}.`, act: 'mode', x: k0, min: T.min, btn: 'Play', back, side: who }, esc, icon)}
    ${waitRow(W)}<section class="sec"><h2>The big ones</h2>${covers()}</section>
    <section class="sec"><h2>A few minutes</h2><div class="shv" style="--n:5">${SMALL.filter(k => MODES[k]).map(k => tile(k, MODES[k])).join('')}</div></section>
    <section class="sec"><h2>At the table</h2><div class="shv" style="--n:${state.set.cup9 !== false ? 5 : 3}"><button class="tl3" data-do="twx8"><span class="tl3p tbx9 smx9" style="--c:#3a1420">${['sam', 'nettie', 'boris'].map(b => `<img src="img/bots/${b}_neutral.webp" alt="">`).join('')}</span><span class="tl3t"><b>Fights with a twist</b><small>${twists().filter(x => x.open).length} of ${twists().length} are open</small></span></button>${[['cup', `<span class="tl3p tbx9" style="--c:#3a2c12">${trophy('x', true)}</span>`, 'The Cup', cupsWon() ? `${cupsWon()} on your shelf` : 'Eight players. Lose once, and you are out'], ['park', `<span class="tl3p dlx9">${doll(PEOPLE[0].f, 'happy')}</span>`, 'The Park', 'He talks, he is fast, and he cheats. Catch him'], ['simul', `<span class="tl3p tbx9 smx9" style="--c:#2b2230">${['dot', 'otto', 'nettie'].map(b => `<img src="img/bots/${b}_neutral.webp" alt="">`).join('')}</span>`, 'Simul', simBest() ? `Your best evening: ${simBest()} won` : 'You against four, at the same time'], ['masters', `<span class="tl3p">${mini('r3k2r/1p1nbppp/p7/3Bp3/8/1Q3N2/PP3PPP/3R1RK1 w kq - 0 1')}</span>`, 'Like them', mastersDone() ? `${mastersDone()} of 12 famous matches` : 'Twelve famous matches. Find their moves']].filter(x => state.set.cup9 !== false || !['cup', 'simul'].includes(x[0])).map(([k, art, t, x]) => `<button class="tl3" data-do="tbl" data-x="${k}">${art}<span class="tl3t"><b>${t}</b><small>${x}</small></span></button>`).join('')}</div></section>
    <section class="sec"><h2>Special opponents</h2><div class="shv" style="--n:3"><button class="tl3 wd3" data-do="mk"><span class="tl3p" style="--c:${has('k') ? '#39c5bb' : '#ff7a3d'}"><img class="cv" src="img/land/s8.webp" alt=""><img class="who" src="${pic('miku', 'happy')}" alt=""></span><span class="tl3t"><b>${has('k') ? 'Miku' : 'The Rook'}</b><small>Any level from 200 to 3600</small></span></button>${rvOn() ? `<button class="tl3 wd3" data-do="rvl"><span class="tl3p" style="--c:#c3122d"><img class="cv" src="img/land/s7.webp" alt=""><img class="who" src="img/bots/rv_${seen ? 'happy' : 'neutral'}.webp" alt=""></span><span class="tl3t"><b>${seen ? 'Esnoh' : 'Who is that?'}</b><small>${seen ? 'He knows how you play' : 'Your rival. Always a little stronger than you'}</small></span></button>` : ''}<button class="tl3 wd3" data-do="mkr"><span class="tl3p dlx9">${doll({ head: 'ball', eyes: 'button', mouth: 'sewn', hair: 'fringe', more: 'thread', c: 0 })}</span><span class="tl3t"><b>${owns().length ? 'Your own ones' : 'Create an opponent'}</b><small>${owns().length ? 'Made by you. Your fault' : 'Face, name, level, last words'}</small></span></button></div></section>
    <section class="sec"><h2>And also</h2><div class="lsx">${L9('whl', 'dices', 'The wheel', 'A dare for your next match')}${L9('odd', 'shuffle', 'Chess with a strange rule', 'Six horses each, three checks win, only pawns, and more')}${L9('skipo', 'swords', 'Skip the opening', 'Start right in the middle game, or in an endgame')}${L9('two2', 'users', 'With a friend', can() ? 'On one screen, or online' : 'On one screen, or the same puzzles')}${L9('free', 'hand', 'Free board', 'Move anything, set up anything, and see what is best')}</div></section></div>`; waitClicks(host, W, nav);
  };
  draw(); if (!here()) you().then(() => alive && draw());
  const odds = () => { const d = sheet(`<h2 class="h">What do they leave at home?</h2><div class="mnu">${Object.entries(LEAVE).map(([k, [t, i]]) => `<button data-l="${k}">${icon(i)}<span><b>${t}</b></span></button>`).join('')}</div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { d.close(); against(LEAVE[b.dataset.l][0], 'Choose an opponent. Much stronger ones are fine, too.', w => nav('game', funGame('odds', w, null, b.dataset.l)), false); } }); }, kind = k => against(KINDS[k][0], KINDS[k][1], b => nav('game', funGame(k, b)));
  /** a short list to choose from: [key, symbol, title, one line, a tag] */
  const choose = (t, sub, L, go) => { const d = sheet(`<h2 class="h">${t}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}<div class="mnu">${L.map(([k, i, a, b, tag]) => `<button data-k="${k}">${icon(i)}<span><b>${a}${tag ? ` <i class="fyt">${tag}</i>` : ''}</b><small>${b}</small></span></button>`).join('')}</div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { d.close(); go(b.dataset.k); } }); };
  const strange = () => { const K = ['horses', 'pawns', 'checks', 'hill', 'odds'].sort((a, b) => helps(MODES[b].sk) - helps(MODES[a].sk)); choose('Chess with a strange rule', '', [...K.map((k, i) => [k, MODES[k].ic, MODES[k].t, MODES[k].s, !i && helps(MODES[k].sk) ? 'Good for you' : '']), ...ASIDE.map(k => [k, KINDS[k][2], KINDS[k][0], KINDS[k][1]])], k => (k === 'odds' ? odds() : kind(k))); };
  const action = () => choose('Skip the opening', '', [['middle', 'swords', 'A middle game', 'The opening is already done. Good for making a plan'], ['end', 'flag', 'An endgame', 'Only a few pieces are left. Good for bringing it home']], k => nav('game', practice(k))), friend = () => choose('With a friend', '', [['pass', 'users', 'Two players, one screen', 'As a team against Miku, or against each other'], ['duel', 'timer', 'Puzzle duel', 'The same ten puzzles for both. Who is faster?'], ...(can() ? [['online', 'globe', 'Play online', user() ? 'Play a friend online' : 'First you need your login']] : [])], k => (k !== 'online' ? nav(k) : user() ? nav('online') : (toast('Make your login first'), nav('settings', { tab: 'me' }))));
  clicks(host, { tbl: k => nav(k), mkr: () => nav('maker'), whl: () => nav('wheel'), odd: strange, skipo: action, two2: friend, mk: () => nav('partner'), rvl: () => nav('rival'), mode: k => (k === 'odds' ? odds() : KINDS[k] ? kind(k) : nav(...(k === 'solo' ? ['solo'] : MODES[k].go({})))), prac: k => nav('game', practice(k)), pass: () => nav('pass'), duel: () => nav('duel'), online: () => (user() ? nav('online') : (toast('Make your login first'), nav('settings', { tab: 'me' }))), free: () => nav('free') });
  return { destroy() { alive = false; } };
}
