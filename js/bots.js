// The opponents. Each one plays human-like moves from the Maia network, bent a little by their character.
import { FRIENDS } from './build.js';
import { state } from './store.js';
import { typeOf, colorOf, dist, sq, nameOf, VAL, other, rank } from './chess.js';

/** m: network level (Lichess scale, roughly chess.com + 250), temp: how random, slip: chance of a careless move, style: bends the odds,
    care: [how much winning chance a move may give away, how often that gets checked] */
export const BOTS = [
  { id: 'pip', name: 'Pip', lvl: 150, m: 600, temp: 1.35, slip: .15, col: '#9fdcb8', job: 'First week of chess', about: 'Pip forgets that pieces can be taken. Perfect to practise grabbing free stuff.', train: 'Take free pieces',
    say: { hi: ['Which one is the horse again?', 'Hi! I know almost all the rules!'], take: ['I got one!', 'Is this mine now?'], lost: ['Hey, I was using that.', 'Oh. That was allowed?'], check: ['Check! I think?'], win: ['I won? I WON!'], lose: ['Again! Again!'] } },
  { id: 'sam', name: 'Sam', lvl: 250, m: 600, temp: 1.2, slip: .07, style: 'scholar', col: '#8cc4ee', job: 'Wants the 4-move checkmate', about: 'Sam goes for the pawn next to your king with the queen and a bishop, in every single game. Learn to stop it once and you stop it forever.', train: "Stop Scholar's Mate",
    say: { hi: ['Four moves. That is all I need.', 'Watch your king.'], take: ['As planned.', 'Too easy.'], lost: ['That was not in the video.', 'Wait, undo.'], check: ['Here it comes!'], win: ['Works every time.'], lose: ['Okay, five moves next time.'] } },
  { id: 'dot', name: 'Dot', lvl: 350, m: 600, temp: 1, slip: .02, col: '#f6adbd', job: 'A fair fight', about: 'Dot is about as strong as you. A fair fight.', train: 'An even game',
    say: { hi: ['Good luck! I mean it.', 'Ready when you are.'], take: ['Thank you!', 'Sorry, not sorry.'], lost: ['Oh, I saw that too late.', 'Fair enough.'], check: ['Check!'], win: ['Good game! That was close.'], lose: ['You are getting better, right?'] } },
  { id: 'gus', name: 'Gus', lvl: 450, m: 670, temp: 1, slip: .02, style: 'grab', col: '#efb556', job: 'Takes everything', about: 'If Gus can take it, he takes it. Offer him bait and punish his greed.', train: 'Set traps, punish greed',
    say: { hi: ['Nice pieces. I will take them.', 'Everything has a price.'], take: ['Mine.', 'Yoink.', 'Do not mind if I do.'], lost: ['I will want that back.', 'Expensive.'], check: ['Check. Pay up.'], win: ['Pleasure doing business.'], lose: ['Bad investment.'] } },
  { id: 'nettie', name: 'Nettie', lvl: 600, m: 820, temp: 1, slip: 0, style: 'knights', col: '#c3b2ec', job: 'Loves forks', about: 'Her knights jump into every hole. Keep your king and queen away from fork squares.', train: 'Watch out for forks',
    say: { hi: ['I read a book about forks.', 'Mind the knights.'], take: ['Just like in the book!', 'Two for one.'], lost: ['That was not in the book.', 'Interesting...'], check: ['Check. And what else do I attack?'], win: ['Knowledge is power.'], lose: ['I must read more.'] } },
  { id: 'boris', name: 'Boris', lvl: 850, m: 980, care: [.4, .3], temp: .95, slip: 0, style: 'solid', col: '#7f9cc0', job: 'Solid as a wall', about: 'Boris castles early and protects everything. You need a real plan to break him.', train: 'Make a plan',
    say: { hi: ['Take your time. I will.', 'First, tea.'], take: ['Hm. Good.', 'It was in the way.'], lost: ['Hmpf.', 'I liked that one.'], check: ['Check.'], win: ['Slow and steady.'], lose: ['Respect.'] } },
  { id: 'vera', name: 'Vera', lvl: 1100, m: 1250, care: [.22, .75], temp: .95, slip: 0, style: 'attack', col: '#d8566a', job: 'Goes for your king', about: 'Vera throws everything at your king. Castle, keep your pawns home and trade her attackers.', train: 'Defend your king',
    say: { hi: ['Where is your king hiding?', 'This will be quick.'], take: ['One wall less.', 'Next.'], lost: ['A small price.', 'You will regret that.'], check: ['Run.', 'Check, darling.'], win: ['Exquisite.'], lose: ['Finally, a challenge.'] } },
  { id: 'otto', name: 'Otto', lvl: 1350, m: 1480, care: [.15, .9], temp: .8, slip: 0, style: 'trade', col: '#5fa37c', job: 'Endgame gentleman', about: 'Otto trades pieces and wins the endgame. Learn your endings or he will teach you.', train: 'Endgames',
    say: { hi: ['Shall we simplify?', 'I do enjoy a quiet endgame.'], take: ['A fair exchange.', 'Much tidier.'], lost: ['Most irregular.', 'I say!'], check: ['Check, if you please.'], win: ['Technique, my friend.'], lose: ['Splendidly played.'] } },
  { id: 'sable', name: 'Sable', lvl: 1550, m: 1700, care: [.13, .9], temp: .8, slip: 0, col: '#3d3947', job: 'Rarely makes mistakes', about: 'Sable waits for one mistake and never lets go.', train: 'Play without blunders',
    say: { hi: ['...', 'You may begin.'], take: ['Careless.', 'As expected.'], lost: ['Hm.', 'Noted.'], check: ['Check.'], win: ['Come back when you are ready.'], lose: ['Impressive. Truly.'] } },
  { id: 'mort', name: 'Mortimer', lvl: 1950, m: 2200, care: [.05, 1], temp: .55, slip: 0, col: '#5c4a78', job: 'Lord of the tower', about: 'The strongest human-like player in the tower. Beating him is a long way up.', train: 'The final exam',
    say: { hi: ['You climbed all this way. Why?', 'Few reach this floor.'], take: ['Naturally.', 'You left it for me.'], lost: ['You dare?', 'An inconvenience.'], check: ['Kneel.', 'Check.'], win: ['As it always ends.'], lose: ['The tower is yours.'] } },
  { id: 'kevin', name: 'King Kevin', lvl: 2300, engine: { depth: 8 }, col: '#c23b4b', job: 'Would rather stay home', about: 'Kevin hates leaving his castle, and he is surprisingly good at not dying. The endgame is his living room.', train: 'Endgames against a master',
    say: { hi: ['Do we have to?', 'Please be gentle. I bruise easily.'], take: ['Oh! I got one!', 'Guards! Take that away.'], lost: ['MY THINGS!', 'That was an heirloom!'], check: ['Ha! Now YOU panic!', 'Check! Did I say that right?'], win: ['I lived! I LIVED!'], lose: ['Not the crown... please...'] } },
  { id: 'fish', name: 'Stockfish', lvl: 3200, engine: { depth: 16, time: 700 }, col: '#b9c4cc', job: 'The real engine', about: 'The strongest chess program in the world. Nobody beats it. Use take backs and see how long you last.', train: 'Survive',
    say: { hi: ['Beep.', 'Calculating your defeat.'], take: ['Optimal.', 'Calculated.'], lost: ['Does not compute.', 'Sacrifice detected.'], check: ['Check. Obviously.'], win: ['Expected result.'], lose: ['ERROR ERROR ERROR'] } },
  { id: 'miku', name: 'Miku', lvl: 3939, engine: { depth: 24, time: 1500 }, secret: true, col: '#1f9d94', job: '初音ミク. The end of the tower', about: 'Your own coach. She was never guessing. If you ever beat her, take a screenshot.', train: 'World is Mine',
    say: { hi: ['Let me show you something.', 'Are you ready? I am always ready!'], take: ['Thank you! Hehe.', 'I saw that a long time ago.'], lost: ['You can have that one!', 'That was a present.'], check: ['Check! Is this not fun?', 'Miku miku ni shite ageru!'], win: ['Good game! You lasted long! Leek?'], lose: ['You... beat me? For real? ...39.'] } },
];
export const botById = id => BOTS.find(b => b.id === id);

