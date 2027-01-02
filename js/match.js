// A game is more than moves: two names on a poster, a mission made for this player, opponents who remember the last time,
// and a way back to the moment where it went wrong. Every number is counted in the player's own games (insights.js) or in the game itself.
import { el, $, wait, calm, icon, esc, pick, sheet } from './ui.js';
import { state, getGame } from './store.js';
import { victim } from './flavor.js';
import { YOU } from './you.js';
import { Fight, CUT } from './fight.js';
import { BRUSH } from './brush.js';
import { pic, known } from './cast.js';
import { diff } from './tower.js';
import { play as snd, babble } from './sound.js';
import { shake, fxOn } from './fx.js';
import { sayAs } from './voice.js';
import { DARES } from './wheel.js';

const BAD = ['inaccuracy', 'mistake', 'miss', 'blunder'], S = () => (YOU && YOU.ins && YOU.ins.skills) || {}, G = () => (YOU && YOU.ins && YOU.ins.n) || 0;
/** how often this usually happens in one game. null: too few games to say */
const usual = (...L) => { const l = L.map(k => S()[k]).filter(s => s && !s.puz); return l.length && G() >= 5 ? l.reduce((n, s) => n + s.n, 0) / G() : null; };
/** how often it may happen and the mission is still done */
const may = (...L) => { const u = usual(...L); return u === null ? 1 : u >= 3 ? Math.floor(u / 2) : u >= 1 ? 1 : 0; };
const slip = (s, L) => BAD.includes(s.c) && s.why && L.includes(s.why.skill), n1 = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`), often = (...L) => { const u = usual(...L); return u === null || u < .8 ? '' : ` Usually it is ${u < 1.5 ? 'about once' : `about ${n1(Math.round(u))}`} per game.`; };

/** look(my moves, all moves, me) -> {x: short for the button, ok: done so far, bad: something went wrong, end: what it says after the game} */
const MISSION = {
  threats: { t: 'See every attack', how: 'After each of their moves, ask: what does it attack?', ic: 'eye', look: my => { const a = my.filter(s => s.at || slip(s, ['threats'])), b = a.filter(s => slip(s, ['threats'])).length, n = a.length; return { x: n ? `${n - b}/${n}` : '', ok: b <= may('threats'), bad: b, end: n ? `You saw ${n - b} of ${n} attacks.${b ? ` You missed it ${n1(b)}.${often('threats')}` : ''}` : 'They hardly attacked anything.' }; } },
  safety: { t: 'Give nothing away', L: ['safety', 'count', 'trades'], how: 'Before you let go of a piece, ask: can anything take it here?', ic: 'shield-check', look: my => { const L = MISSION.safety.L, b = my.filter(s => slip(s, L)).length; return { x: String(b), ok: b <= may(...L), bad: b, end: b ? `You gave something away ${n1(b)}.${often(...L)}` : 'You gave nothing away!' }; } },
  free: { t: 'Take every present', how: 'After each of their moves, ask: did they leave something for me?', ic: 'gem', look: (my, all, me) => { let n = 0, b = 0; all.forEach((s, i) => { if (s.turn !== me && ['blunder', 'mistake'].includes(s.c) && all[i + 1]) { n++; if (BAD.includes(all[i + 1].c)) b++; } }); return { x: n ? `${n - b}/${n}` : '', ok: !n || b / n <= .5, bad: b, end: n ? `They slipped ${n1(n)}, and you used it ${n - b ? n1(n - b) : 'never'}.` : 'They left nothing for you.' }; } },
  opening: { t: 'Castle early', how: 'Knights and bishops out, then castle. Before move ten!', ic: 'castle', look: my => { const i = my.findIndex(s => /^O-O/.test(s.san)), late = i < 0 && my.length >= 10; return { x: i >= 0 ? '' : late ? '' : `${my.length}/10`, ok: i >= 0 && i < 10, open: i < 0 && !late, done: i >= 0 && i < 10, bad: late || i >= 10 ? 1 : 0, end: i < 0 ? 'Your king never castled.' : `You castled on move ${i + 1}.` }; } },
  blunders: { t: 'Two blunders at most', how: 'No hurry. Look twice before every move.', ic: 'target', look: my => { const b = my.filter(s => s.c === 'blunder').length; return { x: `${b}/2`, ok: b <= 2, bad: b, end: b ? `You blundered ${n1(b)}.` : 'Not one single blunder!' }; } },
  combos: { t: 'Eight good moves in a row', how: 'One good move after the other. A mistake, and it starts again.', ic: 'flame', look: my => { let n = 0, top = 0; for (const s of my) { n = BAD.includes(s.c) ? 0 : n + 1; top = Math.max(top, n); } return { x: top >= 8 ? '' : `${n}/8`, ok: top >= 8, open: top < 8, done: top >= 8, bad: 0, end: `Your longest row: ${top} good ${top === 1 ? 'move' : 'moves'}.` }; } },
};
MISSION.combos2 = MISSION.combos; // old name in saved games
/** the mission of the next game: what costs the most comes up the most */
export function goal(prac) {
  const f = ((YOU && YOU.ins && YOU.ins.focus) || ['threats', 'safety', 'opening']).map(k => (k === 'combos' ? 'free' : k)).filter((k, i, a) => MISSION[k] && a.indexOf(k) === i).slice(0, 3), a = f[0] || 'threats', L = [a, f[1] || 'safety', a, f[2] || 'blunders', 'blunders', a, 'combos'].filter(x => !prac || x !== 'opening'), k = L[state.games.length % L.length]; return { k, t: MISSION[k].t };
}
/** a mission somebody asked for, or a dare of the wheel */
const M9 = k => MISSION[k] || DARES[k] || MISSION.blunders;
export const goalOf = k => (MISSION[k] || DARES[k] ? { k, t: M9(k).t } : goal());
export const goalMet = (k, steps, me) => M9(k).look(steps.filter(s => s.turn === me), steps, me).ok;
export const goalEnd = (k, steps, me) => M9(k).look(steps.filter(s => s.turn === me), steps, me).end;
export const goalHow = k => M9(k).how;

/** the small button on top of the board: how it stands. taps tell what the mission was */
export class Mission {
  constructor(st, g) { this.st = st; this.g = g; this.m = M9(g.k); const h = $('.hd .more', st.root); this.e = el(`<button class="msn" aria-label="Your mission: ${esc(this.m.t)}">${icon(this.m.ic)}<b></b></button>`); h.before(this.e); this.e.addEventListener('click', () => this.tell()); this.last = null; }
  /** steps: everything played so far */
  set(steps, me) {
    const r = this.r = this.m.look(steps.filter(s => s.turn === me), steps, me), b = $('b', this.e), p = this.last; b.textContent = r.x; b.hidden = !r.x; this.e.classList.toggle('no', !r.ok && !r.open); this.e.classList.toggle('ok', !!r.done); if (p && !calm()) { if (r.bad > p.bad) this.e.animate([0, -6, 6, -4, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 380 }); else if (r.x !== p.x || r.done !== p.done) this.e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 340, easing: 'cubic-bezier(.3,1.2,.5,1)' }); } this.last = r;
  }
  tell() { const u = this.r || { x: '' }; sheet(`<div class="msw"><span class="sy">${icon(this.m.ic)}</span><div><small>Your mission</small><h2 class="h">${this.m.t}</h2><p>${this.m.how}</p>${u.x || u.done ? `<p class="now">${icon(u.ok || u.open ? 'check' : 'x')}${u.end}</p>` : ''}</div></div>`); }
}

/** how it stands between the two of them: "You 1, Sam 3" */
export const score = b => { const t = state.tower[b.id]; return t && t.w + t.l ? `${t.w} : ${t.l}` : ''; };
/** what they say first. they remember how the last game ended */
export function hello(b) {
  const l = [...(state.games || [])].reverse().find(g => g.bot === b.id && !g.prac), Y = b.say || {}, L = l && (l.res === 'win' ? Y.lost1 : l.res === 'draw' ? null : Y.won1); return L && L.length && Math.random() < .8 ? pick(L) : Y.hi ? pick(Y.hi) : '';
}
let seen = { b: '', t: 0 };
/** the poster before a game. a tap ends it. resolves when the board is free */
export const TWO = ['Two against one? I like that!', 'Two brains! I only have one. It is a big one, though.', 'Whisper as much as you like. I hear everything!', 'You two again? Good. Bring snacks.', 'No fighting! Only with me.'];
export async function versus(st, bot, mission, duo) {
  const F = new Fight(st, bot.pic || bot.id), n = F.layer('vs mt'), sc = duo ? '' : score(bot), t = duo ? pick(TWO) : hello(bot), again = seen.b === bot.id && Date.now() - seen.t < 9e5; seen = { b: bot.id, t: Date.now() };
  n.innerHTML = `<div class="vsl${duo ? ' duo5' : ''}"><img src="${pic('honse', 'hype')}" alt="">${duo ? `<img class="w5" src="${pic('honse', 'cool')}" alt=""><b>${esc(duo.a)} and ${esc(duo.b)}</b><small>One team</small>` : `<b>Honse</b>${known() ? `<small>Level ${state.elo}</small>` : ''}`}</div><div class="vsr" style="--c:${bot.col}"><img src="${F.face('neutral')}" alt=""><b>${esc(bot.name)}</b><small>${diff(bot)[0]}</small>${t ? '<p class="fsy"></p>' : ''}</div>${CUT}<strong>${BRUSH()}${sc ? `<i>${sc}</i>` : 'VS'}</strong>${mission ? `<div class="vms">${icon('target')}<span><small>Your mission</small><b>${esc(mission)}</b></span></div>` : ''}`;
  snd(bot.id === 'miku' ? 'boss' : 'start'); let tap; const off = new Promise(r => { tap = r; n.addEventListener('pointerdown', r); }); await Promise.race([wait(calm() ? 150 : 430), off]); if (fxOn()) shake(n, .7); snd('slam');
  const b = $('.fsy', n), talk = async () => { if (!b) return wait(again ? 900 : 1500); b.classList.add('on'); const v = sayAs(bot.pic || bot.id, t); babble(b, t, bot.pic || bot.id, 26, v); const s = await Promise.race([v, wait(700).then(() => 0)]); await wait(Math.max(again ? 900 : 1500, Math.min(2500, (s || t.length * 42) + 300))); };
  await Promise.race([talk(), off]); tap(); n.classList.add('out'); await wait(280); n.remove(); return t;
}
/** little comic signs for the picture of the opponent */
const SIGN = {
  dots: '<i></i><i></i><i></i>', wow: '<b>!!</b>', zzz: '<b>z</b><b>z</b><b>z</b>',
  vein: '<svg viewBox="0 0 24 24"><path d="M9 2c0 4-3 7-7 7M22 9c-4 0-7-3-7-7M15 22c0-4 3-7 7-7M2 15c4 0 7 3 7 7" fill="none" stroke="#e8322a" stroke-width="3.6" stroke-linecap="round"/></svg>',
  sweat: '<svg viewBox="0 0 24 24"><path d="M12 2c4 6 6.500 9.300 6.500 13a6.500 6.500 0 0 1-13 0C5.500 11.300 8 8 12 2z" fill="#7fd0ff" stroke="#fff" stroke-width="1.600"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M9 18V5l11-2v13" fill="none" stroke="#ffd35a" stroke-width="2.600" stroke-linejoin="round"/><circle cx="6.500" cy="18" r="3" fill="#ffd35a"/><circle cx="17.500" cy="16" r="3" fill="#ffd35a"/></svg>',
};
export const signOf = k => (SIGN[k] && !calm() ? `<span class="sgn s-${k}" aria-hidden="true">${SIGN[k]}</span>` : '');
/** what went wrong against them the last time, when it was a whole piece */
export function before(b) {
  const l = [...(state.games || [])].reverse().find(g => g.bot === b.id && !g.prac), g = l && l.res !== 'win' && getGame(l.id); if (!g || !g.steps) return '';
  const w = g.steps.filter(s => s.turn === g.me && s.c === 'blunder' && s.why).sort((x, y) => (y.drop || 0) - (x.drop || 0))[0], v = w && (w.why.v || victim(w.why)); return ['queen', 'rook', 'bishop', 'knight'].includes(v) ? `Last time you lost your ${v}. Keep an eye on ${v === 'queen' ? 'her' : 'it'} today!` : '';
}
/** somebody just lost the queen: a big picture of it, once in a game */
export async function cutIn(st, bot, won, word) { if (calm()) return; const F = new Fight(st, bot.pic || bot.id); F.hud = () => {}; await F.crash(won, word); }
