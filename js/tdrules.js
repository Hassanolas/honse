// Let Him Sleep: the rules, without any picture. King Kevin is asleep, and bad dreams walk along the road to his bed.
// Your pieces stand next to the road. Each one guards exactly the squares it attacks in chess, and costs what it is worth there.
// Time goes in steps of a tenth of a second, so that robots can play a whole night in no time.

export const TPS = 10;
/** your pieces. d: how hard they hit, cd: tenths of a second between two hits */
export const MEN = {
  P: { n: 'Pawn', c: 1, d: 1, cd: 11, s: 'Hits the two squares diagonally in front of it. Turn it so that they lie on the road.' },
  N: { n: 'Knight', c: 3, d: 2, cd: 15, s: 'Jumps like a knight and hits everybody on all its squares at the same time.' },
  B: { n: 'Bishop', c: 3, d: 2, cd: 12, s: 'Hits along the diagonals, as far as nothing stands in the way.' },
  R: { n: 'Rook', c: 5, d: 3, cd: 15, s: 'Hits along rows and columns, as far as nothing stands in the way.' },
  Q: { n: 'Queen', c: 9, d: 3, cd: 10, s: 'Hits along rows, columns and diagonals. Strong, but expensive.' },
  // these three don't hit anybody. they help
  L: { n: 'Candle', c: 2, d: 0, cd: 10, help: 1, s: 'Does no damage. Dreams on the squares around it walk 40% slower, and sheets become visible there.' },
  T: { n: 'Clock', c: 3, d: 0, cd: 52, help: 1, s: 'Does no damage. Every five seconds it stops all dreams within two squares for about a second.' },
  S: { n: 'Sandbag', c: 2, d: 0, cd: 10, help: 1, s: 'Does no damage. It protects every piece next to it, and it can\'t be kicked over itself.' },
};
/** where a pawn looks. 1: up the board, -1: down, 2: to the right, -2: to the left */
export const FWD = { 1: [0, -1], '-1': [0, 1], 2: [1, 0], '-2': [-1, 0] }, TURN = { 1: 2, 2: -1, '-1': -2, '-2': 1 }, SIDES = [1, -1, 2, -2];
/** whom a piece takes when it can choose */
export const AIMS = { far: ['First', 'flag'], big: ['Strongest', 'weight'], small: ['Weakest', 'feather'], new: ['Last', 'undo-2'] };
const ORTH = [[0, -1], [1, 0], [0, 1], [-1, 0]], DIAG = [[1, -1], [1, 1], [-1, 1], [-1, -1]], JUMP = [[1, -2], [2, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2]];
/** the dreams. hp, sp: tenths of a second per square, v: crumbs, h: how they attack your pieces, a: armour, hits below it do nothing */
export const DREAMS = {
  p: { n: 'Small dream', hp: 3, sp: 13, v: 1, s: 'The basic one. Weak and slow, but it comes in large groups.' },
  r: { n: 'Runner', hp: 2, sp: 6, v: 1, s: 'Little health, but twice as fast as a small dream.' },
  n: { n: 'Nightmare', hp: 9, sp: 16, v: 4, hop: 2, h: 'N', s: 'Jumps over every second square of the road. Attacks like a knight and kicks over any piece nobody protects.' },
  b: { n: 'Whisper', hp: 8, sp: 14, v: 4, h: 'B', bless: 1, s: 'Dreams next to it take one damage less. Attacks like a bishop, so unprotected pieces on its diagonals get kicked over.' },
  w: { n: 'Wardrobe', hp: 20, sp: 21, v: 6, a: 2, s: 'Lots of health and armour. Pawns can\'t damage it, every other piece can.' },
  g: { n: 'Sheet', hp: 5, sp: 12, v: 2, veil: 1, s: 'Can only be hit on light squares. Night light and candles make it visible everywhere near them.' },
  t: { n: 'Nesting doll', hp: 6, sp: 14, v: 2, split: 2, s: 'When it is caught, two small dreams climb out of it.' },
  q: { n: 'Insomnia', hp: 46, sp: 17, v: 12, h: 'Q', s: 'Very tough. Attacks like a queen and kicks over unprotected pieces. Costs you two hearts if it reaches the bed.' },
  y: { n: 'Thief', hp: 5, sp: 8, v: 3, thief: 1, s: 'Very fast. It doesn\'t wake him, but it steals 3 points if it reaches the bed.' },
  h: { n: 'Bad memory', hp: 8, sp: 14, v: 3, again: 1, s: 'Comes back once after you catch it: four squares further back, with a bit more than half its health.' },
  C: { n: 'The alarm clock', hp: 150, sp: 24, v: 0, boss: 1, ring: 70, s: 'Boss. Every seven seconds it rings, and pieces within two squares stop hitting for almost three seconds.' },
  M: { n: 'The music box', hp: 220, sp: 25, v: 0, boss: 1, call: 62, s: 'Boss. Every six seconds it calls two small dreams. The faster you beat it, the fewer come.' },
  K: { n: 'The one who is awake', hp: 420, sp: 24, v: 0, boss: 1, h: 'Q', king: 1, s: 'Boss. Attacks like a queen. At two thirds and at one third of his health he calls others to help.' },
};
/** things one may take during a night, one out of three */
export const ORDERS = {
  fork: { n: 'Fork', s: 'Knights do double damage when they hit two or more dreams at once.', ic: 'chess-knight' },
  skewer: { n: 'Skewer', s: 'Rooks also hit the second dream on the same line.', ic: 'chess-rook' },
  pin: { n: 'Pin', s: 'A dream that is hit by a bishop stops for a moment.', ic: 'chess-bishop' },
  chain: { n: 'Pawn chain', s: 'A pawn that is protected by another pawn does double damage.', ic: 'chess-pawn' },
  early: { n: 'Early promotion', s: 'Pawns can promote after 8 catches, not 14.', ic: 'chevrons-up' },
  battery: { n: 'Battery', s: 'A rook or queen with another rook or queen on the same line hits 50% faster.', ic: 'zap' },
  milk: { n: 'Warm milk', s: 'One more heart.', ic: 'milk' },
  purse: { n: 'Pocket money', s: '4 points, right now.', ic: 'coins' },
  crumbs: { n: 'Extra crumbs', s: 'Every dream you catch is worth one crumb more. 8 crumbs make a point.', ic: 'cookie' },
  wind: { n: 'Headwind', s: 'Dreams walk slower on the first five squares of the road.', ic: 'wind' },
  legs: { n: 'Two moves', s: 'Each piece may move twice between two hours.', ic: 'footprints' },
  guard: { n: 'Overprotection', s: 'Pieces protected by two or more others hit 25% faster.', ic: 'shield' },
  castle: { n: 'Castling', s: 'Once every hour a rook can swap places with any piece, even during the fight.', ic: 'arrow-left-right' },
  light: { n: 'Night light', s: 'Sheets can be hit on every square.', ic: 'lamp' },
  queen: { n: 'Discount', s: 'Your next queen costs 6 points.', ic: 'crown' },
};
const inb = (G, x, y) => x >= 0 && y >= 0 && x < G.w && y < G.h, key = (x, y) => x + ',' + y;
/** is this square a light one? as on a board: the lower left corner is dark */
export const light = (G, x, y) => (x + (G.h - 1 - y)) % 2 === 1;

