// How much gets explained: from nothing at all to every simple move in full, with every chess word. Everything said here is built from the same facts as the short version.
import { state, save } from './store.js';
import { facts, did, caption, piece, headline, capT, CLASS } from './coach.js';
import { other, typeOf, VAL } from './chess.js';
import { esc } from './ui.js';

/** id: name, what it means, symbol */
export const LEVELS_OF = { silent: ['Nothing', 'Only the board and the marks on your moves', 'volume-x'], little: ['Only what matters', 'Mistakes, danger and great moves, in one sentence', 'zap'], normal: ['Normal', 'A short word on every move, more when something goes wrong', 'message-circle'], lots: ['A lot', 'Full reasons for every move of both sides, and what you could do next', 'book-open'], all: ['Everything', 'Every simple move from start to end, with the plan and every chess word explained', 'graduation-cap'] };
/** the parts somebody can set alone: key, name, note, [value, word] */
export const WHAT = [['my', 'My good moves', '', [['none', 'Nothing'], ['short', 'Short'], ['full', 'Long'], ['all', 'Everything']]], ['bad', 'My mistakes', '', [['none', 'Nothing'], ['short', 'Short'], ['full', 'Long'], ['all', 'Everything']]], ['opp', 'Their moves', '', [['none', 'Nothing'], ['danger', 'Only danger'], ['short', 'Short'], ['all', 'Everything']]], ['plan', 'What I could do next', 'An idea, never the exact move', [['never', 'Never'], ['some', 'Sometimes'], ['always', 'Always']]], ['word', 'Chess words', 'What a fork is, and so on', [['never', 'Never'], ['first', 'The first times'], ['always', 'Always']]], ['go', 'The game goes on', '', [['fast', 'At once'], ['wait', 'When the words are done'], ['tap', 'When I tap']]]];
const PRE = { silent: { my: 'none', bad: 'none', opp: 'none', plan: 'never', word: 'never', go: 'fast' }, little: { my: 'none', bad: 'short', opp: 'danger', plan: 'never', word: 'never', go: 'fast' }, normal: { my: 'short', bad: 'full', opp: 'short', plan: 'some', word: 'first', go: 'fast' }, lots: { my: 'full', bad: 'full', opp: 'full', plan: 'always', word: 'first', go: 'fast' }, all: { my: 'all', bad: 'all', opp: 'all', plan: 'always', word: 'always', go: 'fast' } };
/** the game does not wait for her any more, unless somebody chooses that again */
export function talkOf() { const s = state.set; if (!s.gof) { s.gof = 1; if (s.tlx && s.tlx.go === 'wait') s.tlx.go = 'fast'; } const id = s.tl === 'own' ? 'own' : PRE[s.tl] ? s.tl : 'normal'; return { id, ...(id === 'own' ? { ...PRE.normal, ...s.tlx } : PRE[id]) }; }
export function setTalk(id, o) { const s = state.set; if (id === 'own') { const { id: _, ...now } = talkOf(); s.tlx = { ...now, ...o }; s.tl = 'own'; } else s.tl = id; save(); }

