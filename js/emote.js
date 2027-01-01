// Say something without a word: five faces of Honse, and everybody in the tower answers in their own way.
import { $, el, esc } from './ui.js';
import { pic } from './cast.js';
import { play as snd } from './sound.js';

/** [what it means, the face] */
export const EMO9 = [['Nice one', 'happy'], ['Oops', 'shock'], ['Hmm', 'think'], ['Hello?', 'sleep'], ['Ha!', 'cool']];
/** one answer for each of the five */
const A = {
  pip: ['Was it? I just moved one!', 'I do that all the time!', 'Me too. What are we thinking about?', 'I\'m here! I was looking at the horse.', 'What? What did I do?'],
  sam: ['It\'s called talent.', 'Free checkmate? Thanks.', 'You should worry about your king.', 'Three more moves. Be patient.', 'You won\'t laugh in two moves.'],
  dot: ['Thank you! Yours, too.', 'Happens. Go on.', 'Yes, this one is hard.', 'Sorry, sorry, I\'m thinking.', 'Okay, that was funny.'],
  basil: ['Was that me? Lovely.', 'No problem. No problems at all here.', 'Don\'t think so much. Look, a beach.', 'I was asleep. Whose move is it?', 'Ha! Yes. What are we laughing about?'],
  gus: ['More. Give me more.', 'Are you going to eat that?', 'While you think, I\'ll just take this.', 'My mouth was full.', 'I\'m still hungry.'],
  neigh: ['No.', 'No.', 'No.', 'No.', 'No. Well. No.'],
  nettie: ['He jumps by himself. I only hold on.', 'Oh, and there are two of them standing there!', 'Two at once. Look for two at once.', 'I\'m counting hooves.', 'You haven\'t seen where he lands.'],
  rook: ['CLIP THAT!', 'Chat, did you see this? Chat!', 'He is cooking. Let him cook.', 'I was reading chat. What happened?', 'Okay, okay, that one was clean.'],
  boris: ['Solid.', 'The wall is still standing. Mine.', 'Take your time. I do.', 'I am not slow. I am careful.', 'Walls don\'t laugh.'],
  hush: ['…', 'Ssh.', 'I know what you are looking at.', 'I was here the whole time.', 'Not so loud.'],
  vera: ['I know.', 'Your king looks lonely.', 'Think faster. I\'m coming.', 'I was sharpening something.', 'Laugh now.'],
  cond: ['Once more, from the top. With feeling.', 'That was the wrong note.', 'A rest. Also music.', 'I am waiting for the violins.', 'Laughter is not in the score.'],
  otto: ['You are very kind.', 'Please, take your time. We have all evening.', 'A good question.', 'Forgive me. I was admiring your pawns.', 'Ah, youth.'],
  sable: ['It was the only move.', 'I saw.', 'You won\'t find anything.', 'I had decided. I was waiting for you to notice.', 'That is the last time.'],
  nobody: ['Nobody thanks you.', 'Nobody saw it.', 'Nobody knows.', 'Nobody is here.', 'Nobody is laughing.'],
  mort: ['You noticed. Good.', 'A pity. It had promise.', 'Think. You won\'t like the answer.', 'I have all the time there is.', 'I remember my last laugh, too.'],
  nova: ['One step. Then one more.', 'You can still walk from there.', 'Look how far it is. Isn\'t it beautiful?', 'I was looking at the other side.', 'Yes! Now keep going!'],
  kevin: ['I planned that. Write down that I planned that.', 'In my time we said sorry.', 'I also think. Every day. Almost.', 'I wasn\'t asleep.', 'Who is laughing? At whom? At me?'],
  rv: ['You would have played it, too.', 'I have seen you do that before. Twice.', 'You always stop right here.', 'I was waiting for you to get bored. You always do.', 'That is how I laugh.'],
  fish: ['+0.31', '−4.72', 'Depth 44. Nothing.', 'Time used: 0.02 s.', 'Humour not found.'],
  miku: ['Hehe! Thank you!', 'Oopsie! I\'ll pretend I didn\'t see it.', 'Hmmmm. Me too. Hmmmm.', 'I was singing!', 'Hahaha! Wait, why?'],
};
const ANY = ['Thanks.', 'It happens.', 'Yes. Hmm.', 'Still here.', 'Very funny.'];
export const answer = (b, i) => (b.says9 && b.says9[i]) || (A[b.id] || (b.pic === 'miku' ? A.miku : ANY))[i];
/** the five faces next to where somebody tapped. at: a box on the screen. say(i): what happens then */
export function emotes(at, say) {
  const old = $('.emo9'); if (old) return old.remove(); const d = el(`<div class="emo9" role="menu">${EMO9.map(([t, f], i) => `<button data-i="${i}" role="menuitem"><img src="${pic('honse', f)}" alt=""><b>${esc(t)}</b></button>`).join('')}</div>`); document.body.append(d); const w = d.offsetWidth; d.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, at.left))}px`; d.style.top = `${at.top > innerHeight / 2 ? at.top - d.offsetHeight - 8 : at.bottom + 8}px`; snd('tab');
  const off = e => { if (e && d.contains(e.target)) return; d.remove(); removeEventListener('pointerdown', off, true); }; setTimeout(() => addEventListener('pointerdown', off, true), 30); d.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { off(); say(+b.dataset.i); } });
}
/** Honse's face rises over the board for a moment */
export function pop(host, i) { const e = el(`<div class="emp9"><img src="${pic('honse', EMO9[i][1])}" alt=""><b>${esc(EMO9[i][0])}</b></div>`); host.append(e); snd('pop'); setTimeout(() => e.classList.add('out'), 1500); setTimeout(() => e.remove(), 1900); }
