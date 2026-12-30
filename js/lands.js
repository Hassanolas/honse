// The lands of the Path: colours, what stands beside the road, the gate. Pictures in img/land come from art/props.py.
import { calm } from './ui.js';

/** size of a prop: how wide it is for one unit of height */
const R = { banner: .468, bigcrown: 1.019, block1: .414, block2: .753, bolt: .425, bush: 1.609, cloud: 2.09, cone: .707, crystal: 1.022, daisy: .975, dcloud: 2.09, deadtree: .979, fence: 2.276, ice: 1.007, lamp: .525, leek: .582, mic: .421, neon39: .882, pine: .632, pine2: .786, shroom: 1.353, snowman: .75, speaker: .582, spire: .793, spot: 2.617, stick_p: .254, stick_t: .254, torch: .279, tree: .718, tree2: .575, turret: .511 };
/** big: [name, height], small: the same, air: things in the sky, crowd: things that wave at the edge */
export const LANDS = [
  { id: 'meadow', t: 'The meadow', col: '#4f9f45', big: [['tree', 132], ['tree2', 122], ['tree', 112], ['bush', 58]], small: [['daisy', 56], ['shroom', 46], ['bush', 44], ['fence', 38], ['daisy', 46]], air: [['cloud', 46], ['cloud', 34]] },
  { id: 'city', t: 'City at night', col: '#4b5fd0', big: [['block1', 176], ['block2', 122], ['block1', 150], ['neon39', 96]], small: [['lamp', 92], ['cone', 38], ['lamp', 84], ['cone', 32]], air: [] },
  { id: 'storm', t: 'The storm', col: '#6b86ad', big: [['spire', 142], ['deadtree', 96], ['spire', 118], ['crystal', 84]], small: [['crystal', 54], ['spire', 62], ['deadtree', 62]], air: [['dcloud', 54], ['bolt', 74], ['dcloud', 44]] },
  { id: 'concert', t: 'Concert road', col: '#c0479a', big: [['speaker', 138], ['mic', 118], ['speaker', 120], ['leek', 96]], small: [['leek', 58], ['mic', 74], ['stick_p', 62], ['stick_t', 62]], air: [['spot', 54]], crowd: ['stick_p', 'stick_t'] },
  { id: 'snow', t: 'Snow', col: '#4f93c4', big: [['pine', 142], ['pine2', 106], ['pine', 120], ['ice', 86]], small: [['snowman', 74], ['ice', 50], ['pine2', 64], ['snowman', 62]], air: [] },
  { id: 'castle', t: 'The castle', col: '#c77a3a', big: [['turret', 158], ['banner', 122], ['turret', 128], ['bigcrown', 74]], small: [['torch', 84], ['banner', 88], ['torch', 74], ['bigcrown', 46]], air: [['cloud', 50], ['cloud', 38], ['cloud', 44]] },
];
export const landOf = c => LANDS[c % LANDS.length];
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const img = (n, x, y, h, cls = '', st = '', z = 1) => `<img class="prp ${cls}" src="img/land/${n}.webp" alt="" decoding="sync" style="left:${x.toFixed(0)}px;top:${(y - h).toFixed(0)}px;width:${(h * R[n]).toFixed(0)}px;height:${h.toFixed(0)}px;z-index:${z};${st}">`;

