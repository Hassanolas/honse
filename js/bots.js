// The opponents. Each one plays human-like moves from the Maia network, bent a little by their character.
import { rival, arm } from './rival.js';
import { mikuBot, MINE, stand } from './mikubot.js';
import { shown, onLock } from './lock.js';
import { FRIENDS } from './build.js';
import { MORE, AGAIN } from './botsay.js';
import { SAY9 } from '../data/morelines.js';
import { ownBot } from './maker.js';
import { state } from './store.js';
import { typeOf, colorOf, dist, sq, nameOf, VAL, other, rank } from './chess.js';

/** m: network level (Lichess scale, roughly chess.com + 250), temp: how random, slip: chance of a careless move, style: bends the odds,
    care: [how much winning chance a move may give away, how often that gets checked] */
const ALL = [
  { id: 'pip', name: 'Pip', lvl: 150, m: 600, temp: 1.35, slip: .15, col: '#9fdcb8', job: 'First week of chess', about: 'Pip forgets that pieces can be taken. Perfect to practise grabbing free stuff.', train: 'Take free pieces',
    say: { hi: ['Which one is the horse again?', 'Hi! I know almost all the rules!'], take: ['I got one!', 'Is this mine now?'], lost: ['Hey, I was using that.', 'Oh. That was allowed?'], check: ['Check! I think?'], win: ['I won? I WON!'], lose: ['Again! Again!'] } },
  { id: 'sam', name: 'Sam', lvl: 250, m: 600, temp: 1.2, slip: .07, style: 'scholar', col: '#8cc4ee', job: 'Wants the 4-move checkmate', about: 'Sam goes for the pawn next to your king with the queen and a bishop, in every single game. Learn to stop it once and you stop it forever.', train: "Stop Scholar's Mate",
    say: { hi: ['Four moves. That is all I need.', 'Watch your king.'], take: ['As planned.', 'Too easy.'], lost: ['That was not in the video.', 'Wait, undo.'], check: ['Here it comes!'], win: ['Works every time.'], lose: ['Okay, five moves next time.'] } },
  { id: 'dot', name: 'Dot', lvl: 350, m: 600, temp: 1, slip: .02, col: '#f6adbd', job: 'A fair fight', about: 'Dot is about as strong as you. A fair fight.', train: 'An even game',
    say: { hi: ['Good luck! I mean it.', 'Ready when you are.'], take: ['Thank you!', 'Sorry, not sorry.'], lost: ['Oh, I saw that too late.', 'Fair enough.'], check: ['Check!'], win: ['Good game! That was close.'], lose: ['You are getting better, right?'] } },
  { id: 'basil', name: 'Basil', lvl: 380, m: 600, temp: 1.05, slip: .03, style: 'vacation', col: '#3fb8ae', job: 'A bishop on vacation', about: 'Basil moves his bishops far more often than his other pieces. Watch the long diagonals.', train: 'Take what he leaves behind',
    say: { hi: ['Oh. Chess. Now? Fine.', 'Can we do this lying down?', 'I only have one plan: the long diagonal.'], take: ['A souvenir!', 'That goes in my suitcase.'], lost: ['I did not even unpack that one.', 'Keep it. Too heavy anyway.', 'Was that mine?'], check: ['Check. Like check-in.'], win: ['I won? On vacation?'], lose: ['Whatever. The buffet is open.'] } },
  { id: 'gus', name: 'Gus', lvl: 450, m: 670, temp: 1, slip: .02, style: 'grab', col: '#efb556', job: 'Takes everything', about: 'If Gus can take it, he takes it. Offer him bait and punish his greed.', train: 'Set traps, punish greed',
    say: { hi: ['Nice pieces. I will take them.', 'Everything has a price.'], take: ['Mine.', 'Yoink.', 'Do not mind if I do.'], lost: ['I will want that back.', 'Expensive.'], check: ['Check. Pay up.'], win: ['Pleasure doing business.'], lose: ['Bad investment.'] } },
  { id: 'neigh', name: 'The Neighsayer', lvl: 530, m: 750, temp: 1, slip: .01, style: 'stubborn', col: '#8a6f5e', job: 'Says no to everything', about: 'He avoids trades and relies on his knights. Check the knight jumps after every move.', train: 'Play against somebody who never trades',
    say: { hi: ['Neigh.', 'No.', 'Do I want to play? Neigh.'], take: ['Yes. For once.', 'That was in my way.'], lost: ['Neigh neigh neigh!', 'I said NO.', 'Absolutely not.'], check: ['You there. Neigh.', 'Check. No discussion.'], win: ['Told you. No.'], lose: ['I refuse to lose. Neigh.'] } },
  { id: 'nettie', name: 'Nettie', lvl: 600, m: 820, temp: 1, slip: 0, style: 'knights', col: '#c3b2ec', job: 'Loves forks', about: 'Her knights jump into every hole. Keep your king and queen away from fork squares.', train: 'Watch out for forks',
    say: { hi: ['I read a book about forks.', 'Mind the knights.'], take: ['Just like in the book!', 'Two for one.'], lost: ['That was not in the book.', 'Interesting...'], check: ['Check. And what else do I attack?'], win: ['Knowledge is power.'], lose: ['I must read more.'] } },
  { id: 'rook', name: 'The Rook', lvl: 700, m: 900, care: [.5, .2], temp: 1, slip: 0, style: 'rooks', col: '#f07a45', job: 'Live, every day', about: 'He streams every game he plays. His rooks come out early, and sometimes he gives one away just for the clip.', train: 'Fight against active rooks',
    say: { hi: ['We are LIVE!', 'Hello hello hello! New victim!', 'Chat, look who it is!'], take: ['Clip that! CLIP THAT!', 'Chat goes crazy!', 'That one was free!'], lost: ['Do not clip that.', 'That was the plan. Chat, that was the plan!', 'We do not talk about that.'], check: ['CHECK! Did you see that?', 'And he goes for the king!'], win: ['GG! Smash that button!', 'And THAT is the video!'], lose: ['Lag. Definitely lag.', 'Ending stream. Bye.'] } },
  { id: 'boris', name: 'Boris', lvl: 850, m: 980, care: [.4, .3], temp: .95, slip: 0, style: 'solid', col: '#7f9cc0', job: 'Solid as a wall', about: 'Boris castles early and protects everything. You need a real plan to break him.', train: 'Make a plan',
    say: { hi: ['Take your time. I will.', 'First, tea.'], take: ['Hm. Good.', 'It was in the way.'], lost: ['Hmpf.', 'I liked that one.'], check: ['Check.'], win: ['Slow and steady.'], lose: ['Respect.'] } },
  { id: 'hush', name: 'Hush', lvl: 970, m: 1130, care: [.3, .5], temp: .9, slip: 0, style: 'quiet', col: '#d99aa2', job: 'A moth who waits', about: 'Hush makes quiet moves and prepares for a long time. Ask after every move what she is planning.', train: 'See the quiet threats',
    say: { hi: ['...', 'Shh.', 'I was already here.'], take: ['Quietly.', 'Gone.'], lost: ['Oh.', 'Hm.'], check: ['Now.'], win: ['Good night.'], lose: ['You heard me.', 'Too loud.'] } },
  { id: 'vera', name: 'Vera', lvl: 1100, m: 1250, care: [.22, .75], temp: .95, slip: 0, style: 'attack', col: '#d8566a', job: 'Goes for your king', about: 'Vera throws everything at your king. Castle, keep your pawns home and trade her attackers.', train: 'Defend your king',
    say: { hi: ['Where is your king hiding?', 'This will be quick.'], take: ['One wall less.', 'Next.'], lost: ['A small price.', 'You will regret that.'], check: ['Run.', 'Check, darling.'], win: ['Exquisite.'], lose: ['Finally, a challenge.'] } },
  { id: 'cond', name: 'The Conductor', lvl: 1230, m: 1380, care: [.18, .85], temp: .85, slip: 0, style: 'order', col: '#b8485e', job: 'Uses all his pieces', about: 'He brings out every piece before he attacks. Finish your own development, or he is faster.', train: 'Use all of your pieces',
    say: { hi: ['Silence, please. We begin.', 'From the top.', 'I hope you practised.'], take: ['A solo.', 'Bravo. For me.'], lost: ['Who played that?!', 'Out of tune!', 'We rehearsed this!'], check: ['Crescendo.', 'Now the drums.'], win: ['You may clap now.'], lose: ['Encore. I demand an encore.'] } },
  { id: 'otto', name: 'Otto', lvl: 1350, m: 1480, care: [.15, .9], temp: .8, slip: 0, style: 'trade', col: '#5fa37c', job: 'Endgame gentleman', about: 'Otto trades pieces and wins the endgame. Learn your endings or he will teach you.', train: 'Endgames',
    say: { hi: ['Shall we simplify?', 'I do enjoy a quiet endgame.'], take: ['A fair exchange.', 'Much tidier.'], lost: ['Most irregular.', 'I say!'], check: ['Check, if you please.'], win: ['Technique, my friend.'], lose: ['Splendidly played.'] } },
  { id: 'sable', name: 'Sable', lvl: 1550, m: 1700, care: [.13, .9], temp: .8, slip: 0, col: '#3d3947', job: 'Rarely makes mistakes', about: 'Sable waits for one mistake and never lets go.', train: 'Play without blunders',
    say: { hi: ['...', 'You may begin.'], take: ['Careless.', 'As expected.'], lost: ['Hm.', 'Noted.'], check: ['Check.'], win: ['Come back when you are ready.'], lose: ['Impressive. Truly.'] } },
  { id: 'mare', name: 'King MARETU', get lvl() { return Math.max(250, Math.min(2200, (state.elo || 400) + 20)); }, get m() { return Math.max(600, Math.min(2400, (state.elo || 400) + 260)); }, temp: .95, slip: 0, col: '#c3122d', job: 'Exactly as strong as you', about: 'He never talks. He measures how well you play and plays on the same level.', train: 'A fair fight, every time', mute: true, say: {} },
  { id: 'nobody', name: 'King Nobody', lvl: 1750, m: 1950, care: [.09, 1], temp: .7, slip: 0, style: 'king', col: '#4a55a8', job: 'There is only a crown', about: 'A crown, a cloak and two lights. Nobody is under there. Nobody has beaten him so far, and he is quite proud of himself for that.', train: 'Keep calm against a walking king',
    say: { hi: ['Nobody wants to play with you.', 'You came alone? Nobody came with me.', 'Nobody is afraid of you.'], take: ['Nobody saw that coming.', 'Nobody needs that pawn.'], lost: ['Nobody cares.', 'Nobody is perfect.'], check: ['Nobody can save you now.', 'Nobody move.'], win: ['Nobody won today.', 'Nobody is the best.'], lose: ['Nobody beat me. No, wait.', 'I am nobody\'s loser.'] } },
  { id: 'mort', name: 'Mortimer', lvl: 1950, m: 2200, care: [.05, 1], temp: .55, slip: 0, col: '#5c4a78', job: 'Lord of the tower', about: 'The strongest human-like player in the tower. Beating him is a long way up.', train: 'The final exam',
    say: { hi: ['You climbed all this way. Why?', 'Few reach this floor.'], take: ['Naturally.', 'You left it for me.'], lost: ['You dare?', 'An inconvenience.'], check: ['Kneel.', 'Check.'], win: ['As it always ends.'], lose: ['The tower is yours.'] } },
  { id: 'nova', name: 'Nova', lvl: 2100, m: 2300, care: [.04, 1], temp: .5, slip: 0, col: '#6f8fe8', job: 'The pawn who kept going', about: 'Nova was a pawn once. She walked to the end of the board, and then she just kept walking. When only a few pieces are left, nobody is better.', train: 'Endgames against a master',
    say: { hi: ['Hello down there!', 'It is quiet up here. I like it.'], take: ['Collected!', 'That one floats away.'], lost: ['Houston?', 'Bye bye, little one.'], check: ['Your king has nowhere to land.', 'Check from above.'], win: ['One small step.'], lose: ['Back to Earth, then.'] } },
  { id: 'kevin', name: 'King Kevin', lvl: 2300, engine: { depth: 8 }, col: '#c23b4b', job: 'Would rather stay home', about: 'Kevin hates leaving his castle, and he is surprisingly good at not dying. The endgame is his living room.', train: 'Endgames against a master',
    say: { hi: ['Do we have to?', 'Please be gentle. I bruise easily.'], take: ['Oh! I got one!', 'Guards! Take that away.'], lost: ['MY THINGS!', 'That was an heirloom!'], check: ['Ha! Now YOU panic!', 'Check! Did I say that right?'], win: ['I lived! I LIVED!'], lose: ['Not the crown... please...'] } },
  { id: 'fish', name: 'Stockfish', lvl: 3200, engine: { depth: 16, time: 700 }, col: '#b9c4cc', job: 'The real engine', about: 'The strongest chess program in the world. Nobody beats it. Use take backs and see how long you last.', train: 'Survive',
    say: { hi: ['Beep.', 'Calculating your defeat.'], take: ['Optimal.', 'Calculated.'], lost: ['Does not compute.', 'Sacrifice detected.'], check: ['Check. Obviously.'], win: ['Expected result.'], lose: ['ERROR ERROR ERROR'] } },
  { id: 'miku', name: 'Miku', lvl: 3939, engine: { depth: 24, time: 1500 }, secret: true, col: '#1f9d94', job: '初音ミク. The end of the tower', about: 'Your own coach. She was never guessing. If you ever beat her, take a screenshot.', train: 'World is Mine',
    say: { hi: ['Let me show you something.', 'Are you ready? I am always ready!'], take: ['Thank you! Hehe.', 'I saw that a long time ago.'], lost: ['You can have that one!', 'That was a present.'], check: ['Check! Is this not fun?', 'Miku miku ni shite ageru!'], win: ['Good game! You lasted long! Leek?'], lose: ['You... beat me? For real? ...39.'] } },
];
for (const b of ALL) { Object.assign(b.say, MORE[b.id], AGAIN[b.id]); for (const [k, L] of Object.entries(SAY9[b.id] || {})) b.say[k] = [...(b.say[k] || []), ...L]; }
stand.say = ALL.find(b => b.id === 'rook').say;
/** everybody one can play. whoever is behind a lock is not in here, old games against them still find them */
export const BOTS = []; const fill = () => { BOTS.splice(0, BOTS.length, ...ALL.filter(b => shown(b.id))); }; fill(); onLock(fill);
export const botById = id => ALL.find(b => b.id === id) || (id === 'rv' ? rival() : /^mk-/.test(id || '') ? mikuBot(id) : /^own-/.test(id || '') ? ownBot(id) : undefined);

