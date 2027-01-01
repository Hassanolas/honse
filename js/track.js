// The road of the Night Ride, only the rules: rows that never end, the same ones for the same seed. There is always a safe way through.
import { roll, seedOf } from './base.js';

export const COLS = 5, UP = [[-2, 1], [-1, 2], [1, 2], [2, 1]], ALL = [...UP, [-2, -1], [-1, -2], [1, -2], [2, -1]];
const D4 = [[0, 1], [1, 0], [0, -1], [-1, 0]], X4 = [[1, 1], [1, -1], [-1, -1], [-1, 1]];
export const WORTH = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 4 };
/** who comes from which row on */
const WHO = [[0, 'p'], [16, 'pppn'], [34, 'ppnb'], [62, 'pnbbk'], [96, 'pnbrk'], [140, 'pnbrrq'], [200, 'nbrqq']];

/** a land is this long. its last rows belong to the big one that waits there: nobody else stands around, and nothing is missing in the road */
export const LAND = 90, ZONE = 14;
export const zone = r => r >= LAND - ZONE && r % LAND >= LAND - ZONE;
/** a fork: on this row nobody stands, and there is a door of light on each side */
export const fork = r => r > 10 && r % 30 === 20 && !zone(r);
/** some of them only look every other bar: four beats awake, four beats with their eyes closed. all of them together, so everybody can hear when to run */
export const awake = b => ((b % 8) + 8) % 8 < 4;