/** the dresser: what stars can buy. it stays, and one can always change one's mind. [name, what it does, stars, symbol] */
export const TREE = { purse: ['Pocket money', 'Every night starts with 2 extra points.', 3, 'coins'], eye: ['Heavy blanket', 'Every night starts with one extra heart.', 6, 'heart'], pawn: ['Ambition', 'Pawns promote after 10 catches, not 14.', 4, 'chevrons-up'], shoe: ['New horseshoes', 'Knights hit 15% faster.', 4, 'chess-knight'], hat: ['Sharp mitre', 'Bishops hit 15% faster.', 4, 'chess-bishop'], wheel: ['Oiled wheels', 'Rooks hit 15% faster.', 5, 'chess-rook'], ring: ['Crown jewels', 'Queens cost 8 points, not 9.', 4, 'crown'], song: ['Second verse', 'You can hum twice per hour, not once.', 3, 'music'], dream: ['Foresight', 'You can look ahead before every hour, not once per night.', 3, 'eye'], gift: ['Early present', 'You choose your first present before the night begins.', 5, 'gift'], flame: ['Tall candle', 'Candles reach two squares, not one.', 4, 'flame'], crumb: ['Good eyesight', '7 crumbs make a point, not 8.', 3, 'cookie'] };
const tr = (G, k) => !!(G.tr && G.tr.includes(k));
/** a night begins. L: { w, h, map: rows, roads: [[x, y] …], waves, pts, men }, hard: how many lives the dreams have (1 = normal) */
export function start(L, { hard = 1, seed = 1, eyes = 3, tree = [] } = {}) {
  const wall = new Set(), road = new Map(); L.map.forEach((r, y) => [...r].forEach((c, x) => { if (c === '#' || c === 'o') wall.add(key(x, y)); })); L.roads.forEach((R, k) => R.forEach(([x, y], i) => { if (!road.has(key(x, y))) road.set(key(x, y), [k, i]); }));
  return { w: L.w, h: L.h, L, wall, road, hard, men: [], foes: [], hour: 0, tr: tree, pts: L.pts + (tree.includes('purse') ? 2 : 0), cr: 0, eyes: eyes + (tree.includes('eye') && !L.eyes ? 1 : 0), eyes0: eyes + (tree.includes('eye') && !L.eyes ? 1 : 0), t: 0, run: false, over: null, id: 1, q: [], up: {}, moved: {}, log: [], rs: seed * 7919 + 13, kills: 0, lost: 0, swap: 0 };
}
/** the same luck for the same night */
const rnd = G => { G.rs = (G.rs * 16807) % 2147483647; return (G.rs - 1) / 2147483646; };
export const manAt = (G, x, y) => G.men.find(m => m.x === x && m.y === y);
/** may something be put here? */
export const freeAt = (G, x, y) => inb(G, x, y) && !G.wall.has(key(x, y)) && !G.road.has(key(x, y)) && !(G.L.bed || []).some(b => b[0] === x && b[1] === y) && !manAt(G, x, y);
export const cost = (G, t) => (t === 'Q' ? (G.up.queen ? 6 : tr(G, 'ring') ? 8 : 9) : MEN[t].c);

