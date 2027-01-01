// The Basement, only the rules. No screen in here, so robots can play it a thousand times.
// One horse, small rooms. Take somebody and you go again at once, moving like the one you took.
import { THINGS, SMALL, NEED, HORSES, POWER, fam, has } from './basethings.js';
export { THINGS, SMALL, NEED, HORSES, POWER, fam, has, SETS3 } from './basethings.js';

/** a die that rolls the same way for the same seed. st: {s} is saved with the run */
export const roll = st => { st.s = (st.s + 0x6D2B79F5) | 0; let t = Math.imul(st.s ^ (st.s >>> 15), 1 | st.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const seedOf = s => { let h = 1779033703; for (const c of String(s)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); } return h | 0; };
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]], X4 = [[1, -1], [1, 1], [-1, 1], [-1, -1]], D8 = [...D4, ...X4], leap = (a, b) => [[a, b], [a, -b], [-a, b], [-a, -b], [b, a], [b, -a], [-b, a], [-b, -a]], N8 = leap(1, 2);
const TWO = D8.map(([a, b]) => [a * 2, b * 2]), BOX = []; for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (a || b) BOX.push([a, b]);
const Q4 = [[0, 0], [1, 0], [0, 1], [1, 1]], cheb = (a, b, x, y) => Math.max(Math.abs(a - x), Math.abs(b - y)), pickOf = (G, L) => L[Math.floor(roll(G) * L.length)];

/** who is down there: [name, worth, how you move after you took one, what it does] */
export const KIND = {
  p: ['Pawn', 1, 'one step up, or takes diagonally up', 'Walks down, one step at a time. At the bottom it becomes somebody bigger.'], n: ['Knight', 2, 'like a horse, again', 'Jumps like you do.'], b: ['Bishop', 2, 'diagonally, as far as you like', 'Sees every diagonal line.'], r: ['Rook', 3, 'straight, as far as you like', 'Sees every straight line.'], q: ['Queen', 5, 'every way, as far as you like', 'Sees everything in a line, every way.'], k: ['King', 4, 'one step, every way', 'Slow and scared. Without him the others get confused.'],
  d: ['Doll', 2, 'one step, every way', 'Never walks. Never blinks either.'], s: ['Spider', 3, 'every way, two squares far', 'Two squares, every way.'],
  m: ['Moth', 2, 'two squares, every way, over everybody', 'Jumps exactly two squares, over everything.'], g: ['Ghost', 3, 'every way, three squares, through everybody', 'Only here every second turn.'], j: ['Jack in the box', 3, 'onto any square within two squares', 'Comes out when you stop near it, and then sees everything around it.'], t: ['Television', 3, 'straight, as far as you like', 'Sees one line, and turns a bit every turn.'],
  e: ['Twin', 2, 'one step, or straight to the other twin', 'When they stand in one line, the thread between them cuts.'], o: ['Nest', 3, 'one step, every way', 'Every third turn somebody new crawls out.'], u: ['Mannequin', 3, 'every way, three squares far', 'Only moves when you take nobody. Then it runs.'], y: ['Thief', 1, 'one step, every way', 'Has a bag full of coins and wants to get away.'],
  w: ['Candle', 2, 'one step, every way', 'Take it, and everybody next to it goes too.'], x: ['Chest', 0, 'one step, every way', 'Coins, or something for your pocket.'], c: ['Crate', 0, 'one step, every way', 'Just a crate. Nobody can see through it.'], z: ['Cage', 0, 'one step, every way', 'Somebody is in there, and it wants to get out.'],
  C: ['The Caretaker', 12, 'straight, as far as you like', 'Sweeps two whole rows. You see it coming.'], B: ['The Boiler', 14, 'straight, as far as you like', 'Only opens when both valves are shut.'], S: ['A sister', 9, 'every way, as far as you like', 'The thread between them cuts.'], M: ['The big moth', 14, 'every way, as far as you like', 'Only comes down for light.'], H: ['Your shadow', 14, 'like a horse, again', 'Jumps when you jump, just the other way round.'], F: ['A hand', 9, 'every way, two squares far', 'It holds the strings.'], K: ['The one behind the desk', 30, 'one step, every way', 'He has time.'],
};
/** these only stand there. they don't look, don't walk, and nobody has to take them */
export const thing = f => 'wxczy'.includes(f.t);
export const real = R => R.foes.filter(f => !thing(f)).length;
/** spikes come out of the floor every second turn. right now? */
export const spiked = R => !!R.spikes && R.turn % 2 === 0;
const cov = (f, x, y) => (f.big ? x >= f.x && x < f.x + 2 && y >= f.y && y < f.y + 2 : f.x === x && f.y === y);
export const at = (R, x, y) => R.foes.find(f => !f.off && cov(f, x, y));
export const pal = (R, x, y) => (R.pals || []).find(f => f.x === x && f.y === y);
const inn = (R, x, y) => x >= 0 && y >= 0 && x < R.w && y < R.h, hole = (R, x, y) => R.holes.includes(y * R.w + x), pil = (R, x, y) => !!R.pil && R.pil.includes(y * R.w + x);
export const need = G => Math.max(2, POWER[G.horse || ''][1] - (has(G, 'hoof') ? 1 : 0) - (G.trained ? 1 : 0) - (fam(G, 'H') > 2 ? 1 : 0));

/** every square a line reaches. through: nobody stops it */
function line(R, x, y, dirs, far, me, out, through) { for (const [a, b] of dirs) for (let i = 1; i <= far; i++) { const u = x + a * i, v = y + b * i; if (!inn(R, u, v) || hole(R, u, v) || pal(R, u, v)) break; out.push([u, v]); if (!through && (at(R, u, v) || (me && me.x === u && me.y === v))) break; } return out; }
/** the squares on the thread between two of them, when they stand in one line */
export function threadOf(R, a, b) { const dx = b.x - a.x, dy = b.y - a.y, n = Math.max(Math.abs(dx), Math.abs(dy)); if (n < 2 || (dx && dy && Math.abs(dx) !== Math.abs(dy))) return []; return Array.from({ length: n - 1 }, (_, i) => [a.x + Math.sign(dx) * (i + 1), a.y + Math.sign(dy) * (i + 1)]); }
const other = (R, f) => R.foes.find(z => z !== f && z.t === f.t && (f.t === 'S' || z.id === f.pair));
/** the squares somebody looks at, and takes on */
export function eyes(G, R, f) {
  if (f.zz > 0 || f.doze || f.off || f.up) return []; const o = [], L = (d, n, th) => line(R, f.x, f.y, d, n, null, o, th), J = l => { for (const [a, b] of l) if (inn(R, f.x + a, f.y + b) && !hole(R, f.x + a, f.y + b)) o.push([f.x + a, f.y + b]); };
  const th = () => { const z = other(R, f); if (z && !(z.zz > 0) && !z.doze) o.push(...threadOf(R, f, z)); };
  switch (f.t) {
    case 'p': for (const a of [-1, 1]) if (inn(R, f.x + a, f.y + 1)) o.push([f.x + a, f.y + 1]); break; case 'n': case 'H': J(N8); break; case 'b': L(X4, has(G, 'umb') ? 3 : 9); break; case 'r': L(D4, has(G, 'brick') ? 3 : 9); break; case 'q': L(D8, has(G, 'lens') ? 3 : 9); break;
    case 'k': case 'd': case 'u': case 'K': L(D8, 1); break; case 's': L(D8, 2); break; case 'm': J(TWO); break; case 'g': L(D8, 2, 1); break; case 'j': if (f.open) J(BOX); break; case 't': L([D4[f.dir || 0]], 9); break; case 'e': L(D8, 1); th(); break; case 'S': L(D8, f.mad ? 3 : 2); th(); break;
    case 'C': for (const [a, b] of Q4) for (const [u, v] of D4) for (let i = 1; i < 4; i++) { const x = f.x + a + u * i, y = f.y + b + v * i; if (!inn(R, x, y) || hole(R, x, y)) break; const z = at(R, x, y); if (z === f) continue; o.push([x, y]); if (z) break; } break;
  }
  return o;
}
/** nobody can see him this turn */
export const unseen = (G, R) => !!R.hid || (R.turn === 0 && (has(G, 'mask') || fam(G, 'N') > 2));
/** who can hit this square */
export function hitters(G, R, x, y) {
  if (unseen(G, R) || (has(G, 'chalk') && R.start && R.start[0] === x && R.start[1] === y)) return []; const here = at(R, x, y), lone = has(G, 'feather') && real(R) - (here && !thing(here) ? 1 : 0) === 1;
  return R.foes.filter(f => f !== here && !(f.t === 'p' && has(G, 'salt')) && !('gms'.includes(f.t) && has(G, 'sheet')) && !(lone && !f.hp) && eyes(G, R, f).some(e => e[0] === x && e[1] === y));
}
/** something is about to come down here */
export const marked = (R, x, y) => (R.marks || []).some(m => m.t === 1 && m.i === y * R.w + x);
/** all red squares as numbers */
export function red(G, R) { const s = new Set(); for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) if (!hole(R, x, y) && hitters(G, R, x, y).length) s.add(y * R.w + x); if (spiked(R) && !has(G, 'pipe2')) for (const i of R.spikes) s.add(i); return s; }
/** would it cost a heart to stop here? */
export const danger = (G, R, x, y) => hitters(G, R, x, y).length > 0 || marked(R, x, y) || (spiked(R) && !has(G, 'pipe2') && R.spikes.includes(y * R.w + x) && !(has(G, 'chalk') && R.start[0] === x && R.start[1] === y));

