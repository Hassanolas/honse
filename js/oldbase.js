// The Basement as it was before it got its 3D rooms: the rules. Can still be played (Basement, Options, Picture).
// One horse, small rooms. Take somebody and you go again at once, moving like the one you took.

/** a die that rolls the same way for the same seed. st: {s} is saved with the run */
export const roll = st => { st.s = (st.s + 0x6D2B79F5) | 0; let t = Math.imul(st.s ^ (st.s >>> 15), 1 | st.s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const seedOf = s => { let h = 1779033703; for (const c of String(s)) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = (h << 13) | (h >>> 19); } return h | 0; };
const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]], X4 = [[1, -1], [1, 1], [-1, 1], [-1, -1]], D8 = [...D4, ...X4], leap = (a, b) => [[a, b], [a, -b], [-a, b], [-a, -b], [b, a], [b, -a], [-b, a], [-b, -a]], N8 = leap(1, 2);
/** what they are called, what they are worth, how you move after you took one */
export const KIND = {
  p: ['Pawn', 1, 'one step up, or takes diagonally up'], n: ['Knight', 2, 'like a horse, again'], b: ['Bishop', 2, 'diagonally, as far as you like'], r: ['Rook', 3, 'straight, as far as you like'], q: ['Queen', 5, 'every way, as far as you like'], k: ['King', 4, 'one step, every way'],
  d: ['Doll', 2, 'one step, every way'], s: ['Spider', 3, 'every way, two squares far'], C: ['The Caretaker', 12, 'straight, as far as you like'], S: ['A sister', 9, 'every way, as far as you like'], H: ['Your shadow', 14, 'like a horse, again'],
  w: ['Candle', 2, 'one step, every way'], x: ['Chest', 0, 'one step, every way'],
};
/** candles and chests only stand there. they don't look, don't walk, and nobody has to take them */
export const thing = f => f.t === 'w' || f.t === 'x';
export const real = R => R.foes.filter(f => !thing(f)).length;
/** spikes come out of the floor every second turn. right now? */
export const spiked = R => !!R.spikes && R.turn % 2 === 0;
/** who goes down there. every horse is another way to play: [name, what is different, what opens it, how deep] */
export const HORSES = {
  '': ['Wooden horse', 'Three hearts. Nothing special, but everybody likes him.', '', 0], paper: ['Paper horse', 'Only two hearts. The first move in every room goes like a queen.', 'Get to room 6', 6], iron: ['Iron horse', 'Four hearts, but room for only one small thing.', 'Get to room 9', 9],
  shadow: ['Shadow horse', 'Two hearts. After you took somebody, you can always jump like a horse too.', 'Get to room 12', 12], merry: ['Carousel horse', 'Jumps twice once per room, and finds more coins.', 'Get back up once', 99],
};

// ---------- things that stay with you
export const THINGS = {
  shoe: ['Old horseshoe', 'The first hit in every room does nothing.', 1], heart: ['Spare heart', 'One more heart, and it is full.', 1], slip: ['Slippers', 'You can also walk one step straight.', 1], scarf: ['Long scarf', 'You can also walk one step diagonally.', 1], boots: ['Camel boots', 'You also jump three and one.', 1], stilts: ['Stilts', 'You also jump three and two.', 1],
  spring: ['Spring', 'Once per room: jump twice.', 2], thread: ['Red thread', 'After you took somebody, you can still jump like a horse too.', 2], echo: ['Echo', 'Three or more in one go: a heart back. Once per room.', 2], clock: ['Broken clock', 'Everybody stands still for the first two turns.', 1], mirror: ['Hand mirror', 'The first one who hits you in a room breaks.', 2], salt: ['Salt', 'Pawns can\'t hurt you.', 2],
  domino: ['Domino', 'Take a pawn, and the pawns next to it fall too.', 1], loud: ['Loud speaker', 'Take somebody, and everybody next to them sleeps for a turn.', 2], umb: ['Black umbrella', 'Bishops only see three squares far.', 1], brick: ['Loose brick', 'Rooks only see three squares far.', 1], coin: ['Lucky coin', 'One more coin for everybody you take.', 1], pin: ['Safety pin', 'When your last heart goes, it holds. Once.', 2],
  chalk: ['Chalk', 'The square you start on is always safe.', 1], tape: ['Tape', 'Holes in the floor carry you.', 1], crown: ['Paper crown', 'Your first move in every room goes like a queen.', 2], tooth: ['Milk tooth', 'Every eighth one you take gives you a heart back.', 2], match: ['Matches', 'One of them less in every room.', 2], glove: ['Left glove', 'Helmets don\'t help them any more.', 1],
  key: ['Second key', 'One more door to choose from.', 1], ticket: ['Tram ticket', 'Everything in a shop costs half.', 1], bell: ['Small bell', 'A pawn that gets to the bottom sleeps for three turns.', 1], feather: ['Black feather', 'The last one in a room can\'t hurt you.', 1], bag: ['Deep pocket', 'Room for two more small things.', 1], record: ['Scratched record', 'Four or more in one go: double coins.', 1],
  pdoll: ['Paper doll', 'Sometimes they hit her and not you.', 2], ladder: ['Short ladder', 'A room is done when only one of them is left.', 1], lens: ['Cracked glasses', 'Queens only see four squares far.', 2], nail: ['Bent nail', 'Somebody who hits you sleeps for three turns.', 1], candy: ['Sour candy', 'Small things work twice as often: every second one is not used up.', 2], moon: ['Night light', 'They wait one turn longer before a room starts to fill up.', 1],
};
// ---------- small things for the pocket, used once
export const SMALL = {
  smoke: ['Smoke', 'They miss two turns.'], trap: ['Trapdoor', 'Go to any free square.'], bang: ['Firecracker', 'One of them is gone.'], tea: ['Warm tea', 'A heart back.'], pipe: ['Whistle', 'One of them sleeps for four turns.'], ink: ['Ink', 'One of them becomes a pawn.'], photo: ['Old photo', 'Your next move goes like a queen.'], tape2: ['Cassette', 'Takes your whole last turn back.'],
};
export const NEED = { trap: 'free', bang: 'foe', pipe: 'foe', ink: 'foe' }; // these want a square first

