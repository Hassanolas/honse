// Chess, but different. Mostly other starting positions, so every rule and everything the coach says stays true. Two of them end in another way.
import { Pos, other } from './chess.js';

const rnd = n => Math.floor(Math.random() * n), P = 'pppppppp/8/8/8/8/PPPPPPPP', both = r => `${r.toLowerCase()}/${P}/${r.toUpperCase()} w - - 0 1`, few = r => `${r}/2pppp2/8/8/8/8/2PPPP2/${r.toUpperCase()} w - - 0 1`; // more pieces, fewer pawns: every extra piece was a pawn once
/** the same mixed up back row for both: bishops on different colours, the king somewhere between the rooks */
function shuffled() { const a = Array(8).fill(''); a[rnd(4) * 2] = 'b'; a[rnd(4) * 2 + 1] = 'b'; const f = () => a.map((x, i) => (x ? -1 : i)).filter(i => i >= 0); for (const k of ['q', 'n', 'n']) { const l = f(); a[l[rnd(l.length)]] = k; } f().forEach((i, n) => { a[i] = 'rkr'[n]; }); return both(a.join('')); }
/** id: [title, what it is, symbol, colour, how it starts (me) => fen, special end] */
export const KINDS = {
  shuffle: ['Shuffled', 'The back row is mixed up, the same way for both. Nobody can know an opening here.', 'shuffle', '#5fb7e8', shuffled],
  horses: ['Horse army', 'Six horses each, and hardly any pawns. Forks everywhere.', 'chess-knight', '#39C5BB', () => few('nnn1knnn')],
  pawns: ['Pawn war', 'Only pawns and kings. Who gets a queen first?', 'chess-pawn', '#8fca57', () => 'k7/pppppppp/8/8/8/8/PPPPPPPP/K7 w - - 0 1'.replace('k7', '4k3').replace('/K7', '/4K3')],
  queens: ['Too many queens', 'Five queens each. It will be over soon.', 'chess-queen', '#ff8ac0', () => few('1qqqkqq1')],
  bishops: ['Diagonal day', 'Bishops and rooks only. Look along every line.', 'chess-bishop', '#b79cf2', () => 'rbbbkbbr/p2pp2p/8/8/8/8/P2PP2P/RBBBKBBR w - - 0 1'],
  checks: ['Three checks', 'Whoever gives the third check wins. A checkmate wins too.', 'zap', '#ff9d6b', () => 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', '3c'],
  hill: ['King of the hill', 'Walk your king to one of the four squares in the middle, and you win.', 'mountain', '#ffc94d', () => 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 'hill'],
};
/** what somebody much stronger can leave at home */
export const LEAVE = { q: ['Without a queen', 'chess-queen'], rr: ['Without rooks', 'chess-rook'], bn: ['Without a bishop and a knight', 'chess-bishop'], qr: ['Without a queen and a rook', 'crown'] };
export function headStart(k, me) { const S = { q: 'rnb1kbnr', rr: '1nbqkbn1', bn: 'rnbqk2r', qr: '1nb1kbnr' }[k], full = 'rnbqkbnr', c = { q: 'kq', rr: '', bn: 'kq', qr: 'k' }[k]; return me === 'w' ? `${S}/${P}/${full.toUpperCase()} w KQ${c} - 0 1` : `${full}/${P}/${S.toUpperCase()} w ${c.toUpperCase()}kq - 0 1`; }
/** settings of such a game */
export function funGame(k, bot, me, extra = '') { const x = KINDS[k], m = me || (Math.random() < .5 ? 'w' : 'b'); return { bot, me: m, clock: null, coach: !(x && x[5]), fun: k, leave: extra, rule: x && x[5], start: { fen: x ? x[4](m) : headStart(extra, m), name: x ? x[0] : LEAVE[extra][0] } }; }
/** the special ends. nodes: the whole game, base: where it began */
export function ruleEnd(rule, nodes, base) {
  if (rule === '3c') { const n = countChecks(nodes, base); return n.w >= 3 ? { over: true, win: 'w', why: 'checks' } : n.b >= 3 ? { over: true, win: 'b', why: 'checks' } : null; }
  if (rule === 'hill') { const p = nodes[nodes.length - 1].pos, by = other(p.turn); if ([27, 28, 35, 36].includes(p.king(by))) return { over: true, win: by, why: 'hill' }; } return null;
}
export const countChecks = (nodes, base) => { const n = { w: 0, b: 0 }; for (let i = base + 1; i < nodes.length; i++) if (nodes[i].pos.inCheck()) n[other(nodes[i].pos.turn)]++; return n; };
/** nobody can have more than the pawns could turn into. the engine doesn't survive anything else */
export function tooMany(b) { for (const w of [1, 0]) { const n = { p: 0, n: 0, b: 0, r: 0, q: 0, k: 0 }; for (const x of b) if (x && (x < 'a') === !!w) n[x.toLowerCase()]++; if (n.p > 8 || n.k !== 1 || n.p + Math.max(0, n.n - 2) + Math.max(0, n.b - 2) + Math.max(0, n.r - 2) + Math.max(0, n.q - 1) > 8) return true; } return false; }
export const okFen = f => { try { const p = new Pos(f); return p.king('w') >= 0 && p.king('b') >= 0 ? p : null; } catch (e) { return null; } };