/** where he can go now: [[x, y, foe or null]] */
export function moves(G, R) {
  const me = R.me, o = [], seen = new Set(), tp = has(G, 'tape'), ok = (x, y) => inn(R, x, y) && (!hole(R, x, y) || (tp && !pil(R, x, y))) && !pal(R, x, y);
  const add = (x, y) => { const k = y * R.w + x; if (seen.has(k) || (x === me.x && y === me.y)) return; seen.add(k); o.push([x, y, at(R, x, y) || null]); }, J = l => { for (const [a, b] of l) if (ok(me.x + a, me.y + b)) add(me.x + a, me.y + b); };
  const L = (d, n, th) => line(tp ? { ...R, holes: R.pil || [] } : R, me.x, me.y, d, n, null, [], th).forEach(([x, y]) => add(x, y)), iron = has(G, 'iron');
  const go = t => {
    if (t === 'p' && has(G, 'windup')) t = 'k'; if ('xc'.includes(t) && has(G, 'crow')) t = 'q';
    if (t === 'n' || t === 'H') J(N8); else if (t === 'b') L(X4, 9, iron); else if ('rtCB'.includes(t)) L(D4, 9, iron); else if ('qSM'.includes(t)) L(D8, 9, iron); else if ('kdwxczoyK'.includes(t)) L(D8, 1); else if (t === 's' || t === 'F') L(D8, 2); else if (t === 'u') L(D8, 3); else if (t === 'm') J(TWO); else if (t === 'g') L(D8, 3, 1); else if (t === 'j') J(BOX);
    else if (t === 'e') { L(D8, 1); const z = R.foes.find(f => f.id === R.pair); if (z) add(z.x, z.y); } else if (t === 'p') { if (ok(me.x, me.y - 1) && !at(R, me.x, me.y - 1)) add(me.x, me.y - 1); for (const a of [-1, 1]) if (ok(me.x + a, me.y - 1) && at(R, me.x + a, me.y - 1)) add(me.x + a, me.y - 1); }
  };
  if (R.as) { go(R.as); if (has(G, 'thread')) J(N8); if (has(G, 'knot')) for (const f of R.foes) if (f.t === R.as && !f.off && !f.hp) add(f.x, f.y); return o; }
  const W = l => { for (const [a, b] of l) if (ok(me.x + a, me.y + b) && !at(R, me.x + a, me.y + b)) add(me.x + a, me.y + b); }; J(N8); if (has(G, 'slip')) W(D4); if (has(G, 'scarf')) J(X4); if (has(G, 'boots')) J(leap(1, 3)); if (has(G, 'stilts')) J(leap(2, 3)); if (has(G, 'wing')) W(D4.map(([a, b]) => [a * 2, b * 2])); if (R.queenly || (has(G, 'crown') && !R.moved)) go('q'); return o;
}
/** may he stop where he is? only in the middle of a chain, or when nothing can be moved */
export const canStay = (G, R) => !!R.as || !!R.again || !moves(G, R).length;
export const done = (G, R) => (R.goal === 'exit' ? !!R.out || !real(R) : R.goal === 'hold' ? R.turn >= R.need || (!real(R) && !R.more) : R.goal === 'lamps' ? !R.lamps.length || !real(R) : R.goal === 'king' ? !R.foes.some(f => f.t === 'k' && f.crown) : R.boss ? !R.foes.some(f => f.hp) : real(R) <= (has(G, 'ladder') ? 1 : 0));

const heal = (G, n, ev) => { const a = G.hp; G.hp = Math.min(G.max, G.hp + n); if (G.hp > a) ev.push({ k: 'heal', n: G.hp - a }); };
/** somebody is gone. gives coins and points */
function gone(G, R, f, ev, how = 'take') {
  if (!R.foes.includes(f)) return; R.calm = 0; R.foes = R.foes.filter(x => x !== f); const mine = ['take', 'boom', 'power', 'through'].includes(how); if (!thing(f)) G.taken++; if (mine) { R.chain = (R.chain || 0) + 1; R.took = (R.took || 0) + 1; R.sorts = [...new Set([...(R.sorts || []), f.t])]; } G.best = Math.max(G.best || 0, R.chain || 0);
  const w = KIND[f.t][1], c = (thing(f) ? (f.t === 'w' ? 1 : 0) : w) + (has(G, 'coin') && !thing(f) ? 1 : 0) + (mine && R.chain > 2 && !thing(f) ? 1 : 0) + (f.tag === 'gold' ? 5 : 0); R.pot = (R.pot || 0) + c; if (mine) { R.cpot = (R.cpot || 0) + c; if ((how === 'take' || how === 'through') && !thing(f)) G.rage = Math.min(need(G), (G.rage || 0) + 1); } G.pts += w * 5 * Math.max(1, mine ? R.chain : 1); ev.push({ k: 'gone', f, how, c, chain: R.chain || 0 });
  if (f.t === 'x') { const n = 4 + Math.floor(roll(G) * 4) + Math.floor(G.deep / 3), q = (has(G, 'broom') || roll(G) < .4) && G.pocket.length < slots(G) ? small(G) : ''; if (q) { G.pocket.push(q); ev.push({ k: 'chest', f, n: 0, q }); } if (!q || has(G, 'broom')) { R.pot += n; ev.push({ k: 'chest', f, n, q: '' }); } }
  if (f.t === 'c' && roll(G) < .3) { R.pot++; ev.push({ k: 'chest', f, n: 1, q: '' }); } if (f.t === 'y') { const n = 7 + Math.floor(G.deep / 2); R.pot += n; ev.push({ k: 'chest', f, n, q: '' }); }
  if (f.t === 'z') { const L = ['cat', 'pawn', 'moth', 'plush'].filter(k => !(G.pals || []).includes(k)), q = L.length ? pickOf(G, L) : ''; if (q) { G.pals = [...(G.pals || []), q]; ev.push({ k: 'free', f, q }); } else { R.pot += 5; ev.push({ k: 'chest', f, n: 5, q: '' }); } }
  if (f.t === 'w' || f.tag === 'boom') blast(G, R, f.x, f.y, f.t === 'w' && has(G, 'fuse') ? 2 : 1, ev, f);
  if (has(G, 'tooth') && !thing(f) && G.taken % 11 === 0) heal(G, 1, ev); if (f.t === 'k') { for (const x of R.foes) if (!x.hp) x.zz = Math.max(x.zz || 0, 2); ev.push({ k: 'king' }); }
  if (f.t === 'e') { const z = R.foes.find(q => q.id === f.pair); if (z) { z.mad = 1; z.zz = 0; } }
  if (how === 'take' && has(G, 'domino') && f.t === 'p') for (const x of R.foes.filter(z => z.t === 'p' && cheb(z.x, z.y, f.x, f.y) === 1)) gone(G, R, x, ev, 'domino');
  if (how === 'take' && has(G, 'loud')) for (const x of R.foes) if (!thing(x) && !x.hp && cheb(x.x, x.y, f.x, f.y) === 1) { x.zz = Math.max(x.zz || 0, 2); ev.push({ k: 'zz', f: x }); }
}
/** everybody close to this square breaks */
function blast(G, R, x0, y0, far, ev, by) { ev.push({ k: 'boom', x: x0, y: y0, far }); for (const x of [...R.foes]) if (x !== by && R.foes.includes(x) && !x.off && x.x - x0 <= far && x0 - x.x <= far + (x.big ? 1 : 0) && x.y - y0 <= far && y0 - x.y <= far + (x.big ? 1 : 0)) { if (x.hp) { if (!x.up && !(x.t === 'B' && !x.open)) hurt(G, R, x, ev); } else { x.helm = 0; gone(G, R, x, ev, 'boom'); } } }
const away = (R, n = 1) => (x, y) => cheb(x, y, R.me.x, R.me.y) > n;
/** a boss was hit: calls for help and moves away */
function hurt(G, R, f, ev) {
  f.hp--; R.calm = 0; R.took = (R.took || 0) + 1; ev.push({ k: 'hurt', f, hp: f.hp }); G.rage = Math.min(need(G), (G.rage || 0) + 1);
  if (f.hp <= 0) { f.hp = 0; gone(G, R, f, ev); const more = R.foes.filter(x => x.hp); if (more.length) { more.forEach(o => { o.mad = 1; ev.push({ k: 'mad', f: o }); }); } else { R.marks = []; for (const x of [...R.foes]) gone(G, R, x, ev, 'fall'); } return; }
  R.chain = (R.chain || 0) + 1; G.best = Math.max(G.best || 0, R.chain); const n = f.max - f.hp;
  if (f.t === 'B') { f.open = 0; valves(G, R); ev.push({ k: 'shut', f }); } if (f.t === 'M') { f.up = 1; f.zz = 0; R.lit = null; const i = R.lamps.findIndex(q => cov(f, q % R.w, Math.floor(q / R.w))); if (i >= 0) R.lamps.splice(i, 1); if (R.lamps.length < 2) { const s = spots(G, R, (x, y) => away(R, 1)(x, y) && x > 0 && y > 0 && x < R.w - 1 && y < R.h - 1); if (s.length) { const [x, y] = pickOf(G, s); R.lamps.push(y * R.w + x); } } ev.push({ k: 'up', f }); }
  if ('CSH'.includes(f.t)) flee(G, R, f, ev); if (f.t === 'F') { f.off = 1; f.zz = 0; ev.push({ k: 'lift', f }); strings(G, R, ev); }
  if (f.t === 'K') { const r = R.foes.filter(z => z.t === 'r'); const z = r.length ? pickOf(G, r) : null; if (z) { const from = [f.x, f.y]; f.x = z.x; f.y = z.y; ev.push({ k: 'castle', f, from, by: z }); R.foes = R.foes.filter(q => q !== z); ev.push({ k: 'gone', f: z, how: 'castle', c: 0, chain: R.chain }); } else flee(G, R, f, ev); }
  const call = { C: ['p', 'p'], B: ['d', 's'], H: [['b'], ['r'], ['n', 'b'], ['q'], ['r', 'n']][Math.min(4, n - 1)], S: ['p'], M: ['m'] }[f.t] || []; for (const t of call) come(G, R, t, ev, (x, y) => away(R)(x, y) && y < R.h - 2);
}
function flee(G, R, f, ev) { const far = spots(G, R, away(R)).filter(([x, y]) => (f.big ? Q4.every(([a, b]) => inn(R, x + a, y + b) && !hole(R, x + a, y + b) && (!at(R, x + a, y + b) || at(R, x + a, y + b) === f) && !(R.me.x === x + a && R.me.y === y + b)) : true)).sort((a, b) => Math.hypot(b[0] - R.me.x, b[1] - R.me.y) - Math.hypot(a[0] - R.me.x, a[1] - R.me.y)).slice(0, 7); if (far.length) { const t = pickOf(G, far), from = [f.x, f.y]; f.x = t[0]; f.y = t[1]; ev.push({ k: 'run', f, from }); } }
const foe = (G, t, x, y, o = {}) => ({ id: (G.ids = (G.ids || 0) + 1), t, x, y, zz: 0, ...(t === 't' ? { dir: Math.floor(roll(G) * 4) } : {}), ...(t === 'o' ? { cnt: 3 } : {}), ...o });
function come(G, R, t, ev, ok = away(R), o = { zz: 1 }) { const A = R.crack || R.flood || R.holes.length > 8 ? around(R) : null, s = spots(G, R, ok).filter(([x, y]) => !A || A.has(y * R.w + x)); if (!s.length) return null; const [x, y] = pickOf(G, s), n = foe(G, t, x, y, o); R.foes.push(n); ev.push({ k: 'come', f: n }); return n; }
const spots = (G, R, ok = () => true) => { const o = []; for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) if (!hole(R, x, y) && !at(R, x, y) && !pal(R, x, y) && !(R.me.x === x && R.me.y === y) && ok(x, y)) o.push([x, y]); return o; };

/** every square the horse can get to with his jumps */
function around(R) { const S = new Set([R.me.y * R.w + R.me.x]), Q = [...S]; while (Q.length) { const k = Q.pop(), x = k % R.w, y = (k - x) / R.w; for (const [a, b] of N8) { const u = x + a, v = y + b, q = v * R.w + u; if (inn(R, u, v) && !S.has(q) && !R.holes.includes(q)) { S.add(q); Q.push(q); } } } return S; }
/** would he still get around in this room without that board? otherwise it holds */
function open1(R, gap) { const S = new Set([R.me.y * R.w + R.me.x]), Q = [...S]; while (Q.length) { const k = Q.pop(), x = k % R.w, y = (k - x) / R.w; for (const [a, b] of N8) { const u = x + a, v = y + b, q = v * R.w + u; if (inn(R, u, v) && q !== gap && !S.has(q) && !R.holes.includes(q)) { S.add(q); Q.push(q); } } } return S.size >= .72 * (R.w * R.h - R.holes.length - 1) && R.foes.every(f => S.has(f.y * R.w + f.x)) && (!R.exit || S.has(R.exit[1] * R.w + R.exit[0])) && (R.lamps || []).every(i => S.has(i)); }

