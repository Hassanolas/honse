// The Heist, the rules: you sneak through a room, the guards walk their rounds. Nobody may see you when they look. Nothing in here draws.
const D = { N: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], B: [[1, 1], [1, -1], [-1, -1], [-1, 1]], R: [[1, 0], [0, 1], [-1, 0], [0, -1]] }; D.Q = [...D.B, ...D.R]; D.K = D.Q;
/** a level: w, h, me [x, y], t: what you are, goal [x, y], back: 1 = and back to the door, wl: walls, g: guards [what, [[x, y], ...] the round they walk] */
export const wall = (L, x, y) => x < 0 || y < 0 || x >= L.w || y >= L.h || L.wl.some(q => q[0] === x && q[1] === y);
/** where a guard is at a certain time. rounds go there and back, unless the last square is next to the first one */
export const spot = (g, t) => { const r = g[1], n = r.length; if (n < 2) return r[0]; const [a, b] = [r[0], r[n - 1]], ring = n > 2 && Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1; if (ring) return r[t % n]; const p = 2 * n - 2, k = t % p; return r[k < n ? k : p - k]; };
export const period = g => { const r = g[1], n = r.length; if (n < 2) return 1; const a = r[0], b = r[n - 1]; return n > 2 && Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) === 1 ? n : 2 * n - 2; };
/** the squares a guard sees at a time. alive: who is still there. me: you stand in the way, too */
export function sees(L, i, t, alive, me = null) {
  const g = L.g[i], [x, y] = spot(g, t), k = g[0].toUpperCase(), o = [], full = (a, b) => L.g.some((q, j) => j !== i && alive[j] && (([p, r]) => p === a && r === b)(spot(q, t))) || (me && me[0] === a && me[1] === b); if (k === 'P') { for (const d of [-1, 1]) if (!wall(L, x + d, y - 1)) o.push([x + d, y - 1]); return o; }
  for (const [a, b] of D[k]) for (let n = 1; n < (k === 'N' || k === 'K' ? 2 : 9); n++) { const p = x + a * n, q = y + b * n; if (wall(L, p, q)) break; o.push([p, q]); if (full(p, q)) break; } return o;
}
export const seen = (L, x, y, t, alive) => L.g.findIndex((_, i) => alive[i] && sees(L, i, t, alive, [x, y]).some(q => q[0] === x && q[1] === y));
/** where you can go now: [{ x, y, take: number of the guard that stands there or -1 }] */
export function moves(L, me, t, alive) { const o = [], at = (x, y) => L.g.findIndex((g, i) => alive[i] && (([p, q]) => p === x && q === y)(spot(g, t))); for (const [a, b] of D[L.t]) for (let n = 1; n < (L.t === 'N' || L.t === 'K' ? 2 : 9); n++) { const x = me[0] + a * n, y = me[1] + b * n; if (wall(L, x, y)) break; const k = at(x, y); o.push({ x, y, take: k }); if (k >= 0) break; } return o; }
/** one step: you go, they walk, they look. { me, t, alive, got, by: who saw you, won } */
export function step(L, S, m) { const alive = S.alive.map((a, i) => a && i !== m.take), t = S.t + 1, me = [m.x, m.y], got = S.got || (m.x === L.goal[0] && m.y === L.goal[1]), won = got && (!L.back || (m.x === L.me[0] && m.y === L.me[1])), run = L.g.findIndex((g, i) => alive[i] && (([x, y]) => x === m.x && y === m.y)(spot(g, t))), by = run >= 0 ? run : seen(L, m.x, m.y, t, alive); return { me, t, alive, got, by, won: won && by < 0, n: (S.n || 0) + 1, took: (S.took || 0) + (m.take >= 0 ? 1 : 0) }; }
export const begin = L => ({ me: [...L.me], t: 0, alive: L.g.map(() => true), got: false, by: -1, n: 0, took: 0 });
/** the shortest way, or null. clean: without taking anybody */
export function solve(L, { clean = false, from = null, max = 40 } = {}) {
  const P = L.g.reduce((n, g) => { const p = period(g), gcd = (a, b) => (b ? gcd(b, a % b) : a); return n * p / gcd(n, p); }, 1), key = s => `${s.me}|${s.t % P}|${s.alive.map(Number).join('')}|${s.got ? 1 : 0}`, a = from || begin(L); let Q = [{ s: a, p: [] }]; const was = new Set([key(a)]); let n = 0;
  for (let d = 0; d < max && Q.length; d++) { const N = []; for (const { s, p } of Q) for (const m of moves(L, s.me, s.t, s.alive)) { if (clean && m.take >= 0) continue; const r = step(L, s, m); n++; if (r.by >= 0) continue; if (r.won) return { way: [...p, [m.x, m.y]], n: d + 1, looked: n }; const k = key(r); if (was.has(k)) continue; was.add(k); N.push({ s: r, p: [...p, [m.x, m.y]] }); } Q = N; } return null;
}
