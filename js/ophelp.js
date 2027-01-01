// Opening help in a real game: what they just played, what it wants, and why our answer works against exactly that.
// First she shows the move and the reason. When somebody played it right twice she only asks, and after four times she trusts them.
import { AGAINST } from '../data/against.js';
import { REP } from '../data/repertoire.js';
import { Pos } from './chess.js';
import { facts, sayFacts } from './coach.js';
import { pieces } from './say.js';
import { state, save } from './store.js';
import { talkOf } from './talklevel.js';
import { seeks, helps } from './seek.js';
import { win } from './engine.js';
import { icon, esc } from './ui.js';

/** "Just play" means no help at all, so there it only comes when somebody switched it on */
export const on = () => (helps() === 'play' ? state.set.oph === true : state.set.oph !== false);
export const SAY = { ask: 'What is your answer?', next: 'What is your next move?', know: 'You know this one!', start: 'Your opening: the Vienna!', plan: 'Next step!', rule: 'Pieces out, castle, then attack.' };
/** how often a new move is shown before she only asks: once for somebody who wants to find things alone */
const TWICE = () => (seeks() ? 1 : 2);
const short = k => { let h = 5381; for (const c of k) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
let T = null, G9 = null;
function* growing() {
  const T = { w: new Map(), b: new Map() };
  for (const r of REP) for (const l of r.lines) { let p = new Pos(); l.moves.split(' ').forEach((s, i) => { const m = p.parse(s), M = T[r.me]; if (p.turn === r.me && !M.has(p.key())) M.set(p.key(), { uci: m.uci, n: (l.n && l.n[i + 1]) || '' }); p = p.play(m); }); yield; }
  for (const [mv, name, them, us, a] of AGAINST) { let p = new Pos(); for (const s of mv.split(' ')) p = p.play(p.parse(s)); T[p.turn].set(p.key(), { uci: p.parse(a).uci, name, them, us }); yield; }
  return T;
}
function tree() { if (T) return T; G9 = G9 || growing(); let r; do r = G9.next(); while (!r.done); return (T = r.value); }
/** ahead of time and in small bites, so the first move of a match doesn't have to wait for it */
export async function warmTree() { G9 = G9 || growing(); while (!T) { const r = G9.next(); if (r.done) { T = r.value; return; } await new Promise(f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 40))); } }
/** does this game get any? */
export const fits = g => on() && g.coach && !g.clk && !g.cfg.rule && !g.cfg.start && !g.cfg.prac && g.oph !== false && talkOf().id !== 'silent';
/** for the move that comes now: {arrow, say}, or null. slip: their last move was a mistake */
export async function help(g, slip = false) {
  g.helping = null; if (!fits(g)) return null; const ply = g.nodes.length - 1, p = g.cur.pos, t = tree()[g.me].get(p.key()), D = state.oph = state.oph || {}; if (ply > 15 || p.inCheck()) return null;
  if (t) {
    const k = short(p.key()), c = D[k] || 0, m = p.find(t.uci), arrow = [[m.from, m.to, 'green']], P = x => esc(pieces(x, p, g.me)), first = !ply; if (c > 3 && !t.name) return null;
    const why = t.name ? `${P(t.them)} <b>${P(t.us)}</b>` : t.n ? P(t.n) : SAY.rule, head = first ? SAY.start : t.name || SAY.plan; g.helping = { uci: m.uci, k, shown: c < TWICE() };
    if (c < TWICE()) return { arrow, say: { mood: 'point', hon: 'think', head, text: why, loud: true } };
    return { arrow: null, say: { mood: 'think', hon: 'think', head: t.name || SAY.know, text: `${t.name && c < 4 ? P(t.them) + ' ' : ''}${t.name ? SAY.ask : SAY.next}`, loud: true, extra: `<button class="b g2" data-do="oshow">${icon('eye')}Show me</button>` }, full: { arrow, say: { mood: 'point', head, text: why, loud: true, instant: true } } };
  }
  if (slip || ply > 11 || p.hanging(g.me).some(h => h.gain >= .9)) return null; const a = await g.look(); if (!a || !a.lines.length || a.lines[0].mate) return null;
  // off the known path: the best move that brings somebody out
  for (const l of a.lines) { if (win(a.lines[0]) - win(l) > .03) break; const m = p.find(l.uci), F = facts(p, m, { pv: l.pv, me: g.me, last: g.cur.m || null, line: l }), f = F.find(x => ['castle', 'develop', 'centre', 'free', 'wins', 'fork'].includes(x.k)); if (!f || (F[0].w > 60 && F[0] !== f)) continue; const y = sayFacts(F, 2); g.helping = { uci: m.uci, k: 'x', shown: true }; return { arrow: [[m.from, m.to, 'green']], say: { mood: 'point', hon: 'think', head: SAY.plan, text: esc(y.text), loud: true } }; }
  return null;
}
/** the player moved. was it the one? */
export function played(g, uci) { const h = g.helping; g.helping = null; if (!h || h.k === 'x') return; const D = state.oph = state.oph || {}; if (h.uci === uci) D[h.k] = (D[h.k] || 0) + 1; else if (!h.shown) D[h.k] = Math.max(0, (D[h.k] || 0) - 1); save(); }
/** every written sentence, for her voice */
export const LINES = () => [...AGAINST.flatMap(([mv, name, them, us]) => { let p = new Pos(); for (const s of mv.split(' ')) p = p.play(p.parse(s)); return [name, pieces(them, p, p.turn), pieces(us, p, p.turn)]; }), ...Object.values(SAY)];
