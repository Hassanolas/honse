// Who is talking, in which mood, and how rude. Every short line of a coach is chosen here, so a new mood or a new coach is only one more table.
// Miku's own cheerful lines live in miku.js and talk.js, The Rook's in rooktalk.js: they are used when this file has nothing better.
import { PLUSH } from './plushie.js';
import { fresh as one } from './said.js';
import { state } from './store.js';
import { MOODS } from './moods.js';
import { NOBODY, SARGE, WISP } from './crew.js';
import { MX, RX, CX, CRX } from './rude.js';
import { BURN, burnKind } from './burn.js';

const CREW = { nobody: NOBODY, sarge: SARGE, wisp: WISP, plush: PLUSH };
export { MOODS };
/** the mood that is switched on, '' is the cheerful one */
export const md = () => (state.set.md && MOODS[state.set.md] ? state.set.md : '');
/** The Rook's voice was recorded for him, the Sergeant and Nobody, Miku's for everybody else */
export const LOW = { rook: 1, sarge: 1, nobody: 1 };
const crew = () => CREW[state.set.co] || null, mood = () => MOODS[md()].T || null, brutal = () => roastOf() === 'brutal', low = () => LOW[state.set.co];
/** how mean: kind, mild or brutal. the old one in the middle went into brutal */
export const roastOf = () => (['kind', 'mild'].includes(state.set.roast) ? state.set.roast : 'brutal');
/** with real swear words? only when somebody chose brutal themselves, and it can be switched off alone */
export const swears = () => brutal() && (state.set.swr ?? (state.set.roast === 'brutal' ? 1 : 0)) !== 0;
/** the mean tables of this coach, the ones that come more often first */
const hard = () => { const C = crew(), sw = swears(), own = low() ? [RX, CRX] : [MX, CX]; return C ? (sw ? [C.rude, C.roast, own[1]] : [C.roast, own[1]]) : sw ? own : [own[1]]; };

const fresh = l => one(l);
/** one line out of the tables that have some for it. get: table -> list, L: the tables, the first ones come more often */
const from = (L, get) => { const P = L.filter(Boolean).map(get).filter(l => l && l.length).map(l => (crew() ? l.filter(t => !/\b(chat|stream|streaming|sing|concert|subscribers)\b/i.test(t)) : l)).filter(l => l.length); /* only Miku and The Rook have an audience */ if (!P.length) return null; let i = 0; while (i < P.length - 1 && Math.random() > .62) i++; for (const l of [P[i], ...P.filter((_, j) => j !== i)]) { const t = one(l, true); if (t) return t; } return fresh(P[i]); };
const mine = get => from([mood(), crew()], get), sure = l => (typeof l === 'string' ? [l] : l);

/** what the coach says first about a move. null: the old lines are fine */
export function quip1(c, piece) {
  const bad = ['inaccuracy', 'mistake', 'miss', 'blunder'].includes(c); if (brutal() && bad) { const C = crew(), sorry = C && state.set.co === 'wisp' ? ' Sorry!' : ''; if (C && c !== 'inaccuracy' && Math.random() < .7) return from(hard().slice(0, 2), t => t.any); const t = from(hard(), t => t.q && t.q[c]); if (t) return t + sorry; }
  if (brutal() && !bad && state.set.rdg && Math.random() < .8) { const t = from(hard(), t => t.good); if (t) return t; }
  if (piece && (c === 'blunder' || c === 'mistake')) { const t = mine(t => t.hung[piece]); if (t && Math.random() < .75) return t; } return mine(t => t.q[c]);
}
/** a roast for a really stupid blunder. k: what went wrong, piece: what it cost, level: how many there were in this game */
export function roast1(k, piece, level = 0) {
  const key = k === 'missMate' || k === 'allowMate' || k === 'stalemate' ? k : piece && piece !== 'pawn' ? piece : k === 'ignored' ? 'ignored' : 'any', C = crew(); let T;
  if (brutal()) { if (!C && !swears() && Math.random() < .35) return null; const R = [...hard(), mood() && mood().roast], q = level >= 2 && Math.random() < .4 ? 'again' : key; T = from(R, t => t[q]) || from(R, t => t.any); if (C && state.set.co === 'wisp' && Math.random() < .35) T = from([swears() ? MX : CX], t => t[q] || t.any) + ' Sorry!'; return T; }
  const q = level >= 2 && Math.random() < .45 ? 'again' : key; return mine(t => t.roast[q]) || mine(t => t.roast.any);
}
/** a blunder gets the full load, unless somebody chose a nicer coach. prev: their move before, k: how many moves they made. null: this time one of the other lines */
export function burn1(n, prev, k = 99) {
  if (!brutal() || Math.random() < .12) return null; const w = swears() ? 's' : 'c', me = state.set.co || '', own = (BURN[me] || BURN.miku)[w], big = (low() ? BURN.rook : BURN.miku)[w], K = burnKind(n, prev, k), T = K.flatMap(x => own[x] || (me === 'wisp' || me === 'plush' ? big[x] : null) || []);
  if (T.length && Math.random() < .6) return fresh(T); return fresh(own === big || own.any.length > 9 || Math.random() < .7 ? own.any : big.any.filter(t => !/sing|stream|chat/i.test(t)));
}
export const calm1 = () => (brutal() && Math.random() < .8 ? from([...hard(), mood() || crew()], t => t.calm) : null) || mine(t => t.calm);
/** win, lose, draw, start, wrong, gift, sure: one line, or null */
export const say1 = k => { if (brutal() && ['win', 'lose', 'sure'].includes(k)) { const t = from(hard(), t => sure(t[k])); if (t && (k === 'sure' || Math.random() < .8)) return t; } return mine(t => sure(t[k])); };
export const poke1 = () => { const T = mood() || crew(); return T ? T.poke : null; };
/** how the coach says hello, right after you chose them */
export const hi1 = () => { const T = mood(), C = crew(); return C ? C.hi : T ? T.hi : null; }; export const moodHi = () => (mood() ? mood().hi : null); export const rudeHi = () => (swears() ? (crew() ? crew().rude : low() ? RX : MX) : low() ? CRX : CX).on;
/** a small remark about something that happens on the board. undefined: this coach takes the old jokes, null: nothing to say */
export function joke1(ev) { const T = [mood(), crew()].filter(Boolean); if (!T.length) return undefined; const l = T.map(t => t.j[ev]).find(Boolean); return l ? fresh(l) : crew() || Math.random() > .3 ? null : undefined; }
export const isRude = brutal;

