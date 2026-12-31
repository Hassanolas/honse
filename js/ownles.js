// A lesson made from one of the player's own games: the moment that hurt the most as a film, then two more of their own moments, then a fight about the same thing.
import { Pos, onward } from './chess.js';
import { SKILLS } from './insights.js';
import { YOU } from './you.js';
import { state, getGame } from './store.js';
import { moments, whichGame } from './pzdata.js';
import { botById } from './bots.js';
import { seeks } from './seek.js';

export const keyOf = g => String(g.id || g.date || g.at);
const find = k => [...((YOU && YOU.games) || []), ...state.games.map(g => getGame(g.id)).filter(Boolean)].find(g => keyOf(g) === k), REAL = w => !!(w && w.text && !/^(miss|better|worse|early|king|weak)/.test(w.k || ''));
const FOES = { safety: 'gus', threats: 'sable', free: 'gus', mates: 'boris', defence: 'mort', tacticsD: 'nettie', forks: 'nettie', trades: 'otto', count: 'otto', opening: 'basil', plans: 'vera', combos: 'vera', endgames: 'cond', kingsafety: 'sable' };
export const TEXT = { own: 'This is your own game!', w: 'You had the white pieces.', b: 'You had the black pieces.', their: 'This was their last move.', then: 'And then you played this.', but: 'But there was something better.', back: 'So, one step back.', what: 'What was better?', never: 'Next time you see it!' };
/** the moment a lesson can be made of, or nothing */
export function moment(g) { const L = moments(g); return L.find(z => REAL(z.s.why) && z.s.bestSay) || L.find(z => z.s.bestSay) || null; }
export const can = g => !!(g && moment(g));
/** what to do about the mistakes of a game: its own lesson, or the old way when there is nothing to make a film of */
export const fixIt = g => (can(g) ? ['lesson', { id: 'own-' + keyOf(g), game: g }] : ['puzzle', { mode: 'after', game: g }]);
/** the lesson itself, in the same form as the ones in data/course.js */
export function build(g, lessonById) {
  const a = g && moment(g); if (!a) return null; const w = whichGame(g), s = a.s, W = s.why || {}, k = SKILLS[W.skill] ? W.skill : 'combos', S = SKILLS[k], base = lessonById(S.lesson), real = REAL(W), p = new Pos(a.fen), m = p.find(s.uci), q = p.play(m), pre = a.i > 0 ? g.steps[a.i - 1] : null, r = real && s.reply && s.reply[0] ? q.find(s.reply[0]) : null, best = p.find(s.bestUci); let fen = a.fen, B = [[`${TEXT.own} ${TEXT[g.me]}`, '', 'happy']];
  if (pre) { let x = new Pos(g.fen || undefined); for (const y of g.steps.slice(0, a.i - 1)) x = onward(x, y) || x; const pm = x.find(pre.uci); if (pm && x.play(pm).key() === p.key()) { fen = x.fen(); B.push([TEXT.their, x.san(pm), 'talk']); } }
  B.push([TEXT.then, `${p.san(m)};~500;!${s.c}`, 'think']); if (real) B.push([W.text, r ? `~500;${q.san(r)}` : '', 'shock']); else B.push([TEXT.but, '', 'sus']);
  const find = seeks(); B.push([`${TEXT.back} ${TEXT.what}`, r ? '<;<' : '<', 'think']); if (find) B.push([S.tip, '', 'point']); else B.push([s.bestSay.text, `>${s.bestUci.slice(0, 4)};~900;${p.san(best)};fx`, 'happy'], [S.tip, '', 'point']);
  const L = moments(g).filter(z => z.i !== a.i && z.s.bestSay), T = [...L.filter(z => REAL(z.s.why)), ...L.filter(z => !REAL(z.s.why))].slice(0, 2), b = botById(g.bot), foe = b && !b.secret && b.id !== 'miku' ? b.id : FOES[k] || 'sam';
  return { id: 'own-' + keyOf(g), own: keyOf(g), gid: g.id, t: S.name, s: `From ${w.text}`, skill: k, ch: base.ch, vid: base.vid, steps: [{ k: 'W', fen, beats: B, me: g.me }, ...(find ? [{ k: 'MZ', z: a, film: 1, shown: 1 }] : []), ...(T.length ? T.map((z, i) => ({ k: 'MZ', z, first: !i && !find })) : [{ k: 'M', skill: k, n: 2 }]), { k: 'X', who: foe, theme: S.themes, max: 1000 }] };
}
/** what stands there until the games are loaded */
export const later = (id, lessonById, game) => ({ id, t: 'Your own lesson', s: 'From one of your games', ch: lessonById('safe').ch, steps: [], make: () => build(game || find(id.slice(4)), lessonById) });
