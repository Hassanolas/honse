// One year on the board, counted move by move. No screen in here, so every number can be checked by itself.
import { Pos, START, dist, typeOf, colorOf, VAL } from './chess.js';

const DRAWN = ['draw', 'agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'];
/** won, drawn or lost, for games from here and from chess.com */
export const how = g => (g.res === 'win' ? 'w' : DRAWN.includes(g.res) ? 'd' : 'l');
const six = () => ({ p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 });
export const empty = () => ({ n: 0, w: 0, d: 0, l: 0, cc: 0, mv: 0, by: six(), walk: six(), took: six(), ch: 0, mate: 0, cas: 0, pro: 0, H: Array(24).fill(0), op: {}, long: null, quick: null, best: null, worst: null });
/** the same shape for every game. t: when it was over */
export const shape = g => ({ t: g.at || g.date * 1000, me: g.me, r: how(g), who: g.bot && g.bot !== 'chesscom' ? g.bot : '', cc: !g.bot || g.bot === 'chesscom', f: g.fen || (g.start && g.start.fen) || START, S: (g.steps && g.steps.length ? g.steps : g.moves) || [], op: g.opening && g.opening[1] ? g.opening[1].split(/[:,]/)[0].trim() : '' });

const BEFORE = 4; // so many moves are played first, so one sees how it came to this
/** how good a move is as the move of the year: brilliant, then a checkmate, then a great one, then the best move when it won something. 0: not that one */
function shine(s, P, m, Q, mate) {
  const v = m.cap ? VAL[typeOf(m.cap)] : 0; if (s.c === 'brilliant') return 3000 + v; if (mate) return 2000 + ({ p: 60, n: 50, k: 70, b: 30, r: 20, q: 0 })[typeOf(m.piece)] + v; if (s.c === 'great') return 1000 + v;
  return s.c === 'best' && v ? v - (Q.attackers(m.to, Q.turn).length ? VAL[typeOf(m.piece)] : 0) : 0;
}

/** adds one game to the numbers of a year. gives back false when it is too short to count */
export function add(T, x) {
  const g = shape(x); if (g.S.length < 4) return false; let P = new Pos(g.f), n = 0; const L = [];
  for (const s of g.S) {
    const m = P.find(s.uci); if (!m) break; const Q = P.play(m);
    if (P.turn === g.me) {
      const k = typeOf(m.piece), mate = Q.inCheck() && !Q.moves().length; n++; T.mv++; T.by[k]++; T.walk[k] += dist(m.from, m.to); if (m.cap) T.took[k]++; if (Q.inCheck()) T.ch++; if (mate) T.mate++; if (m.castle) T.cas++; if (m.promo) T.pro++;
      const at = () => { const a = Math.max(0, L.length - BEFORE); return { f: a < L.length ? L[a][0] : P.fen(), pre: L.slice(a).map(y => y[1]), u: s.uci, me: g.me, who: g.who, t: g.t, c: s.c, mate: mate ? 1 : 0 }; };
      const v = shine(s, P, m, Q, mate); if (v > 0 && (!T.best || v > T.best.v)) T.best = { v, ...at() };
      if (s.c === 'blunder' && s.loss > (T.worst ? T.worst.v : .2)) T.worst = { v: s.loss, ...at(), why: s.why ? { head: s.why.head, text: s.why.text, ar: (s.why.ar || []).filter(a => a[2] !== 'green') } : null, b: s.bestUci || '' };
    }
    L.push([P.fen(), s.uci]); P = Q;
  }
  if (!n) return false; T.n++; T[g.r]++; if (g.cc) T.cc++; T.H[new Date(g.t).getHours()]++;
  if (g.op) { const o = (T.op[g.op] = T.op[g.op] || { n: 0, w: 0, u: [] }); o.n++; if (g.r === 'w') o.w++; const u = g.S.slice(0, 8).filter((s, i, a) => a.slice(0, i + 1).every(y => y.c === 'book')).map(s => s.uci); if (u.length > o.u.length && g.f === START) { o.u = u; o.me = g.me; } }
  const e = { n, who: g.who, t: g.t, r: g.r }; if (!T.long || n > T.long.n) T.long = e; if (g.r === 'w' && (!T.quick || n < T.quick.n)) T.quick = e; return true;
}
/** all games of one year. old: the numbers of games that are not kept any more */
export function tally(games, Y, old = null) { const T = old ? { ...empty(), ...JSON.parse(JSON.stringify(old)) } : empty(), seen = new Set(); for (const g of games) { if (!g) continue; const t = g.at || g.date * 1000, k = Math.round(t / 1000); if (new Date(t).getFullYear() !== Y || seen.has(k)) continue; seen.add(k); add(T, g); } return T; }

/** the piece that took the most. gives back [type, how many] */
export const worker = T => Object.entries(T.took).sort((a, b) => b[1] - a[1] || VAL[b[0]] - VAL[a[0]])[0];
/** the hour around which most games were played, with the hours next to it */
export function hour(T) { let b = 0, v = -1; for (let h = 0; h < 24; h++) { const x = T.H[(h + 23) % 24] + 2 * T.H[h] + T.H[(h + 1) % 24]; if (T.H[h] && x > v) { v = x; b = h; } } return b; }
export const hourName = h => (h === 0 ? 'midnight' : h === 12 ? 'noon' : `${h % 12} ${h < 5 ? 'at night' : h < 12 ? 'in the morning' : h < 18 ? 'in the afternoon' : h < 22 ? 'in the evening' : 'at night'}`);
export const part = h => (h >= 22 || h < 5 ? 'night' : h < 12 ? 'morning' : h < 18 ? 'noon' : 'evening');
/** the opening that came up most. null when none came up twice */
export function opening(T) { const o = Object.entries(T.op).filter(([, x]) => x.n > 1).sort((a, b) => b[1].n - a[1].n || b[1].w - a[1].w)[0]; return o ? { name: o[0], ...o[1] } : null; }
/** from Nov on it is about this year, before that about the last one */
export const yearOf = (d = new Date()) => (d.getMonth() >= 10 ? d.getFullYear() : d.getFullYear() - 1);
/** December and January: the time in which everybody looks back */
export const season = (d = new Date()) => d.getMonth() === 11 || d.getMonth() === 0;
export { colorOf };