/** the squares a piece attacks, as rays: every ray is a list of squares, the nearest first. walls and own pieces stop it. stop: what else stops it */
export function rays(G, t, x, y, side = 1) {
  const o = [], go = D => D.forEach(([dx, dy]) => { const r = []; let a = x + dx, b = y + dy; while (inb(G, a, b) && !G.wall.has(key(a, b))) { r.push([a, b]); if (manAt(G, a, b)) break; a += dx; b += dy; } if (r.length) o.push(r); });
  if (t === 'P') { const [fx, fy] = FWD[side] || FWD[1]; for (const d of [-1, 1]) { const a = x + fx + fy * d, b = y + fy + fx * d; if (inb(G, a, b) && !G.wall.has(key(a, b))) o.push([[a, b]]); } } else if (t === 'N') JUMP.forEach(([dx, dy]) => inb(G, x + dx, y + dy) && !G.wall.has(key(x + dx, y + dy)) && o.push([[x + dx, y + dy]])); else if (t === 'L' || t === 'S' || t === 'T') { const n = t === 'T' || (t === 'L' && tr(G, 'flame')) ? 2 : 1; for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if ((a || b) && inb(G, x + a, y + b) && !G.wall.has(key(x + a, y + b))) o.push([[x + a, y + b]]); } else if (t === 'B') go(DIAG); else if (t === 'R') go(ORTH); else go([...ORTH, ...DIAG]); return o;
}
/** all squares a piece attacks */
export const covers = (G, t, x, y, side) => rays(G, t, x, y, side).flat();
/** how many squares of the road would be guarded from here */
export const worth = (G, t, x, y, side) => covers(G, t, x, y, side).filter(([a, b]) => G.road.has(key(a, b))).length;
/** the best way for a pawn to look from here */
export const look = (G, x, y) => SIDES.reduce((a, s) => (worth(G, 'P', x, y, s) > worth(G, 'P', x, y, a) ? s : a), 1);
/** the squares of the road that are guarded right now. but: somebody who doesn't count */
export const held = (G, but) => { const H = { ...G, men: G.men.filter(m => m !== but) }, S = new Set(); for (const m of H.men) if (!m.out && !MEN[m.t].help) for (const q of covers(H, m.t, m.x, m.y, m.side)) if (G.road.has(key(...q))) S.add(key(...q)); return S; };
/** what would change if t stood there: road squares, new ones among them, who protects it, whom it protects, and in whose way it stands. but: where it stands now, when it only moves */
export function ahead(G, t, x, y, side = 1, but = null) {
  const H = { ...G, men: G.men.filter(m => m !== but) }, me = { id: -1, t, x, y, side, st: but ? but.st : 0 }, W = { ...H, men: [...H.men, me] }, was = held(H), on = covers(W, t, x, y, side).filter(q => G.road.has(key(...q))), less = (m, A) => covers(A, m.t, m.x, m.y, m.side).filter(q => G.road.has(key(...q))).length;
  return { road: on.length, fresh: on.filter(q => !was.has(key(...q))).length, by: guards(W, me), helps: H.men.filter(m => !m.out && guards(W, m).includes(me) && guards(W, m).length === 1), blocks: H.men.filter(m => less(m, W) < less(m, H)), pace: pace(W, me), plus: pace(W, me) < pace({ ...W, up: {} }, me) };
}
/** who of your own pieces protects this one */
export const guards = (G, m) => G.men.filter(o => o !== m && !o.out && o.t !== 'L' && o.t !== 'T' && covers(G, o.t, o.x, o.y, o.side).some(([a, b]) => a === m.x && b === m.y));

