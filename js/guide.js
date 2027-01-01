// What should I play now? One thing first, two smaller ones, and one line why. The Path leads, everything else helps.
// Every number in a reason is counted in the player's own games (insights.js). Without games there is no number.
import { src } from './board.js';
import { rv, rvOn, rvGame, ARMS } from './rival.js';
import { WENT } from '../data/season.js';
import { LAST, lastFight, canLast, crowned } from './boss.js';
import { state, save, day } from './store.js';
import { YOU } from './you.js';
import { SKILLS } from './insights.js';
import { BOTS } from './bots.js';
import { KINDS, LEAVE, funGame } from './variants.js';
import { nextBot, diff } from './tower.js';
import { practice } from './starts.js';
import { esc, icon } from './ui.js';
import { needsClock, times } from './clock.js';

const S = () => (YOU && YOU.ins && YOU.ins.skills) || {}, G = () => (YOU && YOU.ins && YOU.ins.n) || 0, x = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
/** a habit, as something that happened */
const DID = {
  safety: 'You put a piece where it can be taken', threats: 'You missed what they attack', free: 'You left a free piece standing', mates: 'You missed a checkmate', defence: 'You walked into a checkmate', tacticsD: 'You ran into a fork, a pin or a skewer', trades: 'You gave more than you got', count: 'You counted the defenders wrong', forks: 'You missed a fork', pins: 'You missed a pin', skewers: 'You missed a skewer', discovered: 'You missed a discovered attack', removing: 'You missed a guard you could take', trapping: 'You let a trapped piece get away', combos: 'You missed a move that wins something', opening: 'You broke a rule of the opening', kingsafety: 'Your king got into trouble', promotion: 'You forgot a pawn that could run', pawnends: 'You slipped with only kings and pawns left', endgames: 'You lost the thread in the endgame', stalemate: 'You gave away a win by stalemate', plans: 'You moved without a plan', attack: 'You stopped an attack too early', time: 'Your time ran out',
};
/** "You missed what they attack 32 times in your last 19 games.", or nothing when it never happened */
export const habit = k => { const s = S()[k], g = G(); return !s || !DID[k] ? '' : s.puz ? 'You still get this wrong in puzzles.' : g ? `${DID[k]} ${x(s.n)} in your last ${g === 1 ? 'game' : `${g} games`}.` : ''; };
const w = k => (S()[k] && S()[k].w) || 0;
/** the one of these habits that costs the most */
export const worst = L => L.filter(k => habit(k)).sort((a, b) => w(b) - w(a))[0];

/** what a chapter of the Path is good for, when nothing is known about the player yet */
const TOPIC = { safe: 'Beginners mostly lose because they lose pieces.', free: 'Free pieces win games.', mid: 'The start is over, and what now? You learn it here.', trick: 'One good trick can win a whole game.', mate: 'Without a checkmate nobody wins.', end: 'Here a good game becomes a win.' };
/** why this step of the Path, in one line. T: the chapter, id: its name */
export function why(s, T, id) {
  const in_ = L => habit(worst(L)); let r = '';
  if (s.k === 'gate') return 'Win or lose, the next land opens.'; if (s.k === 'mine') return 'These moves really happened, in your own games.';
  if (s.k === 'les') r = in_(Object.keys(SKILLS).filter(k => SKILLS[k].lesson === s.id || WENT[SKILLS[k].lesson] === s.id)); else if (s.k === 'dr' && ['fast', 'ten'].includes(s.id)) { const t = times(); return t && t.lost ? `${t.lost} of your last ${t.n} games were lost on time.` : 'So that your time is there when you need it.'; } else if (s.k === 'dr') r = in_(Object.keys(SKILLS).filter(k => SKILLS[k].drill === s.id)); else if (s.k === 'pz') r = in_(T.sk.filter(k => SKILLS[k].themes.includes(s.id)));
  else if (s.k === 'prac') { const P = YOU && YOU.ins && YOU.ins.phase, all = P ? P.opening + P.middlegame + P.endgame : 0; return s.id === 'middle' && all && P.middlegame / all > .5 ? 'Most of what you lose, you lose in the middle game.' : s.id === 'end' ? 'Win this kind of game, and every lead is worth more.' : TOPIC[id]; }
  else if (s.k === 'op') return 'Then the first moves go by themselves.'; else if (s.k === 'mode') { const M = MODES[s.id]; return in_(M.sk) || `Good for ${M.gd}.`; }
  return r || in_(T.sk) || TOPIC[id];
}

