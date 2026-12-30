// Every set moves, lands and disappears in its own way. Small on purpose: this happens on every single move.
import { state } from './store.js';
import { SETS, styleOf } from './sets.js';
import { calm } from './ui.js';
import { burst, ring, fxOn, streak, fxMany } from './fx.js';

/** which way this set behaves. a style can be stronger than the set: pixels stay pixels */
export function kind() { const s = state.set, S = SETS[s.pieces] || SETS.p3, st = styleOf(s.pieces in SETS ? s.pieces : 'p3', s.psty); return { pix: 'pix', gold: 'gold', glass: 'glass', ink: 'ink' }[st] || S.fx || 'neon'; }
/** the sound pack that belongs to it */
export const packOf = () => ({ pix: 'retro', gold: 'metal', glass: 'glass', ink: 'soft', sea: 'water', bug: 'soft', toy: 'wood', gry: 'stone', pap: 'soft', neon: 'wood' }[kind()]);
const GAIT = { sea: 'swim', bug: 'hop', toy: 'wobble', gry: 'stutter', pap: 'swing', pix: 'steps', gold: 'slide', glass: 'slide', ink: 'slide', neon: 'slide' };
export const gait = () => { const g = state.set.mvst || 'auto'; return g === 'auto' ? GAIT[kind()] : g; };

