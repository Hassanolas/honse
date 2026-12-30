// The cast. Miku coaches (and has a secret), Honse is you, King Kevin worries.
import { FRIENDS } from './build.js';
import { state } from './store.js';

export const CAST = { miku: { name: 'Miku', col: '#1a9c92' }, honse: { name: 'Honse', col: '#2b5f86' }, kevin: { name: 'King Kevin', col: '#8a2433' } };
// every feeling the app knows, and the picture each of them has for it
const AS = {
  miku: { neutral: 'neutral', happy: 'happy', talk: 'neutral', point: 'point', think: 'think', shock: 'shock', scream: 'shock', facepalm: 'angry', sad: 'sad', cry: 'sad', sus: 'think', angry: 'angry', hype: 'hype', mind: 'hype', thumb: 'proud', oops: 'shock', wow: 'hype', snap: 'snap' },
  kevin: { neutral: 'neutral', happy: 'happy', talk: 'neutral', point: 'neutral', think: 'neutral', shock: 'panic', scream: 'panic', facepalm: 'sad', sad: 'sad', cry: 'sad', sus: 'neutral', angry: 'panic', hype: 'happy', mind: 'happy', thumb: 'happy', oops: 'panic', wow: 'happy', snap: 'sad' },
  honse: { neutral: 'cool', happy: 'happy', talk: 'cool', point: 'think', think: 'think', shock: 'shock', scream: 'scream', facepalm: 'sad', sad: 'sad', cry: 'sad', sus: 'think', angry: 'angry', hype: 'hype', mind: 'hype', thumb: 'happy', oops: 'shock', wow: 'hype', snap: 'shock', sleep: 'sleep', mad: 'angry', calm: 'cool', drama: 'sad' },
};
/** on the top floor she looks different */
const BOSS = { happy: 'b_happy', hype: 'b_happy', proud: 'b_neutral', point: 'b_happy', shock: 'b_sad', sad: 'b_sad', angry: 'b_sad' };
const boss = () => typeof document !== 'undefined' && !!document.body.dataset.boss;
export const moodOf = (who, m) => { const k = (AS[who] && AS[who][m]) || m; return who === 'miku' && boss() && !/^b_/.test(k) ? BOSS[k] || 'b_neutral' : k; };
/** faces that also have a second mouth, so she really talks */
const TALKS = new Set(['neutral', 'happy', 'point', 'think', 'shock', 'sad', 'angry', 'snap', 'b_neutral', 'b_happy']);
export const talks = k => TALKS.has(k);

// ---------- Honse grows with the best level you ever had
const need = i => (state.base || 364) + [0, 56, 186, 336, 536][i];
/** is the level known? somebody new has none yet */
export const known = () => !FRIENDS || !!state.base;
export const STAGES = [
  { at: 0, name: 'Young Honse', line: 'Fast, proud and a little reckless.' },
  { get at() { return need(1); }, name: 'Wild Honse', line: 'The mane is long now. People turn around.' },
  { get at() { return need(2); }, name: 'War Honse', line: 'Black steel on his chest. He means it.' },
  { get at() { return need(3); }, name: 'Storm Honse', line: 'Full armour, and the lines light up when it gets serious.' },
  { get at() { return need(4); }, name: 'Legendary Honse', line: 'Nobody laughs at his name any more.' },
];
export const peak = () => Math.max(state.peak || 0, state.elo);
/** how full the bar to the next Honse is, in percent, and the next one */
export const growth = () => { const g = stage(), nx = STAGES[g + 1], from = g || !FRIENDS ? STAGES[g].at : state.from0 ? 0 : state.base || state.elo; return { nx, pc: nx ? Math.round(Math.max(5, Math.min(100, 100 * (peak() - from) / (nx.at - from)))) : 100 }; };
export const stage = () => { const p = peak(); let i = 0; STAGES.forEach((s, k) => { if (p >= s.at) i = k; }); return i; };

/** path of a picture. who: one of CAST, m: a feeling, st: Honse's age */
export const pic = (who, m, st) => (who === 'honse' ? `img/honse/${st ?? stage()}_${moodOf('honse', m)}.webp` : `img/cast/${who}_${moodOf(who, m)}.webp`);
/** a line King Kevin shouts in after her words */
export const shout = (who, mood, text) => (text ? `<span class="aside kv"><img src="${pic(who, mood)}" alt=""><span>${text}</span></span>` : '');

// ---------- what Honse says in his own little bubble
const H = {
  start: ['Let\'s ride.', 'I was born for this.', 'Finally.', 'Stay close.'],
  good: ['Good. Keep going.', 'I like where this is going.', 'Smooth.', 'Clean.', 'Again. Just like that.'],
  top: ['Now THAT was a move.', 'They will write songs about this.', 'Did you see that?', 'Yes. YES.'],
  bad: ['Hm. That hurt a little.', 'We have been through worse.', 'Breathe. Look again.', 'Nobody saw that. I saw that.'],
  blunder: ['That one hurt.', 'I am still standing.', 'Not our best moment.', 'Remember this one.'],
  meLost: ['That was ME.', 'Not the horse!', 'I felt that.'],
  meMove: ['My turn. Watch this.', 'Over the wall.', 'Nobody jumps like me.'],
  gift: ['There. Did you see it?', 'They blinked.', 'Take it.'], snap: ['She is not smiling.', 'Uh oh.', 'I would listen to her.'],
  win: ['Told you.', 'We earned this one.', 'Next.'], lose: ['We get up again.', 'Next time.', 'I am not done.'], draw: ['Nobody fell. Fine.'],
  poke: ['Yes?', 'Careful with the mane.', 'Neigh.', 'We could be playing right now.'],
};
let used = [];
export const honseLine = k => { const l = H[k] || []; if (!l.length) return ''; const o = l.filter(x => !used.includes(x)), x = (o.length ? o : l)[Math.floor(Math.random() * (o.length || l.length))]; used.push(x); if (used.length > 16) used.shift(); return x; };