/** some nights only so many may stay awake */
export const full = G => !!G.L.max && G.men.length >= G.L.max;
/** puts a piece down. gives back the piece, or null */
export function put(G, t, x, y, side = 1) { const c = cost(G, t); if (!G.L.men.includes(t) || G.pts < c || full(G) || !freeAt(G, x, y)) return null; G.pts -= c; if (t === 'Q') delete G.up.queen; const m = { id: G.id++, t, x, y, side, cd: 4, k: 0, st: 0, c, new: !G.run }; G.men.push(m); return m; }
/** sends one home. right after it came it gives everything back, later one point less */
export const back = (G, m) => (m.new && !G.run ? m.c : Math.max(0, m.c - 1)); export function home(G, m) { const c = back(G, m); G.pts += c; G.men = G.men.filter(o => o !== m); return c; }
/** where a piece may go between the hours: one real move. a pawn only forwards */
export function steps(G, m) { if (G.run || (G.moved[m.id] || 0) >= (G.up.legs ? 2 : 1)) return []; if (MEN[m.t].help) return [...ORTH, ...DIAG].map(([a, b]) => [m.x + a, m.y + b]).filter(([a, b]) => freeAt(G, a, b)); if (m.t === 'P') { const [fx, fy] = FWD[m.side] || FWD[1], x = m.x + fx, y = m.y + fy, o = []; if (freeAt(G, x, y)) { o.push([x, y]); if (!G.moved[m.id] && freeAt(G, x + fx, y + fy)) o.push([x + fx, y + fy]); } return o; } return covers(G, m.t, m.x, m.y, m.side).filter(([a, b]) => freeAt(G, a, b)); }
export function move(G, m, x, y) { if (!steps(G, m).some(s => s[0] === x && s[1] === y)) return false; G.moved[m.id] = (G.moved[m.id] || 0) + 1; m.x = x; m.y = y; m.new = false; return true; }
/** a rook changes places with somebody, even in the middle of an hour */
export function castle(G, a, b) { if (!G.up.castle || G.swap || a.t !== 'R' && b.t !== 'R') return false; [a.x, b.x, a.y, b.y] = [b.x, a.x, b.y, a.y]; G.swap = 1; return true; }
/** up to what a pawn can become, and when */
export const needK = G => (G.up.early ? 8 : tr(G, 'pawn') ? 10 : 14); export const ready = (G, m) => m.t === 'P' && m.k >= needK(G) && G.L.men.some(t => 'NBRQ'.includes(t));
export function promote(G, m, t) { if (!ready(G, m)) return false; m.t = t; m.k = 0; m.st = 0; m.c = MEN[t].c; m.cd = 4; return true; }
/** somebody lies on the floor: one point, and he stands again, even in the middle of a fight */
export function lift(G, m) { if (!m.out || G.pts < 1) return false; G.pts--; m.out = false; m.cd = 8; return true; }
/** how fast a piece is, with everything that helps */
export function pace(G, m) { let c = MEN[m.t].cd * (1 - .14 * m.st) * ((m.t === 'N' && tr(G, 'shoe')) || (m.t === 'B' && tr(G, 'hat')) || (m.t === 'R' && tr(G, 'wheel')) ? .86 : 1); if (G.up.battery && 'RQ'.includes(m.t) && rays(G, m.t, m.x, m.y, m.side).some(r => { const o = manAt(G, ...r[r.length - 1]); return o && !o.out && (o.t === 'Q' || o.t === 'R' && (o.x === m.x || o.y === m.y)); })) c *= 2 / 3; if (G.up.guard && guards(G, m).length > 1) c *= .8; return Math.max(3, Math.round(c)); }

