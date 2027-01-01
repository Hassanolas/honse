// The Path: fifteen chapters made for this player. What stands on it, what is done, and what comes next. The picture of it is in path.js.
import { FRIENDS } from './build.js';
import { state, save, xp } from './store.js';
import { YOU } from './you.js';
import { SKILLS } from './insights.js';
import { lessonById, now as lesNow, isOpen, firstOpen } from './learn.js';
import { TH, mine } from './puzzles.js';
import { BOTS, botById, near } from './bots.js';
import { practice, PRAC } from './starts.js';
import { REP } from '../data/repertoire.js';
import { MODES, why } from './guide.js';
import { needsClock } from './clock.js';

/** what a chapter can be about. sk: habits it repairs, les: its lessons in a good order, plan: what stands on the road (L lesson, P:theme five puzzles, D:drill one minute, M own mistakes, G:kind a real position to play, O:line an opening, X:mode one of the other games, where it helps). after: only when that one is behind them. late: the last one of all */
export const TOPICS = {
  safe: { t: 'Stop losing pieces', ic: 'shield-check', sk: ['threats', 'safety', 'count'], les: ['threats', 'safe', 'protect', 'count', 'values'], plan: ['L', 'D:threat', 'P:hangingPiece', 'L', 'X:ride', 'M', 'L', 'D:safe', 'P:defensiveMove'] },
  free: { t: 'Take what is free', ic: 'gem', sk: ['combos', 'free', 'trades'], les: ['free', 'cct', 'values', 'loose', 'removing'], plan: ['L', 'P:hangingPiece', 'D:free', 'L', 'X:solo', 'M', 'L', 'P:capturingDefender', 'P:trappedPiece'] },
  mid: { t: 'From the start to the middle', ic: 'swords', sk: ['opening', 'plans', 'kingsafety'], les: ['openrules', 'noplan', 'kingsafety', 'defend', 'files', 'tradeup'], plan: ['L', 'O:v1', 'L', 'G:middle', 'M', 'X:hill', 'L', 'P:opening', 'G:middle'] },
  trick: { t: 'Tricks that win pieces', ic: 'zap', sk: ['tacticsD', 'forks', 'pins', 'skewers', 'discovered', 'trapping', 'removing'], les: ['fork', 'pin', 'skewer', 'discovered', 'trapping', 'removing'], plan: ['L', 'P:fork', 'D:knight', 'L', 'X:horses', 'M', 'L', 'P:pin', 'X:base'] },
  mate: { t: 'Checkmate!', ic: 'crown', sk: ['mates', 'defence', 'attack', 'stalemate'], les: ['mate1', 'backrank', 'scholar', 'kq', 'attack', 'gift', 'ladder'], plan: ['L', 'P:mateIn1', 'L', 'P:backRankMate', 'X:checks', 'M', 'L', 'P:mateIn2', 'X:rush'] },
  end: { t: 'Win the endgame', ic: 'flag', sk: ['endgames', 'pawnends', 'promotion'], les: ['kingactive', 'passed', 'opposition', 'stoppawn', 'kr', 'convert'], plan: ['L', 'P:pawnEndgame', 'X:pawns', 'L', 'P:promotion', 'G:end', 'L', 'M', 'X:odds'] },
  time: { t: 'Make friends with the clock', ic: 'timer', sk: ['time'], les: ['clock', 'cct', 'tilt', 'reviewing'], plan: ['D:fast', 'L', 'P:mateIn1', 'D:ten', 'X:rush', 'M', 'L', 'D:fast', 'L'] },
  safe2: { t: 'Look twice', ic: 'eye', after: 'safe', sk: ['threats', 'safety', 'count'], les: ['loose', 'defend', 'cct', 'protect'], plan: ['D:threat', 'L', 'P:defensiveMove', 'X:neigh', 'L', 'M', 'P:trappedPiece', 'L', 'D:safe'] },
  trick2: { t: 'Tricks for two', ic: 'sparkles', after: 'trick', sk: ['discovered', 'trapping', 'removing', 'tacticsD'], les: ['discovered', 'removing', 'traps', 'trapping', 'queenearly'], plan: ['L', 'P:discoveredAttack', 'L', 'P:deflection', 'X:horses', 'M', 'P:skewer', 'L', 'P:doubleCheck'] },
  mid2: { t: 'Make a plan', ic: 'map', after: 'mid', sk: ['plans', 'kingsafety', 'opening'], les: ['pawnplay', 'files', 'noplan', 'tradeup'], plan: ['L', 'G:middle', 'P:quietMove', 'L', 'X:hill', 'M', 'L', 'O:e5', 'G:middle'] },
  mate2: { t: 'Hunt the king', ic: 'swords', after: 'mate', sk: ['attack', 'mates', 'defence'], les: ['attack', 'gift', 'traps', 'backrank'], plan: ['L', 'P:kingsideAttack', 'P:mateIn2', 'L', 'X:checks', 'M', 'P:attackingF2F7', 'L', 'P:sacrifice'] },
  end2: { t: 'Rooks and pawns', ic: 'castle', after: 'end', sk: ['endgames', 'pawnends', 'promotion'], les: ['rookend', 'break', 'kr', 'opposition', 'stoppawn'], plan: ['L', 'P:rookEndgame', 'L', 'X:pawns', 'P:endgame', 'G:end', 'L', 'M', 'X:odds'] },
  hold: { t: 'When it goes wrong', ic: 'shield', after: 'safe', sk: ['defence', 'stalemate', 'threats'], les: ['defend', 'stalemate', 'tilt', 'protect'], plan: ['L', 'P:defensiveMove', 'X:neigh', 'L', 'P:backRankMate', 'M', 'L', 'D:threat', 'G:end'] },
  calc: { t: 'Think two moves ahead', ic: 'footprints', after: 'free', sk: ['combos', 'count', 'trades'], les: ['cct', 'count', 'convert', 'removing'], plan: ['D:safe', 'L', 'P:mateIn2', 'X:solo', 'L', 'M', 'P:deflection', 'X:line', 'L'] },
  all: { t: 'Everything together', ic: 'star', late: 1, sk: ['threats', 'combos', 'mates'], les: ['convert', 'reviewing', 'tilt'], plan: ['P:fork', 'G:middle', 'L', 'P:mateIn2', 'X:rush', 'M', 'G:end', 'P:defensiveMove', 'D:ten'] },
};
const SAID = {};
const PZ = { hangingPiece: 'One of their pieces stands there with nobody protecting it. Find it and take it!', defensiveMove: 'They want something from you. Find the move that stops it.', capturingDefender: 'Their piece has only one friend. Take the friend first!', trappedPiece: 'One of their pieces has nowhere to go. Catch it!', opening: 'Little tricks that happen right after the start.', fork: 'One of your pieces can attack two of theirs at once.', pin: 'A piece that cannot move because of what stands behind it.', discoveredAttack: 'Move one piece, and the one behind it attacks.', mateIn1: 'One move, and the game is over. Find it!', backRankMate: 'Their king is locked in behind his own pawns.', mateIn2: 'Two moves to checkmate. Start with every check.', kingsideAttack: 'Their king looks lonely. Go and get him!', pawnEndgame: 'Only kings and pawns. Every single step counts.', promotion: 'Your pawn wants to become a queen. Help it!', deflection: 'Their guard is busy. Pull him away from his place!', skewer: 'Chase the big one away, and take what stands behind it.', doubleCheck: 'Two pieces give check at the same time. Only running helps.', quietMove: 'No check, nothing taken. And still the best move.', attackingF2F7: 'Only the king protects that pawn. So go there!', sacrifice: 'Give something away and get more back.', rookEndgame: 'Rooks need room. Cut their king off.', endgame: 'Few pieces, and every one of them counts.' };
const DR = { safe: ['Safe or not?', 'An arrow shows a move. Does the piece survive there?'], threat: ['Under attack', 'Which of your pieces is in danger? Tap it, fast!'], free: ['Free stuff', 'One of their pieces can be taken for nothing. Tap it, fast!'], knight: ['Knight run', 'Bring the knight to the star without getting caught.'], fast: ['Fast or slow?', 'Just play, or stop and think? Decide at a glance.'], ten: ['Seconds per move', 'Ten healthy moves, each one before the time is up.'] };
const line = id => { for (const r of REP) for (const l of r.lines) if (l.id === id) return { r, l }; return null; };