// ---------- a room
export const at = (R, x, y) => R.foes.find(f => (f.big ? x >= f.x && x < f.x + 2 && y >= f.y && y < f.y + 2 : f.x === x && f.y === y));
const inn = (R, x, y) => x >= 0 && y >= 0 && x < R.w && y < R.h, hole = (R, x, y) => R.holes.includes(y * R.w + x);
export const has = (G, k) => G.things.includes(k);

/** every square a line reaches. stop(x, y): is somebody there. far: how many squares */
function line(R, x, y, dirs, far, me, out) { for (const [a, b] of dirs) for (let i = 1; i <= far; i++) { const u = x + a * i, v = y + b * i; if (!inn(R, u, v) || hole(R, u, v)) break; out.push([u, v]); if (at(R, u, v) || (me && me.x === u && me.y === v)) break; } return out; }
/** the squares somebody looks at (and takes on). me is never in the way, because he is the one who moves */
export function eyes(G, R, f) {
  if (f.zz > 0 || f.doze) return []; const o = []; const L = (d, n) => line(R, f.x, f.y, d, n, null, o);
  switch (f.t) { case 'p': for (const a of [-1, 1]) if (inn(R, f.x + a, f.y + 1)) o.push([f.x + a, f.y + 1]); break; case 'n': case 'H': for (const [a, b] of N8) if (inn(R, f.x + a, f.y + b) && !hole(R, f.x + a, f.y + b)) o.push([f.x + a, f.y + b]); break;
    case 'b': L(X4, has(G, 'umb') ? 3 : 9); break; case 'r': L(D4, has(G, 'brick') ? 3 : 9); break; case 'q': L(D8, has(G, 'lens') ? 4 : 9); break; case 'S': L(D8, 3); break; case 'k': case 'd': L(D8, 1); break; case 's': L(D8, 2); break;
    case 'C': for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const [u, v] of D4) for (let i = 1; i < 9; i++) { const x = f.x + a + u * i, y = f.y + b + v * i; if (!inn(R, x, y) || hole(R, x, y)) break; const z = at(R, x, y); if (z === f) continue; o.push([x, y]); if (z) break; } break; }
  return o;
}
/** who can hit this square */
export function hitters(G, R, x, y) { if (has(G, 'chalk') && R.start && R.start[0] === x && R.start[1] === y) return []; const here = at(R, x, y); return R.foes.filter(f => f !== here && !(f.t === 'p' && has(G, 'salt')) && !(has(G, 'feather') && real(R) - (here && !thing(here) ? 1 : 0) === 1 && !f.hp) && eyes(G, R, f).some(e => e[0] === x && e[1] === y)); }
/** all red squares as numbers */
export function red(G, R) { const s = new Set(); for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) if (!hole(R, x, y) && hitters(G, R, x, y).length) s.add(y * R.w + x); if (spiked(R)) for (const i of R.spikes) s.add(i); return s; }

/** where he can go now: [[x, y, foe or null]] */
export function moves(G, R) {
  const me = R.me, o = [], seen = new Set(), add = (x, y) => { const k = y * R.w + x; if (seen.has(k) || (x === me.x && y === me.y)) return; seen.add(k); o.push([x, y, at(R, x, y) || null]); }, ok = (x, y) => inn(R, x, y) && (!hole(R, x, y) || has(G, 'tape')), J = l => { for (const [a, b] of l) if (ok(me.x + a, me.y + b)) add(me.x + a, me.y + b); }, L = (d, n) => line({ ...R, holes: has(G, 'tape') ? [] : R.holes }, me.x, me.y, d, n, null, []).forEach(([x, y]) => add(x, y));
  const go = t => { if (t === 'n' || t === 'H') J(N8); else if (t === 'b') L(X4, 9); else if (t === 'r' || t === 'C') L(D4, 9); else if (t === 'q' || t === 'S') L(D8, 9); else if (t === 'k' || t === 'd' || t === 'w' || t === 'x') L(D8, 1); else if (t === 's') L(D8, 2); else if (t === 'p') { if (ok(me.x, me.y - 1) && !at(R, me.x, me.y - 1)) add(me.x, me.y - 1); for (const a of [-1, 1]) if (ok(me.x + a, me.y - 1) && at(R, me.x + a, me.y - 1)) add(me.x + a, me.y - 1); } };
  if (R.as) { go(R.as); if (has(G, 'thread')) J(N8); return o; }
  J(N8); if (has(G, 'slip')) J(D4); if (has(G, 'scarf')) J(X4); if (has(G, 'boots')) J(leap(1, 3)); if (has(G, 'stilts')) J(leap(2, 3)); if (R.queenly || (has(G, 'crown') && !R.moved)) go('q'); return o;
}
/** may he stop where he is? only in the middle of a chain, or when nothing can be moved */
export const canStay = (G, R) => !!R.as || !!R.again || !moves(G, R).length;
export const done = (G, R) => (R.goal === 'exit' ? !!R.out : R.goal === 'hold' ? R.turn >= R.need || (!real(R) && !R.more) : R.goal === 'lamps' ? !R.lamps.length : real(R) <= (has(G, 'ladder') && !R.boss ? 1 : 0));

