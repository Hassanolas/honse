// How she teaches after a mistake. find: she only asks, and the player tries again until they have it. show: they see what goes wrong, and look for the better move. tell: she explains everything at once.
import { state, save } from './store.js';
import { icon, sheet } from './ui.js';
import { play as snd } from './sound.js';

/** id: [name, what it means, symbol] */
export const TEACH = {
  find: ['Let me find it', 'On a blunder you see what goes wrong. What was better, you find yourself.', 'search'],
  show: ['Show me the danger', 'The same on every mistake, and a little help where to look.', 'eye'],
  tell: ['Tell me right away', 'What went wrong, and what was better.', 'message-circle'],
};
export const teach = () => (TEACH[state.set.teach] ? state.set.teach : 'find');
export const seeks = () => teach() !== 'tell';
export const setTeach = k => { state.set.teach = k; save(); };
export const SEEK = {
  okay: 'That move is not bad.', mate: 'That move is okay. But you had checkmate! Do you see it?', better: 'But there was something better. Do you see it?', cap: 'But there was something you could take. Do you see it?', chk: 'But there was a strong check. Do you see it?', best: 'There was something better. Do you see it?', this: 'This piece could do more. What do you see?',
  go: 'Your move again!', free: 'Try anything you like. I tell you if it works.', hint: 'Try anything you like. Or press Hint, and I help you a little.',
  no: ['Not that one either!', 'Still not it!', 'Close, but no!'], more: ['Look at every check, then at every capture.', 'What do they attack right now? And what can you take?', 'Take your time. Nobody is watching the clock.'], yes: ['There it is!', 'You found it yourself!', 'Yes! That one!'], told: ['Look here!', 'This is why:', 'So, what happened?'], red: 'The red arrow is what you played. Try something else!', was: 'What was better? Try it on the board!',
};
/** what she does while a match runs. play: no help at all, only talk. think: she asks. warn: she says what is in danger */
export const HELP = {
  play: ['Just play', 'She talks, jokes and reacts. No tips.', 'swords'],
  think: ['Make me think', 'She asks what their last move attacks.', 'brain'],
  warn: ['Warn me', 'She says what is in danger.', 'triangle-alert'],
};
export const helps = () => (HELP[state.set.mh] ? state.set.mh : 'play');
export const setHelp = k => { state.set.mh = k; save(); };
/** the choices, wherever they are shown */
const list = (O, d, now) => `<div class="tlv">${Object.entries(O).map(([k, [t, n, i]]) => `<button data-do="${d}" data-x="${k}" aria-pressed="${now === k}">${icon(i)}<span><b>${t}</b><small>${n}</small></span></button>`).join('')}</div>`;
export const teachList = () => list(TEACH, 'tch', teach()), helpList = () => list(HELP, 'mh', helps());
/** both questions in one place: before the first match, and any time from the menu of a match */
export function askHelp(first = false) {
  return new Promise(done => { const d = sheet(`<h2 class="h">${first ? 'How can I help?' : 'How she helps you'}</h2><h3 class="h3">While you play</h3><div class="hl1">${helpList()}</div><h3 class="h3">When you make a mistake</h3><div class="hl2">${teachList()}</div><button class="b p wide" data-ok>${first ? 'Let\'s go!' : 'Done'}</button>${first ? '<p class="note">You find this again in the menu of every match, and in Settings.</p>' : ''}`, { cls: 'hlp', onClose: () => { setHelp(helps()); setTeach(teach()); done(); } }); d.root.addEventListener('click', e => { if (e.target.closest('[data-ok]')) return d.close(); const b = e.target.closest('[data-do]'); if (!b) return; if (b.dataset.do === 'mh') setHelp(b.dataset.x); else setTeach(b.dataset.x); [...b.parentNode.children].forEach(x => x.setAttribute('aria-pressed', x === b)); snd('select'); }); });
}