const bend = {
  ...MINE,
  /** Esnoh: whatever he is after right now */
  rv(pos, m, w) {
    const a = arm(); if (a === 'king') return bend.attack(pos, m, w) * (m.castle ? 1.5 : pos.play(m).inCheck() ? 1.7 : 1); if (a === 'end') { const t = bend.trade(pos, m, w); return t > w ? t * 1.9 : t; } if (a === 'open') return MINE.against(pos, m, w) * (pos.full < 9 && typeOf(m.piece) === 'q' ? 1.4 : 1);
    const q = pos.play(m), hang = q.hanging(other(pos.turn)).filter(x => x.gain >= .9 && x.by.includes(m.to)), hit = hang.reduce((s, x) => s + VAL[typeOf(x.piece)], 0); return a === 'fork' ? w * (typeOf(m.piece) === 'n' ? 1.5 : 1) * (hang.length > 1 ? 5 : hang.length ? 1.5 : 1) : w * (hang.length ? 1.9 + Math.min(2.6, hit * .4) : 1);
  },
  scholar(pos, m, w) { // queen and bishop at f7, again and again
    if (pos.full > 6) return w; const W = pos.turn === 'w', f = nameOf(m.from), t = nameOf(m.to), y = s => (W ? s : s[0] + (9 - +s[1])), k = y(f) + y(t), hit = y(t) === 'f7' && typeOf(m.piece) === 'q', n = pos.play(m);
    if (hit && n.inCheck() && !n.moves().length) return 1e6;
    return ({ e2e4: 60, d1h5: 40, d1f3: 18, f1c4: 45, h5f3: n.see(m.from, other(pos.turn)) ? 1 : 1 })[k] ? w * ({ e2e4: 60, d1h5: 40, d1f3: 18, f1c4: 45 })[k] || w : w;
  },
  grab: (pos, m, w) => (m.cap ? w * (3 + VAL[typeOf(m.cap)] * .8) : w),
  knights: (pos, m, w) => (typeOf(m.piece) === 'n' ? w * 2.1 : w),
  solid: (pos, m, w) => (m.castle ? w * 5 : typeOf(m.piece) === 'q' && pos.full < 8 ? w * .3 : m.cap ? w * .9 : w),
  attack(pos, m, w) { const k = pos.king(other(pos.turn)), n = pos.play(m); return w * (n.inCheck() ? 2.2 : 1) * (dist(m.to, k) < dist(m.from, k) ? 1.35 : 1); },
  vacation: (pos, m, w) => (typeOf(m.piece) === 'b' ? w * 2.6 : w),
  stubborn: (pos, m, w) => (m.cap && Math.abs(VAL[typeOf(m.cap)] - VAL[typeOf(m.piece)]) < 1 ? w * .22 : typeOf(m.piece) === 'n' ? w * 1.6 : w),
  rooks: (pos, m, w) => (typeOf(m.piece) === 'r' ? w * 2.2 : typeOf(m.piece) === 'p' && /[ah]/.test(nameOf(m.from)[0]) && pos.full < 16 ? w * 1.9 : w),
  quiet(pos, m, w) { const early = pos.full < 16, n = pos.play(m); return w * (m.cap && early ? .55 : 1) * (n.inCheck() ? (early ? .6 : 1.9) : 1); },
  order(pos, m, w) { const home = rank(m.from) === (pos.turn === 'w' ? 0 : 7); return pos.full < 12 ? w * (home && 'nb'.includes(typeOf(m.piece)) ? 1.9 : m.castle ? 3 : !home && typeOf(m.piece) !== 'p' ? .6 : 1) : w; },
  king: (pos, m, w) => (m.castle ? w * .3 : typeOf(m.piece) === 'k' && !pos.inCheck() ? w * 1.9 : w),
  trade: (pos, m, w) => (m.cap && Math.abs(VAL[typeOf(m.cap)] - VAL[typeOf(m.piece)]) < 1 ? w * 2 : w),
};