const heal = (G, n, ev) => { const a = G.hp; G.hp = Math.min(G.max, G.hp + n); if (G.hp > a) ev.push({ k: 'heal', n: G.hp - a }); };
/** somebody is gone. gives coins and points */
function gone(G, R, f, ev, how = 'take') {
  R.calm = 0; R.foes = R.foes.filter(x => x !== f); const w = KIND[f.t][1]; G.taken++; R.chain = (R.chain || 0) + (how === 'take' || how === 'boom' ? 1 : 0); G.best = Math.max(G.best || 0, R.chain); const c = w + (has(G, 'coin') ? 1 : 0) + (R.chain > 2 ? 1 : 0); R.pot = (R.pot || 0) + c; if (how === 'take') R.cpot = (R.cpot || 0) + c; G.pts += w * 5 * Math.max(1, R.chain); ev.push({ k: 'gone', f, how, c, chain: R.chain });
  if (f.t === 'x') { const n = 4 + Math.floor(roll(G) * 4) + Math.floor(G.deep / 3), q = roll(G) < .4 && G.pocket.length < slots(G) ? small(G) : ''; if (q) G.pocket.push(q); else R.pot += n; ev.push({ k: 'chest', f, n: q ? 0 : n, q }); }
  if (f.t === 'w') { ev.push({ k: 'boom', x: f.x, y: f.y }); for (const x of [...R.foes]) if (x !== f && R.foes.includes(x) && x.x - f.x <= 1 && f.x - x.x <= (x.big ? 2 : 1) && x.y - f.y <= 1 && f.y - x.y <= (x.big ? 2 : 1)) { if (x.hp) hurt(G, R, x, ev); else { x.helm = 0; gone(G, R, x, ev, 'boom'); } } }
  if (has(G, 'tooth') && G.taken % 8 === 0) heal(G, 1, ev); if (f.t === 'k') { for (const x of R.foes) if (!x.hp) x.zz = Math.max(x.zz || 0, 2); ev.push({ k: 'king' }); }
  if (how === 'take' && has(G, 'domino') && f.t === 'p') for (const x of R.foes.filter(z => z.t === 'p' && Math.max(Math.abs(z.x - f.x), Math.abs(z.y - f.y)) === 1)) gone(G, R, x, ev, 'domino');
  if (how === 'take' && has(G, 'loud')) for (const x of R.foes) if (Math.max(Math.abs(x.x - f.x), Math.abs(x.y - f.y)) === 1) { x.zz = Math.max(x.zz || 0, 1); ev.push({ k: 'zz', f: x }); }
}
/** a boss was hit: he calls for help and moves away */
function hurt(G, R, f, ev) {
  f.hp--; R.calm = 0; ev.push({ k: 'hurt', f, hp: f.hp }); if (f.hp <= 0) { f.hp = 0; gone(G, R, f, ev); if (f.t === 'S' && !R.foes.some(x => x.t === 'S')) for (const x of [...R.foes]) gone(G, R, x, ev, 'fall'); if (f.t !== 'S') for (const x of [...R.foes]) gone(G, R, x, ev, 'fall'); if (f.t === 'S') { const o = R.foes.find(x => x.t === 'S'); if (o) { o.mad = 1; ev.push({ k: 'mad', f: o }); } } return; }
  R.chain = (R.chain || 0) + 1; const call = { C: ['p', 'p'], H: [['b'], ['r'], ['n', 'b'], ['q']][Math.min(3, f.max - f.hp - 1)] || ['b'], S: ['p'] }[f.t]; const free = spots(G, R, (x, y) => Math.max(Math.abs(x - R.me.x), Math.abs(y - R.me.y)) > 1);
  const far = free.filter(([x, y]) => (f.big ? inn(R, x + 1, y + 1) && [[0, 0], [1, 0], [0, 1], [1, 1]].every(([a, b]) => !hole(R, x + a, y + b) && (!at(R, x + a, y + b) || at(R, x + a, y + b) === f) && !(R.me.x === x + a && R.me.y === y + b)) : true)).sort((a, b) => Math.hypot(b[0] - R.me.x, b[1] - R.me.y) - Math.hypot(a[0] - R.me.x, a[1] - R.me.y)).slice(0, 6); if (far.length) { const t = far[Math.floor(roll(G) * far.length)], from = [f.x, f.y]; f.x = t[0]; f.y = t[1]; ev.push({ k: 'run', f, from }); }
  for (const t of call) { const s = spots(G, R, (x, y) => Math.max(Math.abs(x - R.me.x), Math.abs(y - R.me.y)) > 1 && y < R.h - 2); if (s.length) { const [x, y] = s[Math.floor(roll(G) * s.length)], n = foe(G, t, x, y); n.zz = 1; R.foes.push(n); ev.push({ k: 'come', f: n }); } }
}
const foe = (G, t, x, y, o = {}) => ({ id: (G.ids = (G.ids || 0) + 1), t, x, y, zz: 0, ...o });
const spots = (G, R, ok = () => true) => { const o = []; for (let y = 0; y < R.h; y++) for (let x = 0; x < R.w; x++) if (!hole(R, x, y) && !at(R, x, y) && !(R.me.x === x && R.me.y === y) && ok(x, y)) o.push([x, y]); return o; };

