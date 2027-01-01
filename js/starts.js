// Straight into the middle game or the endgame: positions to start from, all judged by the engine beforehand (data/starts.js).
import { MID, END } from '../data/starts.js';
import { state, save } from './store.js';
import { nextBot } from './tower.js';
import { BOTS } from './bots.js';

/** what it is called on a button: [title, what it is, symbol, colour] */
export const PRAC = { middle: ['Play a middle game', 'The opening is already done. Straight into the fight!', 'swords', '#ffc94d'], end: ['Play an endgame', 'Few pieces left. Can you bring it home?', 'swords', '#ffc94d'] };
/** the settings of a practice game. never the same position twice in a row, all of them before one comes back */
export function practice(kind) {
  const L = kind === 'end' ? END : MID, P = (state.prac = state.prac || {}), seen = (P[kind] || []).filter(i => i < L.length), left = L.map((_, i) => i).filter(i => !seen.includes(i)), pool = left.length ? left : L.map((_, i) => i).filter(i => i !== seen[seen.length - 1]);
  const i = pool[Math.floor(Math.random() * pool.length)]; P[kind] = left.length ? [...seen, i] : [i]; save(); const b = nextBot(); return { bot: b.id === 'miku' && !(state.secret && state.secret.queen) ? BOTS[BOTS.length - 2].id : b.id, me: / w /.test(L[i][0]) ? 'w' : 'b', clock: null, coach: true, prac: kind, start: { fen: L[i][0], up: L[i][1] > 100 } };
}
/** what Miku says at the start */
export const pracSay = c => (c.prac === 'middle' ? 'The opening is over, and neither side is ahead. Which of your pieces has nothing to do yet? Wake it up!' : c.start.up ? 'Few pieces left, and you are ahead. Take your time, and bring it home!' : 'Few pieces left, and neither side is ahead. Your king is a fighter now. Bring him out!');
