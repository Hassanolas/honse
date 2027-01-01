// The Basement: everything one can find, and everybody who goes down there.

/** things that stay with you: [name, what it does, how rare (3: only bosses leave it), family] */
export const THINGS = {
  // toys
  spring: ['Spring', 'Once per room: jump twice.', 2, 'T'], domino: ['Domino', 'Take a pawn, and the pawns next to it fall too.', 1, 'T'], pdoll: ['Paper doll', 'Sometimes they hit her and not you.', 2, 'T'], crown: ['Paper crown', 'Your first move in every room goes like a queen.', 2, 'T'], candy: ['Sour candy', 'Every second small thing is not used up.', 1, 'T'],
  windup: ['Wind-up key', 'After a pawn you move like a king.', 2, 'T'], top: ['Spinning top', 'The two closest ones sleep for two turns at the start.', 1, 'T'], mbox: ['Music box', 'Every sixth turn everybody stands still.', 1, 'T'], dice: ['Loaded dice', 'Throw the finds again, once per room.', 1, 'T'],
  // sewn
  thread: ['Red thread', 'After you took somebody, you can also jump like a horse.', 2, 'S'], scarf: ['Long scarf', 'You can also walk one step diagonally.', 2, 'S'], slip: ['Slippers', 'You can also walk one step straight, when nobody stands there.', 2, 'S'], glove: ['Left glove', 'Helmets don\'t help them any more.', 1, 'S'], pin: ['Safety pin', 'When your last heart goes, it holds. Once.', 2, 'S'],
  needle: ['Needle', 'Two rooms without a hit: a heart back.', 1, 'S'], band: ['Bandage', 'Every fourth room gives a heart back.', 1, 'S'], button: ['Black button', 'At every big door all your hearts are full.', 2, 'S'], sheet: ['Bedsheet', 'Moths, ghosts and spiders can\'t see you.', 1, 'S'],
  // the night
  clock: ['Broken clock', 'Everybody stands still for the first two turns.', 2, 'N'], moon: ['Night light', 'It takes longer until a room fills up again.', 1, 'N'], bell: ['Small bell', 'A pawn that gets to the bottom sleeps for three turns.', 1, 'N'], feather: ['Black feather', 'The last one in a room can\'t hurt you.', 1, 'N'], match: ['Matches', 'Every room has a candle more, and it stands next to somebody.', 1, 'N'],
  torch: ['Flashlight', 'Dark rooms are not dark, and nobody jumps out of a box.', 1, 'N'], key: ['Second key', 'More doors to choose from.', 1, 'N'], ticket: ['Tram ticket', 'Everything in a shop costs half.', 1, 'N'], mask: ['White mask', 'Nobody sees you in the first turn of a room.', 1, 'N'], wing: ['Moth wing', 'You can also fly exactly two squares straight, when nobody stands there.', 2, 'N'],
  // broken
  mirror: ['Hand mirror', 'The first one who hits you in a room breaks.', 2, 'B'], lens: ['Cracked glasses', 'Queens only see three squares far.', 1, 'B'], record: ['Scratched record', 'Four or more in one go: double coins.', 1, 'B'], nail: ['Bent nail', 'Somebody who hits you sleeps for three turns.', 1, 'B'], brick: ['Loose brick', 'Rooks only see three squares far.', 1, 'B'],
  umb: ['Black umbrella', 'Bishops only see three squares far.', 1, 'B'], geye: ['Glass eye', 'You see where the next one wants to go.', 1, 'B'], fuse: ['Long fuse', 'Candles reach two squares far, and every room has one more.', 2, 'B'], cup: ['Cracked cup', 'Warm tea gives two hearts. One is already in your pocket.', 1, 'B'],
  // for horses
  shoe: ['Old horseshoe', 'The first hit in every room does nothing.', 2, 'H'], boots: ['Camel boots', 'You also jump three and one.', 2, 'H'], stilts: ['Stilts', 'You also jump three and two.', 2, 'H'], hoof: ['Heavy hoof', 'Your power needs one less.', 1, 'H'], apple: ['Green apple', 'Using something from your pocket fills your power.', 1, 'H'], reins: ['Red reins', 'Once per room: take your last turn back.', 1, 'H'], bag: ['Saddle bag', 'Room for two more small things.', 1, 'H'], ball: ['Bowling ball', 'Your kick goes on through the first one it hits.', 1, 'H'],
  // what is left
  heart: ['Spare heart', 'One more heart, and it is full.', 1, ''], salt: ['Salt', 'Pawns can\'t hurt you.', 1, ''], loud: ['Loud speaker', 'Take somebody, and everybody next to them sleeps for a turn.', 2, ''], coin: ['Lucky coin', 'One more coin for everybody you take.', 1, ''], chalk: ['Chalk', 'The square you start on is always safe.', 1, ''], tape: ['Tape', 'Holes in the floor carry you.', 1, ''], tooth: ['Milk tooth', 'Every eleventh one you take gives you a heart back.', 2, ''], ladder: ['Short ladder', 'A room is done when only one of them is left. You still get his coins.', 1, ''], echo: ['Echo', 'Three or more in one go: a heart back. Once per room.', 2, ''],
  inkb: ['Ink bottle', 'Three or more in one go: the next hit does nothing.', 2, ''], batt: ['Battery', 'Four or more in one go: your power is full.', 1, ''], medal: ['Old medal', 'Bad rooms and big doors show you one thing more.', 1, ''], wallet: ['Fat wallet', 'Fifteen coins, and shops have one thing more.', 1, ''], egg: ['Black egg', 'It is warm. Something is in there.', 1, ''], tin: ['Lunch box', 'Something small for your pocket on every floor.', 1, ''], crow: ['Crowbar', 'After a crate or a chest you move like a queen. Every room has a crate.', 2, ''], stamp: ['Stamps', 'Three different ones in one go: three coins.', 1, ''], pipe2: ['Bent pipe', 'Spikes only hurt them, not you.', 1, ''],
  // what the big ones leave behind
  broom: ['His keys', 'There is a chest in every room, with coins and something for your pocket.', 3, ''], knot: ['The sisters\' knot', 'After you took somebody, you can go to everybody of the same kind, wherever they are.', 3, ''], shade: ['Second shadow', 'When you stop, your shadow takes somebody a horse jump away.', 3, ''], valve: ['The valve', 'Three in one go: everybody next to you breaks.', 3, ''], strings: ['The strings', 'Once per room, whoever wants to hit you hits somebody else.', 3, ''], iron: ['Wrecking ball', 'When you slide, you go straight through everybody, helmet or not.', 3, ''],
};
/** three of one family, and something happens to the horse: [name, what it does] */
export const SETS3 = { T: ['Wound up', 'Once per room you go again after a jump.'], S: ['Sewn together', 'One more heart, and every third room gives one back.'], N: ['Sleepwalker', 'Nobody sees you in the first turn of a room.'], B: ['Splinters', 'Whoever hits you breaks.'], H: ['Wild', 'Your power needs one less.'] };
export const has = (G, k) => G.things.includes(k);
export const fam = (G, f) => G.things.reduce((n, k) => n + (THINGS[k] && THINGS[k][3] === f ? 1 : 0), 0);