/** would he still get around in this room without that board? otherwise it holds */
function open1(R, gap) { const S = new Set([R.me.y * R.w + R.me.x]), Q = [...S]; while (Q.length) { const k = Q.pop(), x = k % R.w, y = (k - x) / R.w; for (const [a, b] of N8) { const u = x + a, v = y + b, q = v * R.w + u; if (inn(R, u, v) && q !== gap && !S.has(q) && !R.holes.includes(q)) { S.add(q); Q.push(q); } } } return S.size >= .72 * (R.w * R.h - R.holes.length - 1) && R.foes.every(f => S.has(f.y * R.w + f.x)); }
/** he goes there. returns what happened, in order. after it either he goes again (R.as) or everybody else has moved */
export function step(G, R, x, y) {
  const ev = [], f = at(R, x, y), me = R.me, from = [me.x, me.y]; keepTurn(G, R); R.again = 0; const as = R.as; R.as = ''; R.queenly = 0;
  if (f && f.helm && !has(G, 'glove')) { f.helm = 0; ev.push({ k: 'clang', from, to: [x, y], f }); R.moved = 1; return ev.concat(rest(G, R)); }
  if (f && f.hp) { ev.push({ k: 'bump', from, to: [x, y], f }); R.moved = 1; const t = f.t; hurt(G, R, f, ev); R.as = t; if (done(G, R)) return ev.concat(finish(G, R)); if (!moves(G, R).length) return ev.concat(rest(G, R)); return ev; }
  me.x = x; me.y = y; ev.push({ k: 'go', from, to: [x, y], as, take: !!f }); { const a = from[1] * R.w + from[0], b = y * R.w + x; if (R.crack && R.crack.includes(a)) { R.crack = R.crack.filter(i => i !== a); if (open1(R, a)) { R.holes.push(a); ev.push({ k: 'fall', i: a }); } } if (R.lamps && R.lamps.includes(b)) { R.lamps = R.lamps.filter(i => i !== b); ev.push({ k: 'lamp', i: b, left: R.lamps.length }); } } if (R.goal === 'exit' && R.exit[0] === x && R.exit[1] === y) { if (f) gone(G, R, f, ev); R.out = 1; return ev.concat(finish(G, R)); }
  if (f) { gone(G, R, f, ev); R.moved = 1; if (done(G, R)) return ev.concat(finish(G, R)); R.as = f.t; if (moves(G, R).length) return ev; R.as = ''; return ev.concat(rest(G, R)); }
  if (!R.as && !as && has(G, 'spring') && !R.sprung) { R.sprung = 1; R.moved = 1; R.again = 1; ev.push({ k: 'again' }); return ev; } R.moved = 1; if (R.goal === 'lamps' && done(G, R)) return ev.concat(finish(G, R)); return ev.concat(rest(G, R));
}
/** he stays where he is */
export function stay(G, R) { keepTurn(G, R); R.as = ''; R.again = 0; R.moved = 1; return rest(G, R); }

