// The sky over Home: one star for every day somebody played this month. The stars of a whole month make a picture, another one every month.
import { el, $, icon, calm } from './ui.js';
import { state, day, streak } from './store.js';
import { play as snd } from './sound.js';

// outlines, drawn with one line. x 0..100, y 0..100
const FORM = {
  Knight: [[30, 96], [32, 80], [44, 64], [50, 52], [38, 54], [22, 62], [12, 56], [16, 44], [30, 28], [36, 16], [42, 6], [50, 14], [64, 18], [78, 32], [86, 52], [86, 74], [82, 96], [30, 96]],
  Rook: [[22, 96], [28, 80], [33, 44], [24, 34], [24, 10], [36, 10], [36, 20], [44, 20], [44, 10], [56, 10], [56, 20], [64, 20], [64, 10], [76, 10], [76, 34], [67, 44], [72, 80], [78, 96], [22, 96]],
  Bishop: [[24, 96], [32, 82], [42, 74], [42, 60], [30, 48], [34, 30], [48, 14], [50, 5], [52, 14], [60, 22], [50, 38], [64, 27], [70, 44], [58, 60], [58, 74], [68, 82], [76, 96], [24, 96]],
  Queen: [[22, 96], [30, 80], [36, 56], [20, 26], [34, 38], [38, 14], [47, 34], [50, 8], [53, 34], [62, 14], [66, 38], [80, 26], [64, 56], [70, 80], [78, 96], [22, 96]],
  King: [[22, 96], [30, 78], [20, 58], [22, 42], [36, 36], [46, 42], [46, 24], [38, 24], [38, 16], [46, 16], [46, 6], [54, 6], [54, 16], [62, 16], [62, 24], [54, 24], [54, 42], [64, 36], [78, 42], [80, 58], [70, 78], [78, 96], [22, 96]],
  Pawn: [[22, 96], [28, 82], [42, 70], [44, 52], [34, 50], [42, 44], [34, 34], [36, 20], [50, 11], [64, 20], [66, 34], [58, 44], [66, 50], [56, 52], [58, 70], [72, 82], [78, 96], [22, 96]],
};
const KEYS = Object.keys(FORM);
/** n places on the line, all the same distance from each other */
const along = (P, n) => { const L = []; let all = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); all += d; } return Array.from({ length: n }, (_, k) => { let t = all * k / n, i = 0; while (i < L.length - 1 && t > L[i]) t -= L[i++]; const f = t / L[i]; return [P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]; }); };
const now = () => (window.__day ? new Date(window.__day) : new Date());
const WHAT = { game: ['game', 'games'], puz: ['puzzle', 'puzzles'], lesson: ['lesson', 'lessons'], line: ['opening', 'openings'], larp: ['round of words', 'rounds of words'] };
const pts = d => (state.days[day(d)] || {}).xp || 0, told = (d, v) => { const t = (state.days[day(d)] || {}).t || {}, L = Object.entries(WHAT).filter(([k]) => t[k]).map(([k, w]) => `${t[k]} ${w[t[k] === 1 ? 0 : 1]}`); return `${d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}: ${v ? (L.length ? L.join(', ') : `${v} points`) : d > now() ? 'not yet' : 'dark'}`; };
/** the small, still stars behind it. always the same ones */
const DUST = Array.from({ length: 70 }, (_, i) => { const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6; return [(a - Math.floor(a)) * 1000, (b - Math.floor(b)) * 380, .5 + ((i * 7) % 5) * .22]; });
/** the panel. W x H in its own units; the picture stands on the right */
export function sky() {
  const T = now(), Y = T.getFullYear(), M = T.getMonth(), n = new Date(Y, M + 1, 0).getDate(), key = KEYS[(M + Y) % KEYS.length], P = along(FORM[key], n).map(([x, y]) => [610 + x * 3.1, 28 + y * 3.2]), D = P.map((p, i) => { const d = new Date(Y, M, i + 1, 12); return { p, d, v: pts(d), i }; }), lit = D.filter(x => x.v), s = streak(), t0 = T.getDate() - 1;
  const lines = D.map((x, i) => { const z = D[(i + 1) % n]; return `<path d="M${x.p.map(v => v.toFixed(1))}L${z.p.map(v => v.toFixed(1))}" class="${x.v && z.v ? 'on' : ''}"/>`; }).join('');
  return `<section class="sky9" aria-label="Your sky" data-do="me"><svg viewBox="0 0 1000 380" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><g fill="#fff">${DUST.map(([x, y, r]) => `<circle cx="${x.toFixed()}" cy="${y.toFixed()}" r="${r}" opacity="${(.14 + r * .2).toFixed(2)}"/>`).join('')}</g></svg><svg viewBox="560 0 440 380" preserveAspectRatio="xMaxYMid meet" aria-hidden="true"><g class="ln">${lines}</g>${D.map(x => `<g class="st${x.v ? ' on' : ''}${x.i === t0 ? ' nw' : ''}" data-i="${x.i}" transform="translate(${x.p.map(v => v.toFixed(1))})"><circle r="17" fill="transparent"/>${x.i === t0 ? '<circle r="11.500" class="rg"/>' : ''}${x.v ? `<circle r="${(9 + Math.min(9, x.v / 12)).toFixed(1)}" class="gw"/><path d="M0-${(5.5 + Math.min(4, x.v / 30)).toFixed(1)}Q1.100-1.100 ${(5.5 + Math.min(4, x.v / 30)).toFixed(1)} 0Q1.100 1.100 0 ${(5.5 + Math.min(4, x.v / 30)).toFixed(1)}Q-1.100 1.100-${(5.5 + Math.min(4, x.v / 30)).toFixed(1)} 0Q-1.100-1.100 0-${(5.5 + Math.min(4, x.v / 30)).toFixed(1)}Z"/>` : '<circle r="2.100" class="dk9"/>'}</g>`).join('')}</svg><div class="skt"><h2>${T.toLocaleDateString('en-GB', { month: 'long' })}</h2><p>${lit.length === n ? `The whole ${key.toLowerCase()}.` : lit.length ? `${lit.length} ${lit.length === 1 ? 'star' : 'stars'} so far${s > 1 ? `, ${s} nights in a row` : ''}` : 'Play today, and the first star is yours'}</p><button data-do="me">How you are doing${icon('chevron-right')}</button></div></section>`;
}
/** what was that day? the mouse only has to be over a star, a finger taps a star that shines. everything else on the card opens your numbers */
export function skyOn(host) {
  const s = $('.sky9', host); if (!s) return; const p0 = $('.skt p', s).textContent, tell = (g, q) => { const T = now(), d = new Date(T.getFullYear(), T.getMonth(), +g.dataset.i + 1, 12), p = $('.skt p', s); p.textContent = told(d, pts(d)); if (!q) snd('tab'); for (const x of s.querySelectorAll('.st.pk')) x.classList.remove('pk'); g.classList.add('pk'); if (!calm()) p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200 }); };
  s.addEventListener('click', e => { const g = e.target.closest('.st.on'); if (g && e.pointerType !== 'mouse') { e.stopPropagation(); tell(g); } });
  s.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const g = e.target.closest('.st'); if (g) tell(g, 1); else if ($('.st.pk', s)) { $('.st.pk', s).classList.remove('pk'); $('.skt p', s).textContent = p0; } });
}
void el;
