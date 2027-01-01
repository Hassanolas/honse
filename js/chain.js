// One Chain: the rules. A level is a small picture, everything in it can be taken in one go.
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]], X4 = [[1, -1], [1, 1], [-1, 1], [-1, -1]], D8 = [...D4, ...X4], N8 = [[1, 2], [1, -2], [-1, 2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]], TWO = D8.map(([a, b]) => [a * 2, b * 2]), BOX = []; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (a || b) BOX.push([a, b]);
/** how he moves after he took one of them: jumps, or lines so far. 1: through everybody */
const WAYS = { n: [N8], m: [TWO], j: [BOX], b: [0, X4, 9], r: [0, D4, 9], t: [0, D4, 9], q: [0, D8, 9], k: [0, D8, 1], d: [0, D8, 1], c: [0, D8, 1], e: [0, D8, 1], s: [0, D8, 2], u: [0, D8, 3], g: [0, D8, 3, 1] };
/** the picture of a level as a room. . floor, # hole, I pillar, @ horse, & second horse, small letter: somebody, 1 2: mirrors, = loose board, X: a friend in the way, D: the door */
export function level(rows, r = {}) {
  const L = typeof rows === 'string' ? rows.split('/') : rows, R = { w: L[0].length, h: L.length, holes: [], pil: [], foes: [], me: null, me2: null, crack: [], gates: [], pals: [], as: 'n', as2: 'n', on: 0, door: null, r, n: 0 }; let id = 0;
  L.forEach((l, y) => [...l].forEach((c, x) => { const i = y * R.w + x; if (c === '#') R.holes.push(i); else if (c === 'I') { R.holes.push(i); R.pil.push(i); } else if (c === '@') R.me = { x, y }; else if (c === '&') R.me2 = { x, y }; else if (c === '1' || c === '2') R.gates[+c - 1] = i; else if (c === '=') R.crack.push(i); else if (c === 'X') R.pals.push({ id: 900 + i, t: 'p', x, y }); else if (c === 'D') R.door = [x, y]; else if (/[a-z]/.test(c)) R.foes.push({ id: ++id, t: c, x, y, zz: 0 }); }));
  for (const [k, v] of Object.entries(r.on || {})) { const [x, y] = k.split(',').map(Number), i = y * R.w + x; if (v === '=') R.crack.push(i); if (v === '1' || v === '2') R.gates[+v - 1] = i; const f = R.foes.find(z => z.x === x && z.y === y); if (f && /^\d$/.test(v) && v > 2) f.num = +v - 2; } // what lies under somebody
  if (r.fall) R.crack = Array.from({ length: R.w * R.h }, (_, i) => i).filter(i => !R.holes.includes(i)); if (r.num) r.num.forEach(([x, y], i) => { const f = R.foes.find(z => z.x === x && z.y === y); f.num = i + 1; });
  for (const [x, y, a, b] of r.mv || []) { const f = R.foes.find(z => z.x === x && z.y === y); if (f) f.mv = [a, b]; } for (const [x, y] of r.ice || []) { const f = R.foes.find(z => z.x === x && z.y === y); if (f) f.ice = 1; } return R;
}
export const at = (R, x, y) => R.foes.find(f => f.x === x && f.y === y);
const inn = (R, x, y) => x >= 0 && y >= 0 && x < R.w && y < R.h;
/** whom he can take now (or the door). h: which horse */
export function takes(R, h = R.on) {
  const me = h ? R.me2 : R.me, ot = h ? R.me : R.me2, as0 = h ? R.as2 : R.as; if (!me) return []; const as = as0 === 'p' && me.y === 0 ? 'q' : as0, o = [], left = R.foes.filter(f => f.t !== 'c').length, busy = (x, y) => R.pals.some(p => p.x === x && p.y === y) || (ot && ot.x === x && ot.y === y);
  const see = (x, y) => { const f = at(R, x, y); if (f) { if (may(R, f, as0, left)) o.push([x, y, f]); return true; } if (R.door && !left && R.door[0] === x && R.door[1] === y) o.push([x, y, null]); return busy(x, y); };
  if (as === 'p') { for (const a of [-1, 1]) if (inn(R, me.x + a, me.y - 1)) { const f = at(R, me.x + a, me.y - 1); if (f && may(R, f, as0, left)) o.push([f.x, f.y, f]); } if (R.door && !left && R.door[0] === me.x && R.door[1] === me.y - 1) o.push([...R.door, null]); return o; }
  const [J, L, far, th] = WAYS[as]; if (J) { for (const [a, b] of J) { const x = me.x + a, y = me.y + b; if (inn(R, x, y) && !R.holes.includes(y * R.w + x)) see(x, y); } return o; }
  for (const [a, b] of L) for (let i = 1; i <= far; i++) { const x = me.x + a * i, y = me.y + b * i; if (!inn(R, x, y) || R.holes.includes(y * R.w + x)) break; if (see(x, y) && !th) break; if (th && busy(x, y)) break; } if (as === 'e') { const z = R.foes.find(f => f.t === 'e'); if (z && !o.some(q => q[2] === z) && may(R, z, as0, left)) o.push([z.x, z.y, z]); } return o;
}
/** rules of a level: who has to be last, never the same twice, numbers */
function may(R, f, as, left) { const r = R.r; if (f.ice) return false; if (r.last && f.t === r.last && left > 1) return false; if (r.alt && R.n && f.t === as) return false; if (f.num && R.foes.some(z => z.num && z.num < f.num)) return false; return true; }
/** he takes that one. gives back the new room and what happened */
export function take(R, x, y, h = R.on) {
  const me = h ? R.me2 : R.me, f = at(R, x, y), ev = [{ k: 'go', from: [me.x, me.y], to: [x, y], as: h ? R.as2 : R.as, take: !!f, h }], Q = { ...R, n: R.n + 1, on: h, foes: R.foes.filter(z => z !== f), holes: R.holes, crack: R.crack }, a = me.y * R.w + me.x, b = y * R.w + x; let p = { x, y }, as = f ? f.t : R.as;
  if (R.crack.includes(a)) { Q.holes = [...Q.holes, a]; Q.crack = Q.crack.filter(i => i !== a); ev.push({ k: 'fall', i: a }); } if (f) ev.push({ k: 'gone', f, how: 'take', c: 0, chain: Q.n });
  if (f && f.t === 'w') { const B = Q.foes.filter(z => Math.max(Math.abs(z.x - x), Math.abs(z.y - y)) === 1); ev.push({ k: 'boom', x, y, far: 1 }); for (const z of B) ev.push({ k: 'gone', f: z, how: 'boom', c: 0, chain: Q.n }); Q.foes = Q.foes.filter(z => !B.includes(z)); as = 'n'; }
  { const q = f && R.r.pt && R.r.pt.find(q => q[0] === x && q[1] === y); if (q) { as = q[2]; ev.push({ k: 'paint9', t: as }); } } // a painted square: from here he moves like what is painted on it
  if (f && R.gates.length === 2 && R.gates.includes(b)) { const o = R.gates[1 - R.gates.indexOf(b)], u = o % R.w, v = (o - u) / R.w; if (!at(Q, u, v)) { p = { x: u, y: v }; ev.push({ k: 'gate', from: [x, y], to: [u, v], h }); } } if (!f) Q.out = 1;
  if (h) { Q.me2 = p; Q.as2 = as; } else { Q.me = p; Q.as = as; }
  // he is warm: whoever stands next to him thaws. and some of them take a walk whenever somebody is gone
  if (f) { Q.foes = Q.foes.map(z => { if (!z.ice || Math.max(Math.abs(z.x - p.x), Math.abs(z.y - p.y)) !== 1) return z; const q = { ...z, ice: 0 }; ev.push({ k: 'melt', f: q }); return q; }); for (let i = 0; i < Q.foes.length; i++) { const z = Q.foes[i]; if (!z.mv || z.ice) continue; const a = z.x + z.mv[0], b = z.y + z.mv[1], no = !inn(Q, a, b) || Q.holes.includes(b * Q.w + a) || at(Q, a, b) || Q.pals.some(q => q.x === a && q.y === b) || (Q.me.x === a && Q.me.y === b) || (Q.me2 && Q.me2.x === a && Q.me2.y === b) || (Q.door && Q.door[0] === a && Q.door[1] === b), q = no ? { ...z, mv: [-z.mv[0], -z.mv[1]] } : { ...z, x: a, y: b }; Q.foes[i] = q; ev.push({ k: no ? 'flip' : 'walk', f: q, from: [z.x, z.y], to: [q.x, q.y] }); } }
  return [Q, ev];
}
export const left = R => R.foes.filter(f => f.t !== 'c').length, done = R => !left(R) && (!R.door || !!R.out);
/** every move of every horse */
export const all = R => [...takes(R, 0).map(m => [...m, 0]), ...(R.me2 ? takes(R, 1).map(m => [...m, 1]) : [])];
const keyOf = R => `${R.foes.map(f => f.id + (f.mv ? `:${f.x}${f.y}${f.mv}` : '') + (f.ice ? 'i' : '')).join()}|${R.me.x}${R.me.y}${R.as}${R.me2 ? '|' + R.me2.x + R.me2.y + R.as2 : ''}${R.out ? 'o' : ''}${R.r.fall || R.crack.length ? '|' + R.holes.length : ''}`;
/** is there a way from here? gives the next step of one, or null. cap: how long it may think */
export function way(R, cap = 400000) { const M = new Map(); let n = 0; const go = R => { if (done(R)) return []; const k = keyOf(R); if (M.has(k)) return M.get(k); if (++n > cap) return null; M.set(k, null); for (const [x, y, , h] of all(R)) { const r = go(take(R, x, y, h)[0]); if (r) { const o = [[x, y, h], ...r]; M.set(k, o); return o; } } return null; }; return go(R); }
/** can this room still be finished? 1: yes, 0: no, -1: too long to find out */
export function open9(R, cap = 24000) { const M = new Set(); let n = 0, over = 0; const go = R => { if (done(R)) return 1; const k = keyOf(R); if (M.has(k)) return 0; if (++n > cap) { over = 1; return 0; } M.add(k); for (const [x, y, , h] of all(R)) { if (go(take(R, x, y, h)[0])) return 1; if (over) return 0; } return 0; }; return go(R) ? 1 : over ? -1 : 0; }
/** why can't it be finished? k: alone = nothing can reach f any more, ends = from both of them there is no way on */
export function why(R) {
  if (R.foes.some(f => f.mv) || R.me2) return null; const F = R.foes.filter(f => f.t !== 'c'), from = (x, y, as) => { const q = { ...R, me: { x, y }, me2: null, as, on: 0, n: 1, r: {}, crack: [], pals: R.pals }, o = new Set(); for (const f of R.foes) if (!(f.x === x && f.y === y) && takes({ ...q, foes: [{ ...f, ice: 0, num: 0 }, ...R.foes.filter(z => z.t === 'e' && z !== f && !(z.x === x && z.y === y))] }, 0).some(m => m[2] && m[0] === f.x && m[1] === f.y)) o.add(f.id); return o; };
  const out = new Map(); for (const z of R.foes) { const i = z.y * R.w + z.x; let p = [z.x, z.y]; if (R.gates.length === 2 && R.gates.includes(i)) { const g = R.gates[1 - R.gates.indexOf(i)]; p = [g % R.w, Math.floor(g / R.w)]; } const pt = R.r.pt && R.r.pt.find(q => q[0] === z.x && q[1] === z.y), s = from(...p, pt ? pt[2] : z.t === 'w' ? 'n' : z.t); if (z.t === 'w') for (const f of R.foes) if (f !== z && Math.max(Math.abs(f.x - z.x), Math.abs(f.y - z.y)) === 1) s.add(f.id); out.set(z.id, s); } const me = from(R.me.x, R.me.y, R.as);
  const al = F.find(f => !me.has(f.id) && ![...out].some(([i, s]) => i !== f.id && s.has(f.id))); if (al) return { k: 'alone', f: al }; if (!R.door) { const E = F.filter(f => ![...out.get(f.id)].some(i => i !== f.id)); if (E.length > 1) return { k: 'ends', L: E.slice(0, 2) }; } return null;
}
/** how hard is it? p: the chance to get it by luck, s: how many ways there are */
export function weigh(R, cap = 60000) { const M = new Map(); let n = 0, over = false; const go = R => { if (done(R)) return [1, 1]; const k = keyOf(R); if (M.has(k)) return M.get(k); if (++n > cap) { over = true; return [0, 0]; } const L = all(R); let p = 0, s = 0; for (const [x, y, , h] of L) { const [a, b] = go(take(R, x, y, h)[0]); p += a / L.length; s += b; } const o = [p, s]; M.set(k, o); return o; }; const [p, s] = go(R); return { p, s, n, over }; }
/** today's room: the same one for everybody. made from the date, always with a way, and with exactly one idea: eight or nine of them in a mirrored room */
export function today(d) {
  let s = [...String(d)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) | 0, 7); const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, ri = n => Math.floor(rnd() * n), W = ['cellar', 'laundry', 'hall', 'pool', 'deep', 'stage'], w0 = W[ri(6)], P = ['rbnk', 'qrbnkp', 'nbrks', 'nkbm', 'grbnk', 'jrbnk', 'urbnk'][ri(7)], out = rows => ({ n: 'Today', w: w0, rows, r: {} }); let keep = null;
  for (let t = 0; t < 60000; t++) {
    const w = 6, h = 6, G = Array.from({ length: h }, () => Array(w).fill('.')), pair = c => { for (let k = 0; k < 30; k++) { const x = ri(w), y = ri(h); if (G[y][x] === '.' && G[y][w - 1 - x] === '.') { G[y][x] = G[y][w - 1 - x] = c; return; } } }; G[3 + ri(3)][ri(w)] = '@'; pair(rnd() < .5 ? 'I' : '#'); if (rnd() < .6) pair('I'); for (let k = 0; k < 4; k++) pair(P[ri(P.length)]); const rows = G.map(l => l.join('')), R = level(rows); if (R.foes.length < 8 || new Set(R.foes.map(f => f.t)).size < 3 || !all(R).length) continue; const A = weigh(R, 3000); if (A.over || !A.s) continue; if (A.p > .002 && A.p < .05) return out(rows); keep = keep || out(rows);
  } return keep || out(['......', '.n..n.', '..rr..', '.k..k.', '..@...', '.b..b.']);
}