/** the others move */
function rest(G, R) {
  const ev = [], me = R.me; if (R.chain >= 3 && has(G, 'echo') && !R.echoed) { R.echoed = 1; heal(G, 1, ev); } if (R.chain >= 4 && has(G, 'record')) { R.pot += R.cpot || 0; ev.push({ k: 'record' }); } R.chain = R.cpot = 0; const pricked = spiked(R) && R.spikes.includes(me.y * R.w + me.x) && !(has(G, 'chalk') && R.start[0] === me.x && R.start[1] === me.y); R.turn++; if (R.spikes) ev.push({ k: 'spikes' });
  if (R.goal === 'hold' && done(G, R)) return ev.concat(finish(G, R));
  if (pricked) { if (has(G, 'shoe') && !R.shoed) { R.shoed = 1; ev.push({ k: 'prick', how: 'shoe' }); } else if (G.hp === 1 && has(G, 'pin') && !G.pinned) { G.pinned = 1; ev.push({ k: 'prick', how: 'pin' }); } else { G.hp--; G.hurt = (G.hurt || 0) + 1; ev.push({ k: 'prick', how: '' }); } if (G.hp <= 0) { ev.push({ k: 'dead' }); G.over = 1; return ev; } }
  if (R.still > 0) { R.still--; ev.push({ k: 'still' }); return ev; }
  const H = hitters(G, R, me.x, me.y); let n = R.pace;
  if (H.length) { const f = H.sort((a, b) => KIND[a.t][1] - KIND[b.t][1])[0]; n = 0; if (has(G, 'shoe') && !R.shoed) { R.shoed = 1; ev.push({ k: 'hit', f, how: 'shoe' }); } else if (G.friend) { G.friend = 0; ev.push({ k: 'hit', f, how: 'friend' }); } else if (has(G, 'pdoll') && roll(G) < .3) ev.push({ k: 'hit', f, how: 'doll' }); else { G.hp--; if (G.hp <= 0 && has(G, 'pin') && !G.pinned) { G.pinned = 1; G.hp = 1; ev.push({ k: 'hit', f, how: 'pin' }); } else ev.push({ k: 'hit', f, how: '' }); G.hurt = (G.hurt || 0) + 1; }
    f.zz = Math.max(f.zz || 0, has(G, 'nail') ? 4 : 2); if (has(G, 'mirror') && !R.mirrored && !f.hp) { R.mirrored = 1; gone(G, R, f, ev, 'mirror'); } if (G.hp <= 0) { ev.push({ k: 'dead', f }); G.over = 1; return ev; } if (done(G, R)) return ev.concat(finish(G, R)); }
  const used = []; for (let i = 0; i < n; i++) { const m = plan(G, R, used); if (!m) break; used.push(m.f.id); const from = [m.f.x, m.f.y]; m.f.x = m.x; m.f.y = m.y; ev.push({ k: 'foe', f: m.f, from, to: [m.x, m.y] }); if (m.f.t === 'p' && m.y === R.h - 1) { m.f.t = G.deep < 6 ? 'n' : G.deep < 11 ? 'r' : 'q'; m.f.zz = has(G, 'bell') ? 4 : 1; ev.push({ k: 'promo', f: m.f }); } }
  for (const f of R.foes) if (f.zz > 0) { f.zz--; if (!f.zz) ev.push({ k: 'wake', f }); }
  for (const f of R.foes) if (f.doze && Math.max(Math.abs(f.x - me.x), Math.abs(f.y - me.y)) <= 1) { f.doze = 0; f.zz = 1; ev.push({ k: 'wake', f }); }
  // everybody gets tired when nothing happens for a while
  if (++R.calm > (R.boss ? 6 : 5) && R.goal !== 'hold') { const L = R.foes.filter(f => (R.boss ? f.hp : !f.zz && !f.doze && !thing(f))).sort((a, b) => Math.hypot(a.x - me.x, a.y - me.y) - Math.hypot(b.x - me.x, b.y - me.y)); R.calm = 0; for (const f of R.boss ? L : L.slice(0, 1)) { f.zz = 2; ev.push({ k: 'zz', f }); } }
  // a room that takes too long fills up again
  R.slow = (R.slow || 0) + 1; if (R.goal === 'hold' ? R.turn % 2 === 0 && R.more > 0 : !R.boss && R.slow > 13 + (has(G, 'moon') ? 5 : 0) && R.slow % 4 === 0 && (R.extra || 0) < 4 && R.foes.length < 9) { const s = spots(G, R, (x, y) => y < 2 && Math.max(Math.abs(x - me.x), Math.abs(y - me.y)) > 1); if (s.length) { const [x, y] = s[Math.floor(roll(G) * s.length)], t = R.goal === 'hold' ? R.mix[Math.floor(roll(G) * R.mix.length)] : 'p', nf = foe(G, t, x, y, { zz: 1 }); R.foes.push(nf); if (R.more) R.more--; else R.extra = (R.extra || 0) + 1; ev.push({ k: 'come', f: nf }); } }
  if (R.goal === 'clear' && done(G, R)) return ev.concat(finish(G, R)); return ev;
}
/** the best move for one of them: look at the horse, come closer, don't stand where he takes you for free. cleverer the deeper you are */
function plan(G, R, used) {
  const me = R.me, L = []; for (const f of R.foes) { if (f.zz > 0 || f.doze || used.includes(f.id) || f.t === 'd' || thing(f)) continue; const T = goes(G, R, f); if (!T.length) continue; const ox = f.x, oy = f.y, was = Math.hypot(ox - me.x, oy - me.y);
    for (const [x, y] of T) { f.x = x; f.y = y; const see = eyes(G, R, f).some(e => e[0] === me.x && e[1] === me.y), cover = hitters(G, R, x, y).length > 0, jump = N8.some(([a, b]) => me.x + a === x && me.y + b === y), d = Math.hypot(x - me.x, y - me.y); let v = (see ? 5 : 0) + (was - d) * .5 + (jump && !cover && !f.hp && R.foes.length > 2 ? -4 : 0) + (f.t === 'p' ? .9 + (y === R.h - 1 ? 3 : 0) : 0) + (f.hp ? 1.5 : 0) + (f.mad ? 2 : 0) + roll(G) * (4.5 - Math.min(3.4, G.deep * .32)); L.push({ f, x, y, v }); } f.x = ox; f.y = oy; }
  if (!L.length) return null; let b = L[0]; for (const m of L) if (m.v > b.v) b = m; return b;
}
/** where one of them can walk */
function goes(G, R, f) {
  if (thing(f)) return []; const me = R.me, free = (x, y) => inn(R, x, y) && !hole(R, x, y) && !at(R, x, y) && !(me.x === x && me.y === y); if (f.t === 'p') return free(f.x, f.y + 1) ? [[f.x, f.y + 1]] : [];
  if (f.t === 'C') { const o = []; for (const [a, b] of D4) for (let i = 1; i <= 2; i++) { const x = f.x + a * i, y = f.y + b * i; if (![[0, 0], [1, 0], [0, 1], [1, 1]].every(([u, v]) => inn(R, x + u, y + v) && !hole(R, x + u, y + v) && (!at(R, x + u, y + v) || at(R, x + u, y + v) === f) && !(me.x === x + u && me.y === y + v))) break; o.push([x, y]); } return o; }
  if (f.t === 'n' || f.t === 'H') return N8.map(([a, b]) => [f.x + a, f.y + b]).filter(([x, y]) => free(x, y)); const [d, n] = { b: [X4, 4], r: [D4, 4], q: [D8, 3], S: [D8, f.mad ? 3 : 2], k: [D8, 1], s: [D8, 2] }[f.t]; return line(R, f.x, f.y, d, n, me, []).filter(([x, y]) => free(x, y));
}
function finish(G, R) { R.over = 1; G.coins += R.pot || 0; G.pts += 20 + G.deep * 6; G.rooms++; return [{ k: 'done', pot: R.pot || 0 }]; }
/** for the cassette: everything before this turn */
function keepTurn(G, R) { if (R.as || R.again) return; const { back, ...r } = R; R.back = JSON.stringify([{ ...G, room: null }, r]); }
/** a small thing is used. x, y: the square, if it needs one. returns what happened, or null when it can't be used now */
export function use(G, R, i, x, y) {
  const k = G.pocket[i], ev = [], f = x === undefined ? null : at(R, x, y); if (!k || R.over) return null; if (NEED[k] === 'foe' && !f) return null; if (NEED[k] === 'free' && (x === undefined || f || hole(R, x, y) || !inn(R, x, y))) return null; if (k === 'tape2' && !R.back) return null; if (k === 'tea' && G.hp >= G.max) return null; if (k === 'ink' && f.hp) return null;
  if (k === 'tape2') { const [g, r] = JSON.parse(R.back), P = [...G.pocket]; P.splice(i, 1); for (const q of Object.keys(R)) delete R[q]; Object.assign(R, r); Object.assign(G, g, { pocket: P, room: R }); return [{ k: 'back' }]; }
  G.uses = (G.uses || 0) + 1; if (!(has(G, 'candy') && G.uses % 2 === 0)) G.pocket.splice(i, 1); ev.push({ k: 'use', id: k, x, y });
  if (k === 'smoke') { R.still = (R.still || 0) + 2; } else if (k === 'trap') { const from = [R.me.x, R.me.y]; R.me.x = x; R.me.y = y; ev.push({ k: 'warp', from, to: [x, y] }); if (R.goal === 'exit' && R.exit[0] === x && R.exit[1] === y) { R.out = 1; return ev.concat(finish(G, R)); } } else if (k === 'bang') { if (f.hp) hurt(G, R, f, ev); else gone(G, R, f, ev, 'bang'); if (done(G, R)) return ev.concat(finish(G, R)); } else if (k === 'tea') heal(G, 1, ev); else if (k === 'pipe') { f.zz = 4; ev.push({ k: 'zz', f }); } else if (k === 'ink') { f.t = 'p'; f.helm = 0; ev.push({ k: 'ink', f }); } else if (k === 'photo') { R.queenly = 1; R.as = ''; }
  return ev;
}

