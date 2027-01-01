// What the coach says during a match when nobody asked for help: reactions, small talk, jokes. Nothing in here tells what is in danger or what would be good, and nothing claims anything about chess.
import { state } from './store.js';
import { typeOf } from './chess.js';
import { md } from './persona.js';
import { wears } from './cast.js';
import { fresh as one } from './said.js';
import { MORE_M } from './lines.js';
import { MIKU9 } from '../data/morelines.js';
import { PLUSH_TALK } from './plushie.js';

const M = {
  p: ['A tiny step. Very dramatic.', 'Pawn go brrr.', 'That pawn has big dreams.', 'Little guy on a mission!', 'He can never go back, you know. That is kind of deep.', 'One small step for a pawn.'],
  n: ['Clip clop!', 'Their horse. Yours is prettier.', 'Horsey incoming!', 'Not as cool as Honse.', 'That one jumps. I respect that.', 'He did the L.'],
  b: ['Zoom! Diagonal!', 'He only walks diagonally. Mood.', 'The pointy guy moved.', 'Slippery little fellow.', 'Did you see that drift?'],
  r: ['Vroom. The tower drives.', 'Heavy machinery coming through!', 'A whole building just moved. Nobody is talking about it.', 'Beep beep. Wide load.'],
  q: ['She walks like she owns the place.', 'The queen has entered the chat.', 'There she goes. Main character walk.', 'She did not even say hi.', 'Ooh. Somebody woke up the boss.'],
  k: ['The king got up! He never gets up!', 'One step. That was his cardio for today.', 'Grandpa is moving!', 'He is looking for his glasses.'],
  lostp: ['Hey! That was my favourite pawn!', 'F for the little guy.', 'He had a name. It was Steve.', 'Rude!', 'They ate one of the small ones.'],
  lost: ['Ouch. Right in the army.', 'Hey! We were using that!', 'Gone. Reduced to atoms.', 'And I just learned his name.', 'Put that back!'],
  lostq: ['NOT THE QUEEN!', 'Okay. Deep breaths. Deep, deep breaths.', 'I did not see that. Nobody saw that.', 'My crown just got heavier.'],
  trade: ['Swapsies!', 'Trade offer accepted.', 'One for you, one for me.', 'An eye for an eye.', 'Fair enough.'],
  check: ['Check! Eek!', 'Ding dong. It is for the king.', 'Check! He spilled his tea!', 'Check! Everybody stay calm. I am not calm.', 'They are knocking on his door!'],
  castle: ['They built a blanket fort.', 'Their king moved into a flat with a doorman.', 'And he hides. Classic.', 'Home sweet home. Theirs, I mean.'],
  promo: ['A pawn got promoted! In this economy?', 'That pawn went to college.', 'From zero to hero. Theirs, sadly.'],
  p2: ['Go, little one!', 'Tiny but mighty.', 'Baby steps. Literally.', 'March march march!'], n2: ['Go Honse go!', 'That is you! You are the horse!', 'Neigh!', 'Hop!', 'Giddy up!'], b2: ['Swoosh!', 'Smooth like a leek.', 'Diagonal express!', 'Wheee!'], r2: ['Here comes the truck!', 'Tower power!', 'Make some room. It is a building.'], q2: ['That is my girl!', 'She slays. Quietly.', 'The boss is walking.', 'Everybody stand up. She is here.'], k2: ['Careful with grandpa!', 'Stretch those legs, your majesty.', 'He is doing his best.'],
  tookp: ['Nom.', 'Snack time!', 'One pawn to go, please.', 'Straight into the inventory.', 'Yoink!'], took: ['Mine now!', 'Thank you for your donation!', 'That goes in my collection.', 'Loot!', 'Somebody call lost and found. Never mind, it is ours.'], tookq: ['GET IN! THE QUEEN!', 'I am screaming. Quietly. Inside.', 'She is ours now. I will do her hair.'],
  check2: ['Check! Hehe!', 'Knock knock!', 'Boo!', 'Surprise visit!', 'Room service!'], castle2: ['Blanket fort complete!', 'Seat belt on!', 'Good night, king.', 'Tucked in.'],
  goon: ['Okay. We live with that.', 'Moving on!', 'Alright. New chapter.', 'Fine. We never speak of it again.'],
  poker: ['I say nothing.', 'My lips are sealed. With glue.', 'Do not look at my face. My face says nothing.', 'Interesting. Very interesting.', 'Hmm! No comment!', 'I know something. Or do I?', 'Whistling. Casually.'],
  talk: ['Chat, is this real?', 'Clip that. Somebody clip that.', 'No thoughts. Just pawns.', 'We listen and we do not judge. I judge a little.', 'Plot twist!', 'This board has lore.', 'Side quest unlocked.', 'The math is not mathing. Or maybe it is.', 'Somebody is humming behind that wall. I hope he sells maps.', 'The cake is not here. I checked.', 'You can leave any time. I just would not. Hehe.', 'I put headphones on the king. He likes sad songs.', 'Coin for the locker, light for the angel. I forgot what I came for.', 'My last two brain cells are playing each other.', 'I am not crying. My eyes are just low resolution.', 'Achievement unlocked: stared at the board.', 'Loading a clever comment. Failed.', 'Are you still watching? I am.', 'Two truths and a lie: I sing, I sparkle, I am calm.', 'If I had a leek for every move, I would have a soup.', 'Elevator music. Doo doo doo.', 'My hair is longer than this game.', 'Drink some water. Idol\'s orders.', 'Do the pieces talk about us at night? I think they do.', 'I named all your pawns. They are all called Steve.', 'This is the good part. I say that about every part.', 'Somewhere, somebody is playing checkers. Sad.', 'I practised my surprised face for this.', 'I bet the rooks are secretly friends.', 'It is so quiet. Very liminal in here.', 'I was singing in my head. Did you say something?', 'If you win, I eat a leek. If you lose, I also eat a leek.', 'I blinked. What did I miss?', 'I am not nervous. You are nervous.', 'This is where the music gets faster.', 'I had a dream like this. There was more soup.', 'Skip intro.', 'I hid something in this game. No, I did not. Or did I?', 'Somebody left the door to the basement open.', 'Tell me when it is over. Or do not. I like the suspense.'],
};
for (const T of [MORE_M, MIKU9]) for (const k of Object.keys(T)) M[k] = [...(M[k] || []), ...T[k]];
/** what Miku says about the clothes she wears right now */
const WEAR = {
  win: ['My scarf is longer than this game.', 'Cold hands, warm heart, hot cocoa.', 'Can somebody knit a hat for the rook?'],
  dark: ['I am very mysterious today.', 'The moon told me everything. It is a bad liar.', 'I practised this look in the mirror. The mirror was scared.'],
  space: ['I can see my house from here.', 'My voice sounds funny in this helmet. Hello. Hello?', 'One small hop for a horse.'],
  stream: ['The chat says hi. The chat is my cat.', 'These ears can hear everything. Mostly snacks.', 'Hit the bell! I do not have a bell.'],
  gry: ['I am not talking today. That was it.', 'One red thing is enough.', 'Somebody painted the world, and then the colours were empty.'],
  sea: ['There is sand in everything. Even in the rook.', 'This shell only plays one song.', 'If I am gone, I am swimming.'],
  honse: ['I am his biggest fan. Look at the ears!', 'Neigh! That means good luck.', 'The hat has a name. It is also Honse.'],
  neon: ['The tape is running. Do it with rhythm!', 'I only run at night. Mostly to the fridge.', 'Rewind is my favourite button.'],
  lab: ['For science!', 'This glows. It should not glow.', 'There will be cake after this. Probably.'],
  moth: ['Is that a lamp? Sorry. What were we doing?', 'I came for the light and stayed for the horses.', 'Somebody down there is humming. Do you hear it too?'],
  witch: ['My hat is two sizes too big. So is my confidence.', 'I turned a bishop into a frog once. He liked it.', 'Double, double, soup and bubble!'],
  sakura: ['The petals are everywhere. I will still find them in May.', 'I won a goldfish at the festival. Her name is Steve, too.', 'The fireworks come later. I can wait. I can not wait.'],
  rain: ['Splash!', 'I hope it rains. I bought the coat for that.', 'A drop on the nose! That is good luck. I decided that.'],
  sleep: ['One more game, and then I sleep. I said that two hours ago.', 'My pillow plays better than both of us.', 'If I fall asleep, move quietly.'],
};
/** everybody else: a little of everything in their own way of talking. their: a move of the other side, mine: a good move of the player */
const X = {
  rook: { their: ['Chat, what are they cooking?', 'Okay, okay. I see you.', 'That is a move. Legally.', 'Clip it. Or do not. I am not your boss.'], lost: ['HEY! That was OURS!', 'Refund! I want a refund!', 'No no no no no. Okay.'], check: ['CHECK! Everybody off the stairs!', 'Check! Hold my headset!'], mine: ['THAT is what I am talking about!', 'Look at you go!', 'Chat is going crazy!', 'We are so in this!'], took: ['GET THAT!', 'Thank you for the sub!', 'Right in the bag!'], goon: ['Alright, we play on!', 'Next scene!'], talk: ['Hydration check!', 'Hello to everybody who just came in.', 'This game has more twists than my staircase.', 'I am a tower. I do not get nervous. I wobble.', 'Guess the level in the comments.', 'No spoilers, chat. None.', 'My bricks are tingling.', 'Do not forget to blink.'] },
  nobody: { their: ['They moved. Nobody gasped.', 'A piece walks. The floor does not care.', 'Something changed. Nobody can say what.'], lost: ['One less. Nobody is counting.', 'Gone. It is roomy where they go.'], check: ['Check. Nobody panic.', 'Somebody is at the door. It is not me.'], mine: ['Nobody could stop that.', 'Nobody noticed your style. I did.', 'Nobody saw you smile. I did.'], took: ['It belongs to nobody now. So, me.', 'Nobody needed that. We do.'], goon: ['Nobody looks back. Good.', 'It is behind us now. Like everything.'], talk: ['It is so quiet that I can hear nothing. It sounds nice.', 'Nobody knows what happens next. I am not telling.', 'I used to be somebody. It was loud.', 'Do not mind me. Nobody does.', 'There is dust on my crown. Nobody cleans it.', 'Nobody is nervous. I can feel it.'] },
  sarge: { their: ['Movement! I see movement!', 'Enemy on the march!', 'They are up to something! They always are!'], lost: ['Man down! Man down!', 'We will write to his family!'], check: ['The king is under fire!', 'Check! All hands on deck!'], mine: ['Forward! Always forward!', 'That is how it is done, soldier!', 'Left, right, left!'], took: ['Target down!', 'Prisoner taken!'], goon: ['Dust yourself off, soldier! We march on!', 'No looking back! March!'], talk: ['In my day we had no bishops! We had a stick!', 'Drop and give me twenty pawns!', 'I polished my boots for this!', 'No talking in the ranks! Except me!', 'I smell victory! Or soup!', 'Stand straight! The board is watching!'] },
  wisp: { their: ['Oh. They moved. Um.', 'Did you see that? I closed my eyes.', 'That looked a little scary.'], lost: ['Oh no. I liked that one.', 'Sorry. Sorry! Was that me?'], check: ['Check! I am hiding now!', 'Eep! The king!'], mine: ['That was really nice. I think.', 'You are so brave.', 'I clapped. Very quietly.'], took: ['You took it! Um, gently, I hope.', 'Is it okay if I am happy now?'], goon: ['Okay. Um. We just go on.', 'It is fine. I think it is fine.'], talk: ['I can go through walls, but not through small talk.', 'I brought a blanket. In case it gets scary.', 'Can you hear me? I never know.', 'I like it here. It is warm.', 'Please do not say boo.', 'I counted the squares. Twice. They are all still there.'] },
  plush: PLUSH_TALK,
  evil: { their: ['They think they are safe. Adorable.', 'Let them play. Let them hope.', 'Cute.', 'How brave. How pointless.'], lost: ['They will pay for that.', 'I felt that. I will remember it.'], check: ['They dare?', 'Check. How rude. I am almost impressed.'], mine: ['Closer. Closer.', 'Good. They did not scream yet.', 'I like the sound that made.'], took: ['Another one for my shelf.', 'Delicious.'], goon: ['You walk on. I like that. Cold.', 'Regret is for heroes. Go on.'], talk: ['I can hear their heartbeat from here.', 'I painted my room black. It was already black.', 'Do you smell that? That is fear. Or leek.', 'I had a heart once. I swapped it for a rook.', 'The night is long, and so is my list.', 'Keep playing. I have all eternity.'] },
  grumpy: { their: ['They moved. Thrilling.', 'Oh good. More of that.', 'I saw it. I am not deaf. Wait.', 'Wake me up when something happens.'], lost: ['Great. Just great.', 'There goes another one. Typical.'], check: ['Check. Of course. Why would anything be easy.', 'Check. And I just sat down.'], mine: ['Could be worse. Could be raining.', 'You want applause? My hands are cold.', 'I saw it. I am not blind.'], took: ['Good. Less clutter.', 'Took you long enough.'], goon: ['Fine. We leave it like that. Not my game.', 'Sure. Walk away from it. Everybody does.'], talk: ['In my day, pieces were heavier.', 'This chair is terrible.', 'Who turned the lights up?', 'I had plans today. I did not, but still.', 'Is it over yet?', 'My coffee is cold. Everything is cold.'] },
  drama: { their: ['They moved! My heart! My poor heart!', 'And the crowd gasps!', 'What does it MEAN?', 'I cannot look! I am looking!'], lost: ['NO! He was so young!', 'I will never recover from this! Never!'], check: ['CHECK! The king! THE KING!', 'Check! Somebody hold me!'], mine: ['Bravo! Encore! Roses!', 'I am crying! It is beautiful!', 'What a scene! What a STAR!'], took: ['Justice! Revenge! Applause!', 'Take it! TAKE IT ALL!'], goon: ['The show must go on!', 'Next act! Curtain up!'], talk: ['Every move is an opera!', 'I fainted a little just now. Go on!', 'The tension! I am chewing on my hair!', 'If this were a film, it would rain now!', 'Give me a spotlight! Give me a tissue!', 'This silence! It is louder than my solo!'] },
  chill: { their: ['Okay. Cool.', 'They did a thing. Nice for them.', 'No rush.', 'All good. The board is still flat.'], lost: ['It is just wood. Let it go.', 'Easy come, easy go.'], check: ['Check. No stress.', 'Check. The king needed a stretch anyway.'], mine: ['Smooth.', 'Nice. Very nice.', 'That flowed.'], took: ['Do not mind if I do.', 'Cheers.'], goon: ['It is okay. We float on.', 'Let it go. Next one.'], talk: ['I could sit here all day.', 'Listen. Rain. Or static. Both good.', 'Breathe in. Breathe out.', 'Clouds are just slow bishops.', 'Tea is ready whenever.', 'Life is a long game. This one too, maybe.'] },
};
export const BANTER = [...Object.values(M).flat(), ...Object.values(WEAR).flat(), ...Object.values(X).flatMap(t => Object.values(t).flat())];
/** whose lines are these? for the recording */
export const BANTER_OF = { miku: [...Object.values(M).flat(), ...Object.values(WEAR).flat()], ...Object.fromEntries(Object.entries(X).map(([k, t]) => [k, Object.values(t).flat()])) };