// ---------- Miku's first hint. Sounds like a guess, comes straight from the engine. Every line must stay true for its kind of move.
const IDEA = {
  mate: 'Their king looks SO stuck! I think you can end the game!', mateN: 'Their king is getting tired! Look at every check you can give!',
  free: 'One of their pieces is all alone! Nobody protects it. You could just take it!', pinnedDef: 'One of theirs has a bodyguard, but the bodyguard can\'t move! Hehe. Bad bodyguard!',
  up: 'You can swap a small one for a BIG one! That is how shopping should work!', count: 'I counted on my fingers! On one square there are more of yours than of theirs!',
  fork: 'One of your pieces can attack TWO things at the same time!', skewer: 'Two of theirs stand in one line, like dango on a stick!', pin: 'You can glue one of theirs to the spot!',
  disc: 'If somebody steps aside, the one behind can see EVERYTHING!', removeDef: 'One of theirs is only safe because of its friend. What if the friend was gone?', trap: 'One of theirs has nowhere to go! Poor thing. Anyway, get it!',
  stopMate: 'Your king is about to get checkmated! Stop that first, please!', stopTactic: 'They are planning something sneaky! Stop it before it happens!',
  saveMove: 'Somebody of yours is getting bullied! Can they walk away?', saveGuard: 'Somebody of yours is getting bullied! They need a friend next to them!', saveTake: 'Somebody of yours is getting bullied! You can take the bully!', saveBlock: 'Somebody of yours is getting bullied! Stand in the way!',
  castle: 'Your king wants to go to his little house! With the walls!', develop: 'Somebody is still asleep in the back row! Wake up, sleepyhead!', centre: 'The middle is the best place! That is where the stage is!', recapture: 'They took one of yours! Take it back! Fair is fair!',
  promo: 'The little one is almost there! Go go go!', passed: 'One of your pawns has a free road! Maybe it wants to go for a walk?', mateThreat: 'You can make a really scary face at their king!', openfile: 'Rooks love long hallways! There is one right there!',
  kingact: 'Not many pieces left! Your king can come out and play now!', opposition: 'The kings are having a staring contest! Think about where yours should stand!',
};
export const mikuIdea = k => IDEA[k] || 'Somebody in your team is bored! Give the laziest one a job!';

// ---------- after their move, when nothing is in danger: what could you do now? Taken from the engine's best line, said without the move
const NEXT = {
  develop: ['Idea: bring out a new piece.', 'Idea: wake up a piece that still sleeps at home.'], castle: ['Idea: your king could castle now.', 'Idea: put your king to safety.'], centre: ['Idea: take some space in the middle.'], openfile: ['Idea: a rook loves a road without pawns.'], seventh: ['Idea: send a rook deep into their camp.'],
  kingact: ['Idea: walk with your king. Now he is strong.', 'Idea: your king can help now.'], opposition: ['Idea: look where your king should stand.'], passed: ['Idea: push the pawn that nobody can stop.'], tradeUp: ['Idea: you have more pieces, so trade some.'], luft: ['Idea: give your king some air.'], outpost: ['Idea: find a strong home for your knight.'],
  kingatt: ['Idea: bring more pieces close to their king.'], active: ['Idea: which of your pieces does the least? Move that one.'], attack: ['Idea: attack something, then they have to run.'],
}, LOOK = ['free', 'pinnedDef', 'up', 'count', 'fork', 'skewer', 'disc', 'removeDef', 'trap', 'wins', 'sac', 'promo', 'mate', 'mateN'];
let lastIdea = [];
export const nextIdea = k => { if (LOOK.includes(k)) return Math.random() < .6 ? 'Psst! There is something here. Look at every check and every capture!' : ''; const l = NEXT[k]; if (!l || (lastIdea.slice(-2).includes(k) && Math.random() < .7)) return ''; lastIdea.push(k); return l[Math.floor(Math.random() * l.length)]; };
export const IDEAS = [...Object.values(NEXT).flat(), 'Psst! There is something here. Look at every check and every capture!'];

// ---------- the king
const K = {
  check: ['AAAH! CHECK! Do something!', 'They are looking at me! WHY are they looking at me?!', 'Check! CHECK! I can only move ONE square!', 'Not the crown! NOT THE CROWN!'], castle: ['Oh thank goodness. A wall.', 'Finally. My slippers, please.', 'Nobody disturb me, please.'],
  end: ['Everybody is gone? Then I have to go out myself? With MY knees?', 'The endgame. My time to shine. Slowly.'], mated: ['Well. I was in the middle of a nap.'],
};
export const kevinLine = k => K[k][Math.floor(Math.random() * K[k].length)];
