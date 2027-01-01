// A board seen from the chair: the squares lie on the table in real perspective, and the pieces stand on them. For the big picture on top of a page.
import { src } from './board.js';
import { BOARDS, boardFor } from './boards.js';
import { packed } from './ui.js';
import { ROOM } from './tower.js';

/** the room of an opponent, as a picture behind them. img: the picture of somebody */
export const room = img => { const id = (img.match(/bots\/([a-z]+)_/) || [])[1], R = ROOM[id]; return R ? `<span class="rmb tl3r" data-x="${id}"><img class="pl" ${packed('room', R[0])} alt="" style="--h:${R[1]}"></span>` : '<span class="tl3r"></span>'; };

const K = .078, s = z => 1 / (1 + K * z), W = 1000, CX = 500, NEAR = 940;
/** places on the picture: x 0..8 from the left, z 0..8 away from the viewer. H: how tall the lying board is */
const at = (x, z, H, top) => [CX + (x - 4) / 8 * NEAR * s(z), top + H * (s(z) - s(8)) / (1 - s(8))];
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join()})`; };
/** fen: the position. flip: Black sits in the chair. last: [from, to] in gold. arrow: [from, to]. tilt: how far one looks down, .3 flat to .6 */
export function dio(fen, { flip = false, last = [], arrow = null, tilt = .44, view = 'puzzle', hide = [] } = {}) {
  const b = BOARDS[boardFor(view)] || BOARDS.play, H = W * tilt, top = 190, all = top + H + 46, pt = (x, z) => at(x, z, H, top).map(v => v.toFixed(1)).join(), sq = (f, r) => (flip ? [7 - f, 7 - r] : [f, r]), P = []; let g = '';
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const [x, z] = sq(f, r), dark = (f + r) % 2 === 0, i = r * 8 + f, c = last && last.includes(i) ? mix(dark ? b[2] : b[1], '#ffce3f', .62) : mix(dark ? b[2] : b[1], '#0a0c12', .05 + z * .03); g += `<path d="M${pt(x, z)}L${pt(x + 1, z)}L${pt(x + 1, z + 1)}L${pt(x, z + 1)}Z" fill="${c}"/>`; }
  const [x0, y0] = at(0, 0, H, top), [x1] = at(8, 0, H, top), rows = fen.split(' ')[0].split('/').map(q => q.replace(/\d/g, d => '.'.repeat(+d))), edge = mix(b[2], '#05070a', .55), m = .22;
  const rim = `<path d="M${pt(-m, -m)}L${pt(8 + m, -m)}L${pt(8 + m, 8 + m)}L${pt(-m, 8 + m)}Z" fill="${mix(b[2], '#05070a', .38)}"/><path d="M${pt(-m, -m)}L${pt(8 + m, -m)}l0 26L${pt(-m, -m).split(',')[0]} ${(+pt(-m, -m).split(',')[1] + 26).toFixed(1)}Z" fill="${edge}"/>`; void x0; void y0; void x1;
  let ar = ''; if (arrow) { const c = i => { const [x, z] = sq(i % 8, i >> 3); return at(x + .5, z + .5, H, top); }, [a, d] = arrow.map(c), L = Math.hypot(d[0] - a[0], d[1] - a[1]) || 1, ux = (d[0] - a[0]) / L, uy = (d[1] - a[1]) / L; ar = `<path d="M${a[0]} ${a[1]}L${d[0] - ux * 26} ${d[1] - uy * 20}" stroke="#ffb02e" stroke-width="15" stroke-linecap="round"/><path d="M${d[0]} ${d[1]}l${-ux * 40 - uy * 24} ${-uy * 40 + ux * 15}l${uy * 48} ${-ux * 30}z" fill="#ffb02e"/>`; }
  for (let r = 7; r >= 0; r--) for (let f = 0; f < 8; f++) { const p = rows[7 - r][f]; if (!p || p === '.' || hide.includes(r * 8 + f)) continue; const [x, z] = sq(f, r), [cx, cy] = at(x + .5, z + .36, H, top), w = NEAR / 8 * s(z + .36) * 1.24; P.push([z, `<img data-pc="${p}" src="${src(p)}" alt="" draggable="false" style="left:${((cx - w / 2) / W * 100).toFixed(2)}%;top:${((cy - w * .93) / all * 100).toFixed(2)}%;width:${(w / W * 100).toFixed(2)}%;z-index:${9 - Math.floor(z)}${z > 3 ? `;filter:brightness(${(1 - (z - 3) * .035).toFixed(2)})` : ''}">`, cx, cy, w]); }
  const sh = P.map(([, , cx, cy, w]) => `<ellipse cx="${(cx + w * .16).toFixed(1)}" cy="${(cy - w * .02).toFixed(1)}" rx="${(w * .38).toFixed(1)}" ry="${(w * .12).toFixed(1)}" fill="url(#dsh)"/>`).join('');
  return `<div class="dio" aria-hidden="true" style="aspect-ratio:${W}/${Math.round(all)}"><svg viewBox="0 0 ${W} ${Math.round(all)}"><defs><radialGradient id="dsh"><stop stop-color="#000" stop-opacity=".62"/><stop offset=".55" stop-color="#000" stop-opacity=".3"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>${rim}${g}${ar}${sh}</svg>${P.map(p => p[1]).join('')}</div>`;
}
/** the big top of a page. p: { page, k: small line, t: big line, s: why, min, of, btn, ic, act, x, back: what stands behind, side: what stands in front, more: html after the button } */
export const heroTop = (p, esc, icon) => `<section class="mh ${p.cls || ''}" style="--c:${p.col || 'var(--acc)'}"><div class="mhb">${p.back || ''}</div><div class="mhf">${p.side || ''}</div><div class="mht"><h1>${esc(p.page)}</h1><button class="gear fng8" data-do="fnd8" aria-label="Find anything" title="Find anything">${icon('search')}</button>${p.top || ''}</div><div class="mhx">${p.k ? `<small>${esc(p.k)}${p.of ? `<em>${esc(p.of)}</em>` : ''}</small>` : ''}<b>${esc(p.t)}</b>${p.s ? `<p>${esc(p.s)}</p>` : ''}<div class="mhg"><button class="b p big" data-do="${p.act}" data-x="${p.x ?? 0}">${icon(p.ic || 'play')}${esc(p.btn || 'Go')}</button>${p.min ? `<span>${p.min} min</span>` : ''}${p.more || ''}</div></div></section>`;
