// Only in the app of its own: it goes to the home screen, and it works without the internet.
import { $, icon, sheet, toast } from './ui.js';

/** already opened from its own icon? */
export const alone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
const UA = navigator.userAgent, is = r => r.test(UA), apple = is(/iPhone|iPad|iPod/) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), droid = is(/Android/), edge = is(/Edg\//), chrome = is(/Chrome\//) && !edge && !is(/OPR\/|SamsungBrowser/), dock = is(/Macintosh/) && !apple && is(/Safari\//) && !is(/Chrome|Edg|Firefox/);
const FLAG = 'honse-installed', tell = () => dispatchEvent(new CustomEvent('cc', { detail: { check: true } })), flag = v => { try { return v === undefined ? !!localStorage.getItem(FLAG) : v ? localStorage.setItem(FLAG, '1') : localStorage.removeItem(FLAG); } catch (e) { return false; } };
let ask = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; flag(false); tell(); }); addEventListener('appinstalled', () => { ask = null; flag(true); toast('Honse has his own icon now'); tell(); });

/** 'ask': one click is enough, 'hand': the browser wants it done by hand, '': already done */
export const can = () => (alone() ? '' : ask ? 'ask' : flag() ? '' : 'hand');
export async function install() {
  if (ask) { const a = ask; ask = null; a.prompt(); await a.userChoice.catch(() => 0); tell(); return; }
  const safari = apple && is(/Safari\//) && !is(/CriOS|FxiOS|EdgiOS|Instagram|FBAN|FBAV|Line\/|Snapchat|TikTok/i), dots = 'Click the <b>three dots</b> at the top right of the window.', end = 'Click <b>Install</b>. Then Honse has his own window and his own icon.';
  const [line, L] = apple ? [safari ? 'Three taps, and he opens like any other app.' : 'Open this page in Safari first, then it takes three taps.', [`Tap ${icon('share')} <b>Share</b> at the edge of the screen. On newer iPhones it hides behind the three dots.`, 'Scroll down and tap <b>Add to Home Screen</b>.', 'Tap <b>Add</b>. Then open Honse with his own icon.']]
    : droid ? ['Three taps, and he opens like any other app.', ['Tap the <b>three dots</b> at the top right.', 'Tap <b>Install app</b> or <b>Add to home screen</b>.', 'Tap <b>Install</b>. Then open Honse with his own icon.']]
      : edge ? ['Three clicks, and he opens like any other app.', [dots, 'Choose <b>Apps</b>, then <b>Install this site as an app</b>. In some versions Apps is inside <b>More tools</b>.', end]]
        : chrome ? ['Three clicks, and he opens like any other app.', [dots, 'Choose <b>Cast, save, and share</b>, then <b>Install page as app</b>.', end]]
          : dock ? ['Three clicks, and he opens like any other app.', ['Click <b>File</b> at the top of the screen.', 'Choose <b>Add to Dock</b>.', 'Click <b>Add</b>. Then Honse sits in your Dock.']]
            : ['This browser can\'t install apps. Chrome and Edge can.', ['Open <b>Chrome</b> or <b>Edge</b>.', `Go to <b>${location.host}${location.pathname.replace(/\/$/, '')}</b>`, 'Press <b>Install</b> on the Home page there.']];
  sheet(`<h2 class="h">${apple || droid ? 'Honse on your home screen' : 'Honse on this computer'}</h2><p class="sub">${line}</p><div class="steps">${L.map(x => `<div><span>${x}</span></div>`).join('')}</div>${apple || dock ? `<p class="note">${icon('info')} His own icon keeps its own progress. Already played here? Take it with you: Settings, Move my progress.</p>` : ''}`);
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
