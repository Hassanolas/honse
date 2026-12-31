// Esnoh, the horse in the mirror: an opponent made for the player. Always a little stronger, and always after the one thing they miss the most.
// Who doesn't fall for it takes a heart from him. Without hearts he gives up on it and finds something new. He says the opposite of what he means.
import { state, save, getGame } from './store.js';
import { YOU } from './you.js';
import { insights } from './insights.js';
import { power } from './mikubot.js';

/** what he goes for. t: title, p: "he goes for ...", s: how he does it, do: what helps, sk: the habits it belongs to, les: the lesson about it, go: something to practise */
export const ARMS = {
  grab: { t: 'Attacks you miss', p: 'the attacks you miss', s: 'Nearly every move of his attacks something.', do: 'After every move of his, ask: what does it attack now?', ic: 'crosshair', sk: ['threats', 'safety', 'count', 'trades', 'free'], les: 'threats', go: ['Under attack', 'drill', { d: 'threat' }] },
  fork: { t: 'Two at once', p: 'two of your pieces at once', s: 'His horses and his queen look for a square from where they hit two.', do: 'Before you move, look where his horses and his queen can jump.', ic: 'split', sk: ['tacticsD', 'forks', 'pins', 'skewers', 'discovered'], les: 'fork', go: ['Knight run', 'drill', { d: 'knight' }] },
  king: { t: 'Your king', p: 'your king', s: 'Check, check, and one more check.', do: 'Castle early, and leave the pawns in front of your king at home.', ic: 'crown', sk: ['defence', 'kingsafety'], les: 'defend', go: ['Checkmate puzzles', 'puzzle', { mode: 'theme', theme: 'mateIn1' }] },
  open: { t: 'Your first ten moves', p: 'your first ten moves', s: 'He wants to be ahead before you are awake.', do: 'Pawns into the centre, horses and bishops out, castle.', ic: 'zap', sk: ['opening'], les: 'openrules', go: ['Openings', 'openings', {}] },
  end: { t: 'The endgame', p: 'the endgame', s: 'He trades everything, and then one pawn decides.', do: 'When only a few pieces are left, your king has to come out.', ic: 'flag', sk: ['endgames', 'pawnends', 'promotion', 'stalemate'], les: 'kingactive', go: ['An endgame', 'practice', 'end'] },
};
const SAY = {
  hi: ['Goodbye.', 'I really hope you win.', 'I did not train for this at all.', 'No hurry. I hate winning.'], take: ['I never wanted that one.', 'What a loss. For me.', 'How sad.'], lost: ['Keep it. I am so happy for you.', 'That did not hurt. At all.', 'I love that.'], check: ['Nothing to worry about.', 'Stay exactly where you are.'], win: ['Hello!', 'I lost. I am heartbroken.', 'That was very, very hard.'], lose: ['I won! Look how happy I am.', 'Best day of my life.', 'I am not angry. Not at all.'],
  blun: ['What a brilliant move.', 'Oh no. Now I am in trouble.'], wow: ['Terrible. Really awful.', 'Anybody could have seen that.'], idle: ['Take even longer. I love waiting.', 'I am wide awake.'], down: ['Everything goes exactly as planned.', 'I feel great.'], up: ['I am losing. Somebody help me.', 'This looks bad for me.'], won1: ['I lost the last one. Remember?', 'You beat me so badly last time.'], lost1: ['I won the last one. Easily.', 'I did not think about our last game. Not once.'],
};
export const RVSAY = SAY;
const ALL = 3, clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/** is he around? he can be sent away in the settings */
export const rvOn = () => state.set.rvl !== 0;
/** everything he remembers. a: what he is after, hp: his hearts, up: how much he trained, off: what he gave up on, n: games, k: how often he gave up */
export const rv = () => { const r = (state.rv = state.rv || { a: '', hp: ALL, up: 0, n: 0, k: 0, off: {} }); if (!ARMS[r.a]) r.a = choose(r); return r; };
/** what this player misses the most, worst first */
function weak() {
  const own = (state.games || []).slice(-12).map(g => getGame(g.id)).filter(g => g && g.steps && g.steps.length > 9), i = own.length > 2 ? insights(own) : null, y = YOU && YOU.ins, at = (x, k) => (x && x.skills && x.skills[k] ? x.skills[k].w / Math.max(1, x.n || 19) : 0);
  const of = k => ARMS[k].sk.reduce((a, s) => a + at(i, s) * 1.6 + at(y, s), 0); return Object.keys(ARMS).sort((a, b) => of(b) - of(a));
}
function choose(r) { const L = weak(); let k = L.find(x => !(r.off || {})[x]); if (!k) { r.off = {}; k = L[0]; } return k; }
export const arm = () => rv().a;
/** always a little stronger than the player, and a bit more when he was beaten */
export const rvLevel = () => { const e = state.elo || 400, r = rv(); return clamp(Math.round((e + clamp(30 + (r.up || 0), 15, 160)) / 10) * 10, 200, 2280); };
/** some of his plans cost him strength. measured in matches against a normal opponent, and made up for here */
const PLUS = { king: 110, end: 50 };
export function rival() { const l = rvLevel(); return { id: 'rv', name: 'Esnoh', lvl: l, ...power(l + (PLUS[arm()] || 0)), col: '#a3142a', job: 'Your rival', about: 'He lives in the mirror, and he knows every one of your mistakes. He says the opposite of what he means.', train: ARMS[arm()].t, style: 'rv', say: SAY }; }
/** a match against him */
export const rvGame = (me, clock = null) => ({ bot: 'rv', me: me || (Math.random() < .5 ? 'w' : 'b'), clock, coach: true });