// ---------- his turn
function begin(G, R) { if (R.as || R.again || R.busy) return; keepTurn(G, R); R.took = 0; R.sorts = []; R.first = null; R.busy = 1; }
/** he goes there, nobody has answered yet. R.end: his turn is over */
export function act(G, R, x, y) {
  const ev = [], f = at(R, x, y), me = R.me, from = [me.x, me.y]; begin(G, R); R.end = 0; R.again = 0; const as = R.as, qn = R.queenly || (has(G, 'crown') && !R.moved); R.as = ''; R.queenly = 0; if (!R.first) R.first = [x - me.x, y - me.y]; const over = () => { R.end = 1; return ev; };
  if (f && ((f.t === 'B' && !f.open) || (f.helm && !has(G, 'glove') && !has(G, 'iron')))) { f.helm = 0; ev.push({ k: 'clang', from, to: [x, y], f }); R.moved = 1; return over(); }
  if (f && f.hp) { ev.push({ k: 'bump', from, to: [x, y], f }); R.moved = 1; const t = f.t; hurt(G, R, f, ev); R.as = t; if (done(G, R)) return ev.concat(finish(G, R)); if (!moves(G, R).length) { R.as = ''; return over(); } return ev; }
  if (has(G, 'iron') && (as ? 'brqtCBSMu'.includes(as) : qn)) { const dx = Math.sign(x - me.x), dy = Math.sign(y - me.y), n = cheb(x, y, me.x, me.y); if (!(x - me.x) || !(y - me.y) || Math.abs(x - me.x) === Math.abs(y - me.y)) for (let i = 1; i < n; i++) { const z = at(R, me.x + dx * i, me.y + dy * i); if (z && !z.hp) gone(G, R, z, ev, 'through'); } }
  me.x = x; me.y = y; ev.push({ k: 'go', from, to: [x, y], as, take: !!f }); const a = from[1] * R.w + from[0], b = y * R.w + x;
  if (R.crack && R.crack.includes(a)) { R.crack = R.crack.filter(i => i !== a); if (open1(R, a)) { R.holes.push(a); ev.push({ k: 'fall', i: a }); } }
  if (R.lamps && R.lamps.includes(b) && !(R.boss === 'M' && R.lit)) { if (R.boss === 'M') R.lit = { i: b, t: 3 }; else R.lamps = R.lamps.filter(i => i !== b); ev.push({ k: 'lamp', i: b, left: R.lamps.length }); } if (R.valves && R.valves.includes(b)) { R.valves = R.valves.filter(i => i !== b); ev.push({ k: 'valve', i: b, left: R.valves.length }); if (!R.valves.length) { const z = R.foes.find(q => q.t === 'B'); if (z) { z.open = 5 + Math.min(4, z.miss || 0); ev.push({ k: 'open', f: z }); } } }
  if (R.goal === 'exit' && R.exit[0] === x && R.exit[1] === y) { if (f) gone(G, R, f, ev); R.out = 1; return ev.concat(finish(G, R)); }
  if (f) { R.pair = f.pair; gone(G, R, f, ev); R.moved = 1; if (has(G, 'valve') && R.chain === 3) for (const z of [...R.foes]) if (!z.hp && !z.off && R.foes.includes(z) && cheb(z.x, z.y, me.x, me.y) === 1) gone(G, R, z, ev, 'power'); if (done(G, R)) return ev.concat(finish(G, R)); R.as = f.t; if (moves(G, R).length) return ev; R.as = ''; return over(); }
  if (R.gates && R.gates.includes(b)) { const o = R.gates[1 - R.gates.indexOf(b)], u = o % R.w, v = (o - u) / R.w; if (!at(R, u, v) && !pal(R, u, v)) { me.x = u; me.y = v; ev.push({ k: 'gate', from: [x, y], to: [u, v] }); } }
  R.moved = 1; if (!as) { if (has(G, 'spring') && !R.sprung) { R.sprung = 1; R.again = 1; ev.push({ k: 'again' }); return ev; } if (fam(G, 'T') > 2 && !R.wound) { R.wound = 1; R.again = 1; ev.push({ k: 'again', w: 1 }); return ev; } } if (R.goal === 'lamps' && done(G, R)) return ev.concat(finish(G, R)); return over();
}
/** he goes there, and when his turn is over, the others answer */
export function step(G, R, x, y) { const ev = act(G, R, x, y); return R.end ? ev.concat(rest(G, R)) : ev; }
/** he stays where he is */
export function stay(G, R) { begin(G, R); R.as = ''; R.again = 0; R.moved = 1; R.end = 1; return rest(G, R); }

// ---------- what the horse can do when he is angry enough
/** squares for his power: what can be chosen. [] when it needs none */
export function aims(G, R) {
  const P = POWER[G.horse || ''], me = R.me, o = []; if (P[2] === 'next') { for (const [a, b] of D8) { const f = at(R, me.x + a, me.y + b); if (f && !f.up) o.push([me.x + a, me.y + b, f]); } } else if (P[2] === 'foe') { for (const f of R.foes) if (!f.off && !f.big && !f.hp) o.push([f.x, f.y, f]); } else if (P[2] === 'line') for (const [a, b] of D8) for (let i = 1; i < 9; i++) { const x = me.x + a * i, y = me.y + b * i; if (!inn(R, x, y) || pil(R, x, y)) break; const f = at(R, x, y); if (f) { o.push([x, y, f]); break; } } return o;
}
export const ready = (G, R) => (G.rage || 0) >= need(G) && (!POWER[G.horse || ''][2] || aims(G, R).length > 0);
/** uses the power. it never ends his turn */
export function power(G, R, x, y) {
  const H = G.horse || '', P = POWER[H], ev = [], me = R.me; if ((G.rage || 0) < need(G) || R.over) return null; const f = x === undefined ? null : at(R, x, y); if (P[2] && !aims(G, R).some(a => a[0] === x && a[1] === y)) return null; begin(G, R); G.rage = 0; G.kicks = (G.kicks || 0) + 1; ev.push({ k: 'power', h: H, x, y, me: [me.x, me.y] });
  if (H === '') { const dx = Math.sign(x - me.x), dy = Math.sign(y - me.y); if (f.hp) { if (f.t === 'B' && !f.open) { f.open = 2; R.valves = []; ev.push({ k: 'open', f }); } else hurt(G, R, f, ev); } else { let u = f.x, v = f.y, z = null, fell = false; for (;;) { const a = u + dx, b = v + dy; if (!inn(R, a, b) || pil(R, a, b) || pal(R, a, b)) break; z = at(R, a, b); if (z && z !== f) break; z = null; u = a; v = b; if (hole(R, a, b)) { fell = true; break; } } const from = [f.x, f.y]; ev.push({ k: 'fly', f, from, to: [u, v], fell, into: z }); f.x = u; f.y = v; f.helm = 0; gone(G, R, f, ev, 'power'); if (z && R.foes.includes(z)) { if (z.hp) { if (!(z.t === 'B' && !z.open)) hurt(G, R, z, ev); } else { const q = has(G, 'ball') ? at(R, z.x + dx, z.y + dy) : null; z.helm = 0; gone(G, R, z, ev, 'power'); if (q && !q.hp && R.foes.includes(q)) gone(G, R, q, ev, 'power'); } } } }
  else if (H === 'paper' || H === 'none') R.hid = 1; else if (H === 'iron') { for (const z of [...R.foes]) if (R.foes.includes(z) && !z.off && !z.up) { const d = Math.max(Math.max(z.x - me.x, me.x - z.x - (z.big ? 1 : 0)), Math.max(z.y - me.y, me.y - z.y - (z.big ? 1 : 0))); if (d === 1) { if (z.hp) { if (!(z.t === 'B' && !z.open)) hurt(G, R, z, ev); } else gone(G, R, z, ev, 'power'); } else if (d === 2 && !z.hp && !thing(z)) { z.helm = 0; z.zz = Math.max(z.zz, 1); ev.push({ k: 'zz', f: z }); } } }
  else if (H === 'shadow') { const a = [me.x, me.y]; me.x = f.x; me.y = f.y; f.x = a[0]; f.y = a[1]; if (!thing(f)) f.zz = Math.max(f.zz, 2); ev.push({ k: 'swap', f, a, b: [me.x, me.y] }); } else if (H === 'merry') R.still = (R.still || 0) + 2;
  else if (H === 'troy') { const s = spots(G, R, (x, y) => cheb(x, y, me.x, me.y) === 1); if (s.length) { const [a, b] = s.sort((p, q) => R.foes.filter(z => cheb(z.x, z.y, q[0], q[1]) === 1).length - R.foes.filter(z => cheb(z.x, z.y, p[0], p[1]) === 1).length)[0], n = { id: (G.ids = (G.ids || 0) + 1), t: 'p', x: a, y: b }; R.pals = [...(R.pals || []), n].slice(-3); ev.push({ k: 'join', f: n }); } }
  else if (H === 'glass') { for (const z of hitters(G, R, me.x, me.y)) { if (z.hp) hurt(G, R, z, ev); else gone(G, R, z, ev, 'power'); } } else if (H === 'bone') { ev.push({ k: 'throw', from: [me.x, me.y], to: [x, y] }); if (f.hp) { if (!(f.t === 'B' && !f.open)) hurt(G, R, f, ev); } else { f.helm = 0; gone(G, R, f, ev, 'power'); } }
  if (done(G, R)) return ev.concat(finish(G, R)); return ev;
}