const kind = (id, r, gd, sk) => ({ t: KINDS[id][0], s: KINDS[id][1], ic: KINDS[id][2], col: KINDS[id][3], min: 8, gd, r, sk, go: o => ['game', { ...funGame(id, foe().id), ...o }] });
/** somebody about as strong as the player */
export const foe = () => [...BOTS].filter(b => !b.secret && b.id !== 'fish').sort((a, b) => Math.abs(a.lvl - state.elo - 60) - Math.abs(b.lvl - state.elo - 60))[0];
/** somebody who is a lot stronger, but not a monster */
const strong = () => [...BOTS].filter(b => !b.secret && b.id !== 'fish').sort((a, b) => Math.abs(a.lvl - state.elo - 500) - Math.abs(b.lvl - state.elo - 500))[0];
/** every other game that is worth the time. gd: "Good for …", r: the reason on the Path, sk: the habits it repairs, go: how it starts */
/** the picture of a game: painted, or somebody standing in one of the lands */
export const poster = m => (m.pic ? `<img class="cv" src="img/fun/${m.pic}.webp" alt="">` : m.art ? `<img class="cv" src="img/land/s${m.art[0]}.webp" alt=""><img class="who${m.art[1].length < 2 ? ' pc3' : ''}" src="${m.art[1].length < 2 ? src(m.art[1]) : m.art[1]}" alt="">` : '');
export const MODES = {
  ride: { t: 'Night Ride', s: 'Ride a knight down an endless board. Land on safe squares, in time with the music.', ic: 'music-4', col: '#8f7bff', min: 3, pic: 'ride', gd: 'seeing dangerous squares fast', r: 'Red squares are attacked. See them in time!', sk: ['safety', 'threats'], go: o => ['ride', o] },
  base: { t: 'The Basement', s: 'A roguelike. You are a knight, and after every enemy you take you move like it.', ic: 'door-open', col: '#e6e1d6', min: 8, pic: 'base', gd: 'taking pieces and landing safely', r: 'Take somebody, but look where you land.', sk: ['combos', 'safety', 'free'], go: o => ['basement', o] },
  solo: { t: 'One Chain', s: 'Puzzles: take every piece in one single turn.', ic: 'link', col: '#ff7d74', min: 3, pic: 'solo', gd: 'thinking a few moves ahead', r: 'Three rooms. Look ahead before you jump.', sk: ['combos', 'trades'], go: o => ['solo', { ...o, next: 1 }] },
  td: { t: 'Let Him Sleep', s: 'Tower defence. Place chess pieces so that no dream reaches the king\'s bed.', ic: 'moon', col: '#8fa6e8', min: 8, pic: 'td', gd: 'seeing what every piece controls', r: 'Every piece guards what it attacks. Put them where it counts.', sk: ['count', 'threats', 'safety'], go: o => ['td', o] },
  neigh: { t: 'Neigh or yeah?', s: 'You see a move. Decide whether it is good or loses something.', ic: 'ban', col: '#c99a62', min: 3, art: [1, 'img/bots/neigh_neutral.webp'], gd: 'looking before you move', r: 'Somebody wants to play a move. Say no when it loses something.', sk: ['threats', 'safety', 'count'], go: o => ['neigh', o] },
  line: { t: 'The Last Line', s: 'Enemies show their next move. Take them before they reach your side.', ic: 'shield', col: '#e07a4a', min: 5, art: [12, 'R'], gd: 'seeing what they want next', r: 'Every arrow is a threat. Which one comes first?', sk: ['threats', 'combos', 'safety'], go: o => ['line', o] },
  heist: { t: 'The Heist', s: 'Bring your piece to the crown without stepping on an attacked square.', ic: 'eye-off', col: '#6f7fd8', min: 4, art: [3, 'N'], gd: 'knowing which squares are attacked', r: 'Red is what they see. Stay out of it.', sk: ['safety', 'threats'], go: o => ['heist', o] },
  thread: { t: 'Red Thread', s: 'You move two pieces at once. Get both to their goals.', ic: 'spline', col: '#c3122d', min: 4, pic: 'thread', gd: 'thinking of two pieces at the same time', r: 'Move one doll, and the other one goes the same way.', sk: ['combos', 'forks', 'plans'], go: o => ['thread', o] },
  trap: { t: 'The Trap', s: 'Place your pieces on the board so that it is checkmate.', ic: 'target', col: '#c3504a', min: 3, art: [5, 'Q'], gd: 'knowing every checkmate by heart', r: 'Put them on the board so that he can\'t get away.', sk: ['mates', 'attack'], go: o => ['trap', o] },
  rush: { t: 'Rush', s: 'Solve as many puzzles as you can in three minutes. Three mistakes end it.', ic: 'timer', col: '#ffc94d', min: 3, art: [9, 'K'], gd: 'seeing tricks at first sight', r: 'Three minutes. How many do you see at once?', sk: ['mates', 'combos', 'forks'], go: o => ['puzzle', { mode: 'rush', ...o }] },
  gte: { t: 'Guess the level', s: 'Watch a real kind of game and guess the rating of the players.', ic: 'eye', col: '#b79cf2', min: 5, art: [10, 'B'], gd: 'seeing mistakes at once', r: 'Two strangers play. How strong are they?', sk: ['threats', 'free', 'plans'], go: o => ['gte', o] },
  whowin: { t: 'Who is winning?', s: 'Ten positions. Say who is better, and learn why.', ic: 'scale', col: '#b79cf2', min: 3, art: [9, 'K'], gd: 'knowing where you stand', r: 'Count the pieces first. Then look at the kings.', sk: ['plans', 'count', 'trades'], go: o => ['whowin', o] },
  speed: { t: 'Speedrun', s: 'Ten small tasks against the clock and your own best time.', ic: 'timer', col: '#39c5bb', min: 3, art: [6, 'R'], gd: 'being fast without being blind', r: 'Ten boards, one clock. How fast is fast?', sk: ['time', 'mates', 'free'], go: o => ['speed', o] },
  horses: kind('horses', 'Each side has six knights. The best practice for forks.', 'forks, yours and theirs', ['tacticsD', 'forks']),
  pawns: kind('pawns', 'Only kings and pawns. Get a queen first.', 'making a new queen', ['promotion', 'pawnends', 'endgames']),
  checks: kind('checks', 'Whoever gives three checks wins.', 'finding every check', ['mates', 'attack', 'defence']),
  hill: kind('hill', 'Whoever brings the king to the middle wins.', 'fighting for the middle', ['plans', 'opening', 'kingsafety']),
  odds: { t: 'Head start', s: 'A strong opponent starts without some of the pieces.', ic: 'hand-coins', col: '#7fd3c8', min: 10, gd: 'winning a game that is already good', get r() { return `${strong().name} is much stronger than you, but the queen stays at home today. Win it!`; }, sk: ['endgames', 'trades', 'stalemate'], go: o => ['game', { ...funGame('odds', strong().id, null, 'q'), ...o }] },
};
/** a real game that needs exactly what a lesson was about. skill: the habit of the lesson. what nav() takes */
export function gameFor(skill) {
  const me = Math.random() < .5 ? 'w' : 'b', normal = (k, more = {}) => ['game', { bot: foe().id, me, clock: null, coach: true, goal: k, ...more }];
  return ({ forks: () => MODES.horses.go({}), tacticsD: () => MODES.horses.go({}), mates: () => MODES.checks.go({}), attack: () => MODES.checks.go({}), defence: () => MODES.checks.go({}), stalemate: () => MODES.odds.go({}), promotion: () => MODES.pawns.go({}), pawnends: () => MODES.pawns.go({}), endgames: () => ['game', practice('end')], plans: () => ['game', practice('middle')], time: () => normal('blunders', { clock: { base: 300, inc: 0 } }), threats: () => normal('threats'), safety: () => normal('safety'), count: () => normal('safety'), trades: () => normal('safety'), opening: () => normal('opening'), kingsafety: () => normal('opening') }[skill] || (() => normal('free')))();
}
/** the small ones: one minute, one habit */
export const MINUTE = { threat: ['Under attack', 'Which of your pieces is in danger?', 'triangle-alert', 'threats'], safe: ['Safe or not?', 'An arrow shows a move. Does the piece survive?', 'shield', 'safety'], free: ['Unprotected pieces', 'One enemy piece is not protected. Find it.', 'gem', 'free'], left: ['What did it leave?', 'A piece just moved. Which piece has no protection now?', 'link', 'safety'], mem: ['Where was it?', 'Remember the board. Then the pieces disappear, and you say where one stood.', 'brain', 'plans'], knight: ['Knight run', 'Bring the knight to the star without landing on an attacked square.', 'map', 'tacticsD'] };
/** the habit of the player this game helps with the most, as a number to compare */
export const helps = L => Math.max(0, ...(L || []).map(w));
/** the best other game for this player right now */
export const bestMode = () => Object.keys(MODES).sort((a, b) => helps(MODES[b].sk) - helps(MODES[a].sk))[0];
export const bestMinute = () => Object.keys(MINUTE).sort((a, b) => w(MINUTE[b][3]) - w(MINUTE[a][3]))[0];
export { LEAVE };

