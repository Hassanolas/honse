// The piece sets, the styles they come in, and how a side gets a colour of its own.
export const STYLES = { '3d': ['3D', 'gem'], '2d': ['2D', 'brush'], pix: ['Pixel', 'grid-3x3'], ink: ['Ink', 'pencil'], gold: ['Gold and silver', 'trophy'], glass: ['Glass', 'sparkles'] };
const ALL = Object.keys(STYLES);
/** id: name, styles it has, fx: what happens when it moves or takes (setfx.js) */
export const SETS = {
  p3: { name: 'Horses', st: ALL, fx: 'neon' }, pir: { name: 'Pirate crew', st: ALL, fx: 'sea' }, bug: { name: 'Kingdom of bugs', st: ALL, fx: 'bug' }, toy: { name: 'Creepy toys', st: ALL, fx: 'toy' }, gry: { name: 'MARETU', st: ALL, fx: 'gry' }, gho: { name: 'Ghosts', st: ALL, fx: 'gho' }, swe: { name: 'Sweet shop', st: ALL, fx: 'swe' },
  kni: { name: 'Little knights', st: ['2d'], ext: 'svg', fx: 'toy' }, pap: { name: 'Cut-outs', st: ['2d'], ext: 'svg', fx: 'pap' }, classic: { name: 'Classic', st: ['2d'], ext: 'svg' }, toon: { name: 'Cartoon', st: ['2d'], ext: 'svg' }, pix: { name: '饕餮', st: ['pix'], ext: 'svg', secret: true },
};
export const styleOf = (set, st) => { const s = SETS[set] || SETS.p3; return s.st.includes(st) ? st : s.st[0]; };
const ID = s => (s === 'p3' ? 'hon' : s), sheet = (set, st) => `img/set/${ID(set)}-${st}.${st === 'pix' ? 'png' : 'webp'}`, ORDER = 'PNBRQK';
/** the pages in Claude carry the drawn sets inside the program, because they may only have so many files */
const inl = u => (globalThis.__svg && globalThis.__svg[u]) || u;
/** pieces that lie around as files of their own: the horses in 3D and the drawn sets */
export const single = (set, st) => (SETS[set].ext ? (side, k) => inl(`img/${set}/${side}${k}.${SETS[set].ext}`) : set === 'p3' && styleOf(set, st) === '3d' ? (side, k) => `img/p3/${side}${k}.webp` : null);
/** a small picture of one piece for a page: gives back the style of an element */
export function chip(set, st, side, k) { st = styleOf(set, st); const f = SETS[set].ext && single(set, st); return f ? `background:url(${f(side, k)}) center/100% 100%` : `background:url(${sheet(set, st)}) ${ORDER.indexOf(k) * 20}% ${side === 'w' ? 0 : 100}%/600% 200%${st === 'pix' ? ';image-rendering:pixelated' : ''}`; }

// ---------- a set is one picture with all twelve pieces. it gets cut apart once, and painted when a side has a colour of its own
const pics = new Map(), img = u => { if (!pics.has(u)) pics.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pics.delete(u); no(new Error(u)); }; i.src = u; })); return pics.get(u); }, made = new Map();
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
/** {K: url, …} for one side. colour: its own, or nothing for the way it is */
export function cut(set, st, side, colour) {
  st = styleOf(set, st); const key = [set, st, side, colour || ''].join(); if (made.has(key)) return made.get(key); const f = single(set, st); if (f && !colour) return Promise.resolve(Object.fromEntries([...ORDER].map(k => [k, f(side, k)])));
  const s = SETS[set], svg = !!s.ext, pix = st === 'pix', n = pix ? 36 : svg ? 180 : 240, T = colour && rgb(colour), job = (async () => {
    const out = {}, S = f ? null : await img(sheet(set, st)), mask = T && !svg ? await img(`img/set/${ID(set)}-mask.webp`) : null;
    await Promise.all([...ORDER].map(async (k, q) => {
      const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: !!T }), row = T ? 0 : side === 'w' ? 0 : 1; if (S) { const z = S.naturalWidth / 6; x.drawImage(S, q * z, row * z, z, z, 0, 0, n, n); } else x.drawImage(await img(f('w', k)), 0, 0, n, n);
      if (T) {
        const d = x.getImageData(0, 0, n, n), D = d.data; let M = null; if (mask) { const m = document.createElement('canvas'); m.width = m.height = n; const y = m.getContext('2d', { willReadFrequently: true }), z = mask.naturalWidth / 6; y.drawImage(mask, q * z, 0, z, z, pix ? 1 : 0, pix ? 1 : 0, pix ? n - 2 : n, pix ? n - 2 : n); M = y.getImageData(0, 0, n, n).data; }
        const ref = st === 'gold' ? 175 : st === 'glass' ? 215 : 232; for (let i = 0; i < D.length; i += 4) { if (!D[i + 3]) continue; const w = M ? M[i] / 255 : 1; if (w < .02) continue; const l = (D[i] * .3 + D[i + 1] * .59 + D[i + 2] * .11) / ref, hi = Math.max(0, Math.min(1, (l - 1) * 3.2)), e = Math.min(1, l); for (let j = 0; j < 3; j++) { const v = T[j] * e; D[i + j] = D[i + j] * (1 - w) + (v + (255 - v) * hi) * w; } }
        x.putImageData(d, 0, 0);
      }
      out[k] = URL.createObjectURL(await new Promise(r => c.toBlob(r)));
    })); return out;
  })(); made.set(key, job); job.catch(() => made.delete(key)); return job;
}
/** colours to pick from, and whole pairs that look good together */
export const COLS = ['#f6f1e7', '#ffe08a', '#ffb27a', '#ff8f8f', '#ff9ec9', '#c9a6ff', '#8fb8ff', '#7fe0e0', '#8fe0a4', '#c4d96a', '#c98a5a', '#9aa3ad', '#d3202a', '#d8602a', '#1f8f7f', '#2f62c9', '#6a3fb0', '#a02c6a', '#3a2a24', '#23262e'];
export const PAIRS = [['#f6f1e7', '#23262e'], ['#ffe08a', '#6a3fb0'], ['#ff9ec9', '#2f62c9'], ['#8fe0a4', '#a02c6a'], ['#7fe0e0', '#d3202a'], ['#ffb27a', '#1f8f7f'], ['#9aa3ad', '#d8602a'], ['#c9a6ff', '#3a2a24']];