// ---------- the others
const hitMe = (G, R, ev, f, k = 'hit') => { // somebody or something hits him. true: it was the last heart
  const e = { k, f, how: '' }, br = f && !f.hp && R.foes.includes(f); ev.push(e);
  if (R.ink > 0) { R.ink--; e.how = 'ink'; } else if (has(G, 'shoe') && !R.shoed) { R.shoed = 1; e.how = 'shoe'; } else if ((G.pals || []).includes('pawn')) { G.pals = G.pals.filter(q => q !== 'pawn'); e.how = 'friend'; } else if (has(G, 'pdoll') && roll(G) < .3) e.how = 'doll'; else if (f && has(G, 'strings') && !R.strung && R.foes.some(z => z !== f && !z.hp && !thing(z))) { R.strung = 1; e.how = 'strings'; gone(G, R, pickOf(G, R.foes.filter(z => z !== f && !z.hp && !thing(z))), ev, 'mirror'); }
  else { G.hp--; G.hurt = (G.hurt || 0) + 1; R.hurt = (R.hurt || 0) + 1; if (G.hp <= 0) { if (has(G, 'pin') && !G.pinned) { G.pinned = 1; G.hp = 1; e.how = 'pin'; } else if ((G.pals || []).includes('girl')) { G.pals = G.pals.filter(q => q !== 'girl'); G.hp = Math.min(G.max, 2); e.how = 'girl'; } } }
  if (G.hp === 1 && !e.how && G.max > 1 && (G.pals || []).includes('plush')) { G.pals = G.pals.filter(q => q !== 'plush'); G.hp++; ev.push({ k: 'plush' }); } if (f && R.foes.includes(f)) f.zz = Math.max(f.zz || 0, has(G, 'nail') ? 4 : 2); if (br && R.foes.includes(f) && ((has(G, 'mirror') && !R.mirrored) || fam(G, 'B') > 2)) { R.mirrored = 1; gone(G, R, f, ev, 'mirror'); } if (G.hp <= 0) { ev.push({ k: 'dead', f }); G.over = 1; return true; } return false;
};
function rest(G, R) {
  const ev = [], me = R.me; R.busy = R.end = 0; if (R.goal === 'one') return again(G, R);
  if (R.chain >= 3) { if (has(G, 'echo') && !R.echoed) { R.echoed = 1; heal(G, 1, ev); } if (has(G, 'inkb')) { R.ink = 1; ev.push({ k: 'ink2' }); } if (has(G, 'stamp') && (R.sorts || []).length > 2) { R.pot = (R.pot || 0) + 3; ev.push({ k: 'record', n: 3 }); } } if (R.chain >= 4) { if (has(G, 'record')) { R.pot += R.cpot || 0; ev.push({ k: 'record' }); } if (has(G, 'batt') && !R.batt) { R.batt = 1; G.rage = need(G); ev.push({ k: 'full' }); } } if (R.task && R.task.k === 'go' && R.chain >= R.task.n) R.task.ok = 1; R.chain = R.cpot = 0;
  // friends first
  if ((G.pals || []).includes('cat') && R.turn % 3 === 2) { const z = R.foes.find(f => 'psmd'.includes(f.t) && !f.off && !f.helm && cheb(f.x, f.y, me.x, me.y) <= 2); if (z) { ev.push({ k: 'cat', f: z }); gone(G, R, z, ev, 'cat'); } }
  for (const q of [...(R.pals || [])]) { const z = R.foes.filter(f => !f.hp && !f.off && !thing(f) && cheb(f.x, f.y, q.x, q.y) === 1).sort((a, b) => KIND[b.t][1] - KIND[a.t][1])[0]; if (z) { const from = [q.x, q.y]; ev.push({ k: 'pal', f: q, from, to: [z.x, z.y], at: z }); z.helm = 0; gone(G, R, z, ev, 'pal'); q.x = z.x; q.y = z.y; } }
  if (has(G, 'shade')) { const z = R.foes.find(f => !f.hp && !f.off && !thing(f) && N8.some(([a, b]) => me.x + a === f.x && me.y + b === f.y)); if (z) { ev.push({ k: 'shade', f: z }); z.helm = 0; gone(G, R, z, ev, 'pal'); } } if (ev.length && done(G, R)) return ev.concat(finish(G, R));
  // the floor and the ceiling
  const up = spiked(R), on = up && R.spikes.includes(me.y * R.w + me.x) && !has(G, 'pipe2') && !(has(G, 'chalk') && R.start[0] === me.x && R.start[1] === me.y); if (up && has(G, 'pipe2')) for (const z of [...R.foes]) if (R.spikes.includes(z.y * R.w + z.x) && !z.hp && !thing(z) && !z.off) gone(G, R, z, ev, 'spike'); R.turn++; if (R.spikes) ev.push({ k: 'spikes' });
  if (R.goal === 'hold' && done(G, R)) return ev.concat(finish(G, R)); let was = false; if (on) { was = true; if (hitMe(G, R, ev, null, 'prick')) return ev; } const M = (R.marks || []).filter(m => m.t === 1); R.marks = (R.marks || []).filter(m => m.t > 1).map(m => ({ ...m, t: m.t - 1 }));
  if (M.length) { ev.push({ k: 'slam', L: M.map(m => m.i), how: M[0].k }); const S = new Set(M.map(m => m.i)); for (const z of [...R.foes]) if (R.foes.includes(z) && !z.hp && !z.off && !(R.boss === 'P' && z.t === 'F') && S.has(z.y * R.w + z.x) && M[0].k !== 'hand') { z.helm = 0; gone(G, R, z, ev, 'slam'); } R.pals = (R.pals || []).filter(q => !S.has(q.y * R.w + q.x)); if (S.has(me.y * R.w + me.x) && !was) { was = true; if (hitMe(G, R, ev, null, 'slammed')) return ev; } if (M[0].k === 'hand') grab(G, R, M, ev); if (M[0].k === 'water') flood(G, R, M, ev); }
  if (done(G, R) && R.goal !== 'hold') return ev.concat(finish(G, R)); if (has(G, 'mbox') && R.turn % 6 === 0) R.still = Math.max(R.still || 0, 1); R.hid0 = R.hid;
  if (R.still > 0) { R.still--; R.hid = 0; ev.push({ k: 'still' }); nextUp(G, R); return ev; }
  // whoever sees him, hits him
  R.turn--; const H = was ? [] : hitters(G, R, me.x, me.y); R.turn++; R.hid = 0; let n = 0;
  if (H.length) { const f = H.sort((a, b) => KIND[a.t][1] - KIND[b.t][1])[0]; if (hitMe(G, R, ev, f)) return ev; if (done(G, R)) return ev.concat(finish(G, R)); } else { R.acc = (R.acc || 0) + R.pace; n = Math.floor(R.acc + 1e-6); R.acc -= n; for (const q of [...(R.pals || [])]) { const z = R.foes.find(f => !f.hp && eyes2(G, R, f, q)); if (z) { R.pals = R.pals.filter(a => a !== q); ev.push({ k: 'palgone', f: q, by: z }); } } }
  // then they move
  const lone = scared(R); if (lone) n = 0; if (R.boss) bossTurn(G, R, ev, !!H.length); const used = R.foes.filter(f => f.hp).map(f => f.id); for (let i = 0; i < n; i++) { const id = (R.mv || [])[i], f0 = R.foes.find(f => f.id === id), m = plan(G, R, used, f0 && !used.includes(id) ? f0 : null) || plan(G, R, used); if (!m) break; used.push(m.f.id); walk(G, R, m, ev); }
  if (!H.length && !lone) for (const f of [...R.foes]) if (!used.includes(f.id) && ((f.t === 'u' && !R.took) || f.tag === 'fast' || (f.mad && f.t === 'e'))) { const m = plan(G, R, used, f); if (m && Math.hypot(m.x - me.x, m.y - me.y) < Math.hypot(f.x - me.x, f.y - me.y) + .5) { used.push(f.id); walk(G, R, m, ev, f.t === 'u'); } }
  for (const f of [...R.foes]) {
    if (f.zz > 0 || f.doze) continue; if (f.t === 't') { f.dir = (f.dir + 1) % 4; ev.push({ k: 'turn', f }); } if (f.t === 'j') { if (f.open) { f.open--; if (!f.open) ev.push({ k: 'box', f }); } else if (cheb(f.x, f.y, me.x, me.y) <= 2 && !has(G, 'torch')) { f.open = 2; ev.push({ k: 'pop', f }); } }
    if (f.t === 'g' && !(lone && !f.off)) { if (f.off) { if (!at(R, f.x, f.y) && !pal(R, f.x, f.y) && !(me.x === f.x && me.y === f.y)) { f.off = 0; ev.push({ k: 'boo', f }); } } else { f.off = 1; ev.push({ k: 'boo', f }); } } if (f.t === 'o' && --f.cnt <= 0) { f.cnt = 3; if (R.foes.length < 11) { const z = come(G, R, roll(G) < .5 ? 's' : 'p', ev, (x, y) => cheb(x, y, f.x, f.y) === 1 && !(x === me.x && y === me.y)); if (z) z.from = [f.x, f.y]; } }
    if (f.t === 'y') { f.left--; if (f.left <= 0) { R.foes = R.foes.filter(z => z !== f); ev.push({ k: 'away', f }); } }
  }
  for (const f of R.foes) if (f.zz > 0) { f.zz--; if (!f.zz) ev.push({ k: 'wake', f }); } for (const f of R.foes) if (f.doze && cheb(f.x, f.y, me.x, me.y) <= 1) { f.doze = 0; f.zz = 1; ev.push({ k: 'wake', f }); }
  if (R.goal === 'clear' && done(G, R)) return ev.concat(finish(G, R));
  // the last one waits too long: then it runs away
  R.lonely = lone ? (R.lonely || 0) + 1 : 0; if (lone && R.lonely > 8 && !R.boss && ['clear', 'exit', 'lamps'].includes(R.goal)) { const z = R.foes.find(f => !thing(f)); R.foes = R.foes.filter(f => f !== z); R.spared = 1; G.spared = (G.spared || 0) + 1; ev.push({ k: 'away', f: z, lone: 1 }); return ev.concat(finish(G, R)); }
  // nothing happens for a while: the closest one gets tired
  if (++R.calm > 5 && R.goal !== 'hold' && !(R.boss && 'BM'.includes(R.boss))) { const L = R.foes.filter(f => (R.boss && R.boss !== 'P' ? f.hp : !f.hp && !f.zz && !f.doze && !thing(f) && !f.off)).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)); R.calm = 0; for (const f of R.boss && R.boss !== 'P' ? L : L.slice(0, 1)) { f.zz = 2; ev.push({ k: 'zz', f }); } }
  // a room that takes too long fills up again
  R.slow = (R.slow || 0) + 1; if (R.goal === 'hold' ? R.turn % 2 === 0 && R.more > 0 : !R.boss && R.slow > 11 + (has(G, 'moon') ? 5 : 0) && R.slow % 3 === 0 && (R.extra || 0) < 5 && R.foes.length < 9) { const z = come(G, R, R.goal === 'hold' ? pickOf(G, R.mix.filter(t => t !== 'o')) : 'p', ev, (x, y) => y < 2 && away(R)(x, y)); if (z) { if (R.more) R.more--; else R.extra = (R.extra || 0) + 1; } }
  ceiling(G, R, ev); nextUp(G, R); return ev;
}
const eyes2 = (G, R, f, q) => { const p = R.pals; R.pals = p.filter(z => z !== q); const r = eyes(G, R, f).some(e => e[0] === q.x && e[1] === q.y); R.pals = p; return r; };
function walk(G, R, m, ev, run) { const f = m.f, from = [f.x, f.y]; f.x = m.x; f.y = m.y; ev.push({ k: 'foe', f, from, to: [m.x, m.y], run }); if (f.t === 'p' && m.y === R.h - 1) { f.t = G.deep < 6 ? 'n' : G.deep < 11 ? 'r' : 'q'; f.zz = has(G, 'bell') ? 4 : 1; ev.push({ k: 'promo', f }); } }
/** the last one in a room is so scared that it stands still */
export const scared = R => R.goal !== 'hold' && (!R.boss || R.boss === 'P') && R.foes.filter(f => !thing(f) && !f.hp).length === 1;
/** who will move next? they get restless, so he can see it */
function nextUp(G, R) { const n = scared(R) ? 0 : Math.floor((R.acc || 0) + R.pace + 1e-6), used = R.foes.filter(f => f.hp).map(f => f.id); R.mv = []; for (let i = 0; i < n; i++) { const m = plan(G, R, used); if (!m) break; used.push(m.f.id); R.mv.push(m.f.id); } }
/** where one of them wants to go right now (for the glass eye) */
export function wish(G, R, id) { const f = R.foes.find(z => z.id === id), g = { ...G, s: G.s }; if (!f || f.zz > 0) return null; const m = plan(g, { ...R, foes: R.foes.map(z => ({ ...z })) }, [], id); return m ? [m.x, m.y] : null; }
/** the best move for one of them (or for a certain one): look at the horse, come closer, guard the squares he can jump to, don't stand where he takes you for free. cleverer the deeper you are */
function plan(G, R, used, only) {
  const me = R.me, L = [], sm = Math.min(1, (G.deep + (G.night || 0) * 1.5) / TUNE.sm); for (const f of R.foes) { if (only ? f !== only && f.id !== only : f.zz > 0 || f.doze || used.includes(f.id) || 'dtjo'.includes(f.t) || (thing(f) && f.t !== 'y')) continue; if (f.zz > 0 || f.doze) continue; const T = goes(G, R, f); if (!T.length) continue; const ox = f.x, oy = f.y, was = Math.hypot(ox - me.x, oy - me.y);
    for (const [x, y] of T) { f.x = x; f.y = y; if (f.t === 'y') { L.push({ f, x, y, v: 6 + Math.hypot(x - me.x, y - me.y) - (N8.some(([a, b]) => me.x + a === x && me.y + b === y) ? 5 : 0) }); continue; } const E = eyes(G, R, f), see = E.some(e => e[0] === me.x && e[1] === me.y), cover = hitters(G, R, x, y).length > 0, jump = N8.some(([a, b]) => me.x + a === x && me.y + b === y), d = Math.hypot(x - me.x, y - me.y), guard = E.filter(e => N8.some(([a, b]) => me.x + a === e[0] && me.y + b === e[1])).length; L.push({ f, x, y, v: (see ? 4 : 0) + guard * (.25 + sm * .55) + (was - d) * .5 + (jump && !cover && !f.hp && R.foes.length > 2 ? -2 - 3 * sm : 0) + (f.t === 'p' ? .9 + (y === R.h - 1 ? 3 : 0) : 0) + (f.hp ? 1.5 : 0) + (f.mad ? 2 : 0) + roll(G) * (4.4 - 3.4 * sm) }); } f.x = ox; f.y = oy; }
  if (!L.length) return null; let b = L[0]; for (const m of L) if (m.v > b.v) b = m; return b;
}
/** where one of them can walk */
function goes(G, R, f) {
  if ('dtjowxcz'.includes(f.t)) return []; const me = R.me, free = (x, y) => inn(R, x, y) && !hole(R, x, y) && !at(R, x, y) && !pal(R, x, y) && !(me.x === x && me.y === y); if (f.t === 'p') return free(f.x, f.y + 1) ? [[f.x, f.y + 1]] : []; const J = l => l.map(([a, b]) => [f.x + a, f.y + b]).filter(([x, y]) => free(x, y));
  if (f.t === 'C') { const o = []; for (const [a, b] of D4) for (let i = 1; i <= 2; i++) { const x = f.x + a * i, y = f.y + b * i; if (!Q4.every(([u, v]) => inn(R, x + u, y + v) && !hole(R, x + u, y + v) && (!at(R, x + u, y + v) || at(R, x + u, y + v) === f) && !(me.x === x + u && me.y === y + v))) break; o.push([x, y]); } return o; }
  if (f.t === 'n' || f.t === 'H') return J(N8); if (f.t === 'm') return J(TWO); if (f.t === 'g') return line(R, f.x, f.y, D8, 2, null, [], 1).filter(([x, y]) => free(x, y)); const q = { b: [X4, 4], r: [D4, 4], q: [D8, 3], S: [D8, f.mad ? 3 : 2], k: [D8, 1], s: [D8, 2], e: [D8, 1], u: [D8, 3], y: [D8, 2], K: [D8, 1] }[f.t]; return q ? line(R, f.x, f.y, q[0], q[1], me, []).filter(([x, y]) => free(x, y)) : [];
}

