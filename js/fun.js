// All games in one place: the completely different ones, chess with a twist, things for two, and boards to try something on.
import { $, esc, icon, clicks, sheet, toast } from './ui.js';
import { state } from './store.js';
import { BOTS } from './bots.js';
import { diff } from './tower.js';
import { KINDS, LEAVE, funGame } from './variants.js';
import { fun } from './basement.js';
import { soloDone, N } from './solo.js';
import { can, user } from './cloud.js';
import { waits, waitRow, waitClicks } from './resume.js';

/** the three big ones, also on the first page */
export const covers = () => { const F = fun(), r = F.ride || {}, b = F.base || {}, s = soloDone(); return `<div class="fng"><button class="fnc" data-do="go" data-x="ride"><img src="img/fun/ride.webp" alt=""><span><b>Night Ride</b><small>${r.pts ? `Your best: ${r.pts} points` : 'Jump to the music'}</small></span></button><button class="fnc" data-do="go" data-x="basement"><img src="img/fun/base.webp" alt=""><span><b>The Basement</b><small>${b.w ? `Back up ${b.w === 1 ? 'once' : b.w + ' times'}` : b.deep ? `Deepest: room ${b.deep}` : 'How deep do you get?'}</small></span></button><button class="fnc" data-do="go" data-x="solo"><img src="img/fun/solo.webp" alt=""><span><b>One Chain</b><small>${s ? `${s} of ${N} levels` : `${N} levels`}</small></span></button></div>`; };
/** who should play against you? */
export function against(title, text, go, pickNear = true) {
  const L = BOTS.filter(b => !b.secret && b.id !== 'fish'), near = [...L].sort((a, b) => Math.abs(a.lvl - state.elo - 60) - Math.abs(b.lvl - state.elo - 60))[0]; const d = sheet(`<h2 class="h">${title}</h2><p class="sub">${text}</p><div class="agl">${L.map(b => `<button data-b="${b.id}" class="${pickNear && b === near ? 'on' : ''}"><img src="img/bots/${b.id}_neutral.webp" alt="" loading="lazy"><b>${esc(b.name)}</b><small>${diff(b)[0]}</small></button>`).join('')}</div>`, { cls: 'wide' });
  const o = $('.agl .on', d.root); if (o) requestAnimationFrame(() => o.scrollIntoView({ block: 'center' })); d.root.addEventListener('click', e => { const b = e.target.closest('[data-b]'); if (b) { d.close(); go(b.dataset.b); } });
}
export function games(host, o, nav) {
  const W = waits('base ride solo free pass room'), row = (k, i, c, t, s) => `<button class="lstg" data-do="${k}"><span class="sy" style="background:${c}">${icon(i)}</span><span><b>${t}</b><small>${s}</small></span>${icon('chevron-right')}</button>`;
  host.innerHTML = `<div class="page funp"><header class="pt"><span class="sy" style="background:#b79cf2">${icon('gamepad-2')}</span><div><h1>Games</h1></div></header>${waitRow(W)}
    <section class="sec"><h2>Something completely different</h2>${covers()}</section>
    <section class="sec"><h2>Chess, but different</h2><div class="knd">${Object.entries(KINDS).map(([k, x]) => `<button data-do="kind" data-x="${k}" style="--c:${x[3]}"><span class="sy">${icon(x[2])}</span><b>${x[0]}</b><small>${x[1]}</small></button>`).join('')}<button data-do="odds" style="--c:#7fd3c8"><span class="sy">${icon('hand-coins')}</span><b>Head start</b><small>Somebody much stronger leaves a few pieces at home.</small></button></div></section>
    <section class="sec"><h2>For two</h2><div class="rows">${row('pass', 'users', '#ffc94d', 'Two players, one screen', 'The board turns around after every move')}${row('duel', 'timer', '#ff8ac0', 'Puzzle duel', 'The same ten puzzles for both. Who is faster?')}${can() ? row('online', 'globe', '#5fb7e8', 'Play online', user() ? 'Invite somebody to a real game' : 'First you need your login') : ''}</div></section>
    <section class="sec"><h2>Try things out</h2><div class="rows">${row('free', 'hand', '#8fca57', 'Free board', 'Move anything, set up anything, and see what is best')}</div></section></div>`;
  waitClicks(host, W, nav); clicks(host, { go: x => nav(x), kind: k => against(KINDS[k][0], KINDS[k][1], b => nav('game', funGame(k, b))), odds: () => { const d = sheet(`<h2 class="h">What do they leave at home?</h2><div class="mnu">${Object.entries(LEAVE).map(([k, [t, i]]) => `<button data-l="${k}">${icon(i)}<span><b>${t}</b></span></button>`).join('')}</div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { d.close(); against(LEAVE[b.dataset.l][0], 'Against whom? Try somebody you could never beat.', w => nav('game', funGame('odds', w, null, b.dataset.l)), false); } }); }, pass: () => nav('pass'), duel: () => nav('duel'), online: () => (user() ? nav('online') : (toast('Make your login first'), nav('settings', { tab: 'me' }))), free: () => nav('free') });
}
