// One goal for the next year. Picked at the end of "Your year", and to be seen with a bar on the page about Honse.
import { icon, sheet, clicks, esc } from './ui.js';
import { state, save } from './store.js';
import { BOTS } from './bots.js';
import { known } from './cast.js';
import { TOPICS } from './road.js';

const beaten = () => BOTS.filter(b => (state.tower[b.id] || {}).w).length, solved = () => Math.max((state.puz.seen || []).length, ((state.fun || {}).cnt || {}).pz || 0), steps = () => ((state.road && state.road.ch) || []).reduce((n, c) => n + Object.keys(c.d || {}).length, 0), round = (x, k) => Math.ceil(x / k) * k, ROAD = Object.keys(TOPICS).length * 10; // every land has nine steps and a gate
/** id: [symbol, colour, words for the value b, where it stands now, the value to reach, a word for the bar] */
const G = {
  lvl: ['trending-up', '#ffc94d', b => `Reach level ${b}`, () => state.elo, a => round(a + 180, 50), 'level'],
  puz: ['puzzle', '#8fca57', b => `Solve ${b} puzzles`, solved, a => round(a + 480, 100), 'puzzles'],
  top: ['castle', '#ff9d6b', b => (b >= BOTS.length ? 'Beat every opponent in the tower' : `Beat ${b} opponents`), beaten, a => (a < 8 ? 10 : BOTS.length), 'beaten'],
  path: ['map', '#5fb7e8', b => (b >= ROAD ? 'Walk the whole Path' : `Walk ${b} steps on the Path`), steps, a => Math.min(ROAD, round(a + 40, 10)), 'steps'],
};
/** what can be picked right now */
export const goals = () => Object.keys(G).filter(k => (k !== 'lvl' || known()) && (k !== 'top' || beaten() < BOTS.length) && (k !== 'path' || steps() < ROAD)).map(k => { const g = G[k], a = g[3](), b = g[4](a); return { k, ic: g[0], col: g[1], t: g[2](b), a, b }; });
export function pick(k, y) { const g = goals().find(x => x.k === k); if (g) { state.goal = { y, k, a: g.a, b: g.b }; save(); } return g; }
/** the goal somebody has, and how far it is. null: none yet */
export function goal() { const s = state.goal, g = s && G[s.k]; if (!g) return null; const v = g[3](), pc = Math.max(0, Math.min(100, Math.round(100 * (v - s.a) / Math.max(1, s.b - s.a)))); return { ...s, ic: g[0], col: g[1], t: g[2](s.b), v, pc, unit: g[5], done: v >= s.b }; }
const cards = (now = '') => `<div class="gls">${goals().map(g => `<button data-do="goal" data-x="${g.k}" style="--c:${g.col}" aria-pressed="${now === g.k}">${icon(g.ic)}<b>${esc(g.t)}</b></button>`).join('')}</div>`;
export { cards as goalCards };
/** the card on the page about Honse */
export function goalCard() {
  const g = goal(); if (!g) return ''; return `<section class="sec glc"><h2>Your goal for ${g.y}</h2><div class="glb${g.done ? ' ok' : ''}" style="--c:${g.col}"><span class="sy">${icon(g.done ? 'party-popper' : g.ic)}</span><div><b>${esc(g.t)}</b><div class="prog"><i style="width:${g.pc}%"></i></div><small>${g.done ? 'Done! What a year!' : `${g.v} of ${g.b} ${g.unit}`}</small></div><button class="b s" data-do="newgoal">Change</button></div></section>`;
}
/** another one */
export function changeGoal(then) { const y = (state.goal || {}).y || new Date().getFullYear(), S = sheet(`<h2 class="h">Your goal for ${y}</h2>${cards((state.goal || {}).k)}`); clicks(S.root, { goal: k => { pick(k, y); S.close(); then(); } }); }