// ---------- the floor and the ceiling
const mark = (R, L, k, t = 1) => { for (const i of L) if (!R.holes.includes(i) && !R.marks.some(m => m.i === i)) R.marks.push({ i, k, t }); };
function ceiling(G, R, ev) {
  if (!R.marks) R.marks = []; const n0 = R.marks.length; if (R.press && R.turn % 2 === 1) { const s = spots(G, R), L = [R.me.y * R.w + R.me.x]; for (let i = 0; i < R.press; i++) if (s.length) { const [x, y] = pickOf(G, s); L.push(y * R.w + x); } mark(R, [...new Set(L)], 'press'); }
  if (R.flood && R.flood.n > 0 && --R.flood.c <= 0) { R.flood.c = 3; const y = R.h - 1 - R.flood.d; mark(R, Array.from({ length: R.w }, (_, x) => y * R.w + x), 'water'); R.flood.n--; R.flood.d++; } if (R.marks.length > n0) ev.push({ k: 'mark', L: R.marks.slice(n0).map(m => m.i), how: R.marks[R.marks.length - 1].k });
}
function flood(G, R, M, ev) { const me = R.me; for (const m of M) if (!R.holes.includes(m.i)) R.holes.push(m.i); ev.push({ k: 'flood', L: M.map(m => m.i) }); if (hole(R, me.x, me.y)) { const from = [me.x, me.y], s = spots(G, R).sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.y) - Math.hypot(b[0] - me.x, b[1] - me.y))[0]; if (s) { me.x = s[0]; me.y = s[1]; ev.push({ k: 'warp', from, to: s }); } } }
function valves(G, R) { const s = spots(G, R, (x, y) => away(R, 1)(x, y) && y > 1); R.valves = []; while (R.valves.length < 2 && s.length) { const [x, y] = s.splice(Math.floor(roll(G) * s.length), 1)[0]; R.valves.push(y * R.w + x); } }
/** new puppets come down on strings */
function strings(G, R, ev) { const T = ['n', 'b', 'r', 'n', 'b', 's'], n = R.foes.filter(f => f.t === 'F').length > 1 ? 3 : 4; for (let i = 0; i < n; i++) come(G, R, pickOf(G, T), ev, (x, y) => away(R)(x, y) && y < R.h - 2, { zz: 1, str: 1 }); R.grab = 0; }
function grab(G, R, M, ev) { const f = R.foes.find(z => z.t === 'F' && z.off); if (!f) return; const c = M[0].c, x0 = c % R.w, y0 = (c - x0) / R.w, s = spots(G, R).sort((a, b) => Math.hypot(a[0] - x0, a[1] - y0) - Math.hypot(b[0] - x0, b[1] - y0))[0]; if (!s) return; f.off = 0; f.x = s[0]; f.y = s[1]; f.zz = 3; ev.push({ k: 'hand', f }); }

// ---------- people nobody wants to meet down here. each one has a habit, and it can always be seen one turn before
function bossTurn(G, R, ev, hit) {
  const me = R.me, B = R.boss, f = R.foes.find(z => z.hp), t = R.turn; if (!f) return; if (!R.marks) R.marks = []; const put = (L, k, c) => { const n = R.marks.length; mark(R, L, k); if (c !== undefined) R.marks.slice(n).forEach(m => { m.c = c; }); if (R.marks.length > n) ev.push({ k: 'mark', L: R.marks.slice(n).map(m => m.i), how: k }); }, row = y => Array.from({ length: R.w }, (_, x) => y * R.w + x), col = x => Array.from({ length: R.h }, (_, y) => y * R.w + x);
  if (B === 'C') { if (f.zz > 0) return; if (t % 6 === 5 && R.foes.length < 6) come(G, R, pickOf(G, ['p', 'p', 'n']), ev, (x, y) => away(R)(x, y) && y < 3); if (t % 3 === 0) { const h = Math.abs(f.y + .5 - me.y) <= Math.abs(f.x + .5 - me.x), L = [...row(f.y), ...row(f.y + 1)], V = [...col(f.x), ...col(f.x + 1)]; put((f.hp * 2 <= f.max ? [...L, ...V] : h ? L : V).filter(i => !cov(f, i % R.w, Math.floor(i / R.w))), 'sweep'); } else if (!hit) { const m = plan(G, R, [], f); if (m) walk(G, R, m, ev); } return; }
  if (B === 'B') { if (f.open) { f.open--; if (!f.open) { f.miss = (f.miss || 0) + 1; valves(G, R); ev.push({ k: 'shut', f }); } } const ph = f.max - f.hp, c = Math.floor(t / 2) % 3; if (t % (ph ? 2 : 3) === 0) put([...new Set(c === 0 ? [...col(me.x), ...(ph ? col((me.x + 3) % R.w) : [])] : c === 1 ? [...row(me.y), ...(ph ? row(2 + (me.y + 1) % (R.h - 2)) : [])] : D8.concat([[0, 0]]).map(([a, b]) => [me.x + a, me.y + b]).filter(([x, y]) => inn(R, x, y)).map(([x, y]) => y * R.w + x))].filter(i => !cov(f, i % R.w, Math.floor(i / R.w))), 'fire'); if (t % 5 === 1 && R.foes.length < 5) come(G, R, pickOf(G, ['p', 'd', 'n']), ev); return; }
  if (B === 'S') { const L = R.foes.filter(z => z.t === 'S' && !z.zz), z = L.length > 1 ? L[t % 2] : L[0]; if (z && !hit) { const m = plan(G, R, [], z); if (m) walk(G, R, m, ev); } if (t % 5 === 0 && R.foes.length < 7) come(G, R, pickOf(G, ['d', 'p', 'b']), ev, (x, y) => away(R)(x, y) && y < 4); return; }
  if (B === 'M') { if (R.lit) { const x0 = R.lit.i % R.w, y0 = Math.floor(R.lit.i / R.w); if (f.up && !(me.x === x0 && me.y === y0)) { const S = [[0, 0], [-1, 0], [0, -1], [-1, -1]].map(([a, b]) => [x0 + a, y0 + b]).filter(([x, y]) => Q4.every(([a, b]) => inn(R, x + a, y + b) && !hole(R, x + a, y + b) && !(me.x === x + a && me.y === y + b))); if (S.length) { const [x, y] = S[0]; for (const z of [...R.foes]) if (z !== f && !z.off && z.x >= x && z.x < x + 2 && z.y >= y && z.y < y + 2) gone(G, R, z, ev, 'slam'); const from = [f.x, f.y]; f.x = x; f.y = y; f.up = 0; f.zz = 4; ev.push({ k: 'land', f, from }); return; } } if (f.up && --R.lit.t <= 0) { R.lit = null; ev.push({ k: 'unlit' }); } }
    if (!f.up) { if (f.zz <= 1) { f.zz = 0; f.up = 1; R.lit = null; ev.push({ k: 'up', f }); } return; } const from = [f.x, f.y]; f.x = Math.max(0, Math.min(R.w - 2, me.x + (me.x > R.w / 2 ? -1 : 0))); f.y = Math.max(0, Math.min(R.h - 2, me.y - 1)); ev.push({ k: 'hover', f, from }); if (t % 2 === 0) put(D8.concat([[0, 0]]).map(([a, b]) => [me.x + a, me.y + b]).filter(([x, y]) => inn(R, x, y)).map(([x, y]) => y * R.w + x), 'dust'); if (t % 5 === 0 && R.foes.length < 6) come(G, R, 'm', ev); return; }
  if (B === 'H') { if (hit || f.zz > 0) return; const [dx, dy] = R.first || [0, 0], x = f.x + dx, y = f.y - dy, ok = (dx || dy) && inn(R, x, y) && !hole(R, x, y) && !at(R, x, y) && !pal(R, x, y) && !(me.x === x && me.y === y); const m = ok && t % 4 ? { f, x, y } : plan(G, R, [], f); if (m) walk(G, R, m, ev); if (f.hp * 2 <= f.max && t % 2 === 0) { const q = plan(G, R, [], f); if (q) walk(G, R, q, ev); } if (t % 6 === 0 && R.foes.length < 5) come(G, R, pickOf(G, ['b', 'n', 'p']), ev); return; }
  if (B === 'P') { const P = R.foes.filter(z => z.str), dn = R.foes.find(z => z.t === 'F' && !z.off); if (dn) { if (dn.zz <= 1) { dn.zz = 0; dn.off = 1; ev.push({ k: 'lift', f: dn }); strings(G, R, ev); } return; } if (!P.length) put(D8.concat([[0, 0]]).map(([a, b]) => [me.x + a, me.y + b]).filter(([x, y]) => inn(R, x, y)).map(([x, y]) => y * R.w + x), 'hand', me.y * R.w + me.x); else if (t % 3 === 0 && P.length > 1) { const z = pickOf(G, P); if (!z.zz) { const s = spots(G, R, (x, y) => away(R)(x, y)); if (s.length) { const [x, y] = s.sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.y) - Math.hypot(b[0] - me.x, b[1] - me.y))[Math.floor(roll(G) * Math.min(6, s.length))]; const from = [z.x, z.y]; z.x = x; z.y = y; ev.push({ k: 'foe', f: z, from, to: [x, y], fly: 1 }); } } } return; }
  if (B === 'K') { if (!hit && hitters(G, { ...R, foes: R.foes.filter(z => z !== f) }, me.x, me.y).length === 0 && cheb(f.x, f.y, me.x, me.y) <= 2) { const m = plan(G, R, [], f); if (m && cheb(m.x, m.y, me.x, me.y) > cheb(f.x, f.y, me.x, me.y)) walk(G, R, m, ev); } }
}

