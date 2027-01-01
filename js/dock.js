// "Still playing": whatever was left in the middle waits here, on every page, like the small player in a music app.
import { $, el, esc, icon, clicks, sheet, toast } from './ui.js';
import { waits } from './resume.js';
import { mini } from './board.js';
import { PIC } from './basepics.js';
import { state, save, live } from './store.js';
import { botById } from './bots.js';
import { play as snd } from './sound.js';

/** a match shows who sits there and waits */
const who = x => { const g = x.game && live.get(), b = g && g.cfg && botById(g.cfg.bot); return b ? `<img src="img/bots/${b.id}_neutral.webp" alt="">` : face(x.i); };
const FRESH = 3 * 864e5, face = i => (i.pic ? `<span class="dkc">${PIC[i.pic] || icon(i.ic || 'play')}</span>` : i.fen ? mini(i.fen, { flip: i.flip }) : `<span class="dkc">${icon(i.ic || 'play')}</span>`);
/** what is shown: not older than three days, and not the one somebody has hidden */
export const open = () => waits().filter(x => Date.now() - x.t < FRESH);
const shown = () => open().filter(x => state.dkh !== `${x.key}:${x.t}`);
/** everything that waits, to choose from */
export function openSheet(nav, then = () => {}) {
  const L = waits(), d = sheet(`<h2 class="h">Still playing</h2><p class="sub">Everything you left in the middle. It waits exactly where you stopped.</p><div class="dkl">${L.map((x, i) => `<div class="dki"><button data-do="w" data-x="${i}"><i class="dkm">${face(x.i)}</i><span><b>${esc(x.i.t)}</b><small>${esc(x.i.s)}</small></span>${icon('play')}</button><button class="dkd" data-do="d" data-x="${i}" aria-label="Delete ${esc(x.i.t)}" title="Delete it">${icon('trash-2')}</button></div>`).join('')}</div>`, { onClose: then });
  let sure = -1; clicks(d.root, { w: i => { d.close(); L[+i].go(nav); }, d: (i, b) => { if (sure !== +i) { sure = +i; b.classList.add('ask'); b.innerHTML = `${icon('trash-2')}Sure?`; return; } L[+i].drop(); b.closest('.dki').remove(); toast('Deleted'); if (!$('.dki', d.root)) d.close(); } });
}
/** puts it into the side bar, or on top of the bar at the bottom of a phone. off: this page needs the whole screen, or shows it already */
export function dock(bar, nav, off = false) {
  const was = $('.dk', bar), L = off ? [] : shown(), x = L[0]; document.body.classList.toggle('dkd', !!x); if (!x) { if (was) was.remove(); return; } const more = L.length - 1, key = `${x.key}:${x.t}:${x.i.s}:${more}`; if (was && was.dataset.k === key) return; const t = x.game ? x.i.t.replace(/^Your game against /, 'Against ') : x.i.t;
  const d = el(`<div class="dk" data-k="${esc(key)}"><button class="dkb" data-dk="go" title="Go on: ${esc(x.i.t)}"><i class="dkm">${who(x)}</i><span class="dkt"><small>${x.game ? 'Your move' : 'Go on'}</small><b>${esc(t)}</b><em>${esc(x.i.s)}</em></span><i class="dkp">${icon('play')}</i></button><button class="dkx" data-dk="${more ? 'all' : 'hide'}" ${more ? `aria-label="Everything that waits" title="Everything that waits">${more + 1}` : `aria-label="Hide" title="Hide it. It still waits in Games">${icon('x')}`}</button></div>`);
  if (!was) d.classList.add('in'); if (was) was.replaceWith(d); else { const n = $('.mec', bar); n ? n.before(d) : bar.append(d); }
  d.addEventListener('click', e => { const b = e.target.closest('[data-dk]'); if (!b) return; snd('tap'); if (b.dataset.dk === 'go') return x.go(nav); if (b.dataset.dk === 'all') return openSheet(nav, () => dock(bar, nav)); state.dkh = `${x.key}:${x.t}`; save(); dock(bar, nav); });
}
