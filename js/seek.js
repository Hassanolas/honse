// How she teaches after a mistake. find: she only asks, and the player tries again until they have it. show: they see what goes wrong, and look for the better move. tell: she explains everything at once.
import { state, save } from './store.js';
import { icon, sheet } from './ui.js';
import { play as snd } from './sound.js';
import { talkOf } from './talklevel.js';
import { coachImg, co } from './cast.js';
import { EYES, eyeOn } from './lens.js';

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
/** one choice for all of it: [name, what it means, face, help in a match, after a mistake, how much is explained] */
export const WAYS = {
  quiet: ['Quiet', 'Shows it on the board and hardly talks', 'cool', 'play', 'show', 'little'],
  think: ['Thinks with you', 'Asks questions. You find it yourself', 'think', 'think', 'find', 'normal'],
  all: ['Explains everything', 'Every move, both sides, with the reasons', 'point', 'warn', 'tell', 'lots'],
  none: ['Nobody', 'Just you and the board. Mistakes come after the match', '', 'play', 'tell', 'silent'],
};
export const way = () => { const s = state.set; if (s.way === 'none') return 'none'; const t = talkOf().id; return Object.keys(WAYS).find(k => k !== 'none' && WAYS[k][3] === helps() && WAYS[k][4] === teach() && WAYS[k][5] === t) || ''; };
export const setWay = k => { const s = state.set, W = WAYS[k]; if (!W) return; if (k === 'none') s.way = 'none'; else delete s.way; for (const e of ['vsq', 'vat', 'vhg']) delete s[e]; s.mh = W[3]; s.teach = W[4]; s.tl = W[5]; save(); };
/** the three things that stay on the board by themselves */
export const eyeList = () => `<div class="eyl">${Object.entries(EYES).map(([k, [t, n]]) => `<div class="set-r"><div><b>${t}</b><div class="note">${n}</div></div><button class="sw" role="switch" aria-checked="${eyeOn(k)}" aria-label="${t}" data-do="eye" data-x="${k}"></button></div>`).join('')}</div>`;
export const setEye = k => { state.set[k] = eyeOn(k) ? 0 : 1; save(); };
export const wayList = () => `<div class="wy4">${Object.entries(WAYS).map(([k, [t, n, f]]) => `<button data-do="way" data-x="${k}" aria-pressed="${way() === k}"><span>${f ? coachImg(co(), f) : icon('circle-off')}</span><b>${t}</b><small>${n}</small></button>`).join('')}</div>`;
/** the choices, wherever they are shown */
const list = (O, d, now) => `<div class="tlv">${Object.entries(O).map(([k, [t, n, i]]) => `<button data-do="${d}" data-x="${k}" aria-pressed="${now === k}">${icon(i)}<span><b>${t}</b><small>${n}</small></span></button>`).join('')}</div>`;
export const teachList = () => list(TEACH, 'tch', teach()), helpList = () => list(HELP, 'mh', helps());
/** the same choice before the first match, and any time from the menu of a match. whoever wants more finds the single parts below */
export function askHelp(first = false) {
  return new Promise(done => { const w0 = way() || 'x', body = () => `<h2 class="h">How do you want to learn?</h2>${wayList()}<h3 class="h3">Always on the board</h3>${eyeList()}<details class="mo"><summary>${icon('sliders-horizontal')}Choose the parts yourself</summary><h3 class="h3">While you play</h3><div class="hl1">${helpList()}</div><h3 class="h3">When you make a mistake</h3><div class="hl2">${teachList()}</div></details><button class="b p wide" data-ok>${first ? 'Let\'s go!' : 'Done'}</button>`; if (first && !way()) setWay('think'); const d = sheet(body(), { cls: 'hlp', onClose: () => { setHelp(helps()); setTeach(teach()); done(w0 !== way()); } }); d.root.addEventListener('click', e => { if (e.target.closest('[data-ok]')) return d.close(); const b = e.target.closest('[data-do]'); if (!b) return; const k = b.dataset.do; if (k === 'way') setWay(b.dataset.x); else if (k === 'eye') setEye(b.dataset.x); else { delete state.set.way; if (k === 'mh') setHelp(b.dataset.x); else if (k === 'tch') setTeach(b.dataset.x); } for (const x of d.root.querySelectorAll('[data-do]')) if (x.dataset.do === 'eye') x.setAttribute('aria-checked', eyeOn(x.dataset.x)); else x.setAttribute('aria-pressed', x.dataset.do === 'way' ? way() === x.dataset.x : x.dataset.do === 'mh' ? helps() === x.dataset.x : teach() === x.dataset.x); snd('select'); }); });
}
