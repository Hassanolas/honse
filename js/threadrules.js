// Red Thread, the rules. Two or three dolls hang on one thread: when one of them moves, the others are dragged along by exactly the same way. Nothing in here draws.
const D = { N: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], B: [[1, 1], [1, -1], [-1, -1], [-1, 1]], R: [[1, 0], [0, 1], [-1, 0], [0, -1]] }; D.Q = [...D.B, ...D.R]; D.K = D.Q;
const one = t => t === 'N' || t === 'K';
/** a level: w, h, d: my dolls [what, x, y], e: theirs [what, x, y], wl: walls, ho: holes, sc: scissors or null, n: the shortest way. eyes: 1 = nobody may stand where they look */
export const begin = L => ({ d: L.d.map(q => [q[1], q[2]]), a: L.e.map(() => 1), cut: 0, n: 0 });
const is = (Q, x, y) => Q.some(q => q[0] === x && q[1] === y), out = (L, x, y) => x < 0 || y < 0 || x >= L.w || y >= L.h;
/** the squares one of theirs looks at, with everybody where they are now */
export function looks(L, s, i) { const [t, x, y] = L.e[i], o = []; if (t === 'P') { for (const d of [-1, 1]) if (!out(L, x + d, y - 1) && !is(L.wl, x + d, y - 1)) o.push([x + d, y - 1]); return o; } for (const [a, b] of D[t]) for (let n = 1; n < (one(t) ? 2 : 9); n++) { const p = x + a * n, q = y + b * n; if (out(L, p, q) || is(L.wl, p, q)) break; o.push([p, q]); if (is(s.d, p, q) || L.e.some((e, j) => s.a[j] && e[1] === p && e[2] === q)) break; } return o; }
export const seen = (L, s) => { if (!L.eyes) return null; for (let i = 0; i < L.e.length; i++) if (s.a[i]) { const k = looks(L, s, i).find(q => is(s.d, q[0], q[1])); if (k) return { by: i, at: k }; } return null; };
/** one try: doll i goes by [dx, dy]. gives { ok, s, why: 'edge' | 'hole' | 'seen', at, took } */
export function step(L, s, i, dx, dy) {
  const d = s.d.map((q, j) => (j === i || !s.cut ? [q[0] + dx, q[1] + dy] : q)); for (let j = 0; j < d.length; j++) { const [x, y] = d[j]; if (out(L, x, y) || is(L.wl, x, y)) return { ok: 0, why: 'edge', who: j, at: [x, y] }; if (is(L.ho, x, y)) return { ok: 0, why: 'hole', who: j, at: [x, y] }; if (d.some((q, k) => k !== j && q[0] === x && q[1] === y)) return { ok: 0, why: 'edge', who: j, at: [x, y] }; }
  const took = L.e.map((e, j) => (s.a[j] && is(d, e[1], e[2]) ? j : -1)).filter(j => j >= 0), a = s.a.map((v, j) => (took.includes(j) ? 0 : v)), cut = s.cut || (L.sc && is(d, L.sc[0], L.sc[1]) ? 1 : 0), n = { d, a, cut, n: s.n + 1 }, v = seen(L, n); if (v) return { ok: 0, why: 'seen', who: d.findIndex(q => q[0] === v.at[0] && q[1] === v.at[1]), at: v.at, by: v.by }; return { ok: 1, s: n, took, won: a.every(x => !x), snip: cut && !s.cut };
}
/** everything doll i could do: [{ dx, dy, x, y, r }] */
export function moves(L, s, i) { const [x0, y0] = s.d[i], t = L.d[i][0], o = []; for (const [a, b] of D[t]) for (let n = 1; n < (one(t) ? 2 : 9); n++) { const x = x0 + a * n, y = y0 + b * n; if (out(L, x, y) || is(L.wl, x, y)) break; const r = step(L, s, i, a * n, b * n); o.push({ dx: a * n, dy: b * n, x, y, r }); if (!one(t) && (is(L.ho, x, y) || s.d.some((q, j) => j !== i && q[0] === x && q[1] === y) || L.e.some((e, j) => s.a[j] && e[1] === x && e[2] === y))) break; } return o; }
const key = s => `${s.d.flat()}|${s.a.join('')}|${s.cut}`;
/** the shortest way. nocut: without the scissors */
export function solve(L, { from = null, nocut = false, max = 14, cap = 6e4 } = {}) {
  const a = from || begin(L); let Q = [{ s: a, p: null }]; const was = new Map([[key(a), 1]]); let looked = 0; for (let n = 0; n < max && Q.length; n++) { const N = []; for (const q of Q) for (let i = 0; i < q.s.d.length; i++) for (const m of moves(L, q.s, i)) { if (!m.r.ok || (nocut && m.r.s.cut)) continue; if (++looked > cap) return null; const k = key(m.r.s); if (m.r.won) { const way = [[i, m.x, m.y]]; for (let z = q; z.p; z = z.p) way.unshift(z.m); return { n: n + 1, way, looked }; } if (was.has(k)) continue; was.set(k, 1); N.push({ s: m.r.s, p: q, m: [i, m.x, m.y] }); } Q = N; } return null;
}