// ---------- building rooms. every floor has its own people
const MIX = [['p', 'p', 'p', 'n', 'b'], ['p', 'p', 'n', 'b', 'b', 'r', 'd'], ['p', 'n', 'b', 'r', 'r', 'q', 's', 'd', 'k'], ['p', 'n', 'b', 'r', 'q', 's', 'k', 'q']];
const PLAN = [ // holes in the floor, as pictures. any size: a dot is floor, # is a hole
  '....../....../..##../..##../....../......', '......./.#...#./......./...#.../......./.#...#./.......', '......./......./##...##/......./......./.......', '......../..#..#../......../#......#/......../..#..#../......../........', '......./...#.../...#.../......./...#.../...#.../.......', '......./.##.##./......./......./.##.##./......./.......', '......../.######./......../......../......../......../......../........', '...#.../......./......./#.....#/......./......./...#...', '......./..###../......./......./..###../......./.......', '#.....#/......./......./......./......./......./#.....#',
];
export function room(G, kind) {
  const d = G.deep, fl = Math.min(3, Math.floor((d - 1) / 5)), hard = kind === 'hard' ? 1 : 0; const plain = roll(G) < .45, P = plain ? null : PLAN[Math.floor(roll(G) * PLAN.length)].split('/'); const w = P ? P[0].length : 6 + (d > 3 ? Math.floor(roll(G) * 3) : Math.floor(roll(G) * 2)), h = P ? P.length : w; const holes = P ? P.flatMap((l, y) => [...l].map((c, x) => (c === '#' ? y * w + x : -1))).filter(v => v >= 0) : [];
  const R = { w, h, holes, foes: [], me: { x: Math.floor(w / 2), y: h - 1 }, turn: 0, chain: 0, as: '', goal: 'clear', kind, calm: 0, pace: fl < 1 ? 1 : fl < 2 ? (hard ? 2 : 1) : 2, still: has(G, 'clock') ? 2 : 0, moved: 0 }; if (G.night > 3) R.pace++; while (holes.includes(R.me.y * w + R.me.x)) R.me.x--; R.start = [R.me.x, R.me.y];
  const top = (min = 3) => spots(G, R, (x, y) => R.me.y - y >= min && Math.max(Math.abs(x - R.me.x), Math.abs(y - R.me.y)) > 2), put = (t, o) => { const s = top(t === 'p' ? 3 : 2); if (!s.length) return null; const [x, y] = s[Math.floor(roll(G) * s.length)], f = foe(G, t, x, y, o); R.foes.push(f); return f; };
  if (kind === 'boss') return boss(G, R, fl);
  const goal = d < 3 ? 'clear' : roll(G) < .14 ? 'exit' : roll(G) < .15 ? 'hold' : roll(G) < .17 ? 'lamps' : 'clear'; let budget = 4 + d * 1.1 + hard * 3 + (G.night || 0) * .8; const mix = MIX[Math.min(fl, 3)], cost = { p: 1, n: 1.7, b: 1.7, r: 2.4, q: 4, k: 1.4, d: 1, s: 2.2 }; if (goal === 'hold') budget *= .6; if (G.curse) { budget += 2.2; G.curse = 0; }
  if (d === 1) { put('p'); put('p'); put(roll(G) < .5 ? 'n' : 'b'); budget = 0; } let guard = 30; while (budget > .8 && guard--) { const t = mix[Math.floor(roll(G) * mix.length)]; if (cost[t] > budget + .6 || R.foes.length > 10 || (t === 'k' && R.foes.some(f => f.t === 'k'))) continue; budget -= cost[t]; put(t, { helm: d > 5 && 'nbr'.includes(t) && roll(G) < .12 + fl * .07 ? 1 : 0, doze: roll(G) < .16 ? 1 : 0 }); }
  if (goal === 'exit') { R.goal = 'exit'; const s = spots(G, R, (x, y) => y === 0); if (s.length) R.exit = s[Math.floor(roll(G) * s.length)]; else R.goal = 'clear'; } if (goal === 'hold') { R.goal = 'hold'; R.need = 7 + fl; R.more = 6 + fl * 2; R.mix = mix; }
  // things that stand around, and floors one has to watch
  const any = (ok = () => true) => spots(G, R, (x, y) => !(R.exit && R.exit[0] === x && R.exit[1] === y) && Math.max(Math.abs(x - R.me.x), Math.abs(y - R.me.y)) > 1 && ok(x, y)), some = (n, ok) => { const s = any(ok), o = []; while (o.length < n && s.length) { const [x, y] = s.splice(Math.floor(roll(G) * s.length), 1)[0]; o.push(y * R.w + x); } return o; };
  if (d > 1 && roll(G) < .42) for (let i = 0, n = 1 + (roll(G) < .35 ? 1 : 0); i < n; i++) { const s = any((x, y) => R.foes.some(f => !thing(f) && Math.max(Math.abs(f.x - x), Math.abs(f.y - y)) === 1)); if (s.length) { const [x, y] = s[Math.floor(roll(G) * s.length)]; R.foes.push(foe(G, 'w', x, y)); } }
  if (d > 2 && roll(G) < .3) { const s = any(); if (s.length) { const [x, y] = s[Math.floor(roll(G) * s.length)]; R.foes.push(foe(G, 'x', x, y)); } }
  if (d > 3 && roll(G) < .34) R.spikes = some(4 + Math.floor(roll(G) * 4)); else if (d > 5 && roll(G) < .34) R.crack = some(7 + Math.floor(roll(G) * 5)); if (goal === 'lamps') { R.goal = 'lamps'; R.lamps = some(3, (x, y) => y < R.h - 1 && !(R.spikes || []).includes(y * R.w + x)); if (R.lamps.length < 3) R.goal = 'clear'; }
  if (has(G, 'match') && real(R) > 2) { const L = R.foes.filter(f => !thing(f)); R.foes = R.foes.filter(f => f !== L[Math.floor(roll(G) * L.length)]); } if (G.calm) { for (const f of R.foes) f.zz = 2; G.calm = 0; }
  // nobody is hit before the first move
  for (let i = 0; i < 12; i++) { const H = hitters(G, R, R.me.x, R.me.y); if (!H.length) break; const f = H[0], s = top(2).filter(([x, y]) => { const a = f.x, b = f.y; f.x = x; f.y = y; const k = eyes(G, R, f).some(e => e[0] === R.me.x && e[1] === R.me.y); f.x = a; f.y = b; return !k; }); if (s.length) [f.x, f.y] = s[Math.floor(roll(G) * s.length)]; else R.foes = R.foes.filter(z => z !== f); } if (!real(R)) { const s = top(2); R.foes.push(foe(G, 'p', ...(s[0] || [0, 0]))); } return R;
}
/** three people nobody wants to meet down here */
function boss(G, R, fl) {
  R.boss = 1; R.calm = 0; R.goal = 'clear'; R.w = R.h = fl === 0 ? 7 : 8; R.me = { x: Math.floor(R.w / 2), y: R.h - 1 }; R.start = [R.me.x, R.me.y]; R.pace = 1 + (fl > 1 ? 1 : 0); R.holes = fl === 0 ? [] : fl === 1 ? [3 * 8 + 3, 3 * 8 + 4, 4 * 8 + 3, 4 * 8 + 4] : [2 * 8 + 1, 2 * 8 + 6, 5 * 8 + 1, 5 * 8 + 6]; const n = Math.min(3, Math.floor((G.night || 0) / 2));
  if (fl === 0) { R.name = 'The Caretaker'; R.foes = [foe(G, 'C', 1, 0, { big: 1, hp: 3 + n, max: 3 + n }), foe(G, 'p', 5, 1), foe(G, 'p', 0, 3)]; } else if (fl === 1) { R.name = 'The Sisters'; R.foes = [foe(G, 'S', 1, 1, { hp: 2 + (n > 1 ? 1 : 0), max: 2 + (n > 1 ? 1 : 0) }), foe(G, 'S', 6, 1, { hp: 2 + (n > 1 ? 1 : 0), max: 2 + (n > 1 ? 1 : 0) }), foe(G, 'd', 0, 4), foe(G, 'd', 7, 4)]; } else { R.name = 'Your shadow'; R.foes = [foe(G, 'H', 4, 0, { hp: 4 + n, max: 4 + n })]; }
  if (has(G, 'clock')) R.still = 2; return R;
}

