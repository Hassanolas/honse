// Everything that was left in the middle, and the way back into it.
import { esc, icon, clicks, toast, $, $$ } from './ui.js';
import { mini } from './board.js';
import { PIC } from './basepics.js';
import { live, spot } from './store.js';
import { botById } from './bots.js';
import { Pos } from './chess.js';

const WAY = { pz: 'puzzle', les: 'lesson', op: 'opening', ride: 'ride', base: 'basement', solo: 'solo', free: 'free', pass: 'pass', room: 'online' };
/** what waits, newest first. kinds: 'pz les op' or nothing for all. a running game comes with the rest */
export function waits(kinds = '') {
  const K = kinds.split(' ').filter(Boolean), l = spot.list().filter(x => x.v.info && WAY[x.k.split(':')[0]] && (!K.length || K.includes(x.k.split(':')[0]))).map(x => ({ t: x.t, key: x.k, i: x.v.info, go: nav => nav(WAY[x.k.split(':')[0]], x.v.o || {}), drop: () => spot.drop(x.k) })), g = (!K.length || K.includes('game')) && live.get(), b = g && botById(g.cfg.bot);
  if (b) { let p = new Pos((g.cfg.start && g.cfg.start.fen) || undefined); for (const u of [...((g.cfg.start && g.cfg.start.moves) || []), ...g.nodes.map(n => n.u)]) p = p.go(u) || p; l.push({ t: g.t || g.at || 0, key: 'game', game: true, i: { t: `Your game against ${b.name}`, s: `Move ${p.full}`, fen: p.fen(), flip: g.cfg.me === 'b', ic: 'swords', col: '#ffc94d' }, go: nav => nav('game', { ...g.cfg, resume: g }), drop: () => live.drop() }); }
  return l.sort((a, b) => b.t - a.t);
}
/** a row of cards for a page. gives back how many there are */
export const waitRow = (l, title = 'Go on where you stopped') => (l.length ? `<section class="sec go1"><h2>${title}</h2><div class="wts">${l.slice(0, 4).map((x, i) => `<div class="wt1"><button class="wtb" data-w="${i}">${x.i.pic ? `<span class="wpc">${PIC[x.i.pic] || ''}</span>` : mini(x.i.fen, { flip: x.i.flip })}<span><b>${esc(x.i.t)}</b><small>${esc(x.i.s)}</small></span>${icon('play')}</button><button class="wtx" data-wx="${i}" aria-label="Put it away">${icon('x')}</button></div>`).join('')}</div></section>` : '');
export function waitClicks(host, l, nav) { const s = $('.go1', host); if (!s) return; s.addEventListener('click', e => { const g = e.target.closest('[data-w]'), x = e.target.closest('[data-wx]'); if (g) l[+g.dataset.w].go(nav); else if (x) { l[+x.dataset.wx].drop(); x.closest('.wt1').remove(); if (!$$('.wt1', s).length) s.remove(); toast('Put away'); } }); }