/** small things for the pocket, used once */
export const SMALL = {
  smoke: ['Smoke', 'They miss two turns.'], trap: ['Trapdoor', 'Go to any free square.'], bang: ['Firecracker', 'One of them is gone.'], tea: ['Warm tea', 'A heart back.'], pipe: ['Whistle', 'One of them sleeps for four turns.'], ink: ['Ink', 'One of them becomes a pawn.'], photo: ['Old photo', 'Your next move goes like a queen.'], tape2: ['Cassette', 'Takes your whole last turn back.'],
  cand: ['Candle', 'Put it on a free square. Take it, and everybody next to it goes.'], carrot: ['Carrot', 'Jump once more, without anybody answering.'], die: ['Strange dice', 'Everybody becomes somebody else, and sleeps a turn.'], tinp: ['Tin pawn', 'A friend next to you. He takes whoever comes close.'], flash: ['Camera', 'Everybody who sees you right now sleeps for two turns.'], sugar: ['Sugar cube', 'Your power is full.'], sweet: ['Strange sweet', 'Nobody knows what it does. Every colour does something else, and every night it is different.'],
};
/** the sweets. which colour does what is new every night */
export const SWEET = { heart: 'One more heart!', full: 'All your hearts are full.', sour: 'Sour. That costs a heart.', sleep: 'Everybody yawns and falls asleep.', rich: 'You sneeze nine coins.', rage: 'Your power is full.', awake: 'Loud! Everybody is awake.', again: 'Your legs want to jump again.' };
/** made better at the warm stove: what changes */
export const PLUS = { heart: 'One more heart.', shoe: 'The first two hits do nothing.', clock: 'They stand still for three turns.', top: 'The four closest ones sleep.', band: 'Every third room gives a heart back.', needle: 'Every room without a hit gives a heart back.', tooth: 'Every eighth one gives a heart back.', coin: 'Two more coins for everybody.', salt: 'Dolls and kings can\'t hurt you either.', domino: 'Knights and bishops fall too.', pdoll: 'They hit her almost every second time.', mbox: 'Every fourth turn everybody stands still.', nail: 'Whoever hits you sleeps for five turns.', hoof: 'Your power needs two less.', loud: 'They sleep for two turns.', inkb: 'The next two hits do nothing.', cup: 'Warm tea gives three hearts.', bag: 'Room for three more small things.', batt: 'Three in one go are enough.', record: 'Three in one go are enough.', lens: 'Queens only see two squares far.', brick: 'Rooks only see two squares far.', umb: 'Bishops only see two squares far.', mask: 'Nobody sees you in the first two turns.', pin: 'When it holds, you have three hearts.', mirror: 'The first two who hit you break.' };
/** these want a square first */
export const NEED = { trap: 'free', bang: 'foe', pipe: 'foe', ink: 'foe', cand: 'free' };