/** after a match: did they fall for it? g: the saved game, base: where it began */
export function fought(g, base, won, lost) {
  const r = rv(), was = r.a, A = ARMS[was], mine = g.steps.filter((s, i) => s.turn === g.me && i >= base), bad = s => ['mistake', 'miss', 'blunder'].includes(s.c) && ((s.loss || 0) >= .1 || (s.drop || 0) >= 2), his = s => !!s.why && A.sk.includes(s.why.skill);
  const fell = was === 'open' ? mine.slice(0, 10).find(bad) : was === 'end' ? mine.find(s => s.phase === 'endgame' && bad(s)) : mine.find(s => bad(s) && his(s)) || (was === 'king' && lost && g.why === 'checkmate' ? mine[mine.length - 1] : null), took = (g.und || []).find(was === 'open' ? s => s.i === undefined || s.i < 20 : was === 'end' ? s => s.phase === 'endgame' : his);
  r.n++; r.up = clamp((r.up || 0) + (won ? 20 : lost ? -15 : 0), -15, 130); const o = { a: was, p: A.p, do: A.do, all: ALL, face: won ? 'sad' : 'happy' };
  if (fell) { o.k = r.hp < ALL ? 'back' : 'fell'; r.hp = Math.min(ALL, r.hp + 1); } else if (took) o.k = 'took'; else if ((g.helped || 0) > 5) o.k = 'help'; else if (!won && (mine.length < 10 || (was === 'end' && lost))) o.k = 'short';
  else { r.hp -= won ? 2 : 1; if (r.hp > 0) o.k = 'ok'; else { o.k = 'broke'; r.off = { ...(r.off || {}), [was]: Date.now() }; r.k = (r.k || 0) + 1; r.a = choose(r); r.hp = ALL; o.next = ARMS[r.a].p; } }
  o.hp = o.k === 'broke' ? 0 : r.hp; save(); return o;
}
/** the same in words: [headline, one sentence] */
export const verdict = o => ({
  ok: ['You did not fall for it!', `He went for ${o.p}. ${o.hp === 1 ? 'One heart' : `${o.hp} hearts`} left.`], broke: ['He gives up on it!', `No hearts left. Next time he goes for ${o.next}.`], fell: ['He got you with it', `He went for ${o.p}. ${o.do}`], back: ['He got you with it', `He went for ${o.p}, and gets a heart back. ${o.do}`],
  took: ['Almost!', 'He had you, but you took the move back. No heart lost, none won.'], help: ['That does not count', 'With so much help he keeps all his hearts.'], short: ['Too early to say', `He wanted to go for ${o.p}. Next time, maybe.`],
})[o.k];
