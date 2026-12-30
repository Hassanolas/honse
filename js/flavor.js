// The personal and playful layer of a game: goals, memory of earlier mistakes, roasts, references, combos.
import { typeOf, colorOf, nameOf, rank, file, dist, other, VAL } from './chess.js';
import { ref, roast, calm1 } from './talk.js';
import { isRude } from './persona.js';
import { words } from './say.js';
import { state, getGame } from './store.js';
import { YOU } from './you.js';
import { pick, el, plural } from './ui.js';

export const BAD = ['inaccuracy', 'mistake', 'miss', 'blunder'];
const HANG = ['hangMoved', 'hang', 'leftGuard', 'openLine', 'ignored'];
export const victim = w => (w ? w.v || ((w.head + ' ' + words(w.text)).match(/\b(queen|rook|bishop|knight|pawn)\b/) || [])[1] : null);
const big = s => s.why && HANG.includes(s.why.k) && ['queen', 'rook', 'bishop', 'knight'].includes(victim(s.why)) && (s.drop || 0) > 1.8;

// ---- a goal for every game, from what goes wrong most
const GOALS = {
  safety: { t: 'Leave no piece where it can be taken for free', ok: m => !m.some(s => big(s) && s.why.k !== 'ignored') }, threats: { t: 'Answer every attack on your pieces', ok: m => !m.some(s => big(s) && s.why.k === 'ignored') },
  opening: { t: 'Castle early', ok: m => m.some((s, i) => /^O-O/.test(s.san) && i < 10) }, free: { t: 'Punish at least half of their big mistakes', ok: (m, all, me) => { let a = 0, b = 0; all.forEach((s, i) => { if (s.turn !== me && ['blunder', 'mistake'].includes(s.c) && all[i + 1]) { a++; if (!BAD.includes(all[i + 1].c)) b++; } }); return !a || b / a >= .5; } },
  blunders: { t: 'No more than two blunders', ok: m => m.filter(s => s.c === 'blunder').length <= 2 }, combos: { t: 'Eight good moves in a row', ok: m => { let n = 0; for (const s of m) { n = BAD.includes(s.c) ? 0 : n + 1; if (n >= 8) return true; } return false; } },
};
export function goal(prac) { const f = ((YOU && YOU.ins && YOU.ins.focus) || ['safety', 'threats', 'opening']).filter(k => GOALS[k]).slice(0, 3), l = [...f, 'blunders', 'combos'].filter(x => !prac || x !== 'opening'), k = l[state.games.length % l.length]; return { k, t: GOALS[k].t }; }
export const goalMet = (k, steps, me) => GOALS[k].ok(steps.filter(s => s.turn === me), steps, me);

// ---- "you did this before"
let told = 0;
export function dejavu(n) {
  if (!n.why || Date.now() - told < 12e4 || Math.random() > .5) return ''; const v = victim(n.why), all = [...((YOU && YOU.games) || []).filter(g => !g.coached).map(g => [g, g.date * 1000]), ...state.games.slice(-12).map(g => [getGame(g.id), g.at]).filter(x => x[0])].reverse();
  for (const [g, t] of all) { const i = g.steps.findIndex(s => s.turn === g.me && s.c === 'blunder' && s.why && s.why.k === n.why.k && victim(s.why) === v); if (i >= 0) { told = Date.now(); const d = new Date(t), days = Math.round((new Date().setHours(12, 0, 0, 0) - new Date(t).setHours(12, 0, 0, 0)) / 864e5); return ` You did the same thing ${days < 1 ? 'earlier today' : days === 1 ? 'yesterday' : 'on ' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}.`; } } return '';
}

