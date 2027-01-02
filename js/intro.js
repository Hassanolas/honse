// The start of the app: a title screen like a real game. Tap, the lights go on, he rears up, Miku says hello, and you are in.
import { has } from './lock.js';
import { el, $, wait, calm, icon } from './ui.js';
import { pic, stage } from './cast.js';
import { play as snd, wake } from './sound.js';
import { burst, ring, shake, fxOn } from './fx.js';
import { speak, wake as wakeVoice, hush, load } from './voice.js';
import { words } from './say.js';

export const HELLO = () => [has('k') ? 'Hi hi! I am <b>Miku</b>, your coach!' : 'Hello hello hello! I am <b>The Rook</b>, and we are live!', 'And this is <b>Honse</b>. That\'s you! When you get better, he grows. Come on, let\'s play!'];
const TEAL = '#39f0e2';
export function intro() {
  return new Promise(async done => {
    const st = stage(), big = m => (st ? pic('honse', m) : `img/hero/${m === 'hype' ? 'hype' : 'cool'}.webp`), back = document.activeElement;
    const R = el(`<div class="intro" role="dialog" aria-modal="true" aria-label="Welcome" tabindex="-1"><div class="sky"></div><div class="wind">${Array.from({ length: 16 }, (_, i) => `<i style="top:${(i * 6.1 + 2).toFixed(1)}%;animation-delay:${-(i * 370) % 1900}ms;animation-duration:${1100 + (i * 173) % 900}ms"></i>`).join('')}</div><div class="hzw"><img class="hz" src="${big('cool')}" alt="Honse, a white stallion with a teal mane"><img class="hz two" src="${big('hype')}" alt=""><i class="eye"></i></div><h1 aria-label="Honse">${[...'HONSE'].map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</h1><button class="tap">Tap to start</button><div class="hiya" hidden><img src="${pic('miku', 'happy')}" alt=""><div class="say2"><p aria-live="polite"></p><button class="b p big" hidden>${icon('play')}Let's go</button></div></div></div>`);
    document.body.append(R); await new Promise(r => { const i = $('.hz', R); if (i.complete) r(); else { i.onload = i.onerror = r; setTimeout(r, 2500); } }); document.getElementById('boot')?.remove(); requestAnimationFrame(() => R.classList.add('on')); R.focus({ preventScroll: true }); load();
    await new Promise(r => { const f = e => { if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return; e.preventDefault(); R.removeEventListener('click', f); R.removeEventListener('keydown', f); r(); }; R.addEventListener('click', f); R.addEventListener('keydown', f); });
    wake(); wakeVoice(); let fast = false; const nap = ms => (fast ? null : Promise.race([wait(ms), new Promise(r => R.addEventListener('click', () => { fast = true; r(); }, { once: true }))])), H = $('h1', R);
    R.classList.add('go'); snd('gallop'); await nap(calm() ? 60 : 620); R.classList.add('lit'); snd('slam'); if (fxOn()) { shake($('.wind', R), 1.4); const r = $('.hz', R).getBoundingClientRect(); ring(r.left + r.width * .55, r.top + r.height * .45, TEAL, r.width * .8, 14, 1); burst(r.left + r.width * .55, r.top + r.height * .45, [TEAL, '#c8fff6', '#fff'], 60, { kind: 'star', v: 13, z: 17, g: .04, d: 1.5 }); }
    await nap(1500); R.classList.add('calm2'); await nap(350); const M = $('.hiya', R), p = $('p', M), b = $('button', M); M.hidden = false; snd('miku'); requestAnimationFrame(() => M.classList.add('on')); await nap(320); fast = false;
    const L = HELLO(); for (const t of L) { p.innerHTML = t; const s = await speak(words(t)); await (s ? Promise.race([s.done, nap(9000)]) : nap(600 + words(t).length * 62)); if (t !== L[L.length - 1]) await nap(160); fast = false; } b.hidden = false; b.focus({ preventScroll: true });
    b.onclick = e => { e.stopPropagation(); hush(); snd('start'); R.classList.add('bye'); setTimeout(() => R.remove(), 520); if (back && back.focus) back.focus({ preventScroll: true }); done(); };
  });
}