/** the next hour: who comes, and when. a wave is a text: "p8 r4" and after a slash the other road */
export const wave = (G, i = G.hour) => { const W = G.L.waves[i]; if (!W) return []; return W.split('/').flatMap((part, road) => part.trim().split(/\s+/).filter(Boolean).map(s => { const m = /^([a-zCMK])(\d*)(?:@(\d+))?(?:~(\d+))?$/.exec(s); return { t: m[1], n: +(m[2] || 1), at: +(m[3] || 0) * 10, gap: +(m[4] || (m[1] === 'r' ? 7 : 12)), road }; })); };
export function begin(G) { if (G.run || G.over) return; G.run = true; G.swap = 0; G.hp0 = G.t; G.q = wave(G).flatMap(w => Array.from({ length: w.n }, (_, i) => ({ t: w.t, at: G.t + 6 + w.at + i * w.gap, road: Math.min(w.road, G.L.roads.length - 1) }))).sort((a, b) => a.at - b.at); G.men.forEach(m => { m.new = false; m.cd = Math.min(m.cd, 6); }); }
const spawn = (G, t, road, i = 0, k = 1) => { const D = DREAMS[t], hp = Math.max(1, Math.round(D.hp * G.hard * k * (G.L.endless ? 1 + G.hour * .05 : 1 + ((G.L.hp || 1) - 1) * Math.min(1, G.hour / 7)))), f = { id: G.id++, t, hp, max: hp, road, i, go: D.sp, still: 0, kick: 0, ph: 0, tm: 0 }; G.foes.push(f); return f; };
export const placeOf = (G, f) => G.L.roads[f.road][Math.min(f.i, G.L.roads[f.road].length - 1)];
/** can this dream be caught where it stands? */
/** is a candle next to this square? */
export const lit = (G, x, y) => G.men.some(m => m.t === 'L' && !m.out && Math.max(Math.abs(m.x - x), Math.abs(m.y - y)) <= (tr(G, 'flame') ? 2 : 1));
export const seen = (G, f) => !DREAMS[f.t].veil || G.up.light || light(G, ...placeOf(G, f)) || lit(G, ...placeOf(G, f));
/** the squares a dream attacks with its own way of moving. your pieces stop its lines */
const reach = (G, f) => { const [x, y] = placeOf(G, f); return rays(G, DREAMS[f.t].h, x, y); };