// ---------- the way down
export const FLOORS = ['The cellar', 'The long hallway', 'The deepest room']; export const LAST = 15;
export const DOORS = { fight: ['swords', 'A room', 'Somebody is in there'], hard: ['skull', 'A bad room', 'More of them, and something good behind it'], who: ['circle-question-mark', 'Somebody', 'You hear a voice'], shop: ['store', 'A shop', 'It is still open'], rest: ['bed', 'A warm room', 'A heart back, or something useful'], boss: ['door-closed', 'The big door', 'You can\'t go around this one'] };
export function start(seed, night = 0, meta = {}) { const G = { v: 1, seed, s: seedOf(seed), hp: 3, max: 3, coins: 0, pts: 0, deep: 1, things: [], pocket: [], taken: 0, rooms: 0, best: 0, night, met: [], at: 'room', ids: 0 }; if (meta.locker) { G.things.push(meta.locker); if (meta.locker === 'heart') { G.max++; G.hp++; } } if (meta.gift) G.pocket.push(meta.gift); const H = meta.horse || ''; if (H) { G.horse = H; if (H === 'paper' || H === 'shadow') { G.max--; G.hp--; } if (H === 'iron') { G.max++; G.hp++; G.small = 1; } for (const k of { paper: ['crown'], shadow: ['thread'], merry: ['spring', 'coin'], iron: [] }[H]) if (!G.things.includes(k)) G.things.push(k); } G.room = room(G, 'fight'); return G; }
/** which doors there are now */
export function doors(G) {
  const d = G.deep; if (d % 5 === 0) return ['boss']; const n = Math.min(4, (d % 5 === 1 ? 2 : 2 + (roll(G) < .45 ? 1 : 0)) + (has(G, 'key') ? 1 : 0)), pool = [['fight', 4], ['hard', d > 2 ? 2 : 0], ['who', 3], ['shop', G.coins > 6 ? 2.4 : 1], ['rest', d % 5 === 4 ? 4 : 1.6]], o = []; if (d % 5 === 2) o.push('fight'); let g = 40; while (o.length < n && g--) { let r = roll(G) * pool.reduce((a, x) => a + x[1], 0); const k = pool.find(x => (r -= x[1]) < 0)[0]; if (!o.includes(k)) o.push(k); } return o;
}
/** some things to choose from. good: how many of the rarer ones */
export function finds(G, n = 3, good = 0) { const L = Object.keys(THINGS).filter(k => !G.things.includes(k)), o = []; let g = 60; while (o.length < n && L.length && g--) { const k = L[Math.floor(roll(G) * L.length)]; if (o.includes(k) || (THINGS[k][2] === 2 && roll(G) > .45 + good * .4) || (good && THINGS[k][2] === 1 && roll(G) < .3)) continue; o.push(k); } return o; }
export const small = G => { const L = Object.keys(SMALL); return L[Math.floor(roll(G) * L.length)]; };
export const slots = G => (G.small ? 1 : 2) + (has(G, 'bag') ? 2 : 0);
export function take(G, k) { if (THINGS[k]) { G.things.push(k); if (k === 'heart') { G.max++; G.hp++; } } else if (SMALL[k] && G.pocket.length < slots(G)) G.pocket.push(k); else return false; return true; }
export const price = (G, k) => Math.max(1, Math.round((THINGS[k] ? (THINGS[k][2] === 2 ? 15 : 10) : k === 'life' ? 7 : 5) * (has(G, 'ticket') ? .5 : 1)));