function finish(G, R) {
  R.over = 1; const ev = []; if (R.task) { const T = R.task; if (T.k === 'clean') T.ok = !R.hurt; if (T.k === 'fast') T.ok = R.turn < T.n; if (T.k === 'go' && R.chain >= T.n) T.ok = 1; if (T.k === 'power') T.ok = (G.kicks || 0) > T.was; if (T.ok) { R.pot = (R.pot || 0) + 5; G.pts += 25; } ev.push({ k: 'task', ok: !!T.ok }); }
  if (has(G, 'ladder') && R.goal === 'clear') for (const f of R.foes) R.pot = (R.pot || 0) + KIND[f.t][1]; G.coins += R.pot || 0; G.pts += 20 + G.deep * 6; G.rooms++; G.clean = R.hurt ? 0 : (G.clean || 0) + 1; if (has(G, 'needle') && G.clean && G.clean % 2 === 0) heal(G, 1, ev); if (has(G, 'band') && G.rooms % 4 === 0) heal(G, 1, ev); if (fam(G, 'S') > 2 && G.rooms % 3 === 0) heal(G, 1, ev); ev.push({ k: 'done', pot: R.pot || 0 }); return ev;
}
/** for the cassette: everything before this turn */
function keepTurn(G, R) { const { back, ...r } = R; R.back = JSON.stringify([{ ...G, room: null }, r]); }
/** the whole last turn back. costs nothing here, whoever calls it pays */
export function rewind(G, R) { if (!R.back || R.over) return null; const [g, r] = JSON.parse(R.back), P = G.pocket, reined = R.reined; for (const q of Object.keys(R)) delete R[q]; Object.assign(R, r, { reined }); Object.assign(G, g, { pocket: P, room: R }); return [{ k: 'back' }]; }
/** a small thing is used. x, y: the square, if it needs one. returns what happened, or null when it can't be used now */
export function use(G, R, i, x, y) {
  const k = G.pocket[i], ev = [], f = x === undefined ? null : at(R, x, y); if (!k || R.over) return null; if (NEED[k] === 'foe' && !f) return null; if (NEED[k] === 'free' && (x === undefined || f || hole(R, x, y) || !inn(R, x, y) || pal(R, x, y) || (x === R.me.x && y === R.me.y))) return null; if (k === 'tape2' && !R.back) return null; if (k === 'tea' && G.hp >= G.max) return null; if ((k === 'ink' || k === 'pipe') && (f.hp || thing(f))) return null; if (k === 'bang' && f.up) return null; if (k === 'sugar' && G.rage >= need(G)) return null; if (R.goal === 'one' && k !== 'tea') return null;
  if (k === 'tape2') { const P = [...G.pocket]; P.splice(i, 1); const e = rewind(G, R); G.pocket = P; return e; }
  begin(G, R); G.uses = (G.uses || 0) + 1; if (!(has(G, 'candy') && G.uses % 2 === 0)) G.pocket.splice(i, 1); ev.push({ k: 'use', id: k, x, y }); if (has(G, 'apple')) { G.rage = need(G); ev.push({ k: 'full' }); }
  if (k === 'smoke') R.still = (R.still || 0) + 2; else if (k === 'trap') { const from = [R.me.x, R.me.y]; R.me.x = x; R.me.y = y; ev.push({ k: 'warp', from, to: [x, y] }); if (R.goal === 'exit' && R.exit[0] === x && R.exit[1] === y) { R.out = 1; return ev.concat(finish(G, R)); } } else if (k === 'bang') { if (f.hp) { if (!(f.t === 'B' && !f.open)) hurt(G, R, f, ev); } else { f.helm = 0; gone(G, R, f, ev, 'bang'); } if (done(G, R)) return ev.concat(finish(G, R)); } else if (k === 'tea') heal(G, has(G, 'cup') ? 2 : 1, ev); else if (k === 'pipe') { f.zz = 4; ev.push({ k: 'zz', f }); } else if (k === 'ink') { f.t = 'p'; f.helm = 0; f.open = f.dir = f.cnt = undefined; f.tag = ''; ev.push({ k: 'ink', f }); } else if (k === 'photo') { R.queenly = 1; R.as = ''; }
  else if (k === 'cand') { const n = foe(G, 'w', x, y); R.foes.push(n); ev.push({ k: 'come', f: n }); } else if (k === 'carrot') { R.again = R.as ? 0 : 1; R.as = ''; R.again = 1; ev.push({ k: 'again' }); } else if (k === 'die') { for (const z of R.foes) if (!z.hp && !thing(z) && !z.crown && !z.off) { z.t = pickOf(G, ['p', 'n', 'b', 'r', 'd', 's', 'm', 'k', 'q']); z.helm = 0; z.off = 0; z.open = z.dir = z.cnt = undefined; z.zz = Math.max(z.zz, 1); ev.push({ k: 'ink', f: z }); } } else if (k === 'tinp') { const s = spots(G, R, (a, b) => cheb(a, b, R.me.x, R.me.y) === 1); if (s.length) { const [a, b] = pickOf(G, s), n = { id: (G.ids = (G.ids || 0) + 1), t: 'p', x: a, y: b }; R.pals = [...(R.pals || []), n]; ev.push({ k: 'join', f: n }); } } else if (k === 'flash') { for (const z of hitters(G, R, R.me.x, R.me.y)) { z.zz = 3; ev.push({ k: 'zz', f: z }); } } else if (k === 'sugar') { G.rage = need(G); ev.push({ k: 'full' }); }
  return ev;
}

// ---------- a puzzle room: everybody in one go, as often as the candles allow
function again(G, R) { const ev = [], left = --R.tries; R.chain = 0; if (left <= 0) { R.over = 1; R.lost = 1; ev.push({ k: 'done', pot: 0, lost: 1 }); G.rooms++; return ev; } const q = JSON.parse(R.init); R.foes = q.foes; R.me = q.me; R.as = ''; R.again = 0; R.moved = 0; R.pot = 0; ev.push({ k: 'retry', left }); return ev; }
/** a way to take all of them in one go, or null */
export function way(G, R, max = 30000) { let t = 0; const caps = r => moves(G, r).filter(m => m[2]), go = (r, p) => { if (!r.foes.length) return p; if (++t > max) return null; for (const [x, y, f] of caps(r)) { const q = go({ ...r, me: { x, y }, as: f.t, pair: 0, foes: r.foes.filter(z => z !== f) }, [...p, [x, y]]); if (q) return q; } return null; }; return go(R, []); }
function puzzle(G) {
  const T = ['p', 'n', 'b', 'r', 'k', 's', 'm', ...(G.deep > 6 ? ['q', 'g', 'u'] : [])], n = 4 + Math.min(4, Math.floor(G.deep / 4)) + Math.floor(roll(G) * 2), g = { things: [] }; for (let a = 0; a < 60; a++) { const R = { w: 6, h: 6, holes: [], foes: [], me: { x: Math.floor(roll(G) * 6), y: 5 }, as: '' }, way1 = { ...R, me: { ...R.me } }, used = new Set([R.me.y * 6 + R.me.x]); let as = ''; const P = []; for (let i = 0; i < n; i++) { const L = moves(g, { ...way1, as, foes: P.map(q => ({ ...q })).filter(() => false) }).filter(([x, y]) => !used.has(y * 6 + x)); const M = as === 'p' ? [[-1, -1], [1, -1]].map(([u, v]) => [way1.me.x + u, way1.me.y + v]).filter(([x, y]) => inn(R, x, y) && !used.has(y * 6 + x)) : L; if (!M.length) break; const [x, y] = M[Math.floor(roll(G) * M.length)], t = pickOf(G, T); used.add(y * 6 + x); P.push({ x, y, t }); way1.me = { x, y }; as = t; }
    if (P.length < n) continue; R.foes = P.map(p => foe(G, p.t, p.x, p.y)); if (way(g, R)) return R; } return null;
}