// ---------- the two smaller choices on the first page
/** a real game: the next one in the tower */
export function gamePick(nav) {
  // now and then the one in the mirror
  if (rvOn() && state.games.length % 3 === 2) { const r = rv(); return r.met ? { t: 'Play Esnoh', s: `He goes for ${ARMS[r.a].p}`, ic: 'swords', col: '#ff8b7a', min: 10, img: 'img/bots/rv_happy.webp', f: () => nav('game', rvGame()) } : { t: 'Who is that?', s: 'Somebody in the mirror looks like you', ic: 'eye', col: '#ff8b7a', min: 10, img: 'img/bots/rv_neutral.webp', f: () => nav('rival') }; }
  // every other time somebody who was beaten already wants a last fight
  const F = BOTS.filter(b => canLast(b.id) && !crowned(b.id) && b.id !== 'miku'), f = F[F.length - 1]; if (f && state.games.length % 2) return { t: `The last fight: ${f.name}`, s: LAST[f.id].how, ic: 'crown', col: '#ff8b7a', min: 10, img: `img/bots/${f.id}_happy.webp`, f: () => nav('game', lastFight(f.id)) };
  const b = nextBot(), secret = b.id === 'miku' && !(state.secret && state.secret.queen), t = state.tower[b.id] || {}; if (secret) return { t: 'The top floor', s: 'The last opponent of the tower', ic: 'swords', col: '#ffc94d', min: 10, f: () => nav('play') };
  return { t: `Play ${b.name}`, s: t.l ? `${b.name} won last time. Now you!` : `${diff(b)[0]}. The next floor in the tower`, ic: 'swords', col: '#ffc94d', min: 10, img: `img/bots/${b.id}_${t.l ? 'happy' : 'neutral'}.webp`, f: () => nav('game', { bot: b.id, me: Math.random() < .5 ? 'w' : 'b', clock: null, coach: true }) };
}
/** something short or something different. another one every day, and after every tap on the arrows */
export function funPick(nav) {
  const m = bestMinute(), L = []; if (state.puz.daily !== day()) L.push({ t: 'Puzzle of the day', s: 'A new one every day', ic: 'calendar', col: '#5fb7e8', min: 1, art: [11, 'B'], f: () => nav('puzzle', { mode: 'daily' }) });
  const M = k => ({ t: MODES[k].t, s: `Good for ${MODES[k].gd}`, ic: MODES[k].ic, col: MODES[k].col, min: MODES[k].min, pic: MODES[k].pic, art: MODES[k].art, f: () => nav(...MODES[k].go({})) }); const by = Object.keys(MODES).sort((a, b) => helps(MODES[b].sk) - helps(MODES[a].sk));
  if (needsClock()) L.unshift({ t: 'Beat the clock', s: 'You lost games on time. Practise deciding faster.', ic: 'timer', col: '#5fb7e8', min: 2, art: [9, 'P'], f: () => nav('clock', { m: (state.clk && state.clk.fastn || 0) <= (state.clk && state.clk.tenn || 0) ? 'fast' : 'ten' }) });
  L.push({ t: MINUTE[m][0], s: MINUTE[m][1], ic: MINUTE[m][2], col: '#ff8ac0', min: 1, art: [8, 'Q'], f: () => nav('drill', { d: m }) }, ...by.map(M)); const P = state.pick && state.pick.d === day() ? state.pick : (state.pick = { d: day(), i: 0 }); return L[P.i % L.length];
}
/** not this one? another one */
export function another() { const P = state.pick && state.pick.d === day() ? state.pick : (state.pick = { d: day(), i: 0 }); P.i++; save(); }

// ---------- the big card every page starts with
const mins = n => (n ? `<small class="mn">${icon('clock')}${n} min</small>` : '');
/** the big one: where it comes from, what it is, why, and Go */
export const big = (p, go = 'pk', x = 0) => `<button class="contb nxt" style="--c:${p.col}" data-do="${go}" data-x="${x}"><span class="nxk">${icon(p.ki || p.ic)}<i>${esc(p.k)}</i>${p.of ? `<em>${p.of}</em>` : ''}</span><span class="sy">${icon(p.ic)}</span><span class="nxx"><b>${esc(p.t)}</b><small>${esc(p.s)}</small></span><span class="nxg"><i class="b big">${icon('play')}Go</i>${mins(p.min)}</span></button>`;