const bend = {
  scholar(pos, m, w) { // queen and bishop at f7, again and again
    if (pos.full > 6) return w; const W = pos.turn === 'w', f = nameOf(m.from), t = nameOf(m.to), y = s => (W ? s : s[0] + (9 - +s[1])), k = y(f) + y(t), hit = y(t) === 'f7' && typeOf(m.piece) === 'q', n = pos.play(m);
    if (hit && n.inCheck() && !n.moves().length) return 1e6;
    return ({ e2e4: 60, d1h5: 40, d1f3: 18, f1c4: 45, h5f3: n.see(m.from, other(pos.turn)) ? 1 : 1 })[k] ? w * ({ e2e4: 60, d1h5: 40, d1f3: 18, f1c4: 45 })[k] || w : w;
  },
  grab: (pos, m, w) => (m.cap ? w * (3 + VAL[typeOf(m.cap)] * .8) : w),
  knights: (pos, m, w) => (typeOf(m.piece) === 'n' ? w * 2.1 : w),
  solid: (pos, m, w) => (m.castle ? w * 5 : typeOf(m.piece) === 'q' && pos.full < 8 ? w * .3 : m.cap ? w * .9 : w),
  attack(pos, m, w) { const k = pos.king(other(pos.turn)), n = pos.play(m); return w * (n.inCheck() ? 2.2 : 1) * (dist(m.to, k) < dist(m.from, k) ? 1.35 : 1); },
  trade: (pos, m, w) => (m.cap && Math.abs(VAL[typeOf(m.cap)] - VAL[typeOf(m.piece)]) < 1 ? w * 2 : w),
};

/** list: [{m, p}] from the network. Returns the move this character plays */
export function pickMove(bot, pos, list, rnd = Math.random) {
  if (list.length === 1) return list[0].m;
  if (bot.slip && rnd() < bot.slip) { const l = list.map(x => x.m); return l[Math.floor(rnd() * l.length)]; }
  let w = list.map(({ m, p }) => ({ m, w: Math.pow(Math.max(p, 1e-7), 1 / (bot.temp || 1)) }));
  if (bot.style) w = w.map(x => ({ m: x.m, w: bend[bot.style](pos, x.m, x.w) }));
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