/** the dials for how hard it is. robots turned them until skill decides, not luck (tests/basement.mjs) */
export const TUNE = { b0: 3.9, bd: 1.6, hard: 3.2, pace: [.9, 1.65, 2.4, 2.6], hp: { C: 4, B: 3, S: 3, M: 4, H: 5, F: 3, K: 3 }, nb: .05, np: .07, sm: 12, full: .17 };

// ---------- building rooms. every floor has its own people
const MIX = [[['p', 5], ['n', 2], ['b', 2], ['d', 1], ['m', 1.2]], [['p', 3], ['n', 2], ['b', 2], ['r', 1.4], ['d', 1], ['m', 1.4], ['j', 1.1], ['k', .7], ['s', .8]], [['p', 2], ['n', 2], ['b', 2], ['r', 2], ['q', .6], ['s', 1.4], ['k', .8], ['t', 1.3], ['g', 1.3], ['e', 1], ['j', 1], ['m', 1]], [['p', 1.4], ['n', 1.8], ['b', 1.8], ['r', 2], ['q', 1.4], ['s', 1.6], ['k', .8], ['t', 1.2], ['g', 1.6], ['e', 1.2], ['u', 1.6], ['o', 1], ['j', .8]]];
export const COST = { p: 1, n: 1.7, b: 1.7, r: 2.4, q: 4, k: 1.4, d: 1, s: 2.2, m: 1.6, g: 2, j: 1.5, t: 1.8, e: 2.6, o: 2.4, u: 2.1 };
const PLAN = [ // pictures of rooms, any size: a dot is floor, # is a hole, I is a pillar
  '....../....../..##../..##../....../......', '......./.#...#./......./...#.../......./.#...#./.......', '......./......./##...##/......./......./.......', '......../..I..I../......../#......#/......../..I..I../......../........', '......./...#.../...#.../......./...#.../...#.../.......', '......./.II.II./......./......./.II.II./......./.......', '......../.######./......../......../......../......../......../........', '...#.../......./......./#.....#/......./......./...#...', '......./..I#I../......./......./..I#I../......./.......', '#.....#/......./......./......./......./......./#.....#',
  '##...##/#.....#/......./......./......./#.....#/##...##', '......../......../..####../......../......../..####../......../........', '...I..../......../.I....I./......../......../.I....I./......../....I...', '......./.I...I./......./...I.../......./.I...I./.......', '####..../####..../......../......../......../......../......../........', '........../'.slice(0, 0) || '......./#######'.slice(0, 7) + '/......./..#.#../......./..#.#../......./.......', '#......#/......../...II.../..I..I../..I..I../...II.../......../#......#', '......../##.##.##/......../......../......../......../......../........', '.....##/.....##/......./......./......./......./.......', '......./.#####./......./.......', '......../......../II....II/......../......../II....II/......../........', '....../.I..I./....../....../.I..I./....../......', '...##.../...##.../......../##....##/##....##/......../......../........',
];
export const THEMES = [['cellar', 'laundry'], ['hall', 'pool'], ['deep', 'stage'], ['last']];
export const floorOf = d => Math.min(3, Math.floor((d - 1) / 5));
export function room(G, kind) {
  const d = G.deep, fl = floorOf(d), N = G.night || 0, hard = kind === 'hard' ? 1 : 0; if (kind === 'puz') { const P = puzzle(G); if (P) { const R = { ...P, kind, goal: 'one', turn: 0, chain: 0, tries: 3, pace: 0, still: 0, moved: 0, calm: 0, start: [P.me.x, P.me.y], marks: [] }; R.init = JSON.stringify({ foes: R.foes, me: R.me }); return R; } kind = 'fight'; }
  const plain = roll(G) < .36, P = plain ? null : pickOf(G, PLAN).split('/'), w = P ? P[0].length : 6 + Math.floor(roll(G) * (d > 3 ? 3 : 2)), h = P ? P.length : w, cells = c => (P ? P.flatMap((l, y) => [...l].map((q, x) => (c.includes(q) ? y * w + x : -1))).filter(v => v >= 0) : []);
  const R = { w, h, holes: cells('#I'), pil: cells('I'), foes: [], me: { x: Math.floor(w / 2), y: h - 1 }, turn: 0, chain: 0, as: '', goal: 'clear', kind, calm: 0, marks: [], pals: [], pace: TUNE.pace[fl] + hard * .25 + N * TUNE.np, still: has(G, 'clock') ? 2 : 0, moved: 0 }; while (R.holes.includes(R.me.y * w + R.me.x)) R.me.x--; R.start = [R.me.x, R.me.y];
  if (kind === 'boss') return boss(G, R, fl);
  const AR = around(R), top = (min = 3) => spots(G, R, (x, y) => R.me.y - y >= min && cheb(x, y, R.me.x, R.me.y) > 2 && AR.has(y * R.w + x)), put = (t, o) => { const s = top(t === 'p' ? 3 : 2); if (!s.length) return null; const [x, y] = pickOf(G, s), f = foe(G, t, x, y, o); R.foes.push(f); return f; };
  const q = roll(G), goal = d < 3 ? 'clear' : q < .13 ? 'exit' : q < .25 ? 'hold' : q < .38 ? 'lamps' : q < .5 && d > 3 ? 'king' : 'clear'; let budget = (d === 2 ? 4 : TUNE.b0 + d * TUNE.bd) * (1 + N * TUNE.nb) + hard * TUNE.hard; const mix = MIX[fl], sum = mix.reduce((a, x) => a + x[1], 0), draw = () => { let r = roll(G) * sum; return mix.find(x => (r -= x[1]) < 0)[0]; }; if (goal === 'hold') budget *= .62; if (goal === 'king') budget *= 1.1; if (G.curse) { budget += 2.4; G.curse = 0; }
  if (d === 1) { put('p'); put('p'); put(roll(G) < .5 ? 'n' : 'b'); budget = 0; } const most = Math.min(10, Math.round((w * h - R.holes.length) * TUNE.full)); let guard = 50, big = 0; while (budget > .8 && guard--) { const t = draw(); if (COST[t] > budget + .5 || R.foes.length >= most || ('kotj'.includes(t) && R.foes.filter(f => f.t === t).length >= (t === 'o' ? 1 : 2)) || (t === 'k' && R.foes.some(f => f.t === 'k')) || (t === 'q' && ++big > 1 + (fl > 2 ? 1 : 0))) continue; budget -= COST[t]; const r = roll(G), f = put(t, { helm: d > 5 && 'nbr'.includes(t) && roll(G) < .1 + fl * .06 + N * .015 ? 1 : 0, doze: N < 3 && !'tjoe'.includes(t) && roll(G) < .18 ? 1 : 0, tag: d < 2 ? '' : r < .07 ? 'gold' : d > 3 && r < .13 ? 'boom' : d > 5 && r < .17 + N * .01 && 'nbrqs'.includes(t) ? 'fast' : '' }); if (t === 'e' && f) { const z = put('e'); if (z) { f.pair = z.id; z.pair = f.id; f.doze = z.doze = 0; } else R.foes = R.foes.filter(a => a !== f); } }
  if (goal === 'exit') { const s = spots(G, R, (x, y) => y === 0 && AR.has(y * R.w + x)); if (s.length) { R.goal = 'exit'; R.exit = pickOf(G, s); } } if (goal === 'hold') { R.goal = 'hold'; R.need = 7 + fl; R.more = 6 + fl * 2; R.mix = mix.map(x => x[0]).filter(t => !'ejt'.includes(t)); } if (goal === 'king') { const s = spots(G, R, (x, y) => y < 2 && cheb(x, y, R.me.x, R.me.y) > 3 && AR.has(y * R.w + x)); if (s.length) { R.foes = R.foes.filter(f => f.t !== 'k'); const [x, y] = pickOf(G, s); R.foes.push(foe(G, 'k', x, y, { crown: 1, helm: fl > 0 ? 1 : 0 })); R.goal = 'king'; } }
  // things that stand around, and floors one has to watch
  const any = (ok = () => true) => spots(G, R, (x, y) => !(R.exit && R.exit[0] === x && R.exit[1] === y) && away(R)(x, y) && AR.has(y * R.w + x) && ok(x, y)), some = (n, ok) => { const s = any(ok), o = []; while (o.length < n && s.length) { const [x, y] = s.splice(Math.floor(roll(G) * s.length), 1)[0]; o.push(y * R.w + x); } return o; }, near = (x, y) => R.foes.some(f => !thing(f) && cheb(f.x, f.y, x, y) === 1), set1 = (t, ok, o) => { const s = any(ok); if (s.length) { const [x, y] = pickOf(G, s); R.foes.push(foe(G, t, x, y, o)); } };
  if (d > 1) for (let i = 0, n = (roll(G) < .4 ? 1 + (roll(G) < .35 ? 1 : 0) : 0) + (has(G, 'fuse') ? 1 : 0) + (has(G, 'match') ? 1 : 0); i < n; i++) set1('w', near); if (has(G, 'broom') || (d > 2 && roll(G) < .24)) set1('x'); for (let i = 0, n = (roll(G) < .3 ? 2 + Math.floor(roll(G) * 2) : 0) + (has(G, 'crow') ? 1 : 0); d > 1 && i < n; i++) set1('c'); if (d > 2 && goal !== 'hold' && roll(G) < .08) set1('y', (x, y) => y < 3, { left: 6 }); if (d > 2 && (G.pals || []).length < 2 && roll(G) < .07) set1('z', (x, y) => y < 4);
  const z = roll(G); if (d > 3 && z < .2) R.spikes = some(4 + Math.floor(roll(G) * 4)); else if (d > 5 && z < .36) R.crack = some(7 + Math.floor(roll(G) * 5)); else if (d > 6 && z < .48) R.press = 2 + fl; else if (d > 5 && z < .58 && h > 6 && goal !== 'lamps') R.flood = { n: Math.min(3, h - 5), c: 4, d: 0 }; if (d > 2 && !R.flood && roll(G) < .13) { const g = some(2, (x, y) => !(R.spikes || []).includes(y * w + x) && !(R.crack || []).includes(y * w + x)); if (g.length === 2 && cheb(g[0] % w, Math.floor(g[0] / w), g[1] % w, Math.floor(g[1] / w)) > 2) R.gates = g; } if (d > 5 && roll(G) < .13) R.dark = 1;
  if (goal === 'lamps') { const L = some(3, (x, y) => y < R.h - 1 && !(R.spikes || []).includes(y * w + x) && !(R.gates || []).includes(y * w + x)); if (L.length === 3) { R.goal = 'lamps'; R.lamps = L; } }
  if (G.calm) { for (const f of R.foes) f.zz = 2; G.calm = 0; } if (has(G, 'top')) for (const f of R.foes.filter(f => !thing(f)).sort((a, b) => cheb(a.x, a.y, R.me.x, R.me.y) - cheb(b.x, b.y, R.me.x, R.me.y)).slice(0, 2)) f.zz = Math.max(f.zz, 2);
  // nobody sees him before his first move
  for (let i = 0; i < 14; i++) { const H = R.foes.filter(f => eyes({ things: [] }, R, f).some(e => e[0] === R.me.x && e[1] === R.me.y)); if (!H.length) break; const f = H[0], s = top(2).filter(([x, y]) => { const a = f.x, b = f.y; f.x = x; f.y = y; const k = eyes({ things: [] }, R, f).some(e => e[0] === R.me.x && e[1] === R.me.y); f.x = a; f.y = b; return !k; }); if (s.length) [f.x, f.y] = pickOf(G, s); else if (!f.crown) R.foes = R.foes.filter(z => z !== f); else f.zz = 2; } if (!real(R)) { const s = top(2); R.foes.push(foe(G, 'p', ...(s[0] || [0, 0]))); }
  if (d > 2 && !R.exit && roll(G) < .45) { const n = real(R); R.task = pickOf(G, [{ k: 'go', n: n > 5 ? 4 : 3 }, { k: 'clean' }, ...(goal === 'hold' ? [] : [{ k: 'fast', n: 4 + Math.ceil(n * .8) }]), { k: 'power', was: G.kicks || 0 }]); if (n < 3 && R.task.k === 'go') R.task.n = 2; } nextUp(G, R); return R;
}
/** who waits at the end of each floor. two for each, and one below everything */
export const BOSS = { C: 'The Caretaker', B: 'The Boiler', S: 'The Sisters', M: 'The Big Moth', H: 'Your Shadow', P: 'The Puppeteer', K: 'The one behind the desk' };
function boss(G, R, fl) {
  const b = (G.bosses || 'CSH')[fl] || 'K', n = Math.min(3, Math.floor((G.night || 0) / 3)); R.boss = b; R.name = BOSS[b]; R.goal = 'clear'; R.w = R.h = fl === 0 ? 7 : 8; R.holes = []; R.pil = []; R.crack = R.spikes = undefined; R.me = { x: Math.floor(R.w / 2), y: R.h - 1 }; R.pace = [.5, .6, .7, 1][fl] + (G.night || 0) * .04; const I = (...p) => p.map(([x, y]) => y * R.w + x), F = (t, x, y, hp, o) => foe(G, t, x, y, { hp, max: hp, ...o });
  if (b === 'C') R.foes = [F('C', 2, 0, TUNE.hp.C + n, { big: 1 }), foe(G, 'p', 5, 1), foe(G, 'p', 0, 3), foe(G, 'n', 6, 2)]; if (b === 'B') { R.foes = [F('B', 2, 0, TUNE.hp.B + n, { big: 1, open: 0 }), foe(G, 'p', 0, 2), foe(G, 'd', 6, 3)]; valves(G, R); } if (b === 'S') { R.holes = R.pil = I([2, 3], [5, 3], [2, 5], [5, 5]); R.foes = [F('S', 1, 1, TUNE.hp.S + (n > 1 ? 1 : 0)), F('S', 6, 1, TUNE.hp.S + (n > 0 ? 1 : 0)), foe(G, 'd', 0, 4), foe(G, 'd', 7, 4), foe(G, 'b', 3, 2)]; }
  if (b === 'M') { R.dark = 1; R.lamps = I([1, 2], [6, 2], [1, 5], [6, 5]); R.foes = [F('M', 3, 1, TUNE.hp.M + n, { big: 1, up: 1 }), foe(G, 'm', 1, 0), foe(G, 'm', 6, 0), foe(G, 's', 4, 3)]; } if (b === 'H') { R.holes = I([1, 2], [6, 2], [1, 5], [6, 5]); R.foes = [F('H', 4, 0, TUNE.hp.H + n), foe(G, 'p', 2, 1), foe(G, 'p', 6, 3)]; }
  if (b === 'P') { R.foes = [F('F', 2, 0, TUNE.hp.F + (n > 1 ? 1 : 0), { off: 1 }), F('F', 5, 0, TUNE.hp.F + (n > 0 ? 1 : 0), { off: 1 })]; const ev = []; strings(G, R, ev); R.foes.forEach(f => { if (f.str) f.zz = 0; }); }
  if (b === 'K') { const L = 'rnbqkbnr'; R.foes = [...L].map((t, x) => (t === 'k' ? F('K', x, 0, TUNE.hp.K) : foe(G, t, x, 0))).concat([...L].map((_, x) => foe(G, 'p', x, 1))); R.pace = 1; }
  R.start = [R.me.x, R.me.y]; if (has(G, 'clock')) R.still = 2; if (has(G, 'button')) G.hp = G.max; R.marks = []; nextUp(G, R); return R;
}