const road = () => { const r = (state.road = state.road || { ch: [], pts: 0 }), C = r.ch[r.ch.length - 1]; if (!C) grow(); else if (!C.v && YOU) older(r, C); return r; };
/** a chapter from before the other games stood on the Path. nothing done yet: made again. else its game comes at the end, before the gate */
function older(r, C) { if (!Object.keys(C.d).length) { r.ch.pop(); if (grow()) return; r.ch.push(C); } C.v = 2; const x = TOPICS[C.t].plan.find(p => p[0] === 'X'); if (x && !C.d[C.s.length]) C.s.push({ k: 'mode', id: x.slice(2) }); save(); }
/** which chapter helps most right now */
function rank() { const S = (YOU && YOU.ins && YOU.ins.skills) || {}; return Object.entries(TOPICS).map(([k, t], i) => [k, t.sk.reduce((s, x) => s + ((S[x] && S[x].w) || 0), 0) + (SAID[k] || 0) + (k === 'time' && needsClock() ? 8 : 0) - (t.after ? 6 : 0) - i * .01]).sort((a, b) => b[1] - a[1]).map(x => x[0]); }
/** the next chapter, made from what goes wrong today */
function grow() {
  const r = state.road, used = r.ch.map(c => c.t), all1 = Object.keys(TOPICS).length, k = rank().find(x => !used.includes(x) && (!TOPICS[x].after || used.includes(TOPICS[x].after)) && (!TOPICS[x].late || used.length >= all1 - 1)); if (!k) return null; const T = TOPICS[k], S = (YOU && YOU.ins && YOU.ins.skills) || {}, F = [...T.sk].sort((a, b) => ((S[b] && S[b].w) || 0) - ((S[a] && S[a].w) || 0)), need = F.filter(x => S[x]).map(x => lesNow(SKILLS[x].lesson));
  const all = [...new Set(T.les.filter(id => lessonById(id)).map(lesNow))], L = [...all.filter(id => !state.done[id])].sort((a, b) => (need.includes(b) ? 1 : 0) - (need.includes(a) ? 1 : 0)); for (const id of all) if (!L.includes(id)) L.push(id); let li = 0;
  const s = T.plan.map(p => { const [a, b] = p.split(':'); if (a === 'L') return { k: 'les', id: L[li++ % L.length] }; if (a === 'P') return { k: 'pz', id: b }; if (a === 'D') return { k: 'dr', id: b }; if (a === 'O') return { k: 'op', id: b }; if (a === 'G') return { k: 'prac', id: b }; if (a === 'X') return { k: 'mode', id: b }; const w = k === 'end' ? { ph: 'endgame' } : k === 'mid' ? { ph: 'middlegame' } : { sk: F.find(x => mine(x, 2).length >= 2) }; return (w.ph ? mine(null, 2, w.ph).length : w.sk) ? { k: 'mine', ...w } : { k: 'mine' }; });
  // somebody who loses games to the clock trains that in every chapter
  if (needsClock() && k !== 'time') s.splice(Math.min(3, s.length), 0, { k: 'dr', id: r.ch.length % 2 ? 'ten' : 'fast' });
  // the guard of the gate: the next one from the tower nobody has beaten yet, somebody else in every chapter
  const taken = r.ch.map(c => c.g), g = (BOTS.find(b => !b.secret && b.id !== 'fish' && !taken.includes(b.id) && !(state.tower[b.id] && state.tower[b.id].w) && near(b)) || BOTS.find(b => !b.secret && b.id !== 'fish' && !taken.includes(b.id) && !(state.tower[b.id] && state.tower[b.id].w)) || BOTS.find(b => !b.secret && b.id !== 'fish' && !taken.includes(b.id)) || BOTS[0]).id;
  r.ch.push({ t: k, s, g, d: {}, v: 2 }); save(); return r.ch[r.ch.length - 1];
}
/** the order in which the steps of a land stand on the road: what is done first, in the order it was done, then the rest. the gate is always last. gives back their real numbers */
const ord = C => { const n = C.s.length, D = [], R = []; for (let i = 0; i < n; i++) (C.d[i] ? D : R).push(i); D.sort((a, b) => (C.d[a].at || 0) - (C.d[b].at || 0) || a - b); return [...D, ...R, n]; };
/** a step with everything the screen needs: title, one sentence, symbol, colour, minutes, where it leads */
export function step(c, v) {
  const C = road().ch[c], i = ord(C)[v], at = { c, i }, y = x => why(x, TOPICS[C.t], C.t); if (i >= C.s.length) { const b = botById(C.g); return { y: y({ k: 'gate' }), k: 'gate', bot: b, t: `${b.name} guards the gate`, s: `Play against ${b.name}. The gate opens, win or lose.`, ic: 'swords', col: b.col, min: 10, go: ['game', { bot: b.id, me: Math.random() < .5 ? 'w' : 'b', clock: null, coach: true, road: at }], btn: `Play ${b.name}` }; }
  const x = { ...C.s[i], y: y(C.s[i]) }, by = C.d[i] && C.d[i].by, bt = by === 'gm' && C.d[i].b && botById(C.d[i].b); if (bt) return { ...x, k: 'did', t: `Against ${bt.name}`, s: C.d[i].w === 'win' ? 'You won this one in the tower, and it counts here too.' : C.d[i].w === 'draw' ? 'A draw in the tower. It counts here too.' : 'You lost this one in the tower. It counts anyway.', ic: 'swords', face: bt.id, won: C.d[i].w === 'win', col: bt.col, min: 10, go: ['play', { bot: bt.id }] }; if (by && by !== kindOf(C, i)) return { ...x, k: 'did', t: { pz: 'A round of puzzles', gm: 'A match', fn: 'Another game', les: 'A lesson' }[by], s: 'You did this in another tab, and it counts.', ic: { pz: 'puzzle', gm: 'swords', fn: 'gamepad-2', les: 'graduation-cap' }[by], col: { pz: '#8fca57', gm: '#ffc94d', fn: '#b79cf2', les: '#5fb7e8' }[by], min: { pz: 3, gm: 10, fn: 5, les: 6 }[by], go: [{ pz: 'puzzles', gm: 'play', fn: 'fun', les: 'learn' }[by]] }; if (x.k === 'mode') { const M = MODES[x.id]; return { ...x, t: M.t, s: `${M.s} ${M.r}`, ic: M.ic, col: M.col, min: M.min, go: () => M.go({ road: at }), tag: 'Game' }; } if (x.k === 'les') { if (!C.d[i]) x.id = lesNow(x.id); if (!isOpen(x.id)) x.id = firstOpen().id; /* not its turn yet: the one that is */ const l = lessonById(x.id); return { ...x, t: l.t, s: `${l.s ? `${l.s.replace(/[.!?]?$/, x => x || '.')} ` : ''}Miku shows you how in a short lesson.`, ic: 'graduation-cap', col: '#ffc94d', min: 4, go: ['lesson', { id: x.id, road: at }], tag: 'Lesson' }; }
  if (x.k === 'pz') return { ...x, t: TH[x.id][0], s: `Five puzzles. ${PZ[x.id] || ''}`, ic: 'puzzle', col: '#8fca57', min: 3, go: ['puzzle', { mode: 'theme', theme: x.id, n: 5, road: at }], tag: 'Puzzles' };
  if (x.k === 'dr') return { ...x, t: DR[x.id][0], s: DR[x.id][1], ic: 'timer', col: '#5fb7e8', min: 1, go: ['fast', 'ten'].includes(x.id) ? ['clock', { m: x.id, road: at }] : ['drill', { d: x.id, road: at }], tag: ['fast', 'ten'].includes(x.id) ? 'The clock' : 'One minute' };
  if (x.k === 'op') { const o = line(x.id); return { ...x, t: o.l.name, s: `The first moves of ${o.r.name}. Miku shows you every one.`, ic: 'book-open', col: '#ff9d6b', min: 4, go: ['opening', { line: x.id, road: at }], tag: 'Opening' }; }
  if (x.k === 'prac') return { ...x, t: PRAC[x.id][0], s: PRAC[x.id][1], ic: 'swords', col: '#b79cf2', min: 8, go: () => ['game', { ...practice(x.id), road: at }], tag: 'Game' };
  return { ...x, t: 'Fix your own mistakes', s: 'Three real moments from your games that went wrong. Do them again, better!', ic: 'rotate-ccw', col: '#ff8ac0', min: 3, go: ['puzzle', { mode: 'mine', n: 3, skill: x.sk, phase: x.ph, road: at }], tag: 'Your games' };
}
/** where the player stands: {c, i, n, done, all, gate}. i = n means the gate */
export function where() { const r = road(), c = r.ch.length - 1, C = r.ch[c], n = C.s.length, i = ord(C).slice(0, n).filter(k => C.d[k]).length; return { c, i, n, done: Object.keys(C.d).length, all: n + 1, over: !!C.d[n], end: !!C.d[n] && r.ch.length >= Object.keys(TOPICS).length }; }
/** the land the player is in, without making a road when there is none yet */
export const landNow = () => Math.max(0, ((state.road && state.road.ch) || []).length - 1);
export const chapters = () => road().ch; export const doneAt = (c, v) => { const C = road().ch[c], d = C && C.d[ord(C)[v]]; return (d && d.at) || 0; }; export const points = () => road().pts || 0; export const isDone = (c, v) => { const C = road().ch[c]; return !!(C && C.d[ord(C)[v]]); };
/** was this step done somewhere else, not on the Path itself? */
export const elsewhere = (c, v) => { const C = road().ch[c], d = C && C.d[ord(C)[v]]; return (d && d.by) || ''; };
export const nextStep = () => { const w = where(); return w.end ? null : { ...step(w.c, w.i), at: w }; };
/** starts a step */
export const start = (S, nav) => nav(...(typeof S.go === 'function' ? S.go() : S.go));
/** a step is finished. the picture of the road shows it when the player comes back to it */
/** a detour next to the road: harder, and nobody has to. one in every land */
export const side8 = c => ((state.road && state.road.side) || {})[c] || null;
export const detour = c => { const C = road().ch[c], th = ({ safe: 'defensiveMove', free: 'hangingPiece', mid: 'opening', trick: 'fork', mate: 'mateIn2', end: 'endgame', time: 'mateIn1' })[String(C.t).replace(/\d/g, '')] || 'fork'; return ['puzzle', { mode: 'mix', th: [th], lv: String(Math.min(1500, (state.puzzle || 500) + 170)), n: 4, road: { c, side: 1 }, fresh: 1 }]; };
/** another step instead of this one, of the same worth. only for what is not done yet */
export function swap8(c, v, x) { const C = road().ch[c], i = ord(C)[v]; if (i === undefined || i >= C.s.length || C.d[i]) return; C.s[i] = { ...x, sw: 1 }; save(); }
export const other8 = (c, v) => { const C = road().ch[c], T = TOPICS[C.t], now = C.s[ord(C)[v]], th = T.plan.filter(p => p[0] === 'P').map(p => p.slice(2)).find(t => t !== now.id) || 'hangingPiece', dr = T.plan.filter(p => p[0] === 'D').map(p => p.slice(2)).find(t => t !== now.id) || 'safe'; return [{ k: 'pz', id: th }, { k: 'dr', id: dr }, { k: 'mine', sk: T.sk[0] }, { k: 'prac', id: 'middle' }].filter(x => x.k !== now.k || x.id !== now.id).slice(0, 3); };
export const peek8 = (c, x) => { const C = road().ch[c], i = C.s.length, o = C.s; C.s = [...o, x]; const d = C.d; C.d = { ...d }; delete C.d[i]; const v = ord(C).indexOf(i), S = step(c, v); C.s = o; C.d = d; return S; };
export function roadDone(at, res) {
  if (at && at.side) { if (state.road) { const S = (state.road.side = state.road.side || {}); if (!S[at.c]) { S[at.c] = { at: Date.now(), res }; state.road.pts = (state.road.pts || 0) + 25; xp(25, 'road'); } save(); } return; }
  if (!at || !state.road || !state.road.ch[at.c]) return; const C = state.road.ch[at.c], first = !C.d[at.i]; C.d[at.i] = { at: Date.now(), res }; if (first) { const o = (state.road.own = state.road.own || {}), k = kindOf(C, at.i); if (k) o[k] = (o[k] || 0) + (k === 'pz' ? 5 : 1); state.road.pts = (state.road.pts || 0) + 10; state.road.new = { c: at.c, i: ord(C).indexOf(at.i), res }; xp(10, 'road'); }
  if (first && at.i >= C.s.length) grow(); save();
}
/** what happened since the last look at the road, once */
export function news() { const n = state.road && state.road.new; if (n) { delete state.road.new; save(); } return n || null; }

