// All games in one place, each with what it is good for: the completely different ones, chess with a twist, things for two, and a board to try something on.
import { mkCard } from './partner.js';
import { $, esc, icon, clicks, sheet, toast } from './ui.js';
import { state } from './store.js';
import { BOTS } from './bots.js';
import { diff } from './tower.js';
import { KINDS, LEAVE, funGame } from './variants.js';
import { fun } from './basement.js';
import { soloDone, N } from './solo.js';
import { can, user } from './cloud.js';
import { waits, waitRow, waitClicks } from './resume.js';
import { MODES, big, bestMode, habit, worst } from './guide.js';
import { practice } from './starts.js';
import { you } from './you.js';

/** the three big ones, with the best result so far */
const covers = () => { const F = fun(), r = F.ride || {}, b = F.base || {}, s = soloDone(), one = (k, best) => { const M = MODES[k]; return `<button class="fnc" data-do="mode" data-x="${k}"><img src="img/fun/${M.pic}.webp" alt="">${best ? `<i class="rcd">${best}</i>` : ''}<span><b>${M.t}</b><small>Good for ${M.gd}</small></span></button>`; }; return `<div class="fng">${one('ride', r.pts ? `Best: ${r.pts}` : '')}${one('base', b.w ? `Back up ${b.w === 1 ? 'once' : b.w + ' times'}` : b.deep ? `Room ${b.deep}` : '')}${one('solo', s ? `${s} of ${N}` : '')}</div>`; };
/** games that rest. they still work, but nobody has to look at them any more */
const ASIDE = ['shuffle', 'queens', 'bishops'];
/** who should play against you? */
export function against(title, text, go, pickNear = true) {
  const L = BOTS.filter(b => !b.secret && b.id !== 'fish'), near = [...L].sort((a, b) => Math.abs(a.lvl - state.elo - 60) - Math.abs(b.lvl - state.elo - 60))[0]; const d = sheet(`<h2 class="h">${title}</h2><p class="sub">${text}</p><div class="agl">${L.map(b => `<button data-b="${b.id}" class="${pickNear && b === near ? 'on' : ''}"><img src="img/bots/${b.id}_neutral.webp" alt="" loading="lazy"><b>${esc(b.name)}</b><small>${diff(b)[0]}</small></button>`).join('')}</div>`, { cls: 'wide' });
  const o = $('.agl .on', d.root); if (o) requestAnimationFrame(() => o.scrollIntoView({ block: 'center' })); d.root.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) { d.close(); go(b.dataset.b); } });
}
/** three small games and chess with a twist, each with what it is good for. on top the one that helps this player most */
export function games(host, o, nav) {
  let alive = true; const draw = () => {
    const W = waits('base ride solo free pass room'), k0 = bestMode(), T = MODES[k0], row = (k, i, c, t, s) => `<button class="lstg" data-do="${k}"><span class="sy" style="background:${c}">${icon(i)}</span><span><b>${t}</b><small>${s}</small></span>${icon('chevron-right')}</button>`, card = (k, d, x, c, i, t, s, gd) => `<button data-do="${d}" data-x="${x}" style="--c:${c}"${k ? ' class="wd"' : ''}><span class="sy">${icon(i)}</span><b>${t}</b><small>${s}</small><em>${icon('target')}Good for ${gd}</em></button>`, m = (k, wide) => card(wide, 'mode', k, MODES[k].col, MODES[k].ic, MODES[k].t, MODES[k].s, MODES[k].gd);
    host.innerHTML = `<div class="page funp"><header class="pt"><span class="sy" style="background:#b79cf2">${icon('gamepad-2')}</span><div><h1>Games</h1></div></header>${waitRow(W)}${mkCard()}
    ${big({ k: 'Good for you right now', ki: 'target', ic: T.ic, col: T.col, t: T.t, s: habit(worst(T.sk)) || `Good for ${T.gd}.`, min: T.min }, 'mode', k0)}
    <section class="sec"><h2>Something completely different</h2>${covers()}</section>
    <section class="sec"><h2>Chess, but different</h2><div class="knd">${['horses', 'pawns', 'checks', 'hill'].map(k => m(k)).join('')}${m('odds', 1)}</div></section>
    <section class="sec"><h2>Straight into the action</h2><div class="knd">${card(0, 'prac', 'middle', '#ffc94d', 'swords', 'A middle game', 'The opening is already done.', 'making a plan')}${card(0, 'prac', 'end', '#5fd0c5', 'flag', 'An endgame', 'Only a few pieces are left.', 'bringing it home')}</div></section>
    <section class="sec"><h2>For two</h2><div class="rows">${row('pass', 'users', '#ffc94d', 'Two players, one screen', 'As a team against Miku, or against each other')}${row('duel', 'timer', '#ff8ac0', 'Puzzle duel', 'The same ten puzzles for both. Who is faster?')}${can() ? row('online', 'globe', '#5fb7e8', 'Play online', user() ? 'Invite somebody to a real game' : 'First you need your login') : ''}</div></section>
    <section class="sec"><h2>Try things out</h2><div class="rows">${row('free', 'hand', '#8fca57', 'Free board', 'Move anything, set up anything, and see what is best')}</div><button class="asd" data-do="aside">${icon('layers')}Three more games, put aside</button></section></div>`; waitClicks(host, W, nav);
  };
  draw(); you().then(() => alive && draw());
  const odds = () => { const d = sheet(`<h2 class="h">What do they leave at home?</h2><div class="mnu">${Object.entries(LEAVE).map(([k, [t, i]]) => `<button data-l="${k}">${icon(i)}<span><b>${t}</b></span></button>`).join('')}</div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { d.close(); against(LEAVE[b.dataset.l][0], 'Against whom? Try somebody you could never beat.', w => nav('game', funGame('odds', w, null, b.dataset.l)), false); } }); }, kind = k => against(KINDS[k][0], KINDS[k][1], b => nav('game', funGame(k, b)));
  clicks(host, { mk: () => nav('partner'), mode: k => (k === 'odds' ? odds() : KINDS[k] ? kind(k) : nav(...(k === 'solo' ? ['solo'] : MODES[k].go({})))), prac: k => nav('game', practice(k)), pass: () => nav('pass'), duel: () => nav('duel'), online: () => (user() ? nav('online') : (toast('Make your login first'), nav('settings', { tab: 'me' }))), free: () => nav('free'), aside: () => { const d = sheet(`<h2 class="h">Put aside</h2><p class="sub">Funny once, but you learn less from them.</p><div class="mnu">${ASIDE.map(k => `<button data-k="${k}">${icon(KINDS[k][2])}<span><b>${KINDS[k][0]}</b><small>${KINDS[k][1]}</small></span></button>`).join('')}</div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { d.close(); kind(b.dataset.k); } }); } });
  return { destroy() { alive = false; } };
}
