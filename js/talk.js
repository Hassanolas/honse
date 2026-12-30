// Miku's small talk: rare jokes and references in a game, the savage lines for really stupid blunders, and what she says at the door.
// Every joke belongs to something that really happened on the board. They come seldom and always after the real explanation.
import { pick } from './ui.js';
import { state } from './store.js';
import { RJ, RR, RCALM, RPOKE } from './rooktalk.js';
import { joke1, roast1, calm1 as calm0, poke1 } from './persona.js';
const R1 = () => state.set.co === 'rook';

const L = {
  // ---- when something good happens
  sac: [['Absolute cinema.', .45], ['Queen sacrifice, anyone? Close enough.', .2], ['No cost too great.', .5], ['脳内革命。Brain revolution.', .25], ['+1000 aura.', .3], ['Outstanding move.', .2]],
  great: [['Locked in.', .2], ['Ball knowledge.', .2], ['You ate. No crumbs.', .25], ['Understood the assignment.', .2]], knightfork: [['SHAW!', .45], ['コウカツ. Cunning.', .3], ['Such fork. Very knight. Wow.', .15]], fork: [['Such fork. Wow.', .2], ['Main character with two problems. Theirs.', .15]],
  pin: [['メズマライザー. It can\'t move.', .35]], trap: [['Stuck in a coin locker now.', .4]], line: [['Speedy thing goes in, speedy thing comes out.', .25]], openfile: [['That rook is aura farming.', .35], ['Standing on business.', .3], ['That open file is my Roman Empire.', .25]], quiet: [['Very demure. Very mindful.', .1], ['Soft launch of an attack.', .1], ['Lowkey a really good move.', .08]],
  castle: [['King found a bench. Sit down, save the game.', .35]], queen: [['ワールドイズマイン! That one is ME!', .75], ['1UP.', .3]], book: [['Like knowing who wrote メルト.', .06]],
  stonks: [['Stonks.', .4]], comeback: [['We are so back.', .85]], cook: [['Okay. Let them cook.', .3], ['Pawn storm incoming. Bring an umbrella.', .2]], underpromo: [['Modern problems require modern solutions.', 1]], greed: [['Toutetsu mode. Never full.', .5]],
  bishoplong: [['The bishop went on vacation. He is not coming back.', .5], ['Postcard from the bishop: having a great time.', .4]], doubled: [['Two rooks, one file. The group chat is back together.', .5]], hpawn: [['Go, little guy! Send it!', .45]], sniper: [['There is a sniper on the roof now.', .35]], queentrade: [['No more queens. The group chat just got very quiet.', .4]], bigtake: [['Rent free on that square? Not any more.', .3], ['That is a whole month of salary.', .3]],
  checkchain: [['Ding dong. Ding dong. Ding dong.', .6]], castlelate: [['Finally moved in. The boxes are still in the hallway.', .6]], knightback: [['He forgot his keys.', .5]], kingwalk: [['Main character energy.', .45], ['Touching grass. Good for him.', .3]], simplify: [['Cutting ties. Very healthy.', .3]], tempo: [['She has to get up again. Rent free in her head.', .35]], second: [['Copy, paste.', 1]], delulu: [['That plan was delulu. And it worked.', .5]],
  vatican: [['Bishop, pawn, pawn, bishop. If you know, you know.', .8]], endgame: [['Everybody went home. Now it gets honest.', .4]], lone: [['He is alone at the party now.', .5]], underdog: [['They are twice your level and you are winning. Do not tell them.', .8]],
  // ---- when something bad happens
  blunder: [['F.', .15], ['Red flag. A big one.', .15], ['That was a canon event. We cannot interfere.', .2], ['Don\'t crash out. Find the best move from here.', .3]], queenlost: [['ナミダ.', .35], ['F for the queen.', .25]], fine: [['This is fine. (It is not fine.)', .35], ['You left that threat on read.', .4]], cube: [['You lost that faster than a Companion Cube.', .25]], deal: [['That was a devil deal. Look at the price.', .4]],
  collapse: [['It\'s so over.', .6]], triple: [['トリプルバカ. Triple Baka.', 1]], earlyqueen: [['World is Mine, says the queen. All alone out there.', .5]], sidequest: [['The edge pawns are side quests. Main quest: the middle.', .5]], throwing: [['Throwing is a choice.', .5], ['Speedrunning a comeback. Theirs.', .4]], undo3: [['Third time back. I respect the save files.', .8]], ghost: [['It moved. It saw something. It moved back.', .4]], rewind: [['No... that won\'t work.', .35], ['もう一回! One more time!', .3]],
  // ---- the other side
  gift: [['Free sample! Take the whole tray!', .25], ['They dropped this. It is yours now.', .25], ['Treasure room. Walk in.', .25], ['Skill issue. Theirs, for once.', .25], ['It is free real estate.', .15]], ragebait: [['That queen move is rage bait. Don\'t bite.', .6]],
  slow: [['We waited less for Silksong.', .5]], lowclock: [['You\'re on 初音ミクの消失 tempo now. Fast hands!', .7]], n39: [['ミク! This is my favourite move of the game. San-kyuu!', 1]], sixseven: [['6... 7.', .6]], gorilla: [['100 men versus one gorilla. The gorilla is the queen.', .6]], monitor: [['モニタリング. I see everything.', .35]],
  rabbit: [['This is a Rabbit Hole now.', .5]], enpassant: [['Google en passant.', 1]], enpassantMe: [['Holy hell.', 1]], enpassantNo: [['You declined en passant. The internet has been informed.', .8]], bongcloud: [['The Bongcloud. Magnus and Hikaru opened with it on stream in 2021. You are not Magnus. Yet.', 1]],
  // ---- start and end
  stockfish: [['This is the Pantheon of Hallownest. Good luck.', 1]], vera: [['恋は戦争. Love is War. Chess too.', .5]], win: [['39! San-kyuu for the game!', .4], ['This was a triumph. Huge success.', .2]], whitewin: [['ホワイトハッピー. White. Happy.', .4]],
  lose: [['One more run.', .2], ['Your shade is still on that board. Go get your geo back.', .2], ['Zote, precept one: "Always win your battles." Great advice. Zero help.', .2]], scholarlost: [['Canon event. Everyone loses to this once.', 1]], angel: [['Angel number.', 1]], retry: [['もう一回!', .2]], thirsty: [['A few games in. Drink something. Vegetable juice counts!', 1]],
};
/** the second helping */
const MORE = {
  sac: [['Somewhere, Mikhail Tal is smiling.', .35], ['I guess we doing sacrifices now.', .3], ['Yes. That should work.', .3]], great: [['Built different.', .2], ['W. Big W.', .2], ['Criminally smooth.', .2], ['Yes. That should work.', .25]], slay: [['Slay.', .5], ['She understood the assignment.', .35]],
  knightfork: [['Two for one. Happy hour.', .3], ['Neigh means neigh.', .3]], fork: [['Pick a favourite child.', .25]], disc: [['Caught in four K.', .5], ['And behind door number two...', .35]], skewer: [['Shish kebab.', .55], ['A drive through. Literally.', .3]], pin: [['Red light. He can\'t move.', .35], ['He is a poster now.', .25]],
  trap: [['It\'s a trap!', .4], ['He is in the Backrooms now.', .4]], openfile: [['Open road. No speed limit.', .25]], quiet: [['Nothing to see here. Very suspicious.', .1], ['Loading screen tip: this one was useful.', .1], ['Nobody\'s gonna know.', .1]], castle: [['The king entered witness protection.', .3], ['House tour when?', .25]],
  queen: [['From intern to CEO.', .4], ['Evolution complete.', .35]], stonks: [['To the moon.', .25]], comeback: [['Still alive.', .4], ['The comeback is always stronger than the setback.', .4]], cook: [['Chef\'s kiss.', .2], ['The kitchen is open.', .2]], underpromo: [['A knight? In this economy?', .5]], greed: [['Nom nom nom.', .4], ['All you can eat.', .4]],
  bishoplong: [['Frequent flyer miles.', .4]], doubled: [['Duo queue.', .4]], hpawn: [['That is Harry. Harry the pawn. Harry has plans.', .45], ['It has the juice.', .25]], sniper: [['He is watching the whole diagonal. With snacks.', .35]], queentrade: [['Both queens left the server.', .4]], bigtake: [['Yoink.', .4], ['Mine now.', .3], ['Sheesh.', .25]],
  checkchain: [['Hello? Hello? Hello?', .4], ['He can run, but he can\'t hide.', .35]], castlelate: [['Better late than mated.', .5]], knightback: [['He went out for milk. He came back.', .5]], kingwalk: [['Ten thousand steps a day.', .4]], simplify: [['Decluttering. Does it spark joy? No. Out.', .3]], tempo: [['Excuse me, you are in my seat.', .35]], delulu: [['Delulu is the solulu.', .5]],
  endgame: [['We\'re in the endgame now.', .55]], lone: [['Forever alone.', .4]], underdog: [['David called. He wants his stone back.', .4]],
  blunder: [['Emotional damage.', .3], ['GIT GUD!', .25], ['Bruh.', .15], ['That is not very cash money of you.', .15], ['That kitchen needs to be closed.', .15], ['Nothing beats a free piece. For them.', .2]], queenlost: [['The Botez Gambit. Respect the classics.', .4]], fine: [['Bombastic side eye.', .35]], collapse: [['From hero to zero, any percent.', .4]], earlyqueen: [['She did not read the group chat.', .35]],
  sidequest: [['That pawn has main character syndrome.', .35]], throwing: [['We do a little trolling.', .4]], undo3: [['Ctrl Z. Ctrl Z. Ctrl Z.', .6]], rewind: [['It\'s rewind time.', .35], ['Ah... here we go again.', .3], ['Holy Mantle. One hit blocked.', .25]], lucky: [['Task failed successfully.', .9], ['We got away with it. Act normal.', .6]],
  gift: [['Christmas came early.', .2], ['Is this Loss? Yes. Theirs.', .25], ['Only in Ohio.', .2], ['What the sigma was that?', .2]], ragebait: [['Do not feed the troll.', .4]], slow: [['Are you still there?', .5], ['Loading... ninety-nine percent.', .4]], lowclock: [['You can hear the Sonic drowning music, right?', .5]], monitor: [['Bombastic side eye.', .4]],
  fullcombo: [['FULL COMBO!', 1], ['All perfect. The crowd is screaming.', .6]], group7: [['Move seven. You are in group seven now.', .7]], win: [['GG. No re.', .3], ['Chess speaks for itself.', .35], ['We take those.', .25], ['There will be cake.', .25]], lose: [['I blame lag.', .3], ['We go again.', .35], ['It was the controller.', .3], ['Cousin! Let\'s go bowling!', .2]],
  night: [['It is way past bedtime. Even the pawns are yawning.', 1], ['Three in the morning chess. The most honest kind.', .8]], hooked: [['One more game. You said that six games ago.', 1], ['You could just stay here. Forever. Kidding!', .8]], high: [['This one has a boss health bar.', 1]],
};
for (const k in MORE) L[k] = [...(L[k] || []), ...MORE[k]];
export const JOKES = [...new Set(Object.values(L).flat().map(x => x[0]))];
let last = 0, used = [];
/** a joke for this event, or '' nearly always. force: something so special that it may skip the waiting time */
export function ref(ev, force = false) {
  const now = Date.now(), J = joke1(ev); if (J !== undefined) { if (!J || state.set.refs === 'off' || (!force && (now - last < (state.set.refs === 'lots' ? 15000 : 50000) || Math.random() > .55))) return ''; last = now; return `<span class="aside">${J}</span>`; }
  if (R1() && RJ[ev]) { if (state.set.refs === 'off' || (!force && (now - last < (state.set.refs === 'lots' ? 15000 : 50000) || Math.random() > .55))) return ''; const l = RJ[ev].filter(t => !used.includes(t)); if (!l.length) return ''; last = now; const t = pick(l); used.push(t); if (used.length > 14) used.shift(); return `<span class="aside">${t}</span>`; } if (!L[ev] || state.set.refs === 'off' || (!force && now - last < (state.set.refs === 'lots' ? 15000 : 60000))) return '';
  for (const [t, p] of L[ev].filter(([t]) => !used.includes(t)).sort(() => Math.random() - .5)) if (Math.random() < p) { last = now; used.push(t); if (used.length > 14) used.shift(); return `<span class="aside">${t}</span>`; } return '';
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

export const SONGS = [['うみたがり', 'cqTgOnIMaJM'], ['トウテツ', 'tMOLbTL8uBI'], ['エンゼル92', 'Yt5-aNnDvBE'], ['コインロッカーベイビー', 'QA5zuzc1WYA'], ['うみなおし', 'Tu2xgl1303M'], ['ホワイトハッピー', 'rYymKe82y0c'], ['マインドブランド', 'NIABFcVB3Is'], ['脳内革命ガール', 'sjr-tPFADpM'], ['パケットヒーロー', 'eXKoaIaSqPQ'], ['ファシネイター', 'UShV3NXq00U']];

export const POKE = [['happy', 'Hi hi!'], ['think', 'Can I help you?'], ['shock', 'That tickles!'], ['neutral', 'The board is over there!'], ['proud', 'Fine. Free tip:', 'Loose pieces drop off. Protect your stuff.'], ['angry', 'Stop poking the coach!'], ['snap', 'Last warning.'], ['happy', 'Hehe. Just kidding!', 'Use that energy on your endgames.'], ['think', 'There is a PASS WORD box in the settings. Just saying!']];

// ---------- PASS WORD (settings). Some open something, some just answer.
export const CODES = {
  TOUTETSU: { t: 'HI SCORE 5641090', do: 'tou' }, 5641090: { t: 'HI SCORE 5641090', do: 'tou' }, 饕餮: { t: 'HI SCORE 5641090', do: 'tou' }, トウテツ: { t: 'HI SCORE 5641090', do: 'tou' },
  ANGEL92: { t: 'A light goes on.', do: 'cake' }, エンゼル92: { t: 'A light goes on.', do: 'cake' }, SHAW: { t: 'SHAW! Your knights learned a new word.', do: 'shaw' }, HORNET: { t: 'Git gud. Your knights learned a new word.', do: 'shaw' },
  CAKE: { t: 'The cake is a lie. The confetti is real.', do: 'cake' }, BONGCLOUD: { t: 'You asked for this.', do: 'bongcloud' }, UMITAGARI: { t: 'Good taste.', do: 'cake' }, うみたがり: { t: 'Good taste.', do: 'cake' }, MARETU: { t: 'She nods. Good taste.', do: 'cake' },
  MIKU: { t: '39!', do: 'miku' }, 39: { t: '39!', do: 'miku' }, 初音ミク: { t: '39!', do: 'miku' }, HATSUNEMIKU: { t: '39!', do: 'miku' }, CV01: { t: '39!', do: 'miku' }, TETO: { t: 'Started as an April Fools\' joke. Now look at her.' }, LEEK: { t: 'Element 39 is yttrium. Its symbol is Y. A Y looks like a leek. Think about it.' }, DECO27: { t: 'Three songs over 100 million. Man does not miss.' }, WOWAKA: { t: 'もう一回.' }, MINECRAFT: { t: 'Great game. Thank you, Hatsune Miku.' }, 67: { t: '6... 7.' }, LOSS: { t: '| || || |_' }, RICKROLL: { t: 'Nice try. Not this time.' }, FREEELO: { t: 'There is no free Elo. There is only not hanging your queen.' },
  NAIL: { t: 'Somebody small thanks you.', do: 'nail' }, ILVATICANO: { t: 'Nobody has ever seen it. Everybody knows it.' }, HOLYHELL: { t: 'New response just dropped.' }, THEROOK: { t: 'He heard that. Everybody heard that.', do: 'rook' }, ROOK: { t: 'With more letters, please.' }, BASEMENT: { t: 'Somebody left something for you down there.', do: 'gift' }, 92: { t: 'A locker opens. You hear it, but you don\'t see it.', do: 'gift' }, COINLOCKER: { t: 'A locker opens. You hear it, but you don\'t see it.', do: 'gift' }, 67: { t: 'No.' }, SIXSEVEN: { t: 'No.' }, HAPPYNEWYEAR: { t: 'You too!', do: 'cake' }, BUG: { t: 'It is a feature.' },
  SILKSONG: { t: 'It is out. You can stop asking.' }, HOLLOWKNIGHT: { t: 'No voice to cry suffering. Good thing chess is quiet.' }, KATANAZERO: { t: "No... that won't work." }, MISIDE: { t: 'Stay as long as you want. We can play forever.' }, ISAAC: { t: 'Treasure room is on floor one. Take the free pieces.' }, GLADOS: { t: 'This was a triumph.' }, ENPASSANT: { t: 'Holy hell.' }, KNOOK: { t: 'New piece just dropped. Not in this app though.' }, GOTHAM: { t: 'He has his own door on the home screen now.' }, SIU: { t: 'The album. Not the footballer.', do: 'cake' },
};
export const code = s => CODES[String(s).trim().toUpperCase().replace(/[\s'-]/g, '')] || null;