// ---------- the way down
export const FLOORS = { cellar: 'The cellar', laundry: 'The laundry room', hall: 'The long hallway', pool: 'The empty pool', deep: 'The deepest room', stage: 'The small theatre', last: 'Under everything' }; export const LAST = 15;
export const DOORS = { fight: ['swords', 'A room', 'Somebody is in there'], hard: ['skull', 'A bad room', 'More of them, and something good behind it'], who: ['circle-question-mark', 'Somebody', 'You hear a voice'], shop: ['store', 'A shop', 'It is still open'], rest: ['bed', 'A warm room', 'A heart back, or something useful'], puz: ['puzzle', 'A riddle', 'All of them in one go, and nobody hits you'], gift: ['gift', 'A quiet room', 'Something lies there, just like that'], boss: ['door-closed', 'The big door', 'You can\'t go around this one'] };
export const themeOf = G => THEMES[floorOf(G.deep)][(G.look || '000')[floorOf(G.deep)] === '1' ? 1 : 0] || 'last';
/** the plan of one floor: five steps, every room knows where its doors lead */
export function planFloor(G, fl) {
  if (fl > 2) return [[{ k: 'rest', to: [0] }], [{ k: 'fight', to: [0] }], [{ k: 'boss', to: [] }]]; const r = () => roll(G), A = ['fight', 'who', fl ? 'hard' : 'fight'], B = ['shop', r() < .5 ? 'puz' : 'who', 'fight'], C = ['rest', r() < .45 ? 'shop' : 'fight', 'hard'], mixUp = L => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }; if (r() < .3) B[2] = 'hard'; if (r() < .22) A[2] = 'gift'; if (C[1] === 'shop') B[0] = r() < .5 ? 'who' : 'fight';
  const row = (L, last) => mixUp(L).map((k, j) => ({ k, to: last ? [0] : [...new Set([j, ...(r() < .55 ? [Math.max(0, Math.min(2, j + (r() < .5 ? 1 : -1)))] : []), ...(has(G, 'key') ? [(j + 1) % 3] : [])])].sort() })); return [[{ k: 'fight', to: [0, 1, 2] }], row(A), row(B), row(C, 1), [{ k: 'boss', to: [] }]];
}
export function start(seed, night = 0, meta = {}) {
  const H = meta.horse || '', h = HORSES[H], G = { v: 3, seed, s: seedOf(seed), hp: h[4], max: h[4], coins: 0, pts: 0, deep: 1, things: [], pocket: [], taken: 0, rooms: 0, best: 0, night, met: [], at: 'room', ids: 0, rage: 0, pals: [], horse: H, col: 0 }; if (night > 8) { G.max--; G.hp--; }
  G.look = [0, 1, 2].map(() => (roll(G) < .5 ? '1' : '0')).join('') + '0'; G.bosses = [0, 1, 2].map(i => ['CB', 'SM', 'HP'][i][+G.look[i]]).join('') + 'K'; if (meta.locker) take(G, meta.locker); if (meta.gift) G.pocket.push(meta.gift); if (h[5]) G.small = h[5]; for (const k of h[6]) if (!G.things.includes(k)) take(G, k); G.map = planFloor(G, 0); G.room = room(G, 'fight'); return G;
}
/** which doors there are now. gives back the places on the map */
export function doors(G) { const st = (G.deep - 1) % 5; if (!G.map) G.map = planFloor(G, floorOf(G.deep)); if (st === 0) { G.map = planFloor(G, floorOf(G.deep)); G.col = 0; G.ways = [0]; return [G.map[0][0].k]; } const prev = (G.map[st - 1] || [])[G.col] || { to: [0] }; G.ways = prev.to.filter(i => G.map[st] && G.map[st][i]); if (!G.ways.length) G.ways = [0]; return G.ways.map(i => G.map[st][i].k); }
/** he takes door number i */
export function enterDoor(G, i) { G.col = (G.ways || [0])[i] || 0; }
/** some things to choose from. good: how many of the rarer ones. big: only what bosses leave */
export function finds(G, n = 3, good = 0, big = false) { const L = Object.keys(THINGS).filter(k => !G.things.includes(k) && (big ? THINGS[k][2] === 3 : THINGS[k][2] < 3) && !(k === 'ball' && G.horse) && !(k === 'glove' && G.deep < 4)), o = []; let g = 90; while (o.length < n && L.length && g--) { const k = pickOf(G, L); if (o.includes(k) || (!big && THINGS[k][2] === 2 && roll(G) > .4 + good * .35) || (!big && ['wing', 'slip', 'scarf', 'boots', 'stilts'].includes(k) && roll(G) < .5) || (good && THINGS[k][2] === 1 && roll(G) < .4)) continue; o.push(k); } if (big && o.length < n) o.push(...finds(G, n - o.length, 2).filter(k => !o.includes(k))); return o; }
export const small = G => pickOf(G, Object.keys(SMALL));
export const slots = G => (G.small || 2) + (has(G, 'bag') ? 2 : 0);
export function take(G, k) { if (THINGS[k]) { const b = fam(G, 'S'); G.things.push(k); if (k === 'heart' || (fam(G, 'S') > 2 && b < 3)) { G.max++; G.hp++; } if (k === 'wallet') G.coins += 15; if (k === 'cup' && G.pocket.length < slots(G)) G.pocket.push('tea'); if (k === 'egg') G.egg = G.rooms + 4; } else if (SMALL[k] && G.pocket.length < slots(G)) G.pocket.push(k); else return false; return true; }
export const price = (G, k) => Math.max(1, Math.round((THINGS[k] ? [0, 11, 16, 26][THINGS[k][2]] : k === 'life' ? 8 : 5) * (has(G, 'ticket') ? .5 : 1) * (G.fair ? .8 : 1) * ((G.night || 0) > 6 ? 1.25 : 1)));
/** after a room: one further down. gives back what happened on the way */
export function deeper(G) { const ev = []; G.deep++; if (G.skip) { G.skip = 0; if (G.deep % 5 !== 0 && G.deep < 16) { G.deep++; G.col = 0; } } G.room = null; if (G.deep % 5 === 1 && G.deep < 17) { if ((G.night || 0) < 6) G.hp = Math.min(G.max, G.hp + 1); G.pts += 100; if (has(G, 'tin') && G.pocket.length < slots(G)) { const k = small(G); G.pocket.push(k); ev.push({ k: 'tin', q: k }); } } if (G.egg && G.rooms >= G.egg) { G.egg = 0; const k = finds(G, 1, 3, true)[0]; G.things = G.things.filter(q => q !== 'egg'); if (k) { take(G, k); ev.push({ k: 'hatch', q: k }); } } return ev; }