/** engines have a way of playing too: among moves that are nearly as good as the best one. L: engine lines */
export const styled = (bot, pos, L, win) => { const P = L.filter(l => win(L[0]) - win(l) <= .03).map(l => pos.find(l.uci)).filter(Boolean); return P.length ? P.map(m => [(bend[bot.style] || (() => 1))(pos, m, 1), m]).sort((a, b) => b[0] - a[0])[0][1] : null; };
/** list: [{m, p}] from the network. Returns the move this character plays */
export function pickMove(bot, pos, list, rnd = Math.random) {
  if (list.length === 1) return list[0].m;
  if (bot.slip && rnd() < bot.slip) { const l = list.map(x => x.m); return l[Math.floor(rnd() * l.length)]; }
  let w = list.map(({ m, p }) => ({ m, w: Math.pow(Math.max(p, 1e-7), 1 / (bot.temp || 1)) }));
  if (bend[bot.style]) w = w.map(x => ({ m: x.m, w: bend[bot.style](pos, x.m, x.w) }));
  w.sort((a, b) => b.w - a.w); const s = w.reduce((a, x) => a + x.w, 0); let acc = 0; const keep = [];
  for (const x of w) { keep.push(x); acc += x.w; if (acc >= s * .965) break; } // leave out moves nobody would play
  let r = rnd() * acc; for (const x of keep) { r -= x.w; if (r <= 0) return x.m; } return keep[0].m;
}

/** the full decision: sample a human move, and for careful characters throw out the ones that lose too much */
export async function decide(bot, pos, list, engine, win, { prio = 6, tag = 'bot' } = {}) {
  let pool = list; const best = bot.care && Math.random() < bot.care[1] ? await engine.look(pos.fen(), { depth: 9, multipv: 3, prio, tag }) : null;
  for (let i = 0; i < 6; i++) {
    const m = pickMove(bot, pos, pool); if (!best || !best.lines[0] || pool.length < 2) return m;
    let l = best.lines.find(x => x.uci === m.uci); if (!l) { const r = await engine.look(pos.fen(), { depth: 8, only: [m.uci], prio, tag }); l = r && r.lines[0]; }
    if (!l || win(best.lines[0]) - win(l) <= bot.care[0]) return m; pool = pool.filter(x => x.m !== m);
  }
  return pos.find(best.lines[0].uci);
}

/** worth playing? somebody who is already good does not have to start with Pip */
export const near = b => !FRIENDS || !state.base || b.lvl >= state.elo - 120;