// ---------- people and other things down there. [picture, what you see, [[what you can do, what it does, may you]]]
export const WHO = {
  bench: ['bench', 'A bench. Somebody very small already sleeps on it, next to a nail.', [['Sit down', G => { G.hp = G.max; return 'You close your eyes. When you open them, every heart is full again.'; }], ['Let him sleep', G => { G.coins += 6; return 'You tiptoe past. There were six coins under the bench.'; }]]],
  phone: ['phone', 'A phone rings. There is no cable.', [['Pick up', G => { if (roll(G) < .5) { const k = finds(G, 1, 1)[0]; if (k) take(G, k); return k ? `Nobody says anything. But now you are holding this: ${THINGS[k][0]}.` : 'Nobody says anything.'; } G.curse = 1; G.coins += 8; return 'Breathing. Then: "We are waiting for you." Eight coins fall out.'; }], ['Let it ring', () => 'It rings until you are gone.']]],
  girl: ['girl', 'A girl with a bandage over her eyes. "You are a horse," she says. She can\'t know that.', [['Tell her a secret', G => { if (G.hp < 2) return 'You are too tired to remember one.'; G.hp--; const k = finds(G, 1, 2)[0]; if (k) take(G, k); return k ? `It hurts a little. She gives you something for it: ${THINGS[k][0]}.` : 'She nods.'; }], ['Say goodbye', () => 'She waves. In the wrong direction.']]],
  vend: ['vend', 'A machine with one button. The light in it is still on.', [['Pay 4 coins', G => { G.coins -= 4; const k = small(G); return take(G, k) ? `Something falls down: ${SMALL[k][0]}.` : 'Something falls down, but your pocket is full.'; }, G => G.coins >= 4], ['Kick it', G => { if (roll(G) < .45) { const a = small(G), b = small(G); take(G, a); take(G, b); return 'Two things fall out at once. You look around. Nobody saw it.'; } if (G.hp > 1) G.hp--; return 'It kicks back.'; }], ['Go on', () => 'The light goes out behind you.']]],
  glass: ['glass', 'A mirror. The horse in there looks tired.', [['Look longer', G => { const n = Math.min(Math.floor(G.coins / 5), G.max - G.hp); G.coins -= n * 5; G.hp += n; return n ? `He takes ${n * 5} of your coins and gives you ${n === 1 ? 'a heart' : n + ' hearts'}.` : 'He shakes his head.'; }], ['Break it', G => { if (G.hp > 1) G.hp--; if (!has(G, 'mirror')) { take(G, 'mirror'); return 'You keep one piece of it.'; } return 'Seven years. Oh well.'; }]]],
  cake: ['cake', 'A cake, all alone on a table. Next to it a note: this is not a cake.', [['Eat it', G => { if (roll(G) < .6) { G.hp = Math.min(G.max, G.hp + 2); return 'It was a cake.'; } if (G.hp > 1) G.hp--; return 'It was not a cake.'; }], ['Leave it', G => { G.coins += 3; return 'Under the note are three coins. Good choice, probably.'; }]]],
  deal: ['deal', 'Somebody sits in the dark behind a desk. He only wants one thing. He always wants the same thing.', [['Give him a heart', G => { G.max--; G.hp = Math.min(G.hp, G.max); const a = finds(G, 2, 2); a.forEach(k => take(G, k)); return `He puts two things on the desk: ${a.map(k => THINGS[k][0]).join(' and ')}.`; }, G => G.max > 1], ['No, thank you', () => 'He smiles. He has time.']]],
  piano: ['piano', 'A piano. One key is missing.', [['Play anyway', G => { G.calm = 1; return 'It sounds wrong, but everybody in the next room falls asleep.'; }], ['Look inside', G => { G.coins += 7; return 'Seven coins, and a very old photo of a horse.'; }]]],
  pawn: ['pawn', 'A small pawn without an army. "Can I come with you?"', [['Yes', G => { G.friend = 1; return 'He walks next to you. He says he will take the next hit. You hope he doesn\'t have to.'; }], ['It is dangerous', G => { G.coins += 4; return 'He gives you his four coins. "You need them more than me."'; }]]],
  lift: ['lift', 'A lift. Every button says the same: down.', [['Get in', G => { G.skip = 1; const k = small(G); take(G, k); return `It goes past a whole room. On the floor lies something: ${SMALL[k][0]}.`; }, G => G.deep % 5 < 4 && G.deep % 5 > 0], ['Take the stairs', () => 'You hear it go down without you.']]],
  locker: ['locker', 'A row of lockers. One of them has your number on it.', [['Put something in', (G, m) => { const k = G.things[G.things.length - 1]; if (!k) return 'You have nothing to put in.'; G.things.pop(); if (k === 'heart') { G.max--; G.hp = Math.min(G.hp, G.max); } m.locker = k; return `You put it in: ${THINGS[k][0]}. It will be there the next time you come down.`; }, G => G.things.length > 0], ['Listen at the door', () => 'Something in there is breathing. Or it is the heating.']]],
  rain: ['rain', 'It rains in this room. Only in this one.', [['Stand in it', G => { if (G.hp < G.max) { G.hp++; return 'For a moment it feels like outside. A heart comes back.'; } G.coins += 5; return 'For a moment it feels like outside. Five coins swim past.'; }], ['Go around it', () => 'You stay dry.']]],
};
export function meet(G) { const L = Object.keys(WHO).filter(k => !G.met.includes(k)), l = L.length ? L : Object.keys(WHO), k = l[Math.floor(roll(G) * l.length)]; G.met.push(k); return k; }
/** after a room: one floor further down */
export function deeper(G) { G.deep++; if (G.skip) { G.skip = 0; if (G.deep % 5 !== 0) G.deep++; } G.room = null; if (G.deep % 5 === 1) { G.hp = Math.min(G.max, G.hp + 1); G.pts += 100; } return G; }
