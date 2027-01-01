// The fifteen lands of the Path. Every land is one tall picture, made with art/lands3.py. The places of the steps in the pictures come from the same sum as here.
import { state } from './store.js';

/** the measures of the pictures. one unit is a square of the picture's own grid: 21 wide, H high. N steps and a gate, the first one LOW above the lower edge, GAP between them. the top FADE units grow into the next land, and things that stand there reach up to OVER units higher */
export const GEO = { W: 21, LOW: 2.6, GAP: 2.55, N: 11, TOP: 4.2, FADE: 2.4, OVER: 2 }; GEO.H = GEO.LOW + GEO.N * GEO.GAP + GEO.TOP;
/** n: number of its picture, bd: the board that belongs to it, sg: its music, sky: behind the picture from inside, lt and dk: symbols on light and on dark squares */
export const LANDS = [
  { id: 'meadow', n: 0, t: 'The meadow', col: '#4f9f45', bd: 'meadow', sg: 'meadow', sky: '#f6b27a,#f7d9a6 70%', bg: '#3c5a22', lt: '#5b3f38', dk: '#f3dccb' },
  { id: 'village', n: 1, t: 'The village', col: '#c08a3e', bd: 'walnut', sg: 'village', sky: '#8a7fb0,#f2b88a 72%', bg: '#7d6b3f', lt: '#5a5047', dk: '#f6ead2' },
  { id: 'storm', n: 5, t: 'The dark forest', col: '#5f86ad', bd: 'storm', sg: 'storm', sky: '#0b1018,#26344a 74%', bg: '#1f2a2c', lt: '#1d2530', dk: '#b9dcf5' },
  { id: 'cemetery', n: 13, t: 'The cemetery', col: '#7d8f9c', bd: 'night', sg: 'cemetery', sky: '#0a1020,#2c3c58 74%', bg: '#1f2926', lt: '#3a4048', dk: '#e6ecf0' },
  { id: 'city', n: 3, t: 'City at night', col: '#4b5fd0', bd: 'city', sg: 'city', sky: '#0a0d24,#2a2c66 74%', bg: '#12162c', lt: '#0e1020', dk: '#8ff7ea' },
  { id: 'maretu', n: 6, t: 'The grey place', col: '#8d8d93', bd: 'concrete', sg: 'maretu', sky: '#3a3a3f,#a3a3a8 74%', bg: '#58585d', lt: '#2a2a2e', dk: '#f3f1ec' },
  { id: 'hollow', n: 7, t: 'The black water', col: '#b3162c', bd: 'hall', sg: 'hollow', sky: '#050506,#141418 74%', bg: '#0c0c0f', lt: '#1a1a1e', dk: '#ffffff' },
  { id: 'parade', n: 14, t: 'The parade', col: '#c3122d', bd: 'poster', sg: 'parade', sky: '#1a1216,#4a3038 74%', bg: '#2a2a30', lt: '#16161a', dk: '#f3f0ea' },
  { id: 'sea', n: 4, t: 'Under the sea', col: '#2f9aa8', bd: 'ice2', sg: 'sea', sky: '#0f4a66,#3fa6b4 74%', bg: '#3f8a90', lt: '#1f5a66', dk: '#dff6f2' },
  { id: 'attic', n: 2, t: 'The attic', col: '#b5683a', bd: 'playroom', sg: 'attic', sky: '#4a2f22,#9a6a44 74%', bg: '#5f3e29', lt: '#8c3b28', dk: '#ffe9c8' },
  { id: 'concert', n: 8, t: 'Concert road', col: '#c0479a', bd: 'concert', sg: 'concert', sky: '#170a33,#5a2390 74%', bg: '#24103f', lt: '#3a1a66', dk: '#ffb9dc' },
  { id: 'desert', n: 9, t: 'The desert of clocks', col: '#d08a3a', bd: 'beach', sg: 'desert', sky: '#f0a070,#ffdca4 74%', bg: '#c98a50', lt: '#7a4a34', dk: '#ffeccd' },
  { id: 'snow', n: 10, t: 'Snow', col: '#4f93c4', bd: 'snow', sg: 'snow', sky: '#3c5f96,#a9c6ea 74%', bg: '#a9c2e2', lt: '#3a5474', dk: '#e9f4ff' },
  { id: 'clouds', n: 11, t: 'Above the clouds', col: '#6f93e0', bd: 'play', sg: 'clouds', sky: '#4a7ad0,#cfe2fb 74%', bg: '#86a9df', lt: '#33487f', dk: '#fff3d4' },
  { id: 'castle', n: 12, t: 'The castle', col: '#c77a3a', bd: 'castle', sg: 'castle', sky: '#d98a5c,#ffd9a0 74%', bg: '#b58f62', lt: '#6b2433', dk: '#ffe9bf' },
];
export const landOf = c => LANDS[Math.max(0, c) % LANDS.length];
/** how the lands are made: real things and light, drawn with ink, or little squares */
export const STYLES = { '3d': ['3D', 'box'], ink: ['2D drawn', 'pencil'], px: ['2D pixels', 'grid-2x2'] };
export const styleNow = () => (STYLES[state.set.lnd] ? state.set.lnd : '3d');
/** the places in the picture of a land, in units: [from the middle, from the lower edge]. the last one is the gate */
export const places = c => { const { n } = landOf(c), P = Array.from({ length: GEO.N }, (_, i) => [1.95 * Math.sin(i * 1.12 + 1.1 + n * 2.1) * (i === GEO.N - 1 ? .72 : 1), GEO.LOW + i * GEO.GAP]); return [...P, [0, GEO.LOW + GEO.N * GEO.GAP + .55]]; };
const url = (n, k = 'w') => `img/land/${k}${n}.webp`;