/** Was that REALLY stupid? Then she drops the smile for one line. Returns {head, calm, mood} or null */
export function rage(n, level) {
  if (state.set.roast === 'kind') return null; const w = n.why; if (!w) return null; if (isRude()) { if (n.c !== 'blunder' && Math.random() < .5) return null; const v = victim(w), p = HANG.includes(w.k) && ['queen', 'rook', 'knight', 'bishop'].includes(v) && (n.drop || 0) > 1.4 ? v : null; return n.c === 'inaccuracy' ? null : { head: roast(w.k === 'missMate' && !/right there/.test(words(w.text)) ? 'any' : w.k, p, level), calm: calm1(), mood: 'snap', piece: p }; } const v = victim(w), cheap = HANG.includes(w.k) && ['queen', 'rook', 'knight', 'bishop'].includes(v) && (n.drop || 0) >= 2.4, mate1 = (w.k === 'missMate' && /right there/.test(words(w.text))) || w.k === 'allowMate' || w.k === 'stalemate';
  if (!(n.c === 'blunder' && cheap) && !mate1 && !((n.drop || 0) >= 5 && n.c === 'blunder')) return null; if (state.set.roast === 'mild' && !(v === 'queen' || mate1)) return null;
  return { head: roast(w.k, cheap ? v : null, level), calm: calm1(), mood: 'snap', piece: v };
}

