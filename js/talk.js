// Miku's small talk: rare jokes and references in a game, the savage lines for really stupid blunders, and what she says at the door.
// Every joke belongs to something that really happened on the board. They come seldom and always after the real explanation.
import { pick } from './ui.js';
import { state } from './store.js';
import { RJ, RR, RCALM, RPOKE } from './rooktalk.js';
import { joke1, roast1, calm1 as calm0, poke1 } from './persona.js';
import { fresh as one } from './said.js';
const R1 = () => state.set.co === 'rook';

const L = {
  // ---- when something good happens
  sac: ['Absolute cinema.', 'On purpose. That was on purpose.', 'Brain revolution.', 'That one goes in the thumbnail.'], great: ['Clean.', 'Okay. That was actually good.', 'Who are you, and where is my student?', 'Write that one down.'], slay: ['Queen behaviour.'], rooktake: ['And he takes. With the rook.', 'Of course it was the rook.'],
  knightfork: ['One horse, two orders.', 'The horse says hello to both of you.'], fork: ['Pick one. I take the other.', 'Two problems, one move. Beautiful.'], disc: ['There was somebody behind him. There always is.', 'Well placed jump scare.'], skewer: ['The big one runs. The small one pays.'], pin: ['He would love to move. He can\'t.', 'Stunned. Skip a turn.'], trap: ['Welcome to the coin locker.', 'No exit. Somebody built that on purpose.'],
  line: ['In on one side, out on the other. Momentum.'], openfile: ['Long empty hallway. You know what that means.', 'That rook finally has a job.'], quiet: ['Block turn. Respect.', 'Quiet. Too quiet.', 'Setup turn. I see you.'], castle: ['The king found a bench. Game saved.', 'Door locked. Lights off.'], castlelate: ['He finally moved in. The boxes are still in the hallway.'],
  queen: ['From pawn to boss fight.', 'New character unlocked.'], second: ['Two queens. Now it is just mean.'], book: ['Speedrun opening. Frame perfect.'], stonks: ['Number goes up.'], comeback: ['We are so back.', 'One heart left, and still standing.'], cook: ['Let him cook.', 'The boss changes phase now.'], underpromo: ['A horse? In this economy?'],
  greed: ['One more. One more. One more. That is how runs end.', 'Sure, take the third relic. What could happen.'], bishoplong: ['That bishop collects air miles.'], doubled: ['Two rooks, one hallway. Somebody is in trouble.'], hpawn: ['Little guy on the side. Big plans.'], sniper: ['Somebody is on the roof now.'], queentrade: ['Both queens left the server.', 'Smaller deck, better deck.'], bigtake: ['Yoink.', 'That was their queen. Was.'],
  checkchain: ['Knock knock. Knock knock.', 'He can run. For a while.', 'Shaw!'], knightback: ['He forgot his keys.', 'Back to the bench.'], kingwalk: ['The king goes outside. Growth.'], endgame: ['Somebody is already playing the G note.', 'Everybody went home. Now comes the real game.', 'Last floor.', 'There is cake after the endgame.'], lone: ['One king. Nobody to talk to.', 'Dangerous to go alone.'], underdog: ['Elite fight, and you are winning. Don\'t tell them.', 'No cost too great.'], fullcombo: ['Full combo.', 'Yes. That should work.'],
  // ---- when something bad happens
  blunder: ['Canon event. I can\'t interfere.', 'It is not a phase.', 'Dear diary. It happened again.', 'Bold strategy.', 'You died. Try again.', 'Well. That was a choice.'], queenlost: ['The Botez Gambit. A classic.', 'The queen has left the building.', 'The ghost of her is still on that square.'], fine: ['This is fine.', 'That alarm was ringing the whole time.'], cube: ['You had one companion. One.'], collapse: ['It is so over.', 'Disenchanted.', 'That lead had a family.'], triple: ['Three in a row. That is a combo too.'],
  earlyqueen: ['Queen on move two. Speedrunner.'], sidequest: ['Side quest. The main quest is in the middle.'], throwing: ['Throwing is a choice.'], undo3: ['Going back is not a strategy. But okay.'], rewind: ['No. That never happened.', 'The tape goes back. Again.'], lucky: ['Task failed successfully.', 'They didn\'t see it. Act normal.'], deal: ['Bad trade. The merchant is laughing.'],
  // ---- the other side
  gift: ['They dropped this.', 'Treasure room. No key needed.', 'Free real estate.', 'A free relic. Take it.'], ragebait: ['That queen is bait. Obviously.'], gorilla: ['One queen against a hundred small problems.'], theircastle: ['He hides. I would too.'], ouch: ['That one hurt.', 'Minus one friend.', 'Thank you for the venom.', 'That one goes in the diary.'], theircheck: ['They say hi to your king.'],
  slow: ['Silksong came out faster than this move.'], lowclock: ['No more thinking. Only hands.'], locker: ['That one stood in the corner the whole time. And you had the key.'], n39: ['Move thirty-nine. My favourite.'], monitor: ['I am watching you watching them.'], rabbit: ['One more what if, and we live here.'], enpassant: ['Google en passant.'], enpassantMe: ['Holy hell.'], enpassantNo: ['You said no to en passant. The internet will hear about this.'], bongcloud: ['The Bongcloud. Grandmasters did it too. As a joke.'],
  // ---- start and end
  stockfish: ['The final boss of all chess. Good luck.'], high: ['This one has a health bar at the bottom of the screen.'], night: ['Chess after midnight. Nothing good ever happened here.', 'The sharpest lives are up this late.'], thirsty: ['Three games. Drink some water.'], hooked: ['One more game. You said that six games ago.'], win: ['This run goes in the archive.', 'They will have a parade for this one.', 'There will be cake.'], whitewin: ['White. Happy.'],
  lose: ['One more run.', 'Famous last words.', 'Black umbrellas, everybody.', 'Your shadow still stands on that board. Go and get it.', 'Same seed, better choices.'], scholarlost: ['Everybody loses to this once. Once.'], retry: ['Again. Better.'],
};
export const JOKES = Object.values(L).flat();
let last = 0;
/** a reference for something that just happened on the board, or ''. she never says two of them in a row, and never the same one soon again. force: so special that it may skip the waiting time */
export function ref(ev, force = false) {
  if (!ev || state.set.refs === 'off') return ''; const now = Date.now(); if (!force && now - last < (state.set.refs === 'lots' ? 9000 : 22000)) return '';
  const J = joke1(ev), own = J || (R1() && RJ[ev] ? one(RJ[ev]) : ''), t = own && (!L[ev] || Math.random() < .5) ? own : L[ev] ? one(L[ev]) : own; if (!t) return ''; last = now; return `<span class="aside">${t}</span>`;
}

