// Some days are special, and somebody small lives in here. Nothing in this file is ever explained anywhere.
import { has } from './lock.js';
import { $, el, calm, icon, toast } from './ui.js';
import { state, save, day } from './store.js';
import { burst, fxOn } from './fx.js';
import { play as snd } from './sound.js';

const now = () => (window.__day ? new Date(window.__day) : new Date()), md = (d = now()) => (d.getMonth() + 1) * 100 + d.getDate();
export const special = () => { const k = md(), h = now().getHours(); return k === 1231 || k === 101 ? 'year' : (k === 309 || k === 831) && has('k') ? 'miku' : k === 401 ? 'fool' : k === 1031 ? 'pumpkin' : k >= 1224 && k <= 1226 ? 'xmas' : k === 214 ? 'heart' : k === 720 ? 'chess' : h >= 1 && h < 5 ? 'late' : ''; };
/** what is said on that day, once a day */
export const dayLine = () => ({ year: md() === 101 ? 'Happy new year! New year, new brilliant moves!' : 'Last day of the year! One more win before midnight?', miku: 'Today is a very special day. I wonder why.', fool: 'Did you know that pawns can move backwards today? No, they can\'t.', pumpkin: 'Somebody is giggling in the tower tonight.', xmas: 'There is a present under the board. It is a free pawn.', heart: 'The king and the queen have a date today. Protect them both.', chess: 'Today is International Chess Day!', late: '' }[special()] || '');
let tm = 0, bugT = 0;
export function daysOn(host) {
  clearInterval(tm); clearTimeout(bugT); const s = $('.hsc', host), k = special(); if (!s) return; if (k && !calm()) s.dataset.day = k; const t = dayLine(); if (t && state.dayS !== day()) { state.dayS = day(); save(); setTimeout(() => { if (s.isConnected && !document.querySelector('.scrim,.scene,#boot')) toast(t); }, 2600); }
  if (k === 'year' && fxOn()) { const go = () => { if (!s.isConnected || document.hidden) return; const r = s.getBoundingClientRect(); if (r.bottom < 120) return; const x = r.left + 30 + Math.random() * (r.width - 60), y = r.top + 40 + Math.random() * 110, C = [['#ffd35a', '#fff3c0', '#ff9d6b'], ['#ff5fa8', '#ffc2de', '#ffffff'], ['#39f0e2', '#c8fff6', '#8fa2ff']][Math.floor(Math.random() * 3)]; burst(x, y, C, 34, { kind: 'star', v: 5.4, z: 9, g: .035, d: 1.25 }); }; if (state.dayF !== day()) { state.dayF = day(); save(); [700, 1300, 2100].forEach(t => setTimeout(go, t)); } }
  if (Math.random() < (state.bugs || 0 ? .1 : .16)) bugT = setTimeout(() => bug(host), 5000 + Math.random() * 9000);
}
/** very small, and it only walks past */
function bug(host) {
  if (!host.isConnected || !$('.hpk', host) || calm() || document.hidden) return; const r = $('.hpk', host), b = el('<button class="bug1" aria-label="Somebody small" tabindex="-1"><svg viewBox="0 0 40 26"><g fill="#17171c" stroke="#e9e6f2" stroke-width="1.300" stroke-linejoin="round"><path d="M7 20c0-9 6-14 14-14s12 6 12 14z"/><path d="M20 6v14" fill="none"/><circle cx="33" cy="15" r="5"/><path d="M35 10c1-3 3-4 5-4M31 10c0-3 1-5 3-6" fill="none"/></g><circle cx="35" cy="14" r="1.200" fill="#e9e6f2"/><g class="lg" stroke="#e9e6f2" stroke-width="1.500" stroke-linecap="round"><path d="M12 20l-2 4M19 20l0 4M27 20l2 4"/></g></svg></button>'); r.append(b); const W = r.clientWidth + 60, a = b.animate([{ transform: 'translateX(-50px)' }, { transform: `translateX(${W * .42}px)`, offset: .42 }, { transform: `translateX(${W * .42}px)`, offset: .55 }, { transform: `translateX(${W}px)` }], { duration: 11000, easing: 'linear' }); a.onfinish = () => b.remove();
  b.onclick = e => { e.stopPropagation(); if (b.dataset.f) return; b.dataset.f = 1; a.pause(); snd('squeak'); state.bugs = (state.bugs || 0) + 1; save(); b.firstChild.animate([{ transform: 'none' }, { transform: 'translateY(-16px) rotate(180deg)', offset: .5 }, { transform: 'translateY(2px) rotate(180deg)' }], { duration: 420, fill: 'forwards' }); setTimeout(() => { b.firstChild.animate([{ transform: 'translateY(2px) rotate(180deg)' }, { transform: 'translateY(-9px) rotate(330deg)', offset: .6 }, { transform: 'rotate(360deg)' }], { duration: 500, fill: 'forwards' }); setTimeout(() => { a.playbackRate = 3.4; a.play(); }, 520); if (state.bugs === 5) { const t = el(`<span class="bug2">${icon('key-round')}NAIL</span>`); r.append(t); setTimeout(() => t.remove(), 6000); } }, 1500); };
}