/** a reference that belongs to this move */
export function flavor(G, n, mine) {
  const m = n.m, P = G.nodes[G.nodes.indexOf(n) - 1]?.pos; if (!P) return ''; const S = P.turn, t = typeOf(m.piece), k = (n.why && (n.why.kinds || [n.why.k])) || [], bad = BAD.includes(n.c), my = G.nodes.filter((x, i) => i && G.nodes[i - 1].pos.turn === G.me && x.c), i = my.indexOf(n), before = my[i - 1], rel = s => (S === 'w' ? rank(s) : 7 - rank(s));
  if (P.full === 39 && !G.s39) { G.s39 = 1; return ref('n39', true); }
  if (mine && (G.combo || 0) >= 12 && !G.sFc && !bad) { G.sFc = 1; const x = ref('fullcombo', true); if (x) return x; } if (P.full === 7 && !G.s7) { G.s7 = 1; if (Math.random() < .3) { const x = ref('group7', true); if (x) return x; } }
  if (m.enp) return ref(mine ? 'enpassantMe' : 'enpassant', true); if (t === 'p' && rel(m.from) === 5 && rel(m.to) === 6) { const x = ref('sixseven', true); if (x) return x; }
  if (mine) {
    const could = P.moves().some(x => x.enp); if (could && !G.sEp) { G.sEp = 1; const x = ref('enpassantNo', true); if (x) return x; }
    if (t === 'k' && P.full === 2 && P.phase() === 'opening' && ['e2', 'e7'].includes(nameOf(m.to))) return ref('bongcloud', true); if (m.promo) return ref(m.promo === 'q' ? 'queen' : 'underpromo', true);
    if (bad) { if (i > 1 && BAD.includes(my[i - 1].c) && BAD.includes(my[i - 2].c) && !G.sTri) { G.sTri = 1; return ref('triple', true); } if (before && before.wa > .72 && n.wa < .32) return ref('collapse', true) || ref('throwing', true); const v = victim(n.why); if (n.c === 'blunder' && v === 'queen') return ref('queenlost'); if (k.includes('ignored')) return ref('fine'); if (n.why && n.why.k === 'earlyQueen') return ref('earlyqueen'); if (t === 'p' && [0, 7].includes(file(m.from)) && P.phase() === 'opening') return ref('sidequest'); if (n.why && n.why.head === 'Bad trade') return ref('deal'); return n.c === 'blunder' ? ref(Math.random() < .5 ? 'blunder' : 'cube') : ''; }
    // small things that are fun to notice
    const c = m.cap && typeOf(m.cap), Q = n.pos, count = (col, x) => Q.b.filter(z => z && typeOf(z) === x && colorOf(z) === col).length; if (m.promo === 'q' && count(S, 'q') > 1) { const x = ref('second', true); if (x) return x; }
    if (n.pos.inCheck()) { G.chkN = (G.chkN || 0) + 1; if (G.chkN === 3) { const x = ref('checkchain', true); if (x) return x; } } else G.chkN = 0; if (c === 'q' && t !== 'q') { const x = ref('bigtake'); if (x) return x; } if (c === 'q' && t === 'q') { const x = ref('queentrade'); if (x) return x; } if (t === 'k' && P.phase() === 'endgame' && rel(m.to) >= 4 && !G.sWalk) { G.sWalk = 1; const x = ref('kingwalk', true); if (x) return x; }
    if (t === 'b' && dist(m.from, m.to) >= 5) { const x = ref('bishoplong'); if (x) return x; } if (t === 'b' && ['b2', 'g2', 'b7', 'g7'].includes(nameOf(m.to)) && P.phase() === 'opening') { const x = ref('sniper'); if (x) return x; } if (t === 'n' && rel(m.to) === 0) { const x = ref('knightback'); if (x) return x; } if (t === 'p' && [0, 7].includes(file(m.from)) && rel(m.to) >= 4 && P.phase() !== 'endgame') { const x = ref('hpawn'); if (x) return x; }
    if (t === 'r' && Q.b.some((z, s) => z && s !== m.to && typeOf(z) === 'r' && colorOf(z) === S && file(s) === file(m.to))) { const x = ref('doubled'); if (x) return x; } if (Q.phase() === 'endgame' && P.phase() !== 'endgame' && !G.sEnd) { G.sEnd = 1; const x = ref('endgame', true); if (x) return x; } if (Q.b.filter(z => z && colorOf(z) === other(S)).length === 1 && !G.sLone) { G.sLone = 1; const x = ref('lone', true); if (x) return x; }
    if (G.bot && G.bot.lvl > (state.elo || 400) + 350 && n.wa > .8 && !G.sUnd) { G.sUnd = 1; const x = ref('underdog', true); if (x) return x; } if (m.castle && P.full > 14) return ref('castlelate', true) || ref('castle');
    if (m.castle) return ref('castle'); if (n.c === 'brilliant') return ref('sac', true); if (t === 'q' && !m.cap && ['great', 'best'].includes(n.c) && n.pos.inCheck()) { const x = ref('slay'); if (x) return x; } if (k.includes('disc')) return ref('disc'); if (k.includes('skewer')) return ref('skewer'); if (k.includes('fork')) return ref(t === 'n' ? 'knightfork' : 'fork'); if (k.includes('trap')) return ref('trap'); if (k.includes('pin')) return ref('pin'); if (k.includes('openfile') || k.includes('seventh')) return ref('openfile');
    if (before && before.wa < .34 && n.wa > .6) return ref('comeback', true); if (n.c === 'great') return ref('great'); if (i > 1 && m.cap && my[i - 1].m.cap && my[i - 2].m.cap) return ref('greed'); if (before && n.wa - before.wa > .22) return ref('stonks'); if ('brq'.includes(t) && dist(m.from, m.to) > 4) return ref('line'); if (n.c === 'book') return ref('book'); if (k.includes('kingatt') || k.includes('mateThreat')) return ref('cook'); return n.c === 'best' && !m.cap ? ref('quiet') : '';
  }
  if (bad && n.c !== 'inaccuracy') { const w = my[my.length - 1]; if (w && w.c === 'blunder' && (w.drop || 0) > 1.6 && !G.sLk) { G.sLk = 1; const x = ref('lucky', true); if (x) return x; } return ref('gift'); } if (t === 'q' && P.full <= 5 && !m.cap) return ref('ragebait'); const q = n.pos.b, has = (c, x) => q.filter(z => z && typeOf(z) === x && colorOf(z) === c).length; if (has(S, 'q') && !has(other(S), 'q') && has(other(S), 'p') >= 6 && !G.sGor) { G.sGor = 1; return ref('gorilla'); } return '';
}
export const startLine = b => ref(b.id === 'fish' ? 'stockfish' : b.id === 'vera' ? 'vera' : ['sable', 'mort'].includes(b.id) ? 'high' : new Date().getHours() < 5 && new Date().getHours() >= 1 ? 'night' : (() => { const g = state.games.filter(x => Date.now() - x.at < 4 * 36e5).length; return g === 3 ? 'thirsty' : g >= 6 ? 'hooked' : ''; })(), true);

// ---- effects
export function rewind(b) { const v = el('<div class="vhs"><b>◀◀ REWIND</b></div>'); b.root.append(v); setTimeout(() => v.remove(), 640); }
export function shaw(b, s) { const [x, y] = b.xy(s), v = el(`<div class="shaw" style="left:${(x + .5) * 12.5}%;top:${(y + .3) * 12.5}%">SHAW!</div>`); b.root.append(v); setTimeout(() => v.remove(), 900); }