// ---------- the version made of little squares is not a file: it is painted once from the drawn picture, so everything keeps its outline
const PX = new Map(), CELL = 18;
/** the picture as a canvas with few colours and hard edges */
async function pixels(n) {
  const im = new Image(); im.src = url(n, 'i'); await im.decode(); const w = GEO.W * CELL, h = Math.round((GEO.H + GEO.OVER) * CELL), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, w, h); const I = x.getImageData(0, 0, w, h), d = I.data;
  /* a palette out of the picture itself: the fullest box of colours is cut in two, again and again */ let B = [[]]; for (let i = 0; i < d.length; i += 4 * 7) if (d[i + 3] > 200) B[0].push([d[i], d[i + 1], d[i + 2]]); const span = b => [0, 1, 2].map(k => { let a = 255, z = 0; for (const c of b) { if (c[k] < a) a = c[k]; if (c[k] > z) z = c[k]; } return z - a; });
  while (B.length < 30) { let bi = -1, bs = 0, bk = 0; B.forEach((b, i) => { if (b.length < 2) return; const s = span(b), k = s.indexOf(Math.max(...s)), v = s[k] * Math.sqrt(b.length); if (v > bs) { bs = v; bi = i; bk = k; } }); if (bi < 0) break; const b = B[bi].sort((p, q) => p[bk] - q[bk]), m = b.length >> 1; B.splice(bi, 1, b.slice(0, m), b.slice(m)); }
  const P = B.map(b => b.reduce((s, c) => [s[0] + c[0], s[1] + c[1], s[2] + c[2]], [0, 0, 0]).map(v => v / b.length)).map(c => { const l = (c[0] + c[1] + c[2]) / 3; return c.map(v => Math.max(0, Math.min(255, l + (v - l) * 1.16))); }), memo = new Map(), M = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let j = 0, i = 0; j < h; j++) for (let q = 0; q < w; q++, i += 4) { const t = (M[(j & 3) * 4 + (q & 3)] / 16 - .47) * 7, r = d[i] + t, g = d[i + 1] + t, b = d[i + 2] + t, key = ((r >> 3) << 12) | ((g >> 3) << 6) | (b >> 3); let c = memo.get(key); if (!c) { let e = 1e9; for (const p of P) { const v = (p[0] - r) ** 2 * .9 + (p[1] - g) ** 2 * 1.3 + (p[2] - b) ** 2 * .7; if (v < e) { e = v; c = p; } } memo.set(key, c); } d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = d[i + 3] > 100 + t * 8 ? 255 : 0; }
  x.putImageData(I, 0, 0); return cv;
}
/** puts the picture of a land into a box, in the style of today. again and again is fine: it is only loaded once */
export function paint(box, c) {
  const { n } = landOf(c), s = styleNow(), k = `${s}${n}`; if (box.dataset.k === k) return; box.dataset.k = k;
  if (s === 'px') { const go = cv => { if (box.dataset.k !== k) return; const o = document.createElement('canvas'); o.width = cv.width; o.height = cv.height; o.getContext('2d').drawImage(cv, 0, 0); box.innerHTML = ''; box.append(o); box.classList.add('in'); }; if (PX.has(n)) return go(PX.get(n)); pixels(n).then(cv => { PX.set(n, cv); go(cv); }).catch(() => { box.dataset.k = ''; }); return; }
  const im = new Image(); im.alt = ''; im.decoding = 'async'; im.src = url(n, s === 'ink' ? 'i' : 'w'); const go = () => { if (box.dataset.k !== k) return; box.innerHTML = ''; box.append(im); requestAnimationFrame(() => box.classList.add('in')); }; im.decode().then(go, () => { if (im.naturalWidth) go(); else box.dataset.k = ''; });
}
/** far away again: gives the memory back */
export const unpaint = box => { if (!box.dataset.k) return; box.dataset.k = ''; box.innerHTML = ''; box.classList.remove('in'); };
/** loads the picture of a land before somebody needs it */
export const warm = c => { const i = new Image(); i.src = url(landOf(c).n, styleNow() === 'ink' ? 'i' : 'w'); };

/** the same land seen from inside: for the stage on the home page and for the scenes of the story */
export const side = c => { const L = landOf(c); return `<div class="sde v3" style="--sky:linear-gradient(${L.sky});--bg:${L.bg}"><img src="${url(L.n, 's')}" alt="" decoding="async"></div>`; };
/** a small square of the land, for lists */
export const chip = c => `<span class="lchp" style="--bg:${landOf(c).bg};background-image:url(${url(landOf(c).n, 's')}),linear-gradient(${landOf(c).sky})"></span>`;
