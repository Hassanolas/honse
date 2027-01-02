// The Basement: what taking a piece does (marks), things that belong together (pairs), and what the doors promise.
import { THINGS, SMALL, has } from './basethings.js';

const roll = st => { st.s = (st.s + 0x6D2B79F5) | 0; let t = Math.imul(st.s ^ (st.s >>> 15), 1 | st.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** one place for each kind of piece: [name of one, of many, symbol] */
export const PLACE = { p: ['pawn', 'Pawns', 'chess-pawn'], n: ['knight', 'Knights', 'chess-knight'], b: ['bishop', 'Bishops', 'chess-bishop'], r: ['rook', 'Rooks', 'chess-rook'], q: ['queen', 'Queens', 'chess-queen'] };
/** marks: [which piece, name, symbol, what it does on level 1, 2 and 3] */
export const MARKS = {
  pcoin: ['p', 'Coins', 'coins', ['Every pawn you take is worth one more coin.', 'Every pawn you take is worth two more coins.', 'Every pawn you take is worth four more coins.']],
  pzz: ['p', 'Sleep', 'moon', ['When you take a pawn, the closest enemy sleeps for one turn.', 'When you take a pawn, the two closest enemies sleep for one turn.', 'When you take a pawn, the three closest enemies sleep for two turns.']],
  prage: ['p', 'Charge', 'zap', ['Every pawn gives one more charge for your power.', 'Every pawn gives two more charges for your power.', 'Every pawn fills your power completely.']],
  nzz: ['n', 'Sleep', 'moon', ['When you take a knight, all enemies a knight jump away sleep for one turn.', 'When you take a knight, all enemies a knight jump away sleep for two turns.', 'When you take a knight, all enemies a knight jump away sleep for four turns.']],
  nking: ['n', 'More ways', 'expand', ['After taking a knight you can also move like a king.', 'After taking a knight you can also move like a bishop.', 'After taking a knight you can also move like a queen.']],
  nhit: ['n', 'Strike', 'swords', ['When you take a knight, the closest pawn is destroyed.', 'When you take a knight, the closest pawn or knight is destroyed.', 'When you take a knight, the closest enemy is destroyed.']],
  bcut: ['b', 'Cut', 'slice', ['When you take a bishop, the closest enemy on a diagonal is destroyed.', 'When you take a bishop, the two closest enemies on diagonals are destroyed.', 'When you take a bishop, the closest enemy on every diagonal is destroyed.']],
  bline: ['b', 'More ways', 'expand', ['After taking a bishop you can also move one square straight.', 'After taking a bishop you can also move up to three squares straight.', 'After taking a bishop you can also move like a rook.']],
  bsafe: ['b', 'Shield', 'shield', ['When you take a bishop, the next hit does no damage. Once per room.', 'When you take a bishop, the next hit does no damage. Twice per room.', 'When you take a bishop, the next hit does no damage.']],
  rcut: ['r', 'Shot', 'slice', ['When you take a rook, the closest enemy on a straight line is destroyed.', 'When you take a rook, the two closest enemies on straight lines are destroyed.', 'When you take a rook, the closest enemy on every straight line is destroyed.']],
  rheal: ['r', 'Heart', 'heart', ['Every fifth rook you take gives a heart back.', 'Every third rook you take gives a heart back.', 'Every second rook you take gives a heart back.']],
  rwall: ['r', 'Wall', 'brick-wall', ['When you take a rook, nobody can attack you this turn. Once per room.', 'When you take a rook, nobody can attack you this turn. Twice per room.', 'When you take a rook, nobody can attack you this turn.']],
  qheal: ['q', 'Heart', 'heart', ['Every queen you take gives a heart back.', 'Every queen you take gives two hearts back.', 'Every queen you take refills all your hearts.']],
  qzz: ['q', 'Sleep', 'moon', ['When you take a queen, all enemies sleep for one turn.', 'When you take a queen, all enemies sleep for two turns.', 'When you take a queen, all enemies sleep for four turns.']],
  qcut: ['q', 'Blast', 'sun', ['When you take a queen, all enemies next to you are destroyed.', 'When you take a queen, all enemies within two squares are destroyed.', 'When you take a queen, all enemies within three squares are destroyed.']],
};
export const isMark = k => typeof k === 'string' && k.startsWith('m:'), markOf = k => { const [, id, l] = k.split(':'); return [id, +l || 1]; }, ROMAN = ['', 'I', 'II', 'III'];
/** how strong this mark is right now. 0: he doesn't have it */
export const lv = (G, id) => { const m = (G.marks || {})[MARKS[id][0]]; return m && m[0] === id ? m[1] : 0; };
/** three marks to choose from. better: new ones start one level higher */
export function markOffer(G, n = 3, better = 0) {
  const o = [], L = Object.keys(MARKS).filter(k => lv(G, k) < 3); let g = 90; while (o.length < n && L.length && g--) { const k = L[Math.floor(roll(G) * L.length)], t = MARKS[k][0], own = lv(G, k); if (o.some(q => markOf(q)[0] === k) || (o.filter(q => MARKS[markOf(q)[0]][0] === t).length && roll(G) < .8) || (t === 'q' && G.deep < 6 && roll(G) < .8) || (t === 'r' && G.deep < 5 && roll(G) < .55) || (!own && (G.marks || {})[t] && roll(G) < .5)) continue; o.push(`m:${k}:${Math.min(3, own ? own + 1 : 1 + better)}`); } return o;
}
export function takeMark(G, k) { const [id, l] = markOf(k); G.marks = { ...(G.marks || {}), [MARKS[id][0]]: [id, l] }; }
/** what would be lost: the mark that is there now */
export const markOld = (G, k) => { const [id] = markOf(k), m = (G.marks || {})[MARKS[id][0]]; return m && m[0] !== id ? m : null; };

/** two things that belong together: [first, second, name, what they do together] */
export const PAIRS = {
  nailed: ['shoe', 'nail', 'Nailed on', 'The enemy whose hit the horseshoe stops is destroyed.'],
  slide: ['domino', 'loud', 'Landslide', 'The domino takes every kind of enemy along, not only pawns.'],
  fire: ['fuse', 'match', 'Wildfire', 'Every enemy a candle destroys is worth two more coins.'],
  late: ['clock', 'mbox', 'Out of time', 'After every hit you take, all enemies stand still for a turn.'],
  rent: ['coin', 'wallet', 'Interest', 'After every room you get one coin for every eight you have, six at most.'],
  stitch: ['thread', 'boots', 'Long stitch', 'After taking an enemy you can also continue with the long jump.'],
  wound: ['spring', 'windup', 'Wound too far', 'You may jump twice two times per room, not once.'],
  twoway: ['mirror', 'geye', 'Two-way mirror', 'The first hit in every room hurts nobody but the one who did it.'],
  season: ['hoof', 'onion', 'Full gallop', 'You start every room with at least half of your power.'],
  circle: ['salt', 'chalk', 'Circle of salt', 'The squares around your starting square are safe as well.'],
};
export const duo = (G, k) => has(G, PAIRS[k][0]) && has(G, PAIRS[k][1]);
/** which pair this thing would complete */
export const pairWith = (G, k) => Object.keys(PAIRS).find(p => { const [a, b] = PAIRS[p]; return !duo(G, p) && ((a === k && has(G, b)) || (b === k && has(G, a))); });
/** what is still missing for a pair */
export const missing = G => Object.values(PAIRS).flatMap(([a, b]) => (has(G, a) !== has(G, b) ? [has(G, a) ? b : a] : []));
/** very strong, but they cost something */
export const DARK = Object.keys(THINGS).filter(k => THINGS[k][2] === 4);

/** what waits behind a fight: [symbol, short, long] */
export const PRIZE = { thing: ['gift', 'Item', 'You choose one of several items.'], mark: ['stamp', 'Mark', 'You choose what taking a piece does from now on.'], coins: ['coins', 'Coins', 'A lot of coins, and nothing to choose.'], heart: ['heart', 'Heart', 'One heart back. If you have all of them, you get coins.'] };
export const prize = (r, hard) => (r < (hard ? .5 : .42) ? 'mark' : r < .78 ? 'thing' : r < .9 ? 'coins' : 'heart');
export { SMALL };
