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

// ---------- without the internet, and always the newest version. sw.js loads a new one quietly in the background and swaps before the page starts.
// here: a line says that it is there, one tap takes it. and when somebody comes back to the app while nothing is going on, it comes by itself
try { sessionStorage.removeItem('turn'); if (/[?&]now\b/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* fine */ }
let reg = null, away = 0, asked = Promise.resolve(); const W = navigator.serviceWorker, check = () => (asked = reg.update().catch(() => {})), calm = () => !['game', 'lesson', 'puzzle', 'drill', 'opening', 'review', 'ride', 'basement', 'solo', 'pass', 'free', 'online', 'duel', 'year'].includes(document.body.dataset.view) && !document.querySelector('.scrim,.intro,.fsc,.scene,.evo');
/** takes the new version. a question that is still on its way to the net is waited for: Safari never answers again when the page leaves in the middle of it */
const take = async () => { await Promise.race([asked, new Promise(ok => setTimeout(ok, 2500))]); location.href = `${location.pathname}?now=${Date.now() % 1e6}${location.hash}`; };
function offer() { if (!reg || !reg.waiting || !W.controller || document.querySelector('.upd')) return; const b = document.createElement('div'); b.className = 'upd'; b.setAttribute('role', 'status'); b.innerHTML = '<span>A new version is here!</span><button class="b s p">Get it</button>'; b.querySelector('button').onclick = take; document.body.append(b); }
const wait = w => new Promise(ok => { if (!w || w.state !== 'installing') return ok(); const f = () => { if (w.state !== 'installing') { w.removeEventListener('statechange', f); ok(); } }; w.addEventListener('statechange', f); });
/** looks for a new version. gives back 'new', 'same', 'off' (no internet) or 'busy' (the browser does not answer, that ends when the app is closed) */
export async function look() { const late = ms => new Promise(ok => setTimeout(() => ok('busy'), ms)); if (!reg) return navigator.onLine === false ? 'off' : 'busy'; if (W.controller) { W.controller.postMessage('hush'); setTimeout(() => W.controller && W.controller.postMessage('more'), 25000); } const a = await Promise.race([reg.update().then(() => '', () => 'off'), late(9000)]); if (a) return a; if (await Promise.race([wait(reg.installing), late(60000)])) return 'busy'; return reg.waiting ? 'new' : 'same'; }
// no answer after five seconds: the helper from the last time does it too
if (W) Promise.race([W.register('sw.js'), new Promise(ok => setTimeout(() => W.getRegistration().then(r => r && ok(r), () => {}), 5000))]).then(r => {
  if (!r) return; reg = r; offer(); setTimeout(check, 1200); // Safari only looks for a new version when it is told to
  r.addEventListener('updatefound', () => wait(r.installing).then(() => setTimeout(offer, 300))); setTimeout(() => { const w = W.controller || r.active; if (w) w.postMessage('more'); }, 9000); setInterval(() => { if (!document.hidden) check(); }, 9e5);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { away = Date.now(); return; } if (r.waiting && calm() && away && Date.now() - away > 15000) take(); else check(); });
}).catch(() => { /* it still works, only not offline */ });
globalThis.honseSite = { can, install, alone, look, take };

if (alone() && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
tell();