const MOOD = { check: 'shock', lostq: 'scream', lost: 'oops', lostp: 'oops', trade: 'neutral', castle: 'sus', promo: 'shock', tookq: 'mind', took: 'hype', tookp: 'happy', check2: 'happy', castle2: 'thumb', goon: 'neutral', poker: 'sus' }, BIG = ['check', 'promo', 'lostq', 'lost', 'castle', 'tookq', 'castle2'], SMALL = ['lostp', 'trade', 'took', 'tookp', 'check2'];
/** a line she did not say lately. rather nothing than the same one again */
const fresh = L => one(L, true);
/** a line for something that happened, in the voice of whoever sits there now */
function line(ev, mine) {
  const co = state.set.co, T = [X[md()], X[co]].filter(Boolean); if (!T.length) { const w = ev === 'talk' && !co && WEAR[wears('')]; return w && Math.random() < .3 ? fresh(w) : M[ev] ? fresh(M[ev]) : null; }
  const k = ev === 'goon' ? 'goon' : ['talk', 'poker'].includes(ev) ? 'talk' : ev === 'check' ? 'check' : /^lost/.test(ev) ? 'lost' : /^took/.test(ev) ? 'took' : mine ? 'mine' : 'their', t = T[T.length > 1 && Math.random() > .6 ? 1 : 0]; return fresh(t[k]);
}
export const goOn = () => { const t = line('goon'); return t ? { text: t, mood: 'neutral' } : null; };
/** what just happened on the board, in one word */
function happened(prev, n, mine) {
  const m = n.m, c = m.cap && typeOf(m.cap), t = typeOf(m.piece); if (mine) return c === 'q' ? 'tookq' : n.pos.inCheck() ? 'check2' : m.castle ? 'castle2' : c ? (c === 'p' ? 'tookp' : 'took') : t + '2';
  return n.pos.inCheck() ? 'check' : m.promo ? 'promo' : c && prev.m && prev.m.cap && prev.m.to === m.to ? 'trade' : c === 'q' ? 'lostq' : c ? (c === 'p' ? 'lostp' : 'lost') : m.castle ? 'castle' : t;
}
/** maybe a remark about this move: {text, mood, loud}. she does not comment on everything */
export function banter(g, prev, n, mine) {
  const R = state.set.refs || 'some'; if (R === 'off') return null; const lots = R === 'lots', ply = g.nodes.length, gap = ply - (g.bnt ?? -3), ev = happened(prev, n, mine), p = BIG.includes(ev) ? (lots ? 1 : .8) : SMALL.includes(ev) ? (lots ? .85 : .5) : gap < 2 && !lots ? 0 : lots ? .5 : .2;
  let k = Math.random() < p ? ev : gap > 3 && Math.random() < (lots ? .6 : .34) ? (Math.random() < .14 ? 'poker' : 'talk') : ''; if (!k) return null; const text = line(k, mine); if (!text) return null; g.bnt = ply; const L = ['happy', 'talk', 'neutral', 'happy', 'think'];
  return { text, mood: MOOD[k] || L[Math.floor(Math.random() * L.length)], loud: BIG.includes(k) };
}
