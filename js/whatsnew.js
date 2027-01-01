// What is new since the last time: one line on Home until somebody looked, and always in Settings. Newest first.
import { sheet, icon, esc } from './ui.js';
import { state, save } from './store.js';

const NEWS = [
  { id: '2027-01-01zm', t: 'One Chain and Night Ride, made new', items: [
    ['hand', 'Nothing jumps any more', 'Pages stand still when you move the mouse', ['play']],
    ['link', 'One Chain', 'Everybody you take hangs on the chain, and your way stays on the floor', ['solo']],
    ['footprints', '16 new rooms', 'Some of them walk, some of them are frozen', ['solo']],
    ['timer', 'Rush', 'Room after room, against the clock', ['solo', { rush: 1 }]],
    ['pencil', 'Build a room', 'And send it to your friend', ['solo', { build: 1 }]],
    ['music-4', 'Night Ride', 'The road winds through the night. At every fork you choose a power', ['ride']],
    ['ghost', 'Your best ride', 'Rides along, see-through, on the tour and on today\'s road', ['ride']],
  ] },
  { id: '2027-01-01zl', t: 'The bug hunt', items: [
    ['mouse-pointer-2', 'Plan your next move', 'In a match with a clock: move while they still think. It counts from the first moment now', ['play']],
    ['link', 'One Chain', 'The page scrolls again, all levels can be reached', ['solo']],
    ['wrench', 'Small things', 'Nothing stays on top of the next page, and words no longer run over Honse', ['home']],
  ] },
  { id: '2027-01-01zk', t: 'Eleven new things, five on the Path, five at night', items: [
    ['eye', 'Guess their move', 'While they think: move their piece, and see if you were right', ['play']],
    ['scale', 'Who is winning?', 'Ten positions, three buttons', ['whowin']],
    ['undo-2', 'Win it this time', 'Your own matches that were nearly won. Sit down again', ['rewin']],
    ['chess-queen', 'Your pieces', 'What each of them does for you, in the stats', ['me']],
    ['newspaper', 'The Weekly Neigh', 'Your last seven days. Find it with the magnifying glass', ['home']],
    ['armchair', 'Swap chairs', 'After a match: the same one, from the other side', ['play']],
    ['flame', 'Warm up first', 'Three puzzles, then the match starts', ['play']],
    ['brain', 'Where was it?', 'The board is gone. Who stood where?', ['drill', { d: 'mem' }]],
    ['history', 'Where were we?', 'Back after a break, and the last moves play once more', ['play']],
    ['volume-x', 'Quiet now', 'One tap, and everything is silent', ['home']],
    ['smartphone', 'Board at the bottom', 'For your thumb. Settings, Board', ['settings', { tab: 'board' }]],
    ['map', 'The Path', 'Day and night, somebody who walks with you, detours, postcards, and steps you can swap', ['path']],
    ['message-circle', 'More to say', 'More than 300 new lines for everybody', ['play']],
    ['gauge', 'Smoother', 'Matches and pages stop and jump much less. And nothing shakes any more', ['home']],
    ['moon', 'Let Him Sleep', 'Pawns look in all four directions, and five new things', ['td']],
  ] },
  { id: '2027-01-01zj', t: 'Everything can be found', items: [
    ['search', 'Find anything', 'The magnifying glass on top of every page. Games, lessons, tools, settings', ['home']],
    ['wand-sparkles', 'Fights with a twist', 'All of them in one list, under Games', ['fun']],
    ['ellipsis', 'Tools', 'In every match at the top right: everything you can do there', ['play']],
    ['compass', 'Maybe you missed these', 'Three things on Home that you have not opened yet', ['home']],
    ['chess-knight', 'Little knights', 'A new set, drawn in ink with a white edge', ['settings', { tab: 'look' }]],
  ] },
  { id: '2027-01-01zi', t: 'Two short courses', items: [
    ['link', 'Continuity', 'Every move leaves something behind. Four lessons and a one minute game', ['learn']],
    ['timer', 'Your time', 'Long or short, always the same order, and almost no time left', ['learn']],
  ] },
  { id: '2027-01-01zh', t: 'The whole match again', items: [
    ['film', 'A new look back', 'Highlights, main mistakes or everything. Also every move you took back', ['games']],
    ['trending-down', 'What it did later', 'Under every big moment: what came of it in the rest of the match', ['games']],
    ['shield', 'Three warnings', 'In a match that counts Miku stops you three times. Then she is quiet until the end', ['settings']],
    ['timer', 'Your time', 'The clock runs while she stops you, and every move gets its time in the look back', ['clock']],
    ['hand', 'Your own clock', 'Your long thinks that still went wrong. Now in a fixed order: checks, captures, threats', ['clock']],
    ['repeat', 'Until it sticks', 'Your own mistakes come back after one day, three days, eight days and three weeks', ['mistakes']],
  ] },
  { id: '2027-01-01zg', t: 'Nobody hangs any more', items: [
    ['swords', 'Matches go on', 'After a slightly weak move the match could stop. Fixed', ['tower']],
    ['timer', 'They use their time', 'With a clock they think like people: fast when it is easy, slow when it is hard. Settings can make them quick again', ['settings']],
  ] },
  { id: '2027-01-01zf', t: 'At the table', items: [
    ['trophy', 'The Cup', 'Eight players, three rounds. Lose once, and you are out', ['cup']],
    ['eye', 'The Park', 'He talks, he is fast, and he cheats. Shout "Hey!" when you see it', ['park']],
    ['footprints', 'Simul', 'You against four boards at the same time', ['simul']],
    ['landmark', 'Like them', 'Twelve famous matches. Find the moves people still talk about', ['masters']],
    ['circle-question-mark', 'Guess the level', 'Watch a match, say how strong they are', ['gte']],
  ] },
  { id: '2027-01-01ze', t: 'Ten new things', items: [
    ['video', 'A clip of your best move', 'Seven seconds, upright, with sound. In the album, and after a win', ['album']],
    ['scissors', 'Make somebody', 'Face, name, level, last words. Then play against it', ['maker']],
    ['dices', 'The wheel', 'Twelve dares for your next match', ['wheel']],
    ['timer', 'Speedrun', 'Ten boards, one clock, your best run next to it', ['speed']],
    ['armchair', 'Their chair', 'Your own lost moments, from the other side', ['puzzles']],
    ['smile', 'Faces', 'Tap the face of your opponent. They answer', ['play']],
    ['pencil', 'Draw on the board', 'Hold your finger on an empty square, or take the pen', ['play']],
    ['cloud-rain', 'The sound of the room', 'Rain, a fire, a night train, a hall full of players', ['settings', { tab: 'sound' }]],
    ['wind', 'Three lost in a row', 'Then the newspaper sends you outside for a minute', ['settings', { tab: 'me' }]],
    ['clock', 'Hit the clock yourself', 'Like on a real table. In Settings, under Board', ['settings', { tab: 'board' }]],
  ] },
  { id: '2027-01-01zd', t: 'Small comforts', items: [
    ['search', 'Find any setting', 'Type a word, and it takes you there', ['settings', { tab: 'me' }]],
    ['list-filter', 'Find any match', 'Won, lost, kept, with a note, or by name', ['games']],
    ['pencil', 'Notes, kept matches, kept puzzles', 'Behind the three dots', ['games']],
    ['clock', 'Where your time went', 'Every move, and how long you thought', ['games']],
    ['maximize-2', 'Only the board', 'Everything else goes away', ['play']],
    ['star', 'Your own looks', 'Keep how it looks now, and come back to it', ['settings', { tab: 'look' }]],
    ['book-open', 'The opening has a name', 'In every match, as soon as it has one', ['play']],
    ['moon', 'Let Him Sleep', 'Big ones have a big life bar. One point, and a fallen piece stands again', ['td']],
  ] },
  { id: '2027-01-01zc', t: 'Let Him Sleep, easier to play', items: [
    ['hand', 'Pull your pieces onto the board', 'You see what they hit, and who protects them', ['td']],
    ['undo-2', 'Undo', 'As long as the lights are on', ['td']],
    ['move-right', 'Arrows on the road', 'And who is still to come', ['td']],
    ['sparkles', 'Brilliant, in your numbers', 'First box on your page. Every match shows all its signs', ['me', { to: 'stats' }]],
  ] },
  { id: '2027-01-01zb', t: 'Faster on the phone', items: [
    ['zap', 'Much less work for your phone', 'Home, Path and matches run smoother and stay cooler', ['home']],
    ['sparkles', 'The fireworks are over', 'They ran all day and cost the most', ['home']],
    ['users', 'Two players and puzzle duel', 'New pages, and a race while you solve', ['pass']],
    ['hand', 'Free board', 'Eight positions to try out', ['free']],
  ] },
  { id: '2027-01-01za', t: 'Night Ride in 3D', items: [
    ['music-4', 'Night Ride is new', 'A real road, real figures, real light', ['ride']],
    ['map', 'The tour', 'Eight roads, eight songs, three stars each', ['ride']],
    ['moon-star', 'Four new lands', 'Cemetery, parade, a pool, and above everything', ['ride']],
    ['waves', 'Nothing jumps any more', 'No shaking and no blinking on that road', ['ride']],
  ] },
  { id: '2027-01-01z', t: 'One Chain, from the ground up', items: [
    ['link', 'One Chain is new', 'Forty rooms instead of 120. No two are the same', ['solo']],
    ['users', 'Two horses', 'In some rooms there are two of you', ['solo']],
    ['calendar-days', 'A room every day', 'The same one for everybody', ['solo', { n: -1 }]],
  ] },
  { id: '2027-01-01y', t: 'The Basement sleeps badly', items: [
    ['moon', 'Dreams', 'On the stairs between two floors. One after the other', ['basement']],
    ['users', 'Six new people down there', 'Somebody writes letters', ['basement']],
    ['door-open', 'Three more ways out', 'Twelve now', ['basement']],
    ['swords', 'The big ones make an entrance', 'And they don\'t fall quietly any more', ['basement']],
  ] },
  { id: '2027-01-01x', t: 'Strings and stones', items: [
    ['spline', 'Red Thread', 'Two dolls, one thread. 40 riddles', ['thread']],
    ['flower-2', 'The graves', 'Everybody who fell for you. After a lost match, and in My games', ['games']],
    ['guitar', 'A new mood for your coach', 'Emo. Feels everything', ['settings', { tab: 'miku' }]],
    ['smile', 'Ten new faces', 'Popcorn, a stopwatch, a good book', ['settings', { tab: 'miku' }]],
    ['layout-grid', 'Two new boards', 'Somebody counted. Red string', ['settings', { tab: 'board' }]],
  ] },
  { id: '2027-01-01w', t: 'Your coach, your way', items: [
    ['graduation-cap', 'One choice how you learn', 'Quiet, thinks with you, everything, or nobody', ['settings', { tab: 'miku' }]],
    ['target', 'The board talks now', 'Red dot: you lose it there. Gold: you win something', ['settings', { tab: 'miku' }]],
    ['skull', 'One brutal level', 'With a switch for the bad words', ['settings', { tab: 'miku' }]],
    ['eye', 'Four new ways to look', 'In matches, puzzles and your old games', ['games']],
  ] },
  { id: '2027-01-01v', t: 'The Path, deeper', items: [
    ['map', 'Air, and things close to you', 'Scroll and see', ['path']],
    ['footprints', 'You can see where Honse walked', 'And somebody sits on the road', ['path']],
  ] },
  { id: '2027-01-01u', t: 'A new Home', items: [
    ['house', 'The next step stands in the picture', 'And three things for today', ['home']],
    ['sparkles', 'A star for every day', 'Tap one to see what you did', ['home']],
  ] },
  { id: '2027-01-01t', t: 'Learn, made short', items: [
    ['graduation-cap', 'The 16 lessons that matter', 'One opens after the other', ['learn']],
    ['book-open', 'Nine new openings and gambits', 'They wait behind your first ones', ['openings']],
    ['venetian-mask', '60 words real players use', 'Four at a time, with boards', ['larp']],
  ] },
  { id: '2027-01-01s', t: 'Let Him Sleep', items: [
    ['moon', 'A new big game', 'Something walks to the king\'s bed. Your pieces stay awake', ['td']],
    ['eye', 'Twelve nights', 'And one without a morning', ['td']],
  ] },
  { id: '2027-01-01r', t: 'New clothes for everything', items: [
    ['layout-grid', 'Every tab looks new', 'One scene, one button, fewer boxes', ['puzzles']],
    ['map', 'The lands grow together', 'No more borders on the Path', ['path']],
    ['chess-knight', 'Honse stands on the road', 'Smaller, and really there', ['path']],
    ['palette', 'The standing board', 'Your board and your pieces, seen from your chair', ['settings', { tab: 'board' }]],
  ] },
  { id: '2027-01-01q', t: 'The Path, tidier', items: [
    ['map', 'A sign on every gate', 'It says what comes behind it', ['path']],
    ['pencil', '2D lands', 'Tap the name at the top of the Path: 3D, drawn or pixels', ['path']],
  ] },
  { id: '2027-01-01p', t: 'Watch your pieces', items: [
    ['swords', 'Everybody takes in their own way', 'Six ways, and sometimes something else happens', ['play']],
    ['move', 'They walk like themselves', 'The horse jumps, the king waddles', ['play']],
    ['settings', 'Too much?', 'Settings, Board: a show, serious, or short', ['settings', { tab: 'board' }]],
  ] },
  { id: '2027-01-01o', t: 'Pass as a player', items: [
    ['venetian-mask', 'Nobody noticed until move 17', 'After every match: how long you passed', ['larp']],
    ['copy', 'What to say', 'Two true sentences about your game, ready to copy', ['larp']],
    ['message-circle', 'The words', '24 of them, and when to drop them', ['larp']],
  ] },
  { id: '2027-01-01n', t: 'Black and roses', items: [
    ['moon', 'The cemetery', 'Right behind the dark forest', ['path']],
    ['music', 'The parade', 'Somebody is waiting for you there', ['path']],
    ['eye-off', 'The Heist', 'Get the crown. Don\'t be seen', ['heist']],
    ['target', 'The Trap', 'Put the pieces back. Checkmate', ['trap']],
    ['palette', 'Black and roses', 'A new look. Settings, Design', ['settings', { tab: 'look' }]],
  ] },
  { id: '2027-01-01m', t: 'Two small games', items: [
    ['ban', 'Neigh or yeah?', 'The Neighsayer says no. Is he right?', ['neigh']],
    ['shield', 'The Last Line', 'They come down. Hold the line', ['line']],
  ] },
  { id: '2027-01-01l', t: 'The lands', items: [
    ['map', 'The road is new', 'Every land is a real place now. Scroll up and look', ['path']],
    ['clapperboard', 'The story goes on', 'Fifteen acts. If you leave, it waits for you', ['path']],
    ['mail', 'The letters', 'The ones you have are still yours', ['path']],
    ['brush', 'Three styles', '3D, drawn or pixels. Settings, Design', ['settings', { tab: 'look' }]],
    ['house', 'A new Home', 'Honse stands where you are. Tap him', ['home']],
  ] },
  { id: '2027-01-01k', t: 'The road', items: [
    ['map', 'A new Path', 'Every step is a place now. Much less on a phone', ['path']],
    ['mail', 'Chests', 'Look inside', ['path']],
    ['arrow-down', 'Back to Honse', 'One button, and one for every act', ['path']],
    ['play', 'Go on', 'The game you left is a small tab on the bar', ['home']],
  ] },
  { id: '2027-01-01j', t: 'See it, don\'t read it', items: [
    ['eye', 'Look', 'A new button in every match: danger, who rules which square, who is alone, what they want', ['play']],
    ['circle-dot', 'Dots you can see', 'Strong on grey boards. Pick your colour in Settings, Board', ['settings', { tab: 'board' }]],
    ['volume-x', 'She is quiet now', 'No stop after every small thing. Only real mistakes count', ['play']],
    ['map', 'The Path shows who you played', 'And how it ended', ['path']],
  ] },
  { id: '2027-01-01i', t: 'Everything counts', items: [
    ['footprints', 'The Path walks with you', 'Lessons, puzzles, matches and games from every tab move Honse on. Everything you did before counts too', ['path']],
    ['graduation-cap', 'Learn, cleaned up', 'One plan, one next lesson', ['learn']],
    ['door-open', 'The Basement in 2D', 'One tap on its first page: 2D, 3D, colours, or black and white', ['basement']],
  ] },
  { id: '2027-01-01h', t: 'New menus', items: [
    ['play', 'Still playing', 'A match, a puzzle or the Basement waits on every page, one tap away', ['home']],
    ['trophy', 'Achievements', 'A page of their own, with medals', ['awards']],
    ['party-popper', 'Your year, in colour', 'With new pages: every game, every month, your favourite square', ['year']],
    ['chart-no-axes-column-increasing', 'Your numbers', 'Where you go, where they get you, and what costs you the most', ['me', { to: 'stats' }]],
    ['map', 'The Path', 'Every step next to the road, and somebody stands there and watches', ['path']],
    ['palette', 'Less to choose', 'Only the good looks are left in the settings', ['settings']],
  ] },
  { id: '2027-01-01g', t: 'Ink', items: [
    ['contrast', 'The old style is back', 'The Basement in black, white and red. One tap on its first page brings the colours back', ['basement']],
    ['eye', 'Four ways to sleep', 'Sleepy, Awake, Restless or Nightmare', ['basement']],
    ['bomb', 'They really break now', 'New hits for every way you move, shards that stay on the floor', ['basement']],
    ['footprints', 'Signs over their heads', 'Who sees you, and who goes next', ['basement']],
    ['candy', 'Strange sweets', 'Nobody knows what they do. And some walls have a crack', ['basement']],
  ] },
  { id: '2027-01-01f', t: 'The Basement is new', items: [
    ['box', 'Real rooms', 'Everything in 3D now: light, shadows, pieces that break, seven worlds', ['basement']],
    ['chess-knight', 'Nine horses', 'Each of them has a power of its own. Take enough of them, and you can use it', ['basement']],
    ['users', 'They remember you', 'People down there, friends who come along, and more than one way out', ['basement']],
    ['door-closed', 'Seven big ones', 'Everyone fights in their own way. You see it coming, if you look', ['basement']],
  ] },
  { id: '2027-01-01e', t: 'Hold still', items: [
    ['hand', 'Grab the road with the mouse', 'Hold the Path and pull it, like with a finger. Let go, and it glides on', ['path']],
    ['anchor', 'The Basement stands still', 'The floor never moves and nobody trembles any more', ['basement']],
  ] },
  { id: '2027-01-01d', t: 'Squeak!', items: [
    ['heart', 'A plushie as a coach', 'Miku, but soft: button eyes, stitches, and very afraid of the washing machine', ['settings', { tab: 'miku' }]],
  ] },
  { id: '2027-01-01c', t: 'Beat the clock', items: [
    ['timer', 'Beat the clock', 'For everybody who runs out of time: three exercises, and a look at where your time goes', ['clock']],
    ['message-circle', 'Miku has 400 new lines', 'She does not repeat herself any more, and sometimes she just stays quiet', ['settings', { tab: 'miku' }]],
    ['swords', 'Nobody waits for her', 'The other side plays while she is still talking. You can change that under Coach', ['play']],
    ['dices', 'Surprise me', 'Another outfit with every tap', ['settings', { tab: 'miku' }]],
  ] },
  { id: '2027-01-01b', t: 'She shows you why', items: [
    ['shirt', 'Eight new outfits for Miku', 'A horse hat, a witch, a night runner, pyjamas and more. In Settings, under Coach', ['settings', { tab: 'miku' }]],
    ['palette', 'Four new complete looks', 'And three boards: cherry petals, laboratory, lamplight', ['settings', { tab: 'look' }]],
    ['hand', 'No more shaking, no more flicker', 'Everything stays calm now. Who misses it finds two switches in Settings', ['settings', { tab: 'look' }]],
    ['lightbulb', 'She shows you why', 'First this, then that: when a trick takes a few moves, she tells it step by step', ['play']],
    ['triangle-alert', 'What went wrong', 'After a blunder you see first what they do to you. The better move you find yourself', ['play']],
  ] },
  { id: '2026-12-31b', t: 'Who took the queen?', items: [
    ['eye', 'Somebody in the mirror', 'A rival who is always a little stronger, and knows what you miss the most', ['rival']],
    ['clapperboard', 'Who took the queen?', 'The lessons are one story now: twenty episodes, twenty clues', ['learn']],
    ['crown', 'The last fight', 'Everybody you beat in the tower wants one more, with a trick of their own', ['play']],
    ['music-4', 'Night Ride', 'Four lands, and somebody very big at the end of each', ['ride']],
    ['door-open', 'The Basement', 'Spikes, candles, chests, and five horses to choose from', ['basement']],
    ['gauge', 'Play Miku', 'Any level from 200 to 3600, and nine ways to play', ['partner']],
    ['users', 'As a team', 'Two people on one screen, together against Miku', ['pass']],
    ['layers', 'Sixty new puzzle levels', 'They start as hard as you need them', ['levels']],
    ['brain', 'So that it sticks', 'Some days after a lesson its fight comes back, a bit harder', ['learn']],
  ] },
];
/** something nobody looked at yet. on the first day everything is new, so nothing is */
export const fresh = () => { if (state.wn === NEWS[0].id) return null; if (Object.keys(state.days || {}).length < 2 && !state.wn) { state.wn = NEWS[0].id; save(); return null; } return NEWS[0]; };
/** the list. every line leads there */
export function whatsNew(nav) {
  state.wn = NEWS[0].id; save(); document.querySelectorAll('.nwb').forEach(b => b.classList.remove('unr')); const L = NEWS.flatMap(n => n.items), d = sheet(`<h2 class="h">New in Honse</h2><div class="mnu">${L.map(([i, t, s], k) => `<button data-n="${k}">${icon(i)}<span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`).join('')}</div>`);
  d.root.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { d.close(); nav(...L[+b.dataset.n][3]); } });
}
