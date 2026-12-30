// Only in the app of its own: it goes to the home screen, and it works without the internet.
import { $, icon, sheet, toast } from './ui.js';

/** already opened from its own icon? */
export const alone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const apple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), tell = () => dispatchEvent(new CustomEvent('cc', { detail: { check: true } }));
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; tell(); }); addEventListener('appinstalled', () => { ask = null; toast('Honse has his own icon now'); tell(); });

/** 'ask': one tap is enough, 'hand': an iPhone or iPad, there it takes three taps, '': nothing to do here */
export const can = () => (alone() ? '' : ask ? 'ask' : apple() ? 'hand' : '');
export async function install() {
  if (ask) { const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => 0); tell(); return; }
  const safari = /Safari\//.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|Instagram|FBAN|FBAV|Line\/|Snapchat|TikTok/i.test(navigator.userAgent);
  sheet(`<h2 class="h">Honse on your home screen</h2><p class="sub">${safari ? 'Three taps, and he opens like any other app.' : 'Open this page in Safari first, then it takes three taps.'}</p><div class="steps"><div><span>Tap ${icon('share')} <b>Share</b> at the edge of the screen. On newer iPhones it hides behind the three dots.</span></div><div><span>Scroll down and tap <b>Add to Home Screen</b>.</span></div><div><span>Tap <b>Add</b>. Then open Honse with his own icon.</span></div></div><p class="note">${icon('info')} His own icon keeps its own progress. Already played here? Take it with you: Settings, Move my progress.</p>`);
}
globalThis.honseSite = { can, install, alone };

// ---------- without the internet. a new version waits until the page opens the next time
// (sw.js does the swap itself, before the page starts.) an app that stays open for days gets it when somebody comes back after a break and nothing is going on
try { sessionStorage.removeItem('turn'); } catch (e) { /* fine */ }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(reg => {
  if (!reg) return;
  setTimeout(() => { const w = navigator.serviceWorker.controller || reg.active; if (w) w.postMessage('more'); }, 9000); let away = 0; const calm = () => !['game', 'lesson', 'puzzle', 'drill', 'opening', 'review'].includes(document.body.dataset.view) && !document.querySelector('.scrim,.intro,.fsc');
  document.addEventListener('visibilitychange', () => { if (document.hidden) { away = Date.now(); return; } if (away && Date.now() - away > 18e5 && reg.waiting && calm()) location.reload(); else reg.update().catch(() => {}); });
}).catch(() => { /* it still works, only not offline */ });
if (alone() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
tell();