// ---------- when it was REALLY stupid, the smile goes off for one line. No names or numbers in here, because she says these out loud
const RM = {
  queen: ['You hung the queen. Are your eyes decorative?', 'You played without looking, you clown. Now you play without a queen.', 'I have seen houseplants protect a queen better than that.', 'You gave her away for free. Never open a shop.', 'Did you close your eyes? Be honest with me.', 'The queen. My favourite piece. MY. FAVOURITE. PIECE.', 'Somewhere a queen is writing a very bad review about you.'],
  rook: ['That rook had a family.', 'You donkey. Rooks are the good pieces.', 'One whole rook. Gone. For nothing.', 'That tower stood there for a thousand years. Then you came along.'],
  knight: ['Free horse! Everybody, come and get a free horse!', 'The horse trusted you.', 'You put him there. On purpose. With your own hand. Unbelievable.', 'Your name is Honse and you just lost the horse.'],
  bishop: ['He walked diagonally into the grave and you held the door.', 'That bishop prayed for a better player.', 'You absolute walnut. That square was covered.'],
  ignored: ['It was attacked. It was screaming. You went for a walk on the other side of the board.', 'One question. One. What does it attack? Do you have me on mute?', 'They pointed at it and said, I take this next. And you said, nice weather.', 'I am not angry. That is a lie. I am furious.'],
  missMate: ['Checkmate. It was right there. A pigeon would have seen it, and pigeons knock the pieces over.', 'You had checkmate, you donkey. And you did... that.', 'The game was over. You won. And then you said, no thank you.', 'Checkmate was on the table. You ordered the salad.'],
  allowMate: ['You walked into checkmate like it was an automatic door.', 'That was not a move, that was a resignation with extra steps.', 'Your king would like to speak to the manager.'],
  stalemate: ['Stalemate?! You had a whole army! He had a king! You had one job!', 'You were winning so hard that you drew. Clown behaviour.'],
  any: ['What was that? No, really. What was that?', 'Brain in airplane mode?', 'You absolute potato.', 'I wish I could delete that move from my memory.', 'Martin would have seen that. Martin. The bot.', 'Are you playing with the monitor off?'],
  again: ['Again? In the same game?', 'Third time today. I am sending you a bill.', 'I explained this. With arrows. Arrows!', 'At this point I am just your witness.'],
};
let rUsed = [];
/** k: kind of mistake, piece: what was lost, level: how many in this game already */
export function roast(k, piece, level = 0) {
  const p1 = roast1(k, piece, level); if (p1) return p1; const R = R1() ? RR : RM; let pool = k === 'missMate' ? R.missMate : k === 'allowMate' ? R.allowMate : k === 'stalemate' ? R.stalemate : piece === 'queen' ? R.queen : piece === 'rook' ? R.rook : piece === 'knight' && Math.random() < .75 ? R.knight : k === 'ignored' ? R.ignored : piece === 'bishop' ? R.bishop : R.any;
  if (level >= 2 && Math.random() < .5) pool = R.again; let l = pool.filter(x => !rUsed.includes(x)); if (!l.length) { l = R.any.filter(x => !rUsed.includes(x)); if (!l.length) { rUsed = []; l = R.any; } }
  const x = pick(l); rUsed.push(x); if (rUsed.length > 22) rUsed.shift(); return x;
}
/** and then she smiles again */
const CALM = ['Hehe! Okay! So, what happened:', 'Anyway! Look:', 'Ahem. Now nicely:', 'Okay, okay! Let me show you:'];
export const calm1 = () => calm0() || pick(R1() ? RCALM : CALM);
export const ROASTS = Object.values(RM).flat(), CALMS = CALM; export const pokes = () => poke1() || (R1() ? RPOKE : POKE);


