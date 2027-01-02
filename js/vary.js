// The same thing said in other words. The coach explains a few ideas again and again (a free piece, a better move, somebody attacked),
// so each of them has several wordings, and the one used longest ago comes next. Only what is shown changes: everything that thinks still sees the first wording.
import { fresh } from './said.js';

const P = '(⟦[^⟧]*⟧|(?:[Yy]our|[Tt]heir|[Tt]he) (?:pawn|knight|bishop|rook|queen|king)s?)', re = s => new RegExp('^' + s.replace(/[.?]/g, '\\$&').replace(/#\w/g, () => P).replace(/@N/g, '(pawn|knight|bishop|rook|queen|king)').replace(/@W/g, '(they|you)') + '$');
const low = t => t.replace(/^(⟦[^|]*\|[^|]*\|)?([A-Z])/, (_, a, b) => (a || '') + b.toLowerCase()), up = t => t.replace(/^(⟦[^|]*\|[^|]*\|)?([a-z])/, (_, a, b) => (a || '') + b.toUpperCase());
// #a #b: a piece with its picture. @N: only the name of a piece. @W: they or you. The first wording is the one the thinking part writes
export const SAY = [
  ['Nothing protects #a, so @W just take it.', 'Nobody looks after #a, so @W take it for free.', '#a stands there alone, so @W can simply take it.', 'Nothing protects #a. That is a free piece.'],
  ['#a attacks #b, so @W have to do something about it.', '#a goes after #b, so @W need an answer.', '#a attacks #b now. That can\'t be ignored.', '#b is attacked by #a, so @W have to react.'],
  ['#a was attacked by #b, so it moves to a safe square.', '#b was after #a, so it goes somewhere safe.', '#a gets away from #b and is safe now.'],
  ['#a joins the game and looks at the middle of the board.', '#a comes out and keeps an eye on the middle.', '#a gets to work and covers the middle of the board.', '#a comes into play, with a view of the middle.'],
  ['#a takes space in the middle and opens the way for #b and #c.', '#a takes a part of the middle and makes room for #b and #c.'],
  ['#a takes space in the middle and opens the way for #b.', '#a takes a part of the middle and makes room for #b.'],
  ['#a joins the game.', '#a comes out.', '#a gets to work.', '#a comes into play.'],
  ['#a aims at #b.', '#a has an eye on #b.'],
  ['#a protects #b.', '#a looks after #b.'],
  ['#a blocks the check and is safe there.', '#a steps into the line of the check and is safe there.', '#a stops the check, and it is safe there.'],
  ['#a is attacked, so @W have to do something about that first.', '#a is attacked. That comes first.', 'First things first: #a is attacked.'],
  ['#a was already attacked by #b.', '#b was already attacking #a.'],
  ['#a was attacked by #b.', '#b was already attacking #a.'],
  ['#a is still in danger.', 'Careful, #a is still in danger.', '#a is still not safe.'],
  ['Nothing protects #a there.', 'Nobody looks after #a there.', '#a has no protection there.'],
  ['#a just takes it.', '#a simply takes it.', 'Then #a takes it.'],
  ['That opens the way for #a.', 'That clears the road for #a.', 'That makes room for #a.'],
  ['It starts with #a.', 'The first step is #a.', '#a goes first.'],
  ['You can chase #a while bringing out new pieces.', 'You can chase #a and bring out new pieces at the same time.'],
  ['The king steps out of check.', 'The king gets out of check.', 'The king walks away from the check.'],
  ['Now it is protected.', 'Now it has a guard.', 'Now something protects it.'],
  ['Nothing of yours is in danger after it.', 'Everything of yours is still safe.', 'All your pieces are safe after it.'], ['Nothing of theirs is in danger after it.', 'Everything of theirs is still safe.', 'All their pieces are safe after it.'],
  ['Nothing of yours is in danger.', 'All your pieces are safe.'], ['Nothing of theirs is in danger.', 'All their pieces are safe.'],
  ['A quiet move.', 'A small, quiet move.', 'Nothing loud, just a quiet move.'],
  ['No enemy pawn can stop it any more.', 'No enemy pawn is left to stop it.'], ['He walks into the fight.', 'He comes closer to the fight.', 'He joins the fight himself.'],
  ['Every step brings it closer to a new queen.', 'With every step it gets closer to a new queen.'],
  ['Few pieces are left, so the king is strong now.', 'With so few pieces left, the king is strong.', 'Few pieces are left. Now the king can help.'],
  ['This move doesn\'t help it, so it gets taken.', 'This move does nothing about that, so it gets taken.', 'This move leaves it there, and it gets taken.'],
  ['Now @W can win a @N.', 'That lets @W win a @N.', 'The price is a @N, and @W can win it now.'],
  // the warnings before a bad move
  ['Something of yours is under attack right now. Does this move help it?', 'One of your pieces is attacked. Does this move do anything for it?', 'They want to take something next. Did you see what?', 'Count what they attack right now. Is it safe after this move?'],
  ['Look at the square your piece lands on. Can anything take it there?', 'Who can take your piece on that square?', 'Before you let go: is that square really safe?', 'Check that square once more. Is one of their pieces looking at it?'],
  ['That piece had a job. What was it protecting?', 'If that piece leaves, who looks after the others?', 'That piece was guarding something. What was it?'],
  ['What was standing behind that piece? You just opened the door!', 'Look behind that piece. What is open now?', 'Moving it opens a line. Who uses that line next?'],
  ['Check your pieces. Are they all still safe?', 'Go through your pieces one by one. Is every one of them safe?', 'One of your pieces is not safe after this. Which one?'],
  ['Look at your king! What happens if they give check next?', 'Your king first! What can they do to him next?'],
  ['Your king is in trouble after this. What checks do they have?', 'This is dangerous for your king. Which checks do you see?'],
  ['You have something better here! Look at every check and every capture.', 'There is more in this position! Look at every check and every capture.', 'Slow down. One of your checks or captures is much better.'],
];
export const START = [
  ['Not terrible, but the green arrow was a bit stronger', 'Okay, but the green arrow was a little better', 'That can be played, but the green arrow does more', 'Nothing broke, but the green arrow was the better one', 'It works, but the green arrow works better'],
  ['Better was the green arrow', 'The green arrow was better', 'The stronger move was the green arrow', 'Look at the green arrow'],
  ['The green arrow was clearly stronger here', 'The green arrow was much better here', 'The green arrow was the move here, by far'],
];
export const HEAD = [
  ['There was better', 'There was a better move', 'Another move was stronger', 'Not the best move', 'A stronger move was there'], ['There was a better move', 'There was better', 'Another move was stronger', 'Not the best move', 'A stronger move was there'],
  ['The @N was under attack', 'The @N needed help', 'The @N was in danger', 'Somebody attacked the @N'], ['This loses a @N', 'That costs a @N', 'That gives away a @N'],
  ['Brings out the @N', 'The @N comes out', 'The @N gets to work', 'Out comes the @N'], ['Attacks the @N', 'Goes after the @N', 'The @N is the target', 'Pressure on the @N'], ['Saves the @N', 'The @N is safe again', 'Rescues the @N'], ['Protects the @N', 'Looks after the @N', 'A guard for the @N'],
  ['Useful square', 'A good spot', 'Well placed'], ['Calm move', 'Quiet move', 'Nothing dramatic'], ['Takes the centre', 'Into the middle', 'Claims the middle'], ['Out of check', 'The check is over', 'No more check'], ['Opens a line', 'Clears a line'], ['Push the passed pawn', 'The passed pawn runs'],
  ['That square isn\'t safe', 'Not a safe square', 'Dangerous square'], ['Let me look…', 'Hold on…', 'One second…', 'Let me see…'], ['Psst! A little idea:', 'Look over here:', 'A small tip:', 'Here is an idea:'], ['Your turn!', 'Your move!', 'You go!'],
];
const mk = L => L.map(([a, ...b]) => [re(a), [a, ...b], [...a.matchAll(/#(\w)|@([NW])/g)].map(m => m[0])]), S = mk(SAY), T = mk(START), H = mk(HEAD);
/** fills the pieces in, with a big letter only where a sentence starts */
const fill = (t, K, v) => { const at = {}; K.forEach((k, i) => { at[k] = v[i]; }); return t.replace(/(#\w|@[NW])/g, (k, _, i) => (k[0] === '@' ? at[k] : !i || /[.!?] $/.test(t.slice(0, i)) ? up(at[k]) : low(at[k]))); };
function other(s, L) { for (const [r, W, K] of L) { const m = s.match(r); if (m) return fill(fresh(W) || W[0], K, m.slice(1)); } return null; }
const PARTS = /(?:⟦[^⟧]*⟧|[^.!?⟦])+(?:[.!?]+|$)\s*/g;
function text(t) {
  const whole = other(t.trim(), S); if (whole) return whole;
  return (t.match(PARTS) || [t]).map(x => { const end = x.match(/\s*$/)[0], s = x.slice(0, x.length - end.length), o = other(s, S); if (o) return o + end; const m = s.match(/^([^:⟦]+?)([.:][\s\S]*)$/), h = m && other(m[1], T); return (h ? h + m[2] : s) + end; }).join('');
}
const seen = new Map();
/** a message in other words. the same message shown again soon keeps its words */
export function vary(o) {
  if (!o || o.demo || o.same || (!o.head && !o.text)) return o; const k = `${o.head || ''}|${o.text || ''}`, was = seen.get(k), now = Date.now(); let r = was && (o.instant || now - was.t < 45000) ? was : null;
  if (!r) { try { r = { head: o.head && (other(o.head, H) || o.head), text: o.text && text(o.text) }; } catch (e) { return o; } } r.t = now; seen.set(k, r); if (seen.size > 80) seen.delete(seen.keys().next().value); return { ...o, head: r.head, text: r.text };
}