/** faces that belong to a mood. the first ones are the usual ones */
export const FACES = {
  emo: { neutral: ['sad', 'neutral', 'sus'], happy: ['cool', 'proud', 'wink'], talk: ['sad'], think: ['book', 'think'], shock: ['hide', 'shock'], scream: ['scream', 'cry'], facepalm: ['palm', 'hide'], sad: ['cry', 'sad', 'tired'], cry: ['cry'], sus: ['sus'], angry: ['grump', 'snap'], hype: ['sing', 'hype', 'cool'], mind: ['love', 'wow'], thumb: ['cool', 'clap'], oops: ['shrug', 'hide'], wow: ['wow'], snap: ['cry', 'snap'] },
  evil: { neutral: ['evil', 'sus', 'evil'], happy: ['evil', 'laugh', 'proud'], talk: ['evil'], think: ['sus', 'evil'], shock: ['wow', 'evil'], scream: ['laugh'], facepalm: ['laugh', 'evil'], sad: ['snap', 'evil'], cry: ['laugh'], sus: ['evil'], angry: ['snap'], hype: ['laugh', 'evil'], mind: ['evil', 'wow'], thumb: ['proud'], oops: ['evil'], wow: ['laugh'], snap: ['evil'] },
  grumpy: { neutral: ['grump', 'snap', 'grump'], happy: ['snap', 'proud', 'cool'], talk: ['grump'], think: ['sus', 'grump'], shock: ['grump', 'sus'], scream: ['angry'], facepalm: ['palm', 'angry', 'grump'], sad: ['grump', 'sad'], cry: ['grump'], sus: ['sus'], hype: ['proud', 'cool'], mind: ['wow'], thumb: ['cool'], oops: ['grump'], wow: ['oops'], snap: ['angry'] },
  drama: { neutral: ['wow', 'neutral', 'sad'], happy: ['love', 'hype', 'cry'], talk: ['wow'], think: ['think', 'cry'], shock: ['scream'], scream: ['scream', 'dizzy'], facepalm: ['palm', 'cry', 'hide'], sad: ['cry', 'pray'], sus: ['shock'], angry: ['cry', 'angry'], hype: ['hype', 'love', 'sing'], mind: ['love', 'dizzy'], thumb: ['love'], oops: ['scream'], wow: ['scream', 'love'], snap: ['cry', 'angry'] },
  chill: { neutral: ['cool', 'neutral', 'cool'], happy: ['cool', 'wink'], talk: ['cool'], think: ['think', 'sus'], shock: ['oops'], scream: ['oops', 'sus'], facepalm: ['palm', 'shrug'], sad: ['shrug', 'sus'], cry: ['sad'], angry: ['sus'], hype: ['cool', 'proud'], mind: ['wow', 'cool'], thumb: ['cool'], snap: ['sus', 'cool'] },
};