/** rush: one small room after the other, and each one a bit fuller. always with a way */
export function quickRoom(k, rnd = Math.random) {
  const ri = n => Math.floor(rnd() * n), W = ['cellar', 'laundry', 'hall', 'pool', 'deep', 'stage'], w = k < 4 ? 5 : 6, h = k < 2 ? 5 : 6, n = Math.min(11, 3 + Math.floor(k * .7)), P = k < 3 ? 'nrbk' : k < 7 ? 'nrbkqp' : 'nrbkqpsmg', out = rows => ({ n: `Room ${k + 1}`, w: W[Math.floor(k / 2) % 6], rows, r: {} }); let keep = null; const t0 = Date.now();
  for (let t = 0; t < 4000 && Date.now() - t0 < 120; t++) { const G = Array.from({ length: h }, () => Array(w).fill('.')), put = c => { for (let q = 0; q < 30; q++) { const x = ri(w), y = ri(h); if (G[y][x] === '.') { G[y][x] = c; return; } } }; put('@'); for (let i = 0; i < n; i++) put(P[ri(P.length)]); if (k > 3) for (let i = 0; i < ri(4); i++) put(rnd() < .5 ? 'I' : '#'); const rows = G.map(l => l.join('')), R = level(rows); if (all(R).length < 1) continue; const A = weigh(R, 1500); if (A.over || !A.s) continue; const lo = .25 / (1 + k * .5), hi = k < 2 ? .8 : .5; if (A.p > lo * .3 && A.p < hi) return out(rows); keep = keep || out(rows); }
  return keep || out(['.....', '.n.n.', '..r..', '.b@b.', '.....']);
}
// ---------- rooms somebody has built: a short text one can send
const C1 = { '@': 'H', '#': 'O', '&': 'T' }, C2 = { H: '@', O: '#', T: '&' };
export const pack = rows => `${rows[0].length}-${rows.join('').replace(/\.+/g, m => m.length).replace(/[@#&]/g, c => C1[c])}`;
export function unpack(t) { const m = /^\s*([4-8])-([a-zHOITXD0-9]{3,90})\s*$/.exec(t || ''); if (!m) return null; const w = +m[1], s = m[2].replace(/\d+/g, n => '.'.repeat(Math.min(64, +n))).replace(/[HOT]/g, c => C2[c]), h = s.length / w; if (h !== Math.floor(h) || h < 4 || h > 8 || (s.match(/@/g) || []).length !== 1 || !/[a-z]/.test(s) || /[^.@#&IXDa-z]/.test(s) || [...s].some(c => /[a-z]/.test(c) && !'pnbrqksmgjudwce'.includes(c))) return null; return Array.from({ length: h }, (_, y) => s.slice(y * w, y * w + w)); }