export class Track {
  constructor(seed, base = 0) { this.base = base; this.st = { s: seedOf('ride' + seed) }; this.rows = []; this.way = new Set(); this.p = [2, 0]; this.top = 0; this.bt = 0; }
  key(c, r) { return r * COLS + c; }
  row(r) { while (this.rows.length <= r + 6) this.build(); return this.rows[r]; }
  cell(c, r) { return c < 0 || c >= COLS || r < 0 ? null : this.row(r)[c]; }
  /** the squares a piece on (c, r) looks at. up on the screen is a bigger row, pawns look down */
  eyes(c, r, t = this.rows[r] && this.rows[r][c].p) {
    const o = [], put = (x, y) => { if (x >= 0 && x < COLS && y >= 0) { o.push([x, y]); return true; } return false; }, go = (d, n) => { for (const [a, b] of d) for (let i = 1; i <= n; i++) { const x = c + a * i, y = r + b * i; if (!put(x, y)) break; const z = this.rows[y] && this.rows[y][x]; if (z && z.p) break; } };
    if (t === 'p') { put(c - 1, r - 1); put(c + 1, r - 1); } else if (t === 'n') for (const [a, b] of ALL) put(c + a, r + b); else if (t === 'b') go(X4, 4); else if (t === 'r') go(D4, 4); else if (t === 'q') go([...D4, ...X4], 3); else if (t === 'k') go([...D4, ...X4], 1); return o;
  }
  /** is this square red? steady: only those who never close their eyes */
  red(c, r, steady = false) { for (let y = Math.max(0, r - 4); y <= r + 4; y++) { const R = this.rows[y]; if (!R) continue; for (let x = 0; x < COLS; x++) if (R[x].p && !(R[x].b && (steady || !awake(this.bt))) && !(x === c && y === r) && this.eyes(x, y).some(e => e[0] === c && e[1] === r)) return [x, y]; } return null; }
  /** twelve more rows */
  build() {
    const a = this.rows.length, n = 12, R = () => roll(this.st), lv = Math.min(1, (a + this.base) / 260); for (let i = 0; i < n; i++) this.rows.push(Array.from({ length: COLS }, () => ({ p: '', h: 0, n: 0, t: '' })));
    // the safe way first
    const P = []; if (!a) this.way.add(this.key(2, 0)); let g = 200; while (this.p[1] < a + n - 2 && g--) { const m = UP.map(([x, y]) => [this.p[0] + x, this.p[1] + y]).filter(([x, y]) => x >= 0 && x < COLS && y < a + n); if (!m.length) break; const f = m.filter(([x, y]) => { const z = this.rows[y][x]; return !z.h && !z.p && !this.red(x, y, true); }); if (f.length) m.splice(0, 9, ...f); else for (const [x, y] of m) { this.rows[y][x].p = ''; this.rows[y][x].h = 0; for (let z = this.red(x, y, true); z; z = this.red(x, y, true)) this.rows[z[1]][z[0]].p = ''; } this.p = m[Math.floor(R() * m.length)]; this.way.add(this.key(...this.p)); P.push(this.p); }
    const mix = WHO.filter(w => a + this.base >= w[0] - 6).pop()[1], ways = () => { const o = []; for (let y = Math.max(0, a - 5); y < a + n; y++) for (let x = 0; x < COLS; x++) if (this.way.has(this.key(x, y))) o.push([x, y]); return o; }, W = ways();
    const fits = (x, y) => { const e = this.eyes(x, y); return !e.some(([u, v]) => this.way.has(this.key(u, v)) && !(u === x && v === y)); };
    const want = a < 8 ? 0 : Math.round(4 + lv * 5 + R() * 2); let put = 0, tr = 90; while (put < want && tr--) { const x = Math.floor(R() * COLS), y = a + Math.floor(R() * n), C = this.rows[y][x]; if (y < 8 || C.p || C.h || zone(y) || fork(y)) continue; const on = this.way.has(this.key(x, y)); if (on && R() > .22) continue; C.p = mix[Math.floor(R() * mix.length)]; const bad = !fits(x, y) || W.some(([u, v]) => { const z = this.red(u, v, true); return z; }); if (bad) C.p = ''; else put++; }
    if (a > 10 && a % 36 === 0) { const z = P[Math.floor(R() * P.length)]; if (z) Object.assign(this.rows[z[1]][z[0]], { p: '', n: 0, t: a % 108 === 0 ? 'h' : 'brqsm'[Math.floor(R() * 5)] }); }
    for (let go = 1; go;) { go = 0; for (const [u, v] of ways()) for (let z = this.red(u, v, true); z; z = this.red(u, v, true)) { this.rows[z[1]][z[0]].p = ''; go = 1; } } // whoever still looks at the safe way has to go
    if (a > 20) for (let i = 0; i < 2 + lv * 3; i++) { const x = Math.floor(R() * COLS), y = a + Math.floor(R() * (n - 1)); if (!this.way.has(this.key(x, y)) && !this.rows[y][x].p && !zone(y) && !fork(y)) this.rows[y][x].h = 1; }
    // springs: from one square of the safe way to another one further up
    if (a > 20 && R() < .62) { const c = P.filter(([x, y]) => !zone(y) && !this.rows[y][x].p && !this.rows[y][x].t), [x, y] = c[Math.floor(R() * c.length)] || [], to = c.find(([, v]) => y !== undefined && v >= y + 4 && v <= y + 7); if (to) this.rows[y][x].j = to; }
    // and the ones who blink. they may look at the safe way, because half of the time they don't
    if (a >= 48) for (let i = 0, n1 = 1 + Math.round(lv * 2), g1 = 30; i < n1 && g1--;) { const x = Math.floor(R() * COLS), y = a + 1 + Math.floor(R() * (n - 2)), C = this.rows[y][x]; if (C.p || C.h || C.t || C.j || zone(y) || fork(y) || this.way.has(this.key(x, y))) continue; Object.assign(C, { p: 'brq'[Math.floor(R() * (lv > .5 ? 3 : 2))], b: 1, n: 0 }); i++; }
    for (const [x, y] of P) if (!this.rows[y][x].p && R() < .42) this.rows[y][x].n = 1; for (let i = 0; i < 4; i++) { const x = Math.floor(R() * COLS), y = a + Math.floor(R() * n), C = this.rows[y][x]; if (!C.p && !C.h) C.n = 1; }
    if (a % 60 === 0) for (const k of this.way) if (k < (a - 12) * COLS) this.way.delete(k);
  }
}
/** where he can go: like a horse, or for a few jumps like somebody else */
export function reach(T, c, r, as) {
  const o = [], ok = (x, y) => { const z = T.cell(x, y); return z && !z.h; }; if (!as) { for (const [a, b] of ALL) if (r + b >= 0 && ok(c + a, r + b)) o.push([c + a, r + b]); return o; }
  for (const [a, b] of as === 'b' ? X4 : as === 'r' ? D4 : [...D4, ...X4]) for (let i = 1; i <= 4; i++) { const x = c + a * i, y = r + b * i; if (y < 0 || !ok(x, y)) break; o.push([x, y]); if (T.cell(x, y).p) break; } return o;
}
