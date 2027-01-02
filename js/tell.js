// What the coach can answer without any AI, in every version of the app: short, one or two sentences, and every one of them checked on the board or with the engine.
import { NAME, typeOf, nameOf, other } from './chess.js';
import { engine } from './brain.js';
import { CLASS, scoreText, piece, capT, facts, sayFacts } from './coach.js';
import { threatOf, explainMove, surely } from './review.js';
import { words } from './say.js';

const PC = { king: 'k', queen: 'q', rook: 'r', tower: 'r', bishop: 'b', knight: 'n', horse: 'n', horsey: 'n', pawn: 'p' }, WORD = Object.keys(PC).join('|');
/** the words of chess, each in one or two sentences */
const TERMS = {
  'fork': 'One piece attacks two things at once. Only one of them can run away.', 'pin': 'A piece can\'t move, because something more valuable stands behind it.', 'skewer': 'Like a pin, but the valuable piece stands in front. It runs, and you take what is behind it.',
  'discover': 'One piece steps away, and the piece behind it suddenly attacks. Two threats with one move.', 'stalemate': 'No legal move left, but no check either. That is a draw, so always leave a losing king one move.', 'checkmate': 'The king is attacked, can\'t run, nobody can block, and nobody can take the attacker. Game over.',
  'en passant': 'A pawn walks two squares and lands right next to your pawn. For one move only, you may take it as if it had walked one.', 'castl': 'King two squares to the side, and the rook jumps over. Only if neither has moved, nothing is in between, and the king is not in check and does not cross one.',
  'promot': 'A pawn that reaches the last row turns into another piece. Nearly always take the queen.', 'zwischenzug': 'A small move in between, often a check, before you do what everybody expects.', 'gambit': 'You give a pawn early to get your pieces out faster.', 'fianchetto': 'The bishop goes to the long diagonal, next to the corner, behind a small pawn step.',
  'sacrifice': 'You give something away on purpose, because you get more back.', 'tempo': 'One move of time. If you attack something while you bring a piece out, you win one.', 'blunder': 'A move that throws a lot away. Usually a piece, or the whole game.', 'back rank': 'A king behind its own pawns can\'t run from a rook or queen on the last row. One small pawn step gives it air.',
  'zugzwang': 'Every move makes it worse, but you have to move.', 'opposition': 'The two kings stand face to face with one square in between. Whoever has to move must step aside.', 'passed pawn': 'No pawn of the other side can stop it any more. Push it.', 'trade': 'Both sides take a piece of the same value. Good when you are ahead, bad when you are behind.',
};
const term = s => { const k = Object.keys(TERMS).find(k => s.includes(k)); return k && /\b(what(?:'s| is| are| does)?|mean|explain|how (?:does|do))\b/.test(s) && !/\bwhat if\b/.test(s) ? TERMS[k] : ''; };

/** which move does somebody mean? a list of legal moves, [] if none fits, null if the question is not about a move */
export function meant(s, P) {
  if (/\bcastl/.test(s)) return P.moves().filter(m => m.castle && (!/queen/.test(s) || m.castle === 'q') && (!/king ?side|short/.test(s) || m.castle === 'k'));
  const sqs = s.match(/\b[a-h][1-8]\b/g) || [], take = /\b(take|takes|taking|took|capture|eat|grab|win)\b/.test(s), N = [...s.matchAll(new RegExp(`\\b(${WORD})s?\\b`, 'g'))].map(m => PC[m[1]]); if (!sqs.length && !take && !(N.length && /\b(move|play|push|go|put|bring|check)\b/.test(s))) return null;
  let who = null, what = null; if (take) { const at = s.search(/\b(take|takes|taking|took|capture|eat|grab|win)\b/), w = [...s.matchAll(new RegExp(`\\b(${WORD})s?\\b`, 'g'))]; for (const m of w) { const wth = /\b(with|using)\s+(?:my |the |a )?$/.test(s.slice(0, m.index)); if (wth || m.index < at) who = PC[m[1]]; else what = what || PC[m[1]]; } } else who = N[0] || null;
  let L = P.moves().filter(m => (!m.promo || m.promo === 'q') && (!who || typeOf(m.piece) === who) && (!take || m.cap) && (!what || typeOf(m.cap || 'x') === what));
  if (sqs.length > 1) { const A = L.filter(m => nameOf(m.from) === sqs[0] && nameOf(m.to) === sqs[1]); if (A.length) return A; } if (sqs.length) { const to = sqs[sqs.length - 1], A = L.filter(m => nameOf(m.to) === to); L = A.length ? A : L.filter(m => nameOf(m.from) === to); } if (/\bcheck\b/.test(s) && !/checkmate/.test(s)) { const A = L.filter(m => P.play(m).inCheck()); if (A.length) L = A; } return L;
}
/** a short verdict about one move */
async function about(P, m, me) {
  const e = engine(), o = { depth: 13, prio: 8, tag: 'ask' }, a = await e.look(P.fen(), { ...o, multipv: 3 }), Q = P.play(m); if (!a) return null; if (!Q.moves().length) return { text: Q.inCheck() ? 'That is <b>checkmate</b>!' : 'Careful, that is <b>stalemate</b>. Only a draw.', show: [m.uci] };
  const b = await e.look(Q.fen(), { ...o, multipv: 2 }); if (!b) return null; const v = await surely(P, m, a.lines, b.lines, {}, e, { prio: 8, tag: 'ask' }), x = await explainMove(P, m, v.before, v.after, { me, engine: e, judged: v.j, prio: 8, tag: 'ask' }), c = v.j.c, good = !['inaccuracy', 'mistake', 'miss', 'blunder'].includes(c);
  const say = c === 'blunder' ? 'No, that one is bad.' : c === 'mistake' || c === 'miss' ? 'Rather not.' : c === 'inaccuracy' ? 'You can, but there is better.' : ['best', 'great', 'brilliant', 'forced'].includes(c) ? 'Yes, do it!' : 'Yes, that is fine.'; const y = good ? sayFacts(facts(P, m, { pv: [m.uci, ...(b.lines[0] ? b.lines[0].pv : [])], me }), 1) : x.why; return { text: `<b>${say}</b> ${y ? y.text : ''}`, show: [m.uci, ...(b.lines[0] && !good ? b.lines[0].pv.slice(0, 3) : [])], sign: c };
}
/** the first two sentences. nobody reads more */
export const short = (t, n = 2) => { const P = String(t || '').replace(/⟦@\|[^⟧]*⟧/g, '').match(/[^.!?]+(?:[.!?]+(?:<\/b>)?|$)\s*/g) || []; let o = '', k = 0; for (const x of P) { if (k >= n) break; o += x; if (words(x).split(' ').length > 2) k++; } return o.trim(); };

/** the answer to a typed question: {text, show}. null: no idea what is meant */
export async function tell(q, c) {
  const s = ` ${q.toLowerCase().replace(/[\u2018\u2019]/g, "'")} `, P = c.pos, me = c.me, foe = other(me); const t = term(s); if (t) return { text: t, show: [] }; if (!P.moves().length) return { text: P.inCheck() ? 'It is checkmate. There is nothing left to do here.' : 'Nobody can move. It is a draw.', show: [] };
  if (/\b(who('s| is) (winning|better|ahead)|am i (winning|losing|better|worse|ahead|behind|lost|ok|okay)|how (am i doing|bad is it|good is it)|score|evaluat|chances)\b/.test(s)) { const r = await engine().look(P.fen(), { depth: 14, prio: 8, tag: 'ask' }); if (!r) return null; const d = P.balance(me), x = scoreText(r.lines[0], P.turn, me).replace(/^They are/, 'Your opponent is').replace(/^They have/, 'Your opponent has'); return { text: `<b>${x}.</b> ${d > 0 ? `You have more material, ${d} ${d === 1 ? 'point' : 'points'} ahead.` : d < 0 ? `You are ${-d} ${d === -1 ? 'point' : 'points'} behind in material.` : 'Both sides have the same material.'}`, show: [] }; }
  const N = s.match(new RegExp(`\\b(${WORD})s?\\b`)), safe = /\b(safe|danger|hanging|protected|attacked|lose|losing|take my|takes my|taken)\b/.test(s), mineQ = !/\b(their|his|her|enemy|opponent'?s?)\b/.test(s);
  if (N && safe && !/\bwhat if i\b|\bif i\b|\bcan i\b|\bshould i\b/.test(s)) { const side = mineQ ? me : foe, k = PC[N[1]], A = P.pieces(side).filter(i => typeOf(P.b[i]) === k); if (!A.length) return { text: `${mineQ ? 'You have' : 'Your opponent has'} no ${NAME[k]} any more.`, show: [] }; if (k === 'k') { const ch = P.inCheck() && P.turn === side; return { text: ch ? 'The king is in check right now. That comes first.' : 'No check right now. Look at every check that is possible next move, that is how kings die.', show: [] }; }
    const H = P.hanging(side).filter(h => A.includes(h.sq)); if (!H.length) return { text: `${A.length > 1 ? `Yes, all your ${NAME[k]}s are safe` : `Yes, ${piece(P, A[0], mineQ ? 'your' : 'their')} is safe`} right now.`.replace('all your', mineQ ? 'all your' : 'all their'), show: [] }; const h = H[0], by = h.by[0]; return { text: `<b>No!</b> ${capT(piece(P, by, mineQ ? 'their' : 'your'))} can take ${piece(P, h.sq, mineQ ? 'your' : 'their')}${h.free ? ', and nothing protects it' : ''}.`, show: P.turn === (mineQ ? foe : me) ? [nameOf(by) + nameOf(h.sq)] : [] }; }
  if (/\bwhy\b/.test(s) && !/\bwhy not\b|\bwhy can'?t\b/.test(s) && c.why) { const w = c.why(); if (w && w.text) return { text: `${w.c ? `<b>${CLASS[w.c].name}.</b> ` : ''}${w.text}`, show: [] }; if (/^ why\W* $/.test(s)) return { text: 'You have not made a move here that I could explain.', show: [] }; }
  const raw = q.trim().length < 8 ? P.parse(q.trim().replace(/^[kqrn](?=[a-h1-8x])/, x => x.toUpperCase())) : null, L = raw ? [raw] : meant(s, P); if (L) {
    if (P.turn !== me && /\bi\b|\bmy\b/.test(s)) return { text: 'It is not your turn right now. Ask me again when it is.', show: [] }; if (c.secret && !L.length) return { text: 'That move is not possible here.', show: [] };
    if (!L.length) { if (/castl/.test(s)) { const own = P.turn, kg = P.king(own), home = nameOf(kg) === (own === 'w' ? 'e1' : 'e8'); return { text: P.inCheck() ? 'Not while you are in check.' : !home ? 'No, your king has already moved.' : 'Not right now. Something stands in between, a square is attacked, or the rook has moved.', show: [] }; } return { text: 'That move is not possible here. Tap the piece, then you see where it can go.', show: [] }; }
    if (L.length > 4) return null; if (c.secret) return { text: 'Try it! You see right away if it works.', show: [] };
    if (L.length === 1) return about(P, L[0], me); const R = []; for (const m of L) { const x = await about(P, m, me); if (x) R.push([m, x]); } if (!R.length) return null; const rank = ['forced', 'brilliant', 'great', 'tricky', 'best', 'excellent', 'good', 'book', 'inaccuracy', 'miss', 'mistake', 'blunder']; R.sort((a, b) => rank.indexOf(a[1].sign) - rank.indexOf(b[1].sign)); return R[0][1];
  }
  if (/\b(what (?:do|does|did|will|would|can|are|is) (?:they|he|she|my opponent|the opponent|it)|threat|their plan)\b/.test(s)) { const th = await threatOf(P, engine(), { me, prio: 8, tag: 'ask' }); if (P.turn === me) return { text: th && th.fact ? short(th.fact.text, 1) : 'Nothing dangerous right now.', show: [] }; }
  if (/\b(plan|idea|what (?:now|next)|what do i do|help)\b/.test(s) && !c.secret) { if (c.hint) return { act: 'hint' }; if (c.best) return { act: 'best' }; }
  return null;
}
/** ready-made questions for when a typed one was not understood */
export const READY = [['Opponent\'s plan', 'eye', 'what does my opponent want'], ['What is in danger?', 'shield', 'what is in danger'], ['Who is winning?', 'scale', 'who is winning'], ['Best move', 'star', 'best move']];