const EASE = 'cubic-bezier(.3,.9,.4,1)';
/** how a piece walks. p: the element, ms: how long the way takes */
export function walk(p, ms) {
  if (calm()) return; const g = gait(), o = { duration: ms, easing: 'ease-out' };
  if (g === 'hop') p.animate([{ translate: '0 0', scale: '1 1' }, { translate: '0 -30%', scale: '1.05 1.07', offset: .42 }, { translate: '0 0', scale: '1.1 .88', offset: .82 }, { translate: '0 0', scale: '1 1' }], { ...o, duration: ms + 70 });
  else if (g === 'swim') p.animate([{ rotate: '0deg' }, { rotate: '-7deg', offset: .25 }, { rotate: '6deg', offset: .55 }, { rotate: '-3deg', offset: .8 }, { rotate: '0deg' }], { ...o, duration: ms + 120 });
  else if (g === 'wobble') p.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '9deg', translate: '0 -9%', offset: .3 }, { rotate: '-8deg', translate: '0 0', offset: .6 }, { rotate: '5deg', offset: .8 }, { rotate: '0deg', translate: '0 0' }], { ...o, duration: ms + 170 });
  else if (g === 'swing') p.animate([{ rotate: '0deg', translate: '0 0' }, { rotate: '0deg', translate: '0 -22%', offset: .22 }, { rotate: '-13deg', translate: '0 -20%', offset: .5 }, { rotate: '9deg', translate: '0 -4%', offset: .74 }, { rotate: '-4deg', translate: '0 0', offset: .9 }, { rotate: '0deg', translate: '0 0' }], { ...o, duration: ms + 260 });
  else if (g === 'stutter') p.animate([{ translate: '0 0', opacity: 1 }, { translate: '7% -3%', opacity: .35, offset: .3 }, { translate: '-6% 2%', opacity: 1, offset: .31 }, { translate: '4% 0', opacity: .6, offset: .62 }, { translate: '0 0', opacity: 1, offset: .63 }, { translate: '0 0', opacity: 1 }], { duration: ms, easing: 'steps(6)' });
}
/** touching down */
export function land(x, y, w, from) {
  if (!fxMany() || calm()) return; const k = kind();
  if (k === 'sea') { ring(x, y + w * .22, '#ffffffaa', w * .5, 2, .5); setTimeout(() => ring(x, y + w * .22, '#8fe6f0aa', w * .72, 2, .55), 90); } else if (k === 'bug') burst(x, y + w * .3, ['#9fcf6a', '#6fa84e', '#c9b36a'], 4, { v: w / 30, z: w / 9, kind: 'leaf', g: .05, d: .7 }); else if (k === 'toy') burst(x, y + w * .34, ['#fff6e8', '#e6cdb8'], 5, { v: w / 34, z: w / 12, g: .02, d: .45 }); else if (k === 'pap') burst(x, y + w * .34, ['#f4f2ec', '#8b8b92'], 3, { v: w / 34, z: w / 12, kind: 'rect', g: .05, d: .5 }); else if (k === 'gry') burst(x, y + w * .36, ['#8b8c90', '#55565b'], 4, { v: w / 30, z: w / 13, kind: 'tri', g: .2, d: .4 });
  else if (k === 'gold') burst(x + w * .16, y - w * .2, ['#fff6cf', '#ffe08a'], 2, { v: .6, z: w / 9, kind: 'star', g: 0, d: .5 }); else if (k === 'glass') burst(x, y - w * .1, ['#ffffff', '#cdeefa'], 2, { v: .8, z: w / 10, kind: 'star', g: 0, d: .45 }); else if (k === 'pix') burst(x, y + w * .34, ['#ffffff', '#c8c8c8'], 5, { v: w / 30, z: w / 9, kind: 'px', g: 0, d: .32 }); else if (k === 'ink') burst(x, y + w * .3, ['#1b1a1f'], 4, { v: w / 26, z: w / 11, g: .14, d: .38 }); else if (from) streak(from[0], from[1], x, y, state.set.look === 'miku' ? '#39c5bb' : '#ffd97a', w * .11);
}
/** a taken piece leaves the board. d: its element, side: w or b */
export function gone(d, x, y, w, side) {
  const k = kind(), end = ms => setTimeout(() => d.remove(), ms), on = fxOn() && !calm(); d.style.zIndex = 5; if (!on) { d.classList.add('gone'); return end(calm() ? 0 : 200); } const lt = side === 'w', go = (f, ms, easing = 'ease-in') => { d.animate(f, { duration: ms, easing, fill: 'forwards' }); end(ms); };
  if (k === 'sea') { go([{ translate: '0 0', opacity: 1 }, { translate: '0 -55%', rotate: '14deg', opacity: 0 }], 460, 'ease-out'); burst(x, y, ['#ffffff', '#bff2f7', '#7fdbe8'], 13, { v: w / 20, z: w / 7, kind: 'bub', g: -.07, d: .85 }); ring(x, y + w * .2, '#bff2f7', w, 4, .5); }
  else if (k === 'bug') { go([{ translate: '0 0', scale: 1, opacity: 1 }, { translate: '30% -120%', scale: .35, rotate: '40deg', opacity: 0 }], 480, 'cubic-bezier(.4,0,.9,.6)'); burst(x, y, lt ? ['#f0e4c4', '#58a874', '#d2bd8c'] : ['#64497e', '#e58c3e', '#46325a'], 12, { v: w / 17, z: w / 7, kind: 'leaf', g: .06, d: .8 }); }
  else if (k === 'toy') { go([{ rotate: '0deg', translate: '0 0', opacity: 1 }, { rotate: '-96deg', translate: '-12% 22%', opacity: 1, offset: .45 }, { rotate: '-84deg', translate: '-14% 12%', opacity: 1, offset: .62 }, { rotate: '-90deg', translate: '-14% 20%', opacity: 1, offset: .78 }, { rotate: '-90deg', translate: '-14% 20%', opacity: 0 }], 620, 'linear'); burst(x, y, ['#fffaf0', '#f0ddc8', '#e8b4b8'], 14, { v: w / 19, z: w / 7, g: .05, d: .8 }); }
  else if (k === 'pap') { const t = document.createElement('i'); t.className = 'thr'; d.append(t); if (t.animate) { t.animate([{ height: '150%', opacity: 1 }, { height: '150%', opacity: 1, offset: .3 }, { height: '0%', opacity: 0 }], { duration: 420, fill: 'forwards', easing: 'ease-in' }); } go([{ translate: '0 0', rotate: '0deg', opacity: 1 }, { translate: '0 -10%', rotate: '3deg', opacity: 1, offset: .22 }, { translate: '9% 60%', rotate: '46deg', opacity: 1, offset: .62 }, { translate: '-6% 118%', rotate: '118deg', opacity: 0 }], 620, 'cubic-bezier(.5,.05,.8,.6)'); burst(x, y - w * .4, ['#d3202a', '#f4f2ec'], 7, { v: w / 24, z: w / 10, kind: 'rect', g: .1, d: .7 }); }
  else if (k === 'gry') { go([{ clipPath: 'inset(0 0 0 0)', translate: '0 0', opacity: 1 }, { clipPath: 'inset(0 0 48% 0)', translate: '9% 0', opacity: 1, offset: .2 }, { clipPath: 'inset(40% 0 10% 0)', translate: '-11% 0', opacity: 1, offset: .4 }, { clipPath: 'inset(68% 0 0 0)', translate: '5% 0', opacity: 1, offset: .65 }, { clipPath: 'inset(100% 0 0 0)', translate: '0 0', opacity: 0 }], 380, 'steps(5)'); burst(x, y, lt ? ['#ececed', '#b4b6bb', '#c3122d'] : ['#202124', '#45474d', '#c3122d'], 15, { v: w / 13, z: w / 6, kind: 'tri', g: .32, d: .7 }); }
  else if (k === 'glass') { d.style.opacity = 0; end(30); burst(x, y, lt ? ['#ffffff', '#dff5ff', '#a9dcf2'] : ['#8f7fd0', '#4a3f74', '#d8d0ff'], 24, { v: w / 11, z: w / 5, kind: 'tri', g: .28, d: .8 }); } else if (k === 'gold') { go([{ scale: 1, opacity: 1 }, { scale: '.1 1.1', opacity: 1, offset: .5 }, { scale: '1 1.1', opacity: 1, offset: .75 }, { scale: '.05 .6', opacity: 0 }], 420, 'linear'); burst(x, y, lt ? ['#ffd35a', '#fff3c0', '#d99a2b'] : ['#dfe7f5', '#8f9bb0', '#ffffff'], 16, { v: w / 13, z: w / 7, kind: 'rect', g: .26, d: .9 }); }
  else if (k === 'pix') { go([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.25 }], 240, 'steps(3)'); burst(x, y, lt ? ['#ffffff', '#ffe08a', '#d8d8d8'] : ['#5a4a8a', '#ff5a7a', '#2a2540'], 18, { v: w / 13, z: w / 6, kind: 'px', g: 0, d: .5 }); } else if (k === 'ink') { go([{ opacity: 1, scale: 1 }, { opacity: 0, scale: '1.3 .4', translate: '0 30%' }], 230, 'ease-in'); burst(x, y, lt ? ['#1b1a1f', '#fbfaf5'] : ['#1b1a1f'], 20, { v: w / 12, z: w / 6, g: .2, d: .55 }); }
  else { d.classList.add('gone'); end(200); burst(x, y, lt ? ['#f3e4c8', '#cbb48a', '#fff7e6'] : ['#4b4356', '#2c2633', '#8a7f9c'], 14, { v: w / 13, z: w / 8 }); }
}
export { EASE };
