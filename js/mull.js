// How long somebody thinks when there is a clock. Like a person: quick when it is obvious, long when it is not, and in a hurry when the time is nearly out.
import { win } from './engine.js';
import { state } from './store.js';

const own = id => { let h = 7; for (const c of String(id || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return .8 + (h % 46) / 100; }; // everybody has their own speed
/** seconds. bot, P: the position, m: what they will play, last: the move before, ply: how many moves were made, left: what is on their clock, inc: seconds per move, lines: what the engine thinks of the position */
export function mull({ bot, P, m, last, ply, left, inc = 0, lines = [], r = Math.random }) {
  if (state.set.bth === 'fast') return Math.min(1 + r() * .9, left / 8);
  const B = Math.min(11, left / 62 + inc * .6) * own(bot.id); let k = .45 + r() * 1.1;
  const back = last && last.cap && m.to === last.to, one = P.moves().length === 1, gap = lines.length > 1 ? win(lines[0]) - win(lines[1]) : 0;
  if (one) k = .18; else if (ply < 6) k = .12 + r() * .25; else if (back) k = .2 + r() * .3; else if (P.inCheck()) k *= .6; else { if (ply < 12) k *= .6; if (gap > .25) k *= .6; else if (gap < .03 && ply > 14) k *= 1.25; if (ply > 11 && r() < .09) k *= 2; }
  return Math.max(Math.min(.7 + r() * .6, left / 10), Math.min(B * k, 15, left / 7));
}