/** everything beside the road. mid(y): where the road is, free(y, side): how much room there is from the edge to the road or to a label */
export function scenery(c, W, H, free, { step = 0, scale = 1 } = {}) {
  const L = landOf(c), r = rnd(91 + c * 977), out = [], sh = [], /* a painted shadow under everything that stands on the ground. live ones (filter) make Safari stutter */ wide = W > 700, gap = step || (wide ? 104 : 92); let a = c, b = c + 1, k = 0;
  for (let y = H - 34; y > 90; y -= gap * (.86 + r() * .3), k++) for (const side of [0, 1]) {
    const F = free(y, side); if (F < 34) continue; const cols = wide ? Math.max(1, Math.floor(F / 135)) : 1;
    for (let q = 0; q < cols; q++) {
      const big = (k + side + q) % 2 === 0, [n, h0] = big ? L.big[a++ % L.big.length] : L.small[b++ % L.small.length], h = h0 * scale * (wide ? 1.12 : .86) * (.92 + r() * .18), w = h * R[n], yy = y - r() * gap * .4, off = wide ? (q + .2 + r() * .4) * F / cols : Math.min(F - w - 6, -w * .22 + r() * 16); if (wide && off + w > F + 14) continue;
      const x = side ? W - off - w : off; sh.push(`<ellipse cx="${(x + w / 2).toFixed(0)}" cy="${(yy - h * .02).toFixed(0)}" rx="${(w * .56).toFixed(0)}" ry="${Math.max(6, h * .085).toFixed(0)}" fill="url(#gs${c})"/>`); out.push(img(n, x, yy, h, `${n}${r() < .5 ? ' mir' : ''}`, `animation-delay:${(-r() * 4).toFixed(1)}s`, Math.round(yy / 10)));
    }
  }
  L.air.forEach((z, i) => { for (let y = 150 + i * 210; y < H - 200; y += 560) { const x = r() * (W - 60) - 20; out.push(img(z[0], x, y, z[1] * (wide ? 1.4 : 1), 'air ' + z[0], `animation-delay:${(-r() * 20).toFixed(1)}s`, 0)); } });
  if (L.crowd) for (let y = H - 60; y > 200; y -= wide ? 180 : 150) for (const side of [0, 1]) for (let i = 0; i < (wide ? 6 : 3); i++) { const h = 40 + r() * 16, x = side ? W - 14 - i * 17 - r() * 8 : i * 17 - 2 + r() * 8; out.push(img(L.crowd[(i + side) % 2], x, y + r() * 26, h, 'wave', `animation-delay:${(-r() * 1.2).toFixed(2)}s`, 200)); }
  return `<svg class="gsh" width="${W}" height="${H}" aria-hidden="true"><defs><radialGradient id="gs${c}"><stop stop-color="#000" stop-opacity=".42"/><stop offset=".55" stop-color="#000" stop-opacity=".2"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>${sh.join('')}</svg>` + out.join('');
}
/** weather: only where it is needed, and not for somebody who switched movement off */
export const weather = c => { const id = landOf(c).id; if (calm()) return ''; if (id === 'snow') return `<div class="flk">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;animation-delay:${-(i * 1.7) % 9}s;animation-duration:${7 + (i % 5)}s;scale:${.5 + (i % 4) * .28}"></i>`).join('')}</div>`; if (id === 'storm') return '<div class="rain"></div><div class="flash"></div>'; if (id === 'concert') return '<div class="beams"><i></i><i></i><i></i><i></i></div>'; if (id === 'city') return '<div class="glows"><i></i><i></i><i></i></div>'; return ''; };

/** the same land seen from the side, for the stage on the home page: [name, left %, height, how far above the ground, mirrored] */
const SIDE = {
  meadow: [['cloud', 6, 46, 176], ['cloud', 60, 34, 204], ['tree2', 27, 92, 8], ['tree', -5, 148, 2], ['bush', 12, 50, -8], ['fence', 34, 36, 2], ['tree', 84, 112, 6, 1], ['daisy', 3, 50, -22], ['shroom', 88, 42, -16]],
  city: [['block2', 24, 104, 8], ['block1', -3, 188, 4], ['block1', 40, 142, 10], ['block2', 80, 120, 6, 1], ['neon39', 12, 84, -6], ['lamp', 34, 96, -14], ['cone', 5, 32, -20]],
  storm: [['dcloud', 4, 56, 170], ['dcloud', 54, 44, 196], ['bolt', 38, 78, 96], ['spire', -5, 150, 2], ['spire', 82, 120, 6, 1], ['deadtree', 22, 84, 0], ['crystal', 8, 56, -20]],
  concert: [['spot', 2, 52, 190], ['spot', 52, 46, 200], ['speaker', -2, 146, 2], ['speaker', 84, 124, 6, 1], ['mic', 26, 96, -8], ['leek', 17, 66, -14]],
  snow: [['pine2', 27, 92, 8], ['pine', -5, 156, 2], ['pine', 84, 128, 6, 1], ['snowman', 16, 78, -10], ['ice', 4, 48, -22]],
  castle: [['cloud', 30, 42, 180], ['turret', -4, 168, 4], ['turret', 82, 134, 8, 1], ['banner', 24, 108, -4], ['torch', 15, 84, -12], ['cloud', 66, 32, 206]],
};
export function side(c) {
  const L = landOf(c), S = SIDE[L.id].map(([n, x, h, up, m], i) => `${up > 40 ? '' : `<i class="gs ${x < 0 ? 'lf fst' : x < 45 ? 'lf' : 'rt'} ${n}" style="left:${x}%;bottom:calc(var(--gr) + ${(up - h * .055).toFixed(1)}px * var(--k));width:calc(${(h * R[n]).toFixed(0)}px * var(--k));height:calc(${(h * .13).toFixed(1)}px * var(--k));z-index:${59 - up}"></i>`}<img class="prp ${/cloud|spot/.test(n) ? (x < 45 ? 'air lw' : 'air') : x < 0 ? 'lf fst' : x < 45 ? 'lf' : 'rt'} ${n}${m ? ' mir' : ''}" src="img/land/${n}.webp" alt="" style="left:${x}%;bottom:calc(var(--gr) + ${up}px * var(--k));height:calc(${h}px * var(--k));width:auto;z-index:${up > 40 ? 0 : 60 - up}">`).join('');
  const crowd = L.crowd ? `<div class="cwd">${Array.from({ length: 34 }, (_, i) => `<img class="prp wave" src="img/land/${L.crowd[i % 2]}.webp" alt="" style="left:${(i * 3.05 - 2).toFixed(1)}%;bottom:${(i * 7) % 13 - 8}px;height:${34 + (i * 5) % 14}px;animation-delay:${-((i * 13) % 12) / 10}s">`).join('')}</div>` : '';
  return `<div class="sde ${L.id} vis">${L.id === 'concert' || L.id === 'snow' || L.id === 'storm' ? weather(c) : ''}<div class="hgr"></div>${S}${crowd}</div>`;
}
