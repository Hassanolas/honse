// The story of the road: an empty square, and somebody who walked here before. Small scenes at the start and at the gate of every land, and letters in the chests.
// Who wrote the letters is never said anywhere.
import { $, el, esc, icon, clicks, sheet, calm } from './ui.js';
import { state, save } from './store.js';
import { side, landOf, LANDS } from './lands.js';
import { pic, co, coachImg } from './cast.js';
import { scene, storyOn } from './story.js';
import { play as snd } from './sound.js';

/** for every land: what is said when one comes in, at its second chest, and at the open gate. c: the coach, h: Honse, b: the guard of the gate, n: nobody */
const ACTS = [
  { in: [['h', 'think', 'I woke up in the grass. No board. No king. Only this road.'], ['c', 'happy', 'Hi! You are early today.'], ['h', 'think', 'Today? Do we know each other?'], ['c', 'happy', 'The big board is that way! All the way at the end. One square is still empty.'], ['h', 'hype', 'Then it is mine. Let\'s go.']],
    mid: [['h', 'think', 'Somebody scratched lines into the lid. So many of them.'], ['c', 'neutral', 'Woodworms.'], ['h', 'sus', 'Woodworms that can count?'], ['c', 'happy', 'Look, a butterfly!']],
    out: [['b', 'neutral', 'Another horse! The last one was in a hurry too.'], ['h', 'think', 'What last one?'], ['b', 'neutral', 'Didn\'t she tell you?'], ['c', 'happy', 'We really have to go now. Bye!']] },
  { in: [['h', 'think', 'They are all closing their windows.'], ['c', 'happy', 'People go to bed early here.'], ['h', 'sus', 'It is noon.'], ['c', 'neutral', 'Very early.']],
    mid: [['n', '', 'An old carpenter holds a ruler next to you. He writes down a number.'], ['h', 'think', 'What are you building?'], ['n', '', '"Something to lie down in. Everybody is so tired when they arrive."'], ['c', 'happy', 'Beds! He makes beds. Lovely beds.']],
    out: [['b', 'neutral', 'A horse bought bread from me last week. He had your voice.'], ['h', 'think', 'What happened to him?'], ['b', 'sad', 'He asked me the same thing. About the one before.']] },
  { in: [['c', 'neutral', 'We could wait until it stops.'], ['h', 'think', 'Did it ever stop?'], ['c', 'sad', 'Once. For the third one.'], ['h', 'sus', 'The third what?'], ['c', 'happy', 'The third hour! Come on.']],
    mid: [['h', 'sad', 'I had a dream. I stood very still, and I couldn\'t blink.'], ['c', 'think', 'Did it hurt?'], ['h', 'neutral', 'No. That was the bad part.']],
    out: [['b', 'neutral', 'One of you stood here for a whole night, and played against himself.'], ['h', 'neutral', 'Who won?'], ['b', 'sad', 'I heard both of them cry.']] },
  { in: [['h', 'think', 'There are names on the stones. But only half of them.'], ['c', 'neutral', 'The rain takes the rest.'], ['h', 'think', 'This one here is still empty.'], ['c', 'sad', 'They make it a little earlier every time.']],
    mid: [['n', '', 'A car stands between the graves. The lights are on, and the radio plays very quietly. Nobody sits in it.'], ['h', 'think', 'Who was it waiting for?'], ['c', 'sad', 'For me.'], ['h', 'shock', 'For you?'], ['c', 'neutral', 'I came too late. Once.']],
    out: [['b', 'neutral', 'You don\'t have to bring flowers. There are always some here already.'], ['h', 'think', 'Who brings them?'], ['b', 'sad', 'He does. At night, when she sleeps.'], ['h', 'neutral', 'Does he say anything?'], ['b', 'sad', 'He says: one more, and then I come and get you.']] },
  { in: [['h', 'shock', 'So many lights. And nobody looks up.'], ['c', 'neutral', 'They are busy. Don\'t ask them anything.'], ['h', 'think', 'Why is my face on that wall?'], ['c', 'think', 'You have one of those faces.']],
    mid: [['h', 'think', 'All the posters say "missing".'], ['c', 'neutral', 'Those are old.'], ['h', 'shock', 'This one is from tomorrow.']],
    out: [['b', 'neutral', 'You want to go through? It costs one button.'], ['h', 'think', 'I don\'t have any buttons.'], ['b', 'sad', 'The others said that too. In the end everybody finds something they can do without.']] },
  { in: [['h', 'think', 'Who took the colours?'], ['c', 'neutral', 'Nobody took them. He didn\'t want them any more.'], ['h', 'think', 'Who?'], ['n', '', 'On every screen you see the same room. Somebody sits there, with his back to you.'], ['c', 'sad', 'Just walk. He won\'t say anything. He never does.']],
    mid: [['n', '', 'A pawn stands in front of a white frame and looks in. You stand next to it and look in too.'], ['h', 'shock', 'Where am I?'], ['c', 'neutral', 'Come away from there.'], ['h', 'think', 'You are not in it either.']],
    out: [['b', 'neutral', 'I used to count the red lines. One for everybody who came through here.'], ['h', 'think', 'And now?'], ['b', 'neutral', 'Now I step over them, like everybody else.']] },
  { in: [['h', 'shock', 'What happened to her?'], ['c', 'sad', 'Everybody kept telling her to use her head.'], ['h', 'think', 'And?'], ['c', 'neutral', 'One day somebody else did.']],
    mid: [['n', '', '"You," says the head on the floor. "Did you choose your square yet?"'], ['h', 'think', 'I think somebody chose it for me.'], ['n', '', '"Me too. I was only standing in front of somebody."'], ['h', 'sad', 'Did he say thank you?'], ['n', '', '"He never turned around."']],
    out: [['b', 'neutral', 'The lines on the walls are not from me.'], ['h', 'think', 'Forty-one.'], ['b', 'sad', 'Yesterday there were forty.'], ['c', 'neutral', 'Please don\'t count.']] },
  { in: [['h', 'wow', 'A parade! For whom?'], ['c', 'neutral', 'For you.'], ['h', 'think', 'But nobody is marching.'], ['c', 'sad', 'They are all behind you. You only have to keep walking.']],
    mid: [['n', '', 'The drums play by themselves. One beat for every step you take. You stop. They stop one beat later.'], ['h', 'sus', 'That was one too many.'], ['c', 'shock', 'Walk. Please.']],
    out: [['b', 'neutral', 'Everybody gets one of these. Black umbrellas, roses, the whole thing.'], ['h', 'think', 'And then?'], ['b', 'sad', 'Then it rains, and everybody goes home. Except for the one in the middle.']] },
  { in: [['h', 'wow', 'I can breathe down here?'], ['c', 'neutral', 'No. But you can hold your breath for a very long time.'], ['h', 'think', 'How do you know that?'], ['c', 'sad', 'You told me.']],
    mid: [['n', '', 'Horseshoes lie in the sand. Hundreds of them, and all of them have the same size.'], ['h', 'think', 'I\'ll try one on.'], ['h', 'shock', 'It fits.'], ['c', 'neutral', 'Of course it does.']],
    out: [['b', 'neutral', 'Nothing gets lost down here. It only sinks.'], ['h', 'think', 'Then where is the horse who lost these?'], ['b', 'sad', 'He went up again. He had forgotten something.'], ['h', 'think', 'What?'], ['b', 'neutral', 'His name.']] },
  { in: [['h', 'think', 'Everything is so big in here.'], ['c', 'neutral', 'Or you are small.'], ['h', 'sus', 'Was I bigger before?'], ['n', '', 'The rocking horse has stopped rocking. It looks at you as if it wanted to say something.']],
    mid: [['n', '', 'A photo lies under the blocks. A girl at a board. The chair across from her is empty.'], ['h', 'think', 'Who is that?'], ['c', 'sad', 'The one we are all waiting for.'], ['h', 'neutral', 'And if she doesn\'t come back?'], ['c', 'neutral', 'Then at least everybody has to be there. Every single one.']],
    out: [['b', 'neutral', 'She played every evening. Then one piece was gone. A horse.'], ['h', 'think', 'Did she look for it?'], ['b', 'sad', 'All summer. Then she closed the lid.'], ['c', 'cry', 'Stop it.']] },
  { in: [['h', 'wow', 'Music! Who is playing?'], ['c', 'sus', 'Nobody. Keep walking.'], ['h', 'think', 'But somebody is clapping.'], ['c', 'shock', 'Don\'t turn around. They don\'t like it when you see who it is.']],
    mid: [['h', 'neutral', 'Who taught you all of this? All the moves?'], ['c', 'think', 'The ones before you.'], ['h', 'happy', 'Were they any good?'], ['c', 'sad', 'They were all very good.']],
    out: [['b', 'neutral', 'He left something for the next one. I asked: what if nobody comes?'], ['h', 'think', 'And what did he say?'], ['b', 'sad', 'He laughed. He said: she always finds another one.']] },
  { in: [['h', 'think', 'Every clock shows another time.'], ['c', 'neutral', 'And all of them are right.'], ['h', 'think', 'How can that be?'], ['c', 'sad', 'Each one stopped when somebody arrived.'], ['h', 'shock', 'That one over there is still ticking.'], ['c', 'neutral', 'Yes.']],
    mid: [['n', '', 'One clock runs backwards. Footprints go up to it, and there they end.'], ['h', 'think', 'He was here.'], ['c', 'shock', 'Who told you about him?'], ['h', 'neutral', 'You did. Just now.']],
    out: [['b', 'neutral', 'You are late.'], ['h', 'think', 'For what?'], ['b', 'neutral', 'You are always late. That is why you got this far.']] },
  { in: [['h', 'think', 'Footprints. They come towards us.'], ['c', 'neutral', 'So somebody went back.'], ['h', 'shock', 'No. Look closer. He walked backwards.'], ['c', 'sad', 'Yes. He is the only one who ever left.'], ['h', 'think', 'The only one out of how many?'], ['c', 'neutral', 'I stopped counting at thirty-eight.']],
    mid: [['c', 'sad', 'Please don\'t ask me that.'], ['h', 'think', 'I didn\'t say anything.'], ['c', 'shock', 'Oh. Then it comes next.'], ['h', 'neutral', 'What happens to the horse when the board is full?']],
    out: [['b', 'neutral', 'Nobody leaves the board. You stay, or you get taken.'], ['h', 'angry', 'But one of them did.'], ['b', 'neutral', 'He didn\'t leave. He walks behind you. Since the meadow.']] },
  { in: [['h', 'wow', 'I can see the whole road from here!'], ['c', 'shock', 'Don\'t look down.'], ['h', 'think', 'It goes in a circle.'], ['c', 'sad', 'I know.']],
    mid: [['h', 'think', 'From up here the lands look like squares.'], ['c', 'neutral', 'Do they?'], ['h', 'neutral', 'Light, dark, light, dark.'], ['c', 'sad', 'You are the first one who says it out loud.']],
    out: [['b', 'neutral', 'After this there is only the castle.'], ['h', 'neutral', 'I know. I can hear it.'], ['b', 'sad', 'What do you hear?'], ['h', 'neutral', 'Somebody is putting pieces away.']] },
  { in: [['h', 'neutral', 'There it is. The big board.'], ['c', 'neutral', 'It only needs one more. Then everybody can go to sleep.'], ['h', 'think', 'And you? Do you sleep then?'], ['c', 'sad', 'I go back to the meadow.']],
    mid: [['n', '', 'Behind the castle stands a wall of wooden boxes. Each one is as big as a horse.'], ['h', 'shock', 'One of them is open.'], ['c', 'cry', 'Don\'t look inside. Please.']],
    out: [['b', 'neutral', 'This was the last gate. I am sorry.'], ['n', '', 'Every piece stands on its square. None of them blinks.'], ['n', '', 'One square is empty. It has exactly your size.'], ['c', 'neutral', 'You don\'t have to be afraid. It is only one step.']] },
];
/** what one can do at the end, and what happens then. the last one only for somebody who has read everything */
const END = {
  stay: ['Stand on the square', 'square', [['h', 'neutral', 'It fits.'], ['c', 'sad', 'It always fits.'], ['n', '', 'It gets dark. Somebody closes a lid.'], ['n', '', 'Far away, in the meadow, a horse wakes up in the grass.'], ['c', 'happy', 'Hi! You are early today.']]],
  walk: ['Walk away, backwards', 'footprints', [['n', '', 'One step. Then another one. Nobody stops you, because all of them look at your face.'], ['c', 'shock', 'That is what he did.'], ['h', 'angry', 'Then I know where to find him.'], ['n', '', 'On the road lies a new letter. The ink is still wet.']]],
  show: ['Give her the letters', 'mail-open', [['c', 'shock', 'I know these. I found every one of them first.'], ['h', 'think', 'And you put them back?'], ['c', 'cry', 'I couldn\'t say it. I hoped that one of you could read.'], ['h', 'neutral', 'Come with us.'], ['c', 'sad', 'And who tells the next one where to go?'], ['h', 'happy', 'Nobody. There won\'t be a next one.'], ['n', '', 'That night the lights above the big board go out. One after the other.'], ['n', '', 'In the meadow it stays quiet.'], ['n', '', 'In an attic somebody opens an old box and counts. One horse is missing. She looks at the empty place for a long time. Then she smiles, and leaves it empty.']]],
};
/** two for every land, in the order of the road */
export const LETTERS = [
  'To whoever finds this. The first land is easy. Look before you jump. I didn\'t.', 'She is nice. She is really nice. That is what makes it so hard.',
  'The carpenter measured me twice. He said I had grown. I hadn\'t.', 'Don\'t sleep here. The beds have lids.',
  'I lost a game here. I lose it again every time I think about it.', 'If you hear steps behind you, don\'t run. I only want to see how far you get.',
  'I took her for a drive once. She laughed the whole way. She knew the road better than I did.', 'She puts a flower on every one of them. She thinks nobody sees it. That is why I can\'t hate her.',
  'In the city they take whatever you leave standing around. So leave nothing standing around.', 'I asked them about the empty square. They laughed. Then they stopped laughing.',
  'There is a room here where nobody asks you anything. I stayed for a long time. Some of me is still sitting there.', 'I looked into the white frame until somebody looked back. He was polite. He let me go first.',
  'Her head still talks. Sit down with her for a while. Nobody else does.', 'She asked me if it was worth it. I said yes. I have never lied to anybody else.',
  'They had a parade for me too. I waved. It took me three lands to understand what kind of parade it was.', 'If they play your song, don\'t sing along. That is how they find out that you are still in there.',
  'I threw my shoes away so that nobody could hear me come. If you find them, leave them there.', 'I lost my name down here. I took the first one I found. It is almost the same.',
  'I was a toy once. I think we all were. It was the best time of my life.', 'One horse is missing in her box. It isn\'t me. I tried.',
  'They clapped for me too. I turned around. All the seats were empty.', 'I counted the seats with a name on them. Thirty-eight. One of them is mine.',
  'I stopped my clock at the moment when I was still winning.', 'If you wait here long enough, you meet yourself. Don\'t play him. He knows all your moves.',
  'It is so quiet here that I can hear the board. It sounds like somebody putting pieces away.', 'Nobody told me what happens to the horse when the game is over. So I asked. I wish I hadn\'t.',
  'From up here you can see the next one waking up. I waved. He didn\'t see me.', 'The last step is the only one you can take in two directions.',
  'The square fits everybody. That is how you know it was made for nobody.', 'I didn\'t win. I didn\'t lose. I walked off the board, backwards, and looked at them the whole time. Now you.',
];
/** what the people next to the road say, from the second land on. a few of them, not all */
export const ODD = ['You again?', 'Didn\'t you leave already?', 'You walked past an hour ago. The other way.', 'Your eyes looked different yesterday.', 'Somebody is waiting behind you. No, don\'t look.', 'I liked the last one better.', 'You always stop right here.', 'Shh. He can hear us.', 'How many of you are there?', 'Nobody comes back from there. But you do.'];
/** sc: scenes seen to the end, lt: letters, pos: where somebody left in the middle of a scene */
const K = (k, c) => `${k}_${landOf(c).id}`, L2 = k => `${landOf(k >> 1).id}${k & 1}`; /* by the name of the land, so new lands can come in between */
const S = () => {
  const r = state.road, T = (r.tl = r.tl || { sc: {}, lt: {}, v: 4 }); if (T.v === 4) return T;
  // the road had six lands before. what was seen and found there stays with those lands
  const WAS = ['meadow', 'city', 'storm', 'concert', 'snow', 'castle'], c = r.ch.length - 1, sc = {}, lt = {}, here = LANDS.slice(0, c + 1).map(l => l.id); for (const k of Object.keys(T.sc)) { const n = WAS[+k.slice(1)]; if (here.includes(n) && !(T.v !== 2 && +k.slice(1) === c)) sc[`${k[0]}_${n}`] = 1; } for (const k of Object.keys(T.lt)) if (WAS[k >> 1]) lt[`${WAS[k >> 1]}${k & 1}`] = T.lt[k];
  T.sc = sc; T.lt = lt; T.v = 4; delete T.pos; if (c > 1 && !sc.i_village) T.pos = ['i_village', 0]; /* the village is new, and they are already past it */ return T;
};
/** every face of a scene, before the first word. not longer than a few seconds */
const faces = (lines, guard) => Promise.race([Promise.all([...new Set(lines.filter(l => l[0] !== 'n').map(([w, m]) => (w === 'h' ? pic('honse', m || 'neutral') : w === 'b' ? `img/bots/${guard}_${m || 'neutral'}.webp` : (coachImg(co(), m || 'neutral').match(/src="([^"]+)/) || [])[1])))].filter(Boolean).map(u => { const i = new Image(); i.src = u; return i.decode().catch(() => 0); })), new Promise(r => setTimeout(r, 4500))]);
/** plays one scene to its end, or from where somebody left. it only counts when it was seen or skipped */
async function once(root, c, key, lines, guard, head) {
  const T = S(), from = T.pos && T.pos[0] === key ? Math.min(T.pos[1], lines.length - 1) : 0; await faces(lines, guard); if (!root.isConnected || document.querySelector('.sc9')) return false; await scene({ root }, { who: guard, t: head, bg: side(c), land: landOf(c).id, on: i => { T.pos = [key, from + i]; save(); } }, lines.slice(from), head); if (!root.isConnected) return new Promise(() => {}); T.sc[key] = 1; delete T.pos; save(); return true;
}
export const letters = () => (state.road ? Object.keys(S().lt).length : 0), hasLetter = k => !!(state.road && S().lt[L2(k)]), ending = () => (state.road && S().end) || '';
const play = (root, c, lines, guard, head) => scene({ root }, { who: guard, t: head, bg: side(c), land: landOf(c).id }, lines, head);
/** a scene that somebody left in the middle: [which kind, which land] */
export const left = () => { const p = state.road && S().pos; return p ? [p[0][0], LANDS.findIndex(l => l.id === p[0].slice(2))] : null; };
/** the scene at the start of a land, once. gives back whether something was played */
export async function arrive(root, c, guard) { if (!storyOn() || !ACTS[c] || S().sc[K('i', c)]) return false; return once(root, c, K('i', c), ACTS[c].in, guard, `Act ${c + 1}. ${landOf(c).t}`); }
/** at the second chest of a land */
export async function middle(root, c, guard) { if (!storyOn() || !ACTS[c] || S().sc[K('m', c)]) return false; return once(root, c, K('m', c), ACTS[c].mid, guard, landOf(c).t); }
/** the scene at an open gate, once. the last one asks a question */
export async function passed(root, c, guard) {
  if (!storyOn() || !ACTS[c] || S().sc[K('o', c)]) return false; if (!await once(root, c, K('o', c), ACTS[c].out, guard, landOf(c).t)) return false; if (c < ACTS.length - 1) return true;
  const k = await new Promise(r => { const d = sheet(`<h2 class="h">What do you do?</h2><div class="mnu">${Object.entries(END).filter(([k]) => k !== 'show' || letters() === LETTERS.length).map(([k, [t, i]]) => `<button data-e="${k}">${icon(i)}<span><b>${t}</b></span></button>`).join('')}</div>`, { onClose: () => r('') }); d.root.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) { r(b.dataset.e); d.close(); } }); });
  if (!k) { delete S().sc[K('o', c)]; save(); return true; } S().end = k; (S().ends = S().ends || {})[k] = 1; save(); await play(root, c, END[k][2], guard, ''); return true;
}
const paper = (k, big) => `<div class="ltr${big ? ' big' : ''}" style="--r:${[-1.4, .9, -.6, 1.3][k % 4]}deg"><p>${esc(LETTERS[k])}</p><b>E.</b></div>`;
/** a chest opens: a letter flies out */
export function open(k, from, then = () => {}) {
  S().lt[L2(k)] = Date.now(); save(); snd('star'); const d = sheet(`<h2 class="h">A letter</h2>${paper(k, 1)}<p class="note">${letters()} of ${LETTERS.length} letters</p><button class="b p wide" data-do="ok">Keep it</button>`, { cls: 'ltrs', onClose: then }), p = $('.ltr', d.root); if (!calm()) p.animate([{ transform: 'translateY(60px) rotate(-14deg) scale(.5)', opacity: 0 }, { transform: 'translateY(-8px) rotate(2deg) scale(1.03)', opacity: 1, offset: .7 }, { transform: 'rotate(var(--r))', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.9,.3,1)' }); clicks(d.root, { ok: () => d.close() });
}
/** all letters found so far, and the scenes once more */
export function album(root, guards) {
  const n = letters(), T = S(), d = sheet(`<h2 class="h">The letters</h2><p class="sub">${n ? `${n} of ${LETTERS.length}. They lie in the chests next to the road.` : 'They lie in the chests next to the road. Walk on, and you find the first one.'}</p><div class="lta">${LETTERS.map((_, k) => (T.lt[L2(k)] ? paper(k) : `<div class="ltr no">${icon('mail')}</div>`)).join('')}</div>${T.ends || Object.keys(T.sc).length ? `${T.ends ? `<p class="note">${Object.keys(T.ends).length} of 3 endings</p>` : ''}<h3 class="h3">Once more</h3><div class="rows">${ACTS.map((a, c) => (T.sc[K('i', c)] || c < state.road.ch.length - 1 ? `<button class="lstg" data-do="sc" data-x="${c}">${icon('clapperboard')}<span><b>Act ${c + 1}. ${landOf(c).t}</b></span>${icon('play')}</button>` : '')).join('')}</div>` : ''}`, { cls: 'wide' });
  clicks(d.root, { sc: async c => { d.close(); c = +c; await play(root, c, ACTS[c].in, guards[c], `Act ${c + 1}. ${landOf(c).t}`); if (T.sc[K('m', c)]) await play(root, c, ACTS[c].mid, guards[c], landOf(c).t); if (T.sc[K('o', c)]) await play(root, c, ACTS[c].out, guards[c], landOf(c).t); if (c === ACTS.length - 1 && T.end) await play(root, c, END[T.end][2], guards[c], ''); } });
}