/** the words of chess, once in plain English */
const WORD = {
  fork: ['fork', 'One piece attacks two things at the same time. They can only save one of them.'], pin: ['pin', 'A piece can\'t move away, because something more important stands behind it.'], skewer: ['skewer', 'The big one in front has to move, and the one behind it falls.'], disc: ['discovered attack', 'One piece steps aside, and the one behind it suddenly attacks.'], removeDef: ['removing the guard', 'If a piece has only one protector, get rid of the protector.'], trap: ['trapped piece', 'It is attacked and has no safe square to go to.'], count: ['counting', 'Count who attacks a square and who protects it. More attackers win it.'],
  develop: ['developing', 'Bringing pieces out from the back row. At home they do nothing.'], castle: ['castling', 'King and rook move at once. The king gets safe, and the rook gets into the game.'], centre: ['the centre', 'The four squares in the middle. From there your pieces reach everything.'], openfile: ['an open file', 'A column without pawns. Rooks love those.'], seventh: ['the seventh row', 'The row where their pawns started. A rook eats a lot there.'], outpost: ['an outpost', 'A square where no pawn of theirs can ever chase your piece away.'], passed: ['a passed pawn', 'No pawn of theirs can stop it any more. It wants to become a queen.'], opposition: ['the opposition', 'The kings stand face to face. Whoever has to move must step aside.'], kingact: ['an active king', 'When few pieces are left, the king is strong. Walk with him.'], luft: ['air for the king', 'One small pawn step, so he can never get stuck on the back row.'], tradeUp: ['trading', 'When you have more, every fair swap makes your lead bigger.'], mateThreat: ['a mate threat', 'Checkmate comes next, so they have to stop it at once.'], sac: ['a sacrifice', 'Giving something up on purpose, to get more back.'], stalemate: ['stalemate', 'No legal move, but no check. That is a draw.'],
};
/** the word that belongs to what just happened, as often as somebody wants it */
export function word(kinds, how = talkOf().word) {
  if (how === 'never') return ''; const k = (kinds || []).find(x => WORD[x]); if (!k) return ''; const n = state.words = state.words || {}; if (how === 'first' && (n[k] || 0) >= 2) return ''; n[k] = (n[k] || 0) + 1; save(); return ` <span class="gloss"><b>${WORD[k][0][0].toUpperCase() + WORD[k][0].slice(1)}:</b> ${WORD[k][1]}</span>`;
}
const list = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
/** who has more, in one sentence */
const count = (pos, me) => { const b = pos.balance(me), a = Math.abs(b); return a < .5 ? 'You both have the same amount of pieces.' : `${b > 0 ? 'You have' : 'They have'} ${a < 2 ? 'a little' : a < 5 ? 'clearly' : 'much'} more.`; };
/** what can be taken for free right now. c: whose pieces */
const loose = (pos, c, me) => { const h = pos.hanging(c).filter(x => x.gain >= .9).slice(0, 2); return h.length ? `${capT(list(h.map(x => piece(pos, x.sq, c === me ? 'your' : 'their'))))} ${c !== pos.turn ? 'can be taken right now' : h.length > 1 ? 'are in danger' : 'is in danger'}.` : ''; }; // whoever moves now can still save theirs
const P_ = (t, x) => (x ? `<span class="lp"><b>${t}</b> ${x}</span>` : '');
/** every thought only once, also when it comes again under another name */
const once = () => { let said = ''; return t => { const o = String(t).split(/(?<=[.!?])\s+/).filter(s => { const k = s.toLowerCase().replace(/[.!]$/, '').replace(/^[^.:]{2,30}: /, '').trim(); return k && !said.includes(k); }); said += ' ' + o.join(' ').toLowerCase(); return o.join(' '); }; };
/**
 * the long version. P: before the move, m: the move, me: the player, why: what was said about it, c: the verdict, pv: the line that starts with m, line: the engine's own line for it (or nothing),
 * next: the engine's line for the side that moves now, best: {text} of the better move
 */
export function long(P, m, { me, last = null, why = null, c = '', pv = [m.uci], line = null, next = null, best = null, plan = '' } = {}) {
  const mine = P.turn === me, Q = P.play(m), bad = ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(c), F = facts(P, m, { pv, me, last, line }), fresh = once(), out = []; out.push(P_(mine ? 'You:' : 'They:', `${esc(did(P, m, me))}.`));
  if (bad && why) out.push(P_(mine ? 'What went wrong:' : 'Their mistake:', esc(fresh(why.text)))); else { const own = why && (why.honest || why.gone); if (own) out.push(P_(why.honest ? 'Careful:' : 'Already lost:', esc(fresh(why.text)))); const T = [own ? '' : why && why.text, ...F.filter(f => f.w >= 24).map(f => f.text)].filter(Boolean).map(fresh).filter(Boolean).slice(0, 4); if (T.length || !own) out.push(P_('What it does:', T.map(esc).join(' '))); }
  if (bad && mine && best && best.text) out.push(P_('Better:', esc(fresh(best.text))));
  if (Q.moves().length) {
    const r = next && Q.find(next.uci), a = [loose(Q, me, me), loose(Q, other(me), me)].filter(Boolean); out.push(P_('On the board:', `${count(Q, me)} ${esc(a.join(' ')) || 'Nobody can take anything for free.'}`));
    if (mine && r) out.push(P_('They will probably:', esc(caption({ pos: Q, m: r, next: Q.play(r) }, me)))); else if (!mine && plan) out.push(P_('For you now:', plan));
  }
  const w = word((why && why.kinds) || F.map(f => f.k), talkOf().word === 'never' ? 'never' : 'always'); return out.join('') + w;
}
/** a very short one: only the verdict and what moved */
export const tiny = (P, m, me, c) => ({ head: esc(headline(P, m, me)), text: c && CLASS[c] ? `${CLASS[c].name}.` : '' });
export { VAL, typeOf };
