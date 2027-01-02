// The signs on the moves follow chess.com's rules, as far as they are public.
import { state } from './store.js';
import { winAt } from './engine.js';
import { byLoss, isMiss, WINNING } from './coach.js';

/** the level that counts for the signs */
export const lvOf = n => Math.max(100, n || state.elo || 400);
/** both levels for a whole game */
export const lvBoth = (me, my, opp) => ({ [me]: lvOf(my), [me === 'w' ? 'b' : 'w']: lvOf(opp || my) });
const BADS = ['inaccuracy', 'mistake', 'miss', 'blunder'], back = w => Math.log(Math.max(.0001, Math.min(.9999, w)) / (1 - Math.max(.0001, Math.min(.9999, w)))) / .00368208;
/** games that were looked at before: the same signs as in new ones. a sign with a reason why it was bad stays a bad one */
export function relabel(g) {
  if (g.cc === 2 || !g.steps) return g; /* 2: games from 31 December until 1 January had the wrong rule for some hours */ let prev = 0; const other = g.me === 'w' ? 'b' : 'w', L = { [g.me]: lvOf(g.my), [other]: lvOf(g.opp || g.my) };
  const steps = g.steps.map(s => { const lv = L[s.turn] || L[g.me], E = s.line ? winAt(s.line, lv) : winAt({ cp: back(s.wb ?? .5) }, lv), A = s.wa >= .999 ? 1 : s.wa <= .001 ? 0 : winAt({ cp: back(s.wa ?? .5) }, lv), loss = Math.max(0, E - A), was = prev; prev = loss; if (!BADS.includes(s.c)) return { ...s, ep: loss }; const mate = s.line && s.line.mate > 0 && A >= .5, c = mate && (s.line.mate === 1 || A < WINNING) ? 'miss' : isMiss(E, A, loss, was) ? 'miss' : byLoss(loss); return { ...s, ep: loss, c: BADS.includes(c) ? c : 'inaccuracy' }; }); return { ...g, steps, cc: 2 };
}