/** who goes down there. every horse is another way to play: [name, what is different, what opens it, when (from the records), hearts, pockets, things, one more line] */
export const HORSES = {
  '': ['Wooden horse', 'Three hearts and a good kick.', '', () => true, 3, 0, []],
  paper: ['Paper horse', 'Two hearts. The first move in every room goes like a queen.', 'Get to room 6', m => m.deep >= 6, 2, 0, ['crown']],
  iron: ['Iron horse', 'Four hearts, but room for only one small thing.', 'Get to room 9', m => m.deep >= 9, 4, 1, []],
  shadow: ['Shadow horse', 'Two hearts. After you took somebody, you can also jump like a horse.', 'Get to room 12', m => m.deep >= 12, 2, 0, ['thread']],
  merry: ['Carousel horse', 'Jumps twice once per room, and finds more coins.', 'Get back up once', m => m.w > 0, 3, 0, ['spring', 'coin']],
  troy: ['Hollow horse', 'Somebody is in there. They come out when you need them.', 'Beat three big ones', m => (m.boss || 0) >= 3, 3, 0, []],
  glass: ['Glass horse', 'One heart, but the first hit in every room does nothing.', 'Take six in one go', m => m.chain >= 6, 1, 0, ['shoe', 'geye']],
  bone: ['Bone horse', 'Two hearts. Throws his own ribs. They grow back, and sometimes a heart does too.', 'Don\'t make it ten times', m => (m.lost || 0) >= 10, 2, 0, ['tooth']],
  none: ['Nobody\'s horse', 'You can only see his scarf. Nobody else sees more.', 'Find the last door', m => (m.end || 0) > 0, 2, 0, ['mask', 'scarf']],
};
/** what each of them does when he has taken enough: [name, how many he needs, what has to be chosen, what it does] */
export const POWER = {
  '': ['Kick', 4, 'next', 'Whoever stands next to you flies until something stops them. They break, and whoever they hit breaks too.'], paper: ['Fold', 4, '', 'So thin that nobody sees you this turn.'], iron: ['Stomp', 7, '', 'Everybody next to you breaks. The ones behind them get dizzy.'], shadow: ['Swap', 3, 'foe', 'Change places with one of them.'], merry: ['Music', 5, '', 'Everybody has to listen for two turns.'], troy: ['Open up', 4, '', 'A small friend climbs out and takes whoever comes close.'], glass: ['Splinters', 5, '', 'Everybody who sees you right now breaks.'], bone: ['Throw', 3, 'line', 'A rib flies straight or diagonally. The first one in the way breaks.'], none: ['Nothing', 5, '', 'So thin that nobody sees you this turn.'],
};
