// Let Him Sleep: the twelve nights. Every night is another place he dreams of: a map, one or two roads to the bed, and eight hours of visitors.
// turns: the corners of a road, from where they come in to the bed. map: # is something big that stands there and stops lines
const walk = T => { const o = [T[0]]; for (let i = 1; i < T.length; i++) { let [x, y] = T[i - 1]; const [a, b] = T[i]; while (x !== a || y !== b) { x += Math.sign(a - x); y += Math.sign(b - y); o.push([x, y]); } } return o; };
/** the bed: two squares behind the end of the road, in the map if there is room, otherwise just outside of it */
const bedOf = (map, R) => { const used = new Set(R.flat().map(q => q.join())), r = R[0], [x, y] = r[r.length - 1], [px, py] = r[r.length - 2], W = map[0].length, H = map.length, ok = (a, b) => a >= 0 && b >= 0 && a < W && b < H && !used.has(a + ',' + b) && map[b][a] !== '#'; for (const [dx, dy] of [[x - px, y - py], [1, 0], [-1, 0], [0, 1]]) { if (dx && dy) continue; if (ok(x + dx, y + dy) && ok(x + 2 * dx, y + 2 * dy)) return [[x + dx, y + dy], [x + 2 * dx, y + 2 * dy]]; } return [[x, y + 1], [x, y + 2]]; };
const N = (id, n, place, men, pts, pay, map, turns, waves, more = {}) => ({ id, n, place, men, pts, pay, map, w: map[0].length, h: map.length, roads: turns.map(walk), bed: bedOf(map, turns.map(walk)), waves, ...more });
export const NIGHTS = [
  N('hall', 'The corridor', 'hall', ['P', 'R'], 6, [3, 3, 4, 4, 4, 5, 5], ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......'], [[[1, 0], [1, 2], [5, 2], [5, 5], [1, 5], [1, 8], [4, 8]]],
    ['p5', 'p8', 'p7 r3@6', 'p12', 'r8 p4@4', 'p10 w1@5', 'p12 r6@6', 'p10 w2@3 r6@10'], { hp: 1.85 }),
  N('stairs', 'The stairs', 'hall', ['P', 'N', 'R'], 7, [3, 4, 4, 4, 5, 5, 5], ['.......', '.......', '...#...', '.......', '.......', '.......', '...#...', '.......', '.......', '.......'], [[[5, 0], [5, 1], [1, 1], [1, 4], [5, 4], [5, 7], [2, 7], [2, 9]]],
    ['p6', 'p9', 'r7', 'p8 t2@4', 'p10 r5@5', 't5 p4', 'w2 p8@2', 't5 r8@4 w1@9'], { hp: 3.3 }),
  N('garden', 'The garden', 'garden', ['P', 'N', 'B', 'R'], 8, [4, 4, 4, 5, 5, 5, 5], ['.......', '.......', '.......', '.#...#.', '.......', '.......', '.......', '.......', '.......', '.......'], [[[0, 1], [1, 1], [4, 4], [6, 4], [6, 6], [3, 6], [1, 8], [3, 8]]],
    ['p8', 'p6 r5@4', 'p12', 't4 r6@4', 'n1@3 p8', 'p12 w1@4', 'r10 n2@4', 'n2 t5@3 w2@6'], { hp: 3.3 }),
  N('clock', 'The clock room', 'clock', ['P', 'N', 'B', 'R'], 9, [4, 4, 5, 5, 5, 6, 6], ['.......', '.......', '.......', '.......', '..#.#..', '.......', '.......', '.......', '.......', '.......'], [[[3, 0], [3, 1], [0, 1], [0, 4], [1, 5], [5, 5], [5, 3], [6, 3], [6, 7], [2, 7], [2, 9]]],
    ['p10', 'r9', 'p8 n1@5', 't5 p6@3', 'w2 r6@4', 'n3 p8@2', 'w2 t4@3 r6@8', 'C1 p8@6 r6@14'], { hp: 1.5, boss: 'C' }),
  N('laundry', 'The washing line', 'laundry', ['P', 'N', 'B', 'R'], 9, [4, 4, 5, 5, 5, 5, 6], ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......'], [[[0, 0], [0, 2], [3, 2], [3, 0], [6, 0], [6, 4], [2, 4], [2, 6], [5, 6], [5, 8], [1, 8]]],
    ['p8', 'g4', 'g6 p4@2', 'r8 g3@3', 't4 g6@4', 'g10', 'n2 g8@2', 'g12 w2@5 n1@8'], { hp: 4.0 }),
  N('stable', 'The stable', 'garden', ['P', 'N', 'B', 'R', 'Q'], 10, [4, 5, 5, 5, 6, 6, 6], ['.......', '.......', '..#.#..', '.......', '.......', '.......', '.......', '..#.#..', '.......', '.......'], [[[6, 1], [1, 1], [1, 3], [5, 3], [5, 5], [1, 5], [1, 8], [5, 8]]],
    ['p8 n1@4', 'n3', 'p8 n2@3', 'n3 r6@3', 'n4 t3@4', 'w2 n3@3', 'n5 p8@2', 'n6 w2@6 r8@8'], { hp: 2.9 }),
  N('library', 'The library', 'library', ['P', 'N', 'B', 'R', 'Q'], 11, [5, 5, 5, 6, 6, 6, 6], ['.......', '.......', '.......', '...#...', '...#...', '...#...', '.......', '.......', '.......', '.......'], [[[0, 1], [2, 1], [2, 6], [3, 7], [3, 9]], [[6, 1], [4, 1], [4, 6], [3, 7], [3, 9]]],
    ['p6/p6@1', 'b1@1 p5/p5', 'r6/r6@2', 'b1@1 p8/g5', 'n2/b1@1 p7', 'w2/t5', 'b2@1 p10/n3', 'w2 b1@1/n3 b1@1 p8@4'], { hp: 1.35 }),
  N('music', 'The music room', 'stage', ['P', 'N', 'B', 'R', 'Q'], 12, [5, 5, 6, 6, 6, 7, 7], ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......'], [[[3, 0], [3, 1], [1, 1], [0, 2], [0, 4], [1, 5], [5, 5], [6, 4], [6, 3], [5, 2], [5, 7], [1, 7], [1, 9]]],
    ['p12', 'r10 g4@4', 'b2@1 p12', 'n4 t4@3', 'w3 b1@1', 't8 r8@4', 'q1@2 p10', 'M1 b1@3 p10@6 n3@12'], { hp: 2.0, boss: 'M' }),
  N('wardrobe', 'The wardrobe', 'hall', ['P', 'N', 'B', 'R', 'Q'], 12, [5, 5, 6, 6, 6, 7, 7], ['.......', '#.....#', '.......', '.......', '..###..', '.......', '.......', '.......', '#.....#', '.......'], [[[2, 0], [2, 2], [6, 3], [6, 5], [5, 6], [1, 6], [0, 5], [0, 7], [3, 7], [3, 9]]],
    ['w1 p6@2', 'w2 r5@4', 'w3', 'w2 b2@1 p8@3', 'w4 r6@4', 'n3 w3@3', 'w5 b2@1', 'w6 q1@6 r10@8'], { hp: 3.2 }),
  N('roof', 'The roof', 'snow', ['P', 'N', 'B', 'R', 'Q'], 13, [5, 6, 6, 6, 7, 7, 7], ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......'], [[[0, 0], [6, 0], [6, 2], [0, 2], [0, 4], [6, 4], [6, 6], [0, 6], [0, 8], [3, 8]]],
    ['r14', 'p14 g6@3', 'n4 r8@3', 'b2@1 t8', 'w4 g8@3', 'n5 b2@2 p10', 'q1 r14@2', 'q1 w4@3 n4@6 g10@9'], { hp: 4.4 }),
  N('empty', 'The empty room', 'last', ['P', 'N', 'B', 'R', 'Q'], 14, [6, 6, 6, 7, 7, 7, 8], ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......'], [[[0, 0], [0, 4], [3, 4], [3, 6], [1, 8], [3, 8]], [[6, 0], [6, 4], [4, 4], [3, 4], [3, 6], [1, 8], [3, 8]]],
    ['p8/p8', 'r8/g8', 'q1/p8', 'n3 t4/w2 b1@1', 'q1 r8/n3', 'w3 b2@1/g10 t4', 'q1 n3/q1 p8', 'q2 b1@1/q1 w3 n4@4'], { hp: 1.55 }),
  N('inside', 'Inside', 'deep', ['P', 'N', 'B', 'R', 'Q'], 15, [6, 7, 7, 7, 8, 8, 9], ['.......', '.......', '.......', '.......', '...#...', '.......', '.......', '.......', '.......', '.......'], [[[3, 0], [3, 1], [6, 2], [6, 6], [3, 7], [0, 6], [0, 3], [2, 2], [2, 5], [4, 5], [4, 9], [3, 9]]],
    ['n4 p8', 'w3 r10', 'g12 b2@1', 'q1 t8', 'n6 b2@1 r8', 'w5 g8', 'q2 n4', 'K1'], { hp: 1.25, boss: 'K' }),
  // the second part: he dreams he is somebody else
  N('d_pawn', 'He is a pawn', 'school', ['P', 'L', 'S'], 9, [4, 4, 5, 5, 5, 6, 6], ['.......', '.......', '.......', '.......', '...#...', '.......', '.......', '.......', '.......', '.......'], [[[3, 0], [3, 2], [0, 2], [0, 5], [2, 5], [2, 7], [5, 7], [5, 4], [6, 4], [6, 9]]],
    ['p8', 'p10 y1@3', 'r10', 'h3 p8@3', 'p16 y2@5', 'h5 r8@4', 'n2@2 p14', 'h6 p12@3 y3@8'], { hp: 2.5, act: 2 }),
  N('d_rook', 'He is a rook', 'pool', ['R', 'L', 'T'], 12, [5, 5, 5, 6, 6, 7, 7], ['.......', '.......', '..#.#..', '.......', '.......', '.......', '.......', '..#.#..', '.......', '.......'], [[[0, 0], [0, 1], [5, 1], [6, 2], [6, 4], [1, 4], [0, 5], [0, 6], [5, 6], [6, 7], [6, 9]]],
    ['p10', 'r12', 'g8 y2@3', 'w2 p8@2', 'h6 g6@4', 'w3 r10@4', 'y4 h6@2', 'w4 g12@2 h4@6'], { hp: 3.5, act: 2 }),
  N('d_bishop', 'He is a bishop', 'desert', ['B', 'P', 'S'], 11, [5, 5, 5, 6, 6, 6, 7], ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......'], [[[6, 0], [3, 3], [0, 3], [0, 5], [2, 7], [5, 7], [6, 6], [6, 4], [4, 4], [4, 9]]],
    ['p10', 't5', 'h4 p6@2', 'n3 y2@3', 'w2 t6@2', 'h8 r8@4', 'n5 y3@3', 'w3 h6@2 n3@6'], { hp: 2.6, act: 2 }),
  N('d_horse', 'He is a horse', 'meadow', ['N', 'L', 'T'], 12, [5, 6, 6, 6, 6, 7, 7], ['.......', '.#...#.', '.......', '.......', '...#...', '.......', '.......', '.#...#.', '.......', '.......'], [[[0, 2], [6, 2], [6, 5], [4, 5], [4, 3], [2, 3], [2, 6], [5, 6], [5, 8], [1, 8]]],
    ['p9', 'r8 n1@3', 'n3 p6@2', 'h5 r8@3', 'g10 y3@3', 'n5 p8@2', 'w3 h8@2', 'n6 g10@2 w2@8'], { hp: 2.3, act: 2 }),
  N('d_queen', 'He is the queen', 'ballroom', ['Q', 'S', 'T'], 13, [5, 5, 6, 6, 6, 7, 7], ['.......', '.......', '.......', '...#...', '.......', '.......', '...#...', '.......', '.......', '.......'], [[[0, 0], [0, 2], [6, 2], [6, 4], [4, 4], [2, 6], [0, 6], [0, 8], [5, 8]], [[6, 0], [6, 2], [6, 4], [4, 4], [2, 6], [0, 6], [0, 8], [5, 8]]],
    ['p10/p4@3', 'r10/y2@2', 'q1/p8', 'h6/w2', 'b2@1 t8/r8', 'q2/y4@3', 'w4 h6@2/g8', 'q3 b2@1/w3 h6@2'], { hp: 2.3, act: 2 }),
  N('d_nobody', 'He is nobody', 'void', ['P', 'N', 'B', 'R', 'Q', 'L'], 16, [7, 7, 8, 8, 9, 9, 10], ['.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......', '.......'], [[[3, 0], [3, 1], [0, 1], [0, 3], [6, 3], [6, 5], [0, 5], [0, 7], [6, 7], [6, 9], [3, 9]]],
    ['h6 y2@2', 'q1 g10@2', 'C1 p8@6', 'w5 b2@1', 'n8 h6@3', 'M1 y4@6', 'q3 w4@4', 'K1 q1@20'], { hp: 1.35, boss: 'K', act: 2 }),
];
/** the same night once more, with a rule. every night has its own, and robots have been through all of them */
export const RULES = {
  one: { n: 'Light sleeper', s: 'One heart. The first dream that reaches the bed ends the night.', ic: 'eye', f: L => ({ ...L, eyes: 1 }) },
  few: { n: 'Small team', s: 'You can\'t have more than six pieces at the same time.', ic: 'users', f: L => ({ ...L, max: 6 }) },
  noP: { n: 'No pawns', s: 'You can\'t buy pawns this night.', ic: 'chess-pawn', f: L => ({ ...L, men: L.men.filter(t => t !== 'P') }) },
  noR: { n: 'No rooks', s: 'You can\'t buy rooks this night.', ic: 'chess-rook', f: L => ({ ...L, men: L.men.filter(t => t !== 'R') }) },
  none: { n: 'No presents', s: 'You don\'t get to choose a present every second hour.', ic: 'x', f: L => ({ ...L, nogift: 1 }) },
};
export const RULE = { hall: 'few', stairs: 'noP', garden: 'noR', clock: 'one', laundry: 'noR', stable: 'noP', library: 'none', music: 'one', wardrobe: 'noP', roof: 'noR', empty: 'none', inside: 'one', d_pawn: 'few', d_rook: 'none', d_bishop: 'noP', d_horse: 'none', d_queen: 'one', d_nobody: 'none' };
export const ruled = L => RULES[RULE[L.id]].f(L);
/** no morning: on any road where he once slept through */
export function endless(L) { return { ...L, endless: 1, pay: undefined, waves: new Proxy([], { get: (t, k) => (k === 'length' ? 1e9 : /^\d+$/.test(String(k)) ? more(+k, L) : t[k]) }) }; }
const POOL = [['p', 1, 12], ['r', 1, 7], ['t', 3, 10], ['g', 2, 9], ['n', 5, 16], ['b', 5, 12], ['w', 7, 18], ['q', 20, 40]];
/** hour i without an end: as much as it can carry, from whoever is allowed already */
export function more(i, L) { let s = i * 977 + L.id.length * 131 + 7; const r = () => ((s = (s * 48271) % 2147483647) / 2147483647), b0 = 9 + i * 5.5 + Math.pow(i, 1.75) * 1.1; let b = b0; const P = POOL.filter(([, c]) => i * 2.2 + 2 >= c), o = [[], []], two = L.roads.length > 1; let at = 0; if (i % 8 === 7) { const B = 'CMK'[Math.floor(i / 8) % 3]; o[0].push(`${B}1`); b *= .45; at = 3; } while (b > 0 && at < 40) { const [t, c] = P[Math.floor(r() * P.length)], n = Math.max(1, Math.min(t === 'q' || t === 'b' ? 2 + Math.floor(i / 12) : 14, Math.round((b0 * (.28 + r() * .3)) / c))); o[two && r() < .5 ? 1 : 0].push(`${t}${n}@${at}`); b -= n * c; at += 2 + Math.floor(r() * 4); } return o.filter((x, k) => k === 0 || x.length).map(x => x.join(' ')).join(' / '); }