// ---------- whatever somebody does anywhere in the app moves Honse on
const KIND_OF = { les: 'les', op: 'les', pz: 'pz', dr: 'pz', mine: 'pz', prac: 'gm' }, FUN = ['ride', 'base', 'solo', 'neigh', 'line', 'heist', 'trap', 'thread'];
/** what kind of work a step is: a lesson, puzzles, a match, or one of the other games */
const kindOf = (C, i) => { if (i >= C.s.length) return 'gm'; const s = C.s[i]; return s.k === 'mode' ? (FUN.includes(s.id) ? 'fn' : s.id === 'rush' ? 'pz' : 'gm') : KIND_OF[s.k]; };
/** everything that was ever done, in four numbers */
const counters = () => { const F = state.fun || {}, c = F.cnt || {}; return { les: Object.keys(state.done || {}).length + Object.keys(state.book || {}).length, pz: Math.max((state.puz.seen || []).length, c.pz || 0), gm: Math.max(c.g || 0, state.games.filter(g => g.bot && g.bot !== 'chesscom').length), fn: ((F.base || {}).n || 0) + ((F.ride || {}).n || 0) + ((F.line || {}).n || 0) + ((F.heist || {}).n || 0) + ((F.trap || {}).n || 0) + ((F.thread || {}).n || 0) + ((state.neigh || {}).n || 0) + Math.floor(Object.keys((F.solo || {}).st || {}).length / 3) }; };
const NAME = { les: ['lesson', 'lessons'], pz: ['round of puzzles', 'rounds of puzzles'], gm: ['match', 'matches'], fn: ['other game', 'other games'] };
/** looks at what happened in the other tabs, and lets it count. gives back how many steps that was, and tells the Path to show it */
export function credit() {
  const r = state.road; if (!r || !r.ch || !r.ch.length) return 0; const N = counters(), first = !r.cr, was = r.cr || { les: 0, pz: 0, gm: 0, fn: 0 }, own = r.own || {}, bank = (r.bank = r.bank || {}); if (first) for (const C of r.ch) for (const k of Object.keys(C.d)) { const q = kindOf(C, +k); own[q] = (own[q] || 0) + (q === 'pz' ? 5 : 1); }
  let any = false; for (const k in N) { const d = Math.max(0, N[k] - (was[k] || 0) - (own[k] || 0)); if (d) { bank[k] = (bank[k] || 0) + d; any = true; } } const moved = first || Object.keys(own).length || Object.keys(N).some(k => N[k] !== was[k]); r.cr = N; r.own = {}; const from = where(), did = {}; let n = 0, t = Date.now();
  const used = new Set(r.ch.flatMap(C => Object.values(C.d).map(d => d.g).filter(Boolean))), real = state.games.filter(g => g.bot && botById(g.bot) && !used.has(g.id)), who = d => { const g = real.pop(); if (g) Object.assign(d, { g: g.id, b: g.bot, w: g.res }); return d; }; let named = false; for (const C of [...r.ch].reverse()) for (const k of Object.keys(C.d).sort((a, b) => C.d[b].at - C.d[a].at)) if (C.d[k].by === 'gm' && !C.d[k].b && +k < C.s.length && real.length) { who(C.d[k]); named = true; }
  /* five puzzles are one round. filling a step of another kind costs double, so the road keeps its mix */ const cost = (k, other) => (k === 'pz' ? 5 : 1) * (other ? 2 : 1), mark = (C, i, k) => { C.d[i] = k === 'gm' && i < C.s.length ? who({ at: t++, by: k }) : { at: t++, by: k }; r.pts = (r.pts || 0) + 10; did[k] = (did[k] || 0) + 1; n++; };
  for (let g = 0; g < 80; g++) {
    const C = r.ch[r.ch.length - 1], L = C.s.length, open = Array.from({ length: L }, (_, i) => i).filter(i => !C.d[i]); if (C.d[L]) { if (!grow()) break; continue; }
    // exactly this lesson or this opening was done somewhere else
    const same = open.find(i => (C.s[i].k === 'les' && state.done[C.s[i].id] && !C.s[i].old) || (C.s[i].k === 'op' && state.book[C.s[i].id])); if (same !== undefined) { mark(C, same, 'les'); if (bank.les) bank.les--; continue; }
    // the guard was beaten in the tower: the gate is open as soon as the rest is done
    if (!open.length) { const T = state.tower[C.g]; if (T && T.w) { mark(C, L, 'gm'); if (bank.gm) bank.gm--; continue; } break; }
    const k = ['gm', 'pz', 'fn'].find(k => (bank[k] || 0) >= cost(k) && open.some(i => kindOf(C, i) === k)) || ['pz', 'gm', 'fn'].find(k => (bank[k] || 0) >= cost(k, 1) && open.some(i => kindOf(C, i) !== 'les')); if (!k) break;
    const e = open.find(i => kindOf(C, i) === k), i = e ?? open.find(i => kindOf(C, i) !== 'les'); bank[k] -= cost(k, e === undefined); mark(C, i, k);
  }
  for (const k in bank) bank[k] = Math.min(bank[k], k === 'pz' ? 40 : 8); // what is too much for this land waits for the next one, but not forever
  if (n) { r.new = { c: from.c, i: Math.max(0, from.i - 1), n: (r.new && r.new.n ? r.new.n : 0) + n, from: r.new && r.new.n ? r.new.from : [from.c, from.i], did: Object.entries(did).map(([k, v]) => `${v} ${NAME[k][v > 1 ? 1 : 0]}`) }; xp(Math.min(30, n * 5), 'road'); } if (n || any || moved || named) save(); return n;
}