/** one tenth of a second. gives back what happened, for the picture and the sound */
export function tick(G) {
  const E = []; if (!G.run || G.over) return E; G.t++; if (G.lull > 0) G.lull--; if (G.froz > 0) G.froz--;
  while (G.q.length && G.q[0].at <= G.t) { const q = G.q.shift(), f = spawn(G, q.t, q.road); E.push({ k: 'in', f }); }
  // ---------- they walk
  for (const f of [...G.foes]) {
    const D = DREAMS[f.t], R = G.L.roads[f.road]; if (G.froz > 0) continue; if (f.still > 0) { f.still--; continue; } if (G.lull > 0 && G.t % 2) continue; if (G.t % 5 < 2 && lit(G, ...placeOf(G, f))) continue; f.tm++;
    if (D.ring && f.tm % D.ring === 0) { const [x, y] = placeOf(G, f), deaf = G.men.filter(m => !m.out && Math.max(Math.abs(m.x - x), Math.abs(m.y - y)) <= 2); deaf.forEach(m => { m.deaf = 26; }); E.push({ k: 'ring', f, deaf: deaf.map(m => m.id) }); }
    if (D.call && f.tm % D.call === 0) { const a = Math.max(0, f.i - 1); for (let j = 0; j < 2; j++) { const g = spawn(G, 'p', f.road, Math.max(0, a - j), .8); E.push({ k: 'call', f, g }); } }
    if (D.king) { const ph = f.hp > f.max * .66 ? 0 : f.hp > f.max * .33 ? 1 : 2; if (ph !== f.ph) { f.ph = ph; f.still = 18; const L = ph === 1 ? ['n', 'n', 'b'] : ['q', 'r', 'r', 'r']; L.forEach((t, j) => { const g = spawn(G, t, f.road, Math.max(0, f.i - 1 - j)); E.push({ k: 'call', f, g }); }); E.push({ k: 'phase', f, ph }); continue; } }
    // somebody alone next to the road gets kicked over. first it only looks
    if (D.h && !f.kick) { const T = reach(G, f).map(r => manAt(G, ...r[r.length - 1])).filter(m => m && !m.out && m.t !== 'S' && !guards(G, m).length).sort((a, b) => MEN[b.t].c - MEN[a.t].c)[0]; if (T) { if (f.eye === T.id) { f.wt--; if (f.wt <= 0) { T.out = true; f.kick = D.boss ? 0 : 1; if (D.boss) f.wt = 60; f.eye = null; f.go = Math.max(f.go, 8); E.push({ k: 'kick', f, m: T }); G.lost++; } } else { f.eye = T.id; f.wt = 11; E.push({ k: 'eye', f, m: T }); } f.still = 0; continue; } f.eye = null; }
    if (--f.go > 0) continue; const st = D.hop || 1; f.i = Math.min(f.i + st, R.length - 1 + 1); if (f.i >= R.length - 1) { G.foes = G.foes.filter(o => o !== f); if (D.thief) { const s = Math.min(3, G.pts); G.pts -= s; E.push({ k: 'steal', f, n: s }); continue; } const n = D.boss ? G.eyes : f.t === 'q' ? 2 : 1; G.eyes = Math.max(0, G.eyes - n); E.push({ k: 'bed', f, n }); if (!G.eyes) { G.over = 'awake'; G.run = false; E.push({ k: 'awake' }); return E; } continue; }
    f.go = Math.round(D.sp * (G.up.wind && f.i < 5 ? 1.5 : 1) * (f.ph === 2 ? .7 : 1)); E.push({ k: 'step', f });
  }
  // ---------- and your pieces hit
  const at = new Map(); for (const f of G.foes) { if (!seen(G, f)) continue; const k = key(...placeOf(G, f)), L = at.get(k); if (L) L.push(f); else at.set(k, [f]); }
  const first = k => at.get(k) && at.get(k).filter(f => f.hp > 0).sort((a, b) => a.hp - b.hp)[0];
  for (const m of G.men) {
    if (m.out) continue; if (m.deaf > 0) { m.deaf--; continue; } if (m.cd > 0) { m.cd--; if (m.cd > 0) continue; } const B = MEN[m.t], T = []; if (B.help) { if (m.t === 'T') { const F = G.foes.filter(f => { const [x, y] = placeOf(G, f); return Math.max(Math.abs(x - m.x), Math.abs(y - m.y)) <= 2; }); if (F.length) { for (const f of F) f.still = Math.max(f.still, DREAMS[f.t].boss ? 5 : 11); m.cd = pace(G, m); E.push({ k: 'tock', m }); } } continue; }
    for (const r of rays(G, m.t, m.x, m.y, m.side)) { let n = 0; for (const [x, y] of r) { const f = first(key(x, y)); if (!f) continue; T.push([f, n]); n++; if (n > (m.t === 'R' && G.up.skewer ? 1 : 0)) break; } }
    if (!T.length) continue; /* who is furthest along the road comes first. a knight takes them all */ const far = f => f.i - G.L.roads[f.road].length + (f.hp > 0 ? 0 : -999); let H; if (m.t === 'N') H = T.map(t => t[0]); else { const like = f => (m.aim === 'big' ? f.hp * 99 : m.aim === 'small' ? -f.hp * 99 : m.aim === 'new' ? -far(f) * 2 : 0) + far(f), a = T.filter(t => !t[1]).sort((p, q) => hurt(G, m, q[0]) > 0 && hurt(G, m, p[0]) <= 0 ? 1 : hurt(G, m, p[0]) > 0 && hurt(G, m, q[0]) <= 0 ? -1 : like(q[0]) - like(p[0]))[0][0], [ax, ay] = placeOf(G, a), dx = Math.sign(ax - m.x), dy = Math.sign(ay - m.y); H = [a, ...T.filter(t => t[1]).map(t => t[0]).filter(f => { const [x, y] = placeOf(G, f); return Math.sign(x - m.x) === dx && Math.sign(y - m.y) === dy; })]; }
    const got = []; for (const f of H) { if (f.hp <= 0) continue; let d = hurt(G, m, f); if (m.t === 'N' && G.up.fork && H.length > 1) d *= 2; f.hp -= d; if (m.t === 'B' && G.up.pin && !DREAMS[f.t].boss) f.still = Math.max(f.still, 7); got.push({ f, d, dead: f.hp <= 0 }); if (f.hp <= 0) fall(G, f, m, E); }
    m.cd = pace(G, m); E.push({ k: 'hit', m, got, fork: m.t === 'N' && got.length > 1 }); if (got.some(g => g.dead)) { const s = Math.min(3, Math.floor(m.k / 14)); if (m.t !== 'P' && s > m.st) { m.st = s; E.push({ k: 'star', m }); } if (ready(G, m) && !m.rdy) { m.rdy = 1; E.push({ k: 'ready', m }); } }
  }
  if (!G.q.length && !G.foes.length) done(G, E); return E;
}
/** how much a hit takes off */
export function hurt(G, m, f) { const D = DREAMS[f.t]; let d = MEN[m.t].d; if (G.up.chain && m.t === 'P' && guards(G, m).some(o => o.t === 'P')) d *= 2; if (D.a && d < D.a) return 0; if (f.t !== 'b') { const [x, y] = placeOf(G, f); if (G.foes.some(o => o !== f && o.hp > 0 && DREAMS[o.t].bless && Math.max(Math.abs(placeOf(G, o)[0] - x), Math.abs(placeOf(G, o)[1] - y)) <= 1)) d = Math.max(1, d - 1); } return d; }
/** a dream is over */
function fall(G, f, m, E) { G.foes = G.foes.filter(o => o !== f); m.k++; G.kills++; const D = DREAMS[f.t]; G.cr += D.v + (G.up.crumbs ? 1 : 0); const cn = tr(G, 'crumb') ? 7 : 8; if (D.again && !f.was) { const g = spawn(G, f.t, f.road, Math.max(0, f.i - 4), .6); g.was = 1; g.go = 14; E.push({ k: 'split', f, g }); } while (G.cr >= cn) { G.cr -= cn; G.pts++; E.push({ k: 'pt' }); } if (D.split) for (let j = 0; j < D.split; j++) { const g = spawn(G, 'p', f.road, Math.max(0, f.i - j), .7); g.go = 6 + j * 5; E.push({ k: 'split', f, g }); } }
/** the hour is over: everybody gets up again, and there is something for the next one */
function done(G, E) { G.run = false; G.hour++; G.froz = 0; G.kc = Math.min(4, kings(G) + 1); for (const m of G.men) if (m.qh) { unq(m); E.push({ k: 'unq', m }); } G.moved = {}; G.lull = 0; G.sung = 0; G.men.forEach(m => { m.out = false; m.deaf = 0; }); const p = G.hour < G.L.waves.length ? (G.L.pay ? G.L.pay[G.hour - 1] ?? 3 : 3) : 0; G.pts += p; E.push({ k: 'hour', p }); if (G.hour >= G.L.waves.length && !G.L.endless) { G.over = 'morning'; E.push({ k: 'morning' }); } else if (G.hour % 2 === 0 && !G.L.nogift) { G.gift = offer(G); if (G.gift.length) E.push({ k: 'gift' }); } }
/** three things to choose from, only ones that make sense tonight */
export const early9 = G => { if (tr(G, 'gift') && !G.hour && !G.gift && !G.g9 && !G.L.nogift) { G.g9 = 1; G.gift = offer(G); } };
export function offer(G) { const M = G.L.men, W = G.L.waves.slice(G.hour).join(' '), ok = { fork: M.includes('N'), skewer: M.includes('R'), pin: M.includes('B'), chain: 1, early: M.length > 1, battery: M.includes('R'), milk: G.eyes < 6, purse: 1, crumbs: G.hour < 5, wind: 1, legs: 1, guard: 1, castle: M.includes('R'), light: /g/.test(W), queen: M.includes('Q') }, L = Object.keys(ORDERS).filter(k => ok[k] && !G.up[k]), o = []; while (o.length < 3 && L.length) o.push(L.splice(Math.floor(rnd(G) * L.length), 1)[0]); return o; }
export function take(G, k) { if (!G.gift || !G.gift.includes(k)) return false; G.gift = null; if (k === 'milk') G.eyes++; else if (k === 'purse') { G.pts += 4; } G.up[k] = 1; if (k === 'milk' || k === 'purse') delete G.up[k]; return true; }
/** somebody hums. for three seconds they all walk half as fast. once an hour */
export const LULL = 30;
/** the king's moves, used while the dreams walk: two at the start of a night, one more after every hour, four at most */
export const KMOVES = { check: ['Check', 'All dreams stand still for 2.5 seconds.', 'octagon-x', 'Stops all dreams'], castle: ['Castling', 'Two of your pieces change places.', 'arrow-left-right', 'Swaps two pieces'], promo: ['Promotion', 'A pawn fights as a queen until the hour ends.', 'crown', 'Pawn becomes queen'] };
export const kings = G => G.kc ?? 2; const unq = m => { m.t = 'P'; m.qh = 0; m.cd = 4; };
export function kcheck(G) { if (!G.run || kings(G) < 1 || G.froz > 0) return false; G.kc = kings(G) - 1; G.froz = 25; return true; }
export function kcastle(G, a, b) { if (!G.run || kings(G) < 1 || a === b || a.out || b.out) return false; [a.x, b.x, a.y, b.y] = [b.x, a.x, b.y, a.y]; G.kc = kings(G) - 1; return true; }
export function kcrown(G, m) { if (!G.run || kings(G) < 1 || m.t !== 'P' || m.out) return false; m.t = 'Q'; m.qh = 1; m.cd = 2; G.kc = kings(G) - 1; return true; }
export const songs = G => (tr(G, 'song') ? 2 : 1) - (G.sung || 0);
export function sing(G) { if (!G.run || G.lull > 0 || songs(G) < 1) return false; G.sung = (G.sung || 0) + 1; G.lull = LULL; return true; }
/** the next hour, if nobody does anything: who gets to the bed, and who gets kicked over. nothing really happens */
export function foresee(G) { const C = unpack(pack(G), G.L), bed = [], out = []; C.gift = null; begin(C); let n = 0; while (C.run && !C.over && n++ < 6000) for (const e of tick(C)) { if (e.k === 'bed') bed.push(e.f.t); else if (e.k === 'kick') out.push(e.m.t); } return { bed, out, over: C.over === 'awake' }; }
/** how well it went: three for nobody at the bed, two for one, one for the rest */
export const stars = G => (G.over !== 'morning' ? 0 : G.eyes >= G.eyes0 ? 3 : G.eyes >= G.eyes0 - 1 ? 2 : 1);
/** everything as plain text, and back again: for going on later */
export const pack = G => { const { wall, road, L, foes, q, ...x } = G; void wall; void road; void foes; void q; return JSON.parse(JSON.stringify({ ...x, run: false })); };
export const unpack = (x, L) => { const G = Object.assign(start(L), JSON.parse(JSON.stringify(x))); for (const m of G.men) if (m.qh) unq(m); G.froz = 0; return G; };