export const POKE = [['happy', 'Hi hi!'], ['think', 'Can I help you?'], ['shock', 'That tickles!'], ['neutral', 'The board is over there!'], ['proud', 'Fine. Free tip:', 'Loose pieces drop off. Protect your stuff.'], ['angry', 'Stop poking the coach!'], ['snap', 'Last warning.'], ['happy', 'Hehe. Just kidding!', 'Use that energy on your endgames.'], ['think', 'There is a PASS WORD box in the settings. Just saying!']];

// ---------- PASS WORD (settings). Some open something, some just answer.
export const CODES = {
  TOUTETSU: { t: 'HI SCORE 5641090', do: 'tou' }, 5641090: { t: 'HI SCORE 5641090', do: 'tou' }, 饕餮: { t: 'HI SCORE 5641090', do: 'tou' }, トウテツ: { t: 'HI SCORE 5641090', do: 'tou' },
  ANGEL92: { t: 'A light goes on.', do: 'cake' }, エンゼル92: { t: 'A light goes on.', do: 'cake' }, SHAW: { t: 'SHAW! Your knights learned a new word.', do: 'shaw' }, HORNET: { t: 'Git gud. Your knights learned a new word.', do: 'shaw' },
  CAKE: { t: 'The cake is a lie. The confetti is real.', do: 'cake' }, BONGCLOUD: { t: 'You asked for this.', do: 'bongcloud' }, UMITAGARI: { t: 'Good taste.', do: 'cake' }, うみたがり: { t: 'Good taste.', do: 'cake' }, MARETU: { t: 'She nods. Good taste.', do: 'cake' },
  MIKU: { t: '39!', do: 'miku' }, 39: { t: '39!', do: 'miku' }, 初音ミク: { t: '39!', do: 'miku' }, HATSUNEMIKU: { t: '39!', do: 'miku' }, CV01: { t: '39!', do: 'miku' }, TETO: { t: 'Started as an April Fools\' joke. Now look at her.' }, LEEK: { t: 'Element 39 is yttrium. Its symbol is Y. A Y looks like a leek. Think about it.' }, DECO27: { t: 'Three songs over 100 million. Man does not miss.' }, WOWAKA: { t: 'もう一回.' }, MINECRAFT: { t: 'Great game. Thank you, Hatsune Miku.' }, LOSS: { t: '| || || |_' }, RICKROLL: { t: 'Nice try. Not this time.' }, FREEELO: { t: 'There is no free Elo. There is only not hanging your queen.' },
  NAIL: { t: 'Somebody small thanks you.', do: 'nail' }, ILVATICANO: { t: 'Nobody has ever seen it. Everybody knows it.' }, HOLYHELL: { t: 'New response just dropped.' }, THEROOK: { t: 'He heard that. Everybody heard that.', do: 'rook' }, ROOK: { t: 'With more letters, please.' }, BASEMENT: { t: 'Somebody left something for you down there.', do: 'gift' }, 92: { t: 'A locker opens. You hear it, but you don\'t see it.', do: 'gift' }, COINLOCKER: { t: 'A locker opens. You hear it, but you don\'t see it.', do: 'gift' }, 67: { t: 'No.' }, SIXSEVEN: { t: 'No.' }, HAPPYNEWYEAR: { t: 'You too!', do: 'cake' }, BUG: { t: 'It is a feature.' },
  SILKSONG: { t: 'It is out. You can stop asking.' }, HOLLOWKNIGHT: { t: 'No voice to cry suffering. Good thing chess is quiet.' }, KATANAZERO: { t: "No... that won't work." }, MISIDE: { t: 'Stay as long as you want. We can play forever.' }, ISAAC: { t: 'Treasure room is on floor one. Take the free pieces.' }, GLADOS: { t: 'This was a triumph.' }, ENPASSANT: { t: 'Holy hell.' }, KNOOK: { t: 'New piece just dropped. Not in this app though.' }, GOTHAM: { t: 'He has his own door on the home screen now.' }, SIU: { t: 'The album. Not the footballer.', do: 'cake' },
};
export const code = s => CODES[String(s).trim().toUpperCase().replace(/[\s'-]/g, '')] || null;
