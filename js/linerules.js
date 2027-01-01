// The Last Line, the rules: they come from the top, you have a few pieces at the bottom. Everybody shows where they go next. Nothing in here draws.
export const W = 8, H = 8;
/** what comes down. cost: how much of a wave it uses up, hp: how many hits, wait: how many turns it rests between two steps */
export const FOES = { p: { cost: 1, hp: 1, wait: 0, t: 'Pawn' }, s: { c: 'p', cost: 2, hp: 2, wait: 0, t: 'Pawn with a shield' }, n: { cost: 3, hp: 1, wait: 1, t: 'Horse' }, b: { cost: 3, hp: 1, wait: 1, t: 'Bishop' }, r: { cost: 4, hp: 1, wait: 2, t: 'Rook' }, k: { cost: 9, hp: 3, wait: 1, t: 'King' }, q: { cost: 8, hp: 2, wait: 1, t: 'Queen' } };
const D = { N: [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]], B: [[1, 1], [1, -1], [-1, -1], [-1, 1]], R: [[1, 0], [0, 1], [-1, 0], [0, -1]] }; D.Q = [...D.B, ...D.R]; D.K = D.Q;
/** the things one can pick after a wave. max: how often */
export const GIFTS = {
  N: { t: 'A horse', s: 'Jumps over everybody', c: 'N', w: 5 }, B: { t: 'A bishop', s: 'Slides along the diagonals', c: 'B', w: 5 }, R: { t: 'A rook', s: 'Holds a whole row', c: 'R', w: 3, from: 3 }, Q: { t: 'The queen', s: 'Goes wherever she wants', c: 'Q', w: 1, from: 6, max: 1 }, P: { t: 'Two pawns', s: 'They stand in the way, and hit sideways', c: 'P', w: 4 },
  heart: { t: 'A heart', s: 'One more may get through', ic: 'heart', w: 4 }, two: { t: 'Twice', s: 'Once in every wave you may move two times', ic: 'chevrons-right', w: 3, max: 2 }, gate: { t: 'The gate', s: 'The first one who gets through in a wave doesn\'t count', ic: 'door-closed', w: 3, max: 1 }, ice: { t: 'Cold feet', s: 'Every fifth turn they stand still', ic: 'snowflake', w: 3, max: 1 }, loud: { t: 'Loud hit', s: 'Whoever stands right next to the one you take goes one step back', ic: 'volume-2', w: 3, max: 1 }, sharp: { t: 'Sharp', s: 'Shields don\'t help them any more', ic: 'sword', w: 2, max: 1, from: 4 }, home: { t: 'Come back', s: 'The last piece you lost comes back', ic: 'undo-2', w: 4, need: G => G.lost.length },
};
const free = (G, x, y) => x >= 0 && y >= 0 && x < W && y < H && !at(G, x, y);
export const at = (G, x, y) => G.me.find(p => p.x === x && p.y === y) || G.foes.find(f => f.x === x && f.y === y) || null;
const foe = (G, x, y) => G.foes.find(f => f.x === x && f.y === y), mine = (G, x, y) => G.me.find(p => p.x === x && p.y === y);
export function start(rand = Math.random) { const G = { r: rand, id: 1, wave: 0, turn: 0, hp: 3, me: [], foes: [], lost: [], up: {}, queue: [], took: 0, over: false }; for (const [t, x] of [['R', 0], ['N', 2], ['B', 5], ['N', 6]]) G.me.push({ id: G.id++, t, x, y: 0 }); nextWave(G); return G; }
/** fills the line of those who wait outside */
export function nextWave(G) {
  G.wave++; G.turn = 0; G.tw = G.up.two || 0; G.gt = !!G.up.gate; let b = Math.round(2 + G.wave * 1.7 + G.wave * G.wave * .11), L = []; const boss = G.wave % 5 === 0; if (boss) { const t = G.wave % 10 === 0 ? 'q' : 'k'; L.push(t); b -= Math.round(FOES[t].cost * .7); } const P = [['p', 5]]; if (G.wave > 2) P.push(['s', 2]); if (G.wave > 1) P.push(['n', 2]); if (G.wave > 3) P.push(['b', 2]); if (G.wave > 4) P.push(['r', 1.6]);
  while (b > 0) { const Q = P.filter(([t]) => FOES[t].cost <= b), s = Q.reduce((n, q) => n + q[1], 0); let r = G.r() * s, t = Q[0][0]; for (const [k, w] of Q) { r -= w; if (r <= 0) { t = k; break; } } L.push(t); b -= FOES[t].cost; } if (boss) L.splice(Math.floor(L.length / 2), 0, L.shift()); G.queue = L; spawn(G); return G;
}
const per = G => 1 + (G.wave > 3 ? 1 : 0) + (G.wave > 8 ? 1 : 0) + (G.wave > 13 ? 1 : 0);
function spawn(G) { const out = []; for (let k = 0; k < per(G) && G.queue.length; k++) { const X = Array.from({ length: W }, (_, x) => x).filter(x => free(G, x, H - 1)); if (!X.length) break; const t = G.queue.shift(), x = X[Math.floor(G.r() * X.length)], f = { id: G.id++, t, x, y: H - 1, hp: FOES[t].hp, w: FOES[t].wait }; G.foes.push(f); out.push(f); } return out; }
/** where one of yours can go: [{ x, y, hit }] */
export function moves(G, p) {
  const o = [], add = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= H || mine(G, x, y)) return false; const f = foe(G, x, y); o.push({ x, y, hit: f || null }); return !f; }; if (p.t === 'P') { if (free(G, p.x, p.y + 1)) o.push({ x: p.x, y: p.y + 1, hit: null }); for (const d of [-1, 1]) if (foe(G, p.x + d, p.y + 1)) o.push({ x: p.x + d, y: p.y + 1, hit: foe(G, p.x + d, p.y + 1) }); return o; }
  for (const [a, b] of D[p.t]) { if (p.t === 'N' || p.t === 'K') add(p.x + a, p.y + b); else for (let i = 1; i < 8 && add(p.x + a * i, p.y + b * i); i++); } return o;
}
/** you move. gives back what happened: { took, hurt, again: the same piece may take another one } */
export function move(G, p, x, y) {
  const f = foe(G, x, y), r = { took: null, hurt: null, again: false, pushed: [] }; if (f) { f.hp -= G.up.sharp && f.t === 's' ? 2 : 1; if (f.hp > 0) { r.hurt = f; f.w = Math.max(f.w, 1); const b = { x: p.x, y: p.y }; /* a hit that does not take: you stay where you were, and they stumble back */ if (f.y < H - 1 && free(G, f.x, f.y + 1)) f.y++; r.stay = b; return r; } G.foes = G.foes.filter(z => z !== f); G.took++; r.took = f; }
  p.x = x; p.y = y; if (p.t === 'P' && y === H - 1) { p.t = 'Q'; r.queen = true; } if (r.took && G.up.loud) for (const z of G.foes) if (Math.abs(z.x - x) <= 1 && Math.abs(z.y - y) <= 1 && z.y < H - 1 && free(G, z.x, z.y + 1)) { z.y++; r.pushed.push(z); } r.again = !!r.took && moves(G, p).some(m => m.hit); return r;
}
const slide = (G, f, dx, dy, max) => { let x = f.x, y = f.y, n = 0; while (n < max) { const a = x + dx, b = y + dy; if (b < 0) return { x: a, y: -1, out: true }; if (a < 0 || a >= W) break; const m = mine(G, a, b); if (m) return { x: a, y: b, hit: m }; if (foe(G, a, b)) break; x = a; y = b; n++; } return n ? { x, y } : null; };
/** what one of them does next, if nothing changes: { x, y, hit, out } or null when it waits or is stuck */
export function plan(G, f) {
  if (frozen(G) || f.w > 0) return null; const c = FOES[f.t].c || f.t; if (c === 'p') { for (const d of [-1, 1]) { const m = mine(G, f.x + d, f.y - 1); if (m) return { x: m.x, y: m.y, hit: m }; } if (f.y === 0) return { x: f.x, y: -1, out: true }; return free(G, f.x, f.y - 1) ? { x: f.x, y: f.y - 1 } : null; }
  const O = []; if (c === 'n') for (const [a, b] of D.N) { if (b > 0) continue; const x = f.x + a, y = f.y + b; if (x < 0 || x >= W) continue; if (y < 0) { O.push({ x, y: -1, out: true }); continue; } const m = mine(G, x, y); if (m) O.push({ x, y, hit: m }); else if (!foe(G, x, y)) O.push({ x, y }); }
  if (c === 'b') for (const d of [-1, 1]) { const s = slide(G, f, d, -1, 2); if (s) O.push(s); } if (c === 'r') { const s = slide(G, f, 0, -1, 8); if (s) O.push(s); } if (c === 'k') for (const d of [0, -1, 1]) { const s = slide(G, f, d, -1, 1); if (s) O.push(s); } if (c === 'q') for (const d of [0, -1, 1]) { const s = slide(G, f, d, -1, 2); if (s) O.push(s); }
  if (!O.length) return null; const V = { P: 1, N: 3, B: 3, R: 5, Q: 9 }, v = o => (o.out ? 50 : 0) + (o.hit ? 10 + V[o.hit.t] : 0) - Math.max(0, o.y) - Math.abs(o.x - 3.5) * .01; return O.sort((a, b) => v(b) - v(a))[0];
}
export const frozen = G => !!G.up.ice && G.turn % 5 === 4;
/** they move, from the bottom up. gives back a list of what happened */
export function foesMove(G) {
  const ev = []; for (const f of [...G.foes].sort((a, b) => a.y - b.y || a.x - b.x)) { if (frozen(G)) break; if (f.w > 0) { f.w--; continue; } const q = plan(G, f); if (!q) continue; f.w = FOES[f.t].wait; if (q.out) { G.foes = G.foes.filter(z => z !== f); if (G.gt) { G.gt = false; ev.push({ k: 'gate', f }); } else { G.hp--; ev.push({ k: 'out', f }); } continue; } if (q.hit) { G.me = G.me.filter(z => z !== q.hit); G.lost.push(q.hit.t); ev.push({ k: 'hit', f, p: q.hit }); } f.x = q.x; f.y = q.y; }
  G.turn++; const S = spawn(G); if (S.length) ev.push({ k: 'new', L: S }); if (G.hp <= 0 || (!G.me.length && G.foes.length)) G.over = true; G.clear = !G.over && !G.foes.length && !G.queue.length; return ev;
}
/** three things to choose from */
export function offer(G) { const L = Object.entries(GIFTS).filter(([k, g]) => (!g.from || G.wave >= g.from) && !(g.max && (G.up[k] || 0) >= g.max) && !(g.need && !g.need(G)) && !(g.c && G.me.length >= 7)), o = []; while (o.length < 3 && L.length) { let r = G.r() * L.reduce((n, x) => n + x[1].w, 0), i = 0; for (; i < L.length - 1; i++) { r -= L[i][1].w; if (r <= 0) break; } o.push(L.splice(i, 1)[0][0]); } return o; }
const spot = G => { const X = []; for (let y = 0; y < 3; y++) { for (let x = 0; x < W; x++) if (free(G, x, y)) X.push([x, y]); if (X.length) return X[Math.floor(G.r() * X.length)]; } return [0, 0]; };
export function take(G, k) { const put = t => { const [x, y] = spot(G); G.me.push({ id: G.id++, t, x, y }); }; if (GIFTS[k].c) { put(k); if (k === 'P') put('P'); if (GIFTS[k].max) G.up[k] = (G.up[k] || 0) + 1; } else if (k === 'heart') G.hp++; else if (k === 'home') put(G.lost.pop()); else G.up[k] = (G.up[k] || 0) + 1; }
