// Chess rules: positions, legal moves, SAN, FEN, PGN, attack maps and exchange counting.
// Squares are numbers: a1 = 0, b1 = 1 ... h8 = 63. Pieces are letters: white upper case, black lower case.

export const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
export const VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export const NAME = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };

export const sq = s => (s.charCodeAt(0) - 97) + (s.charCodeAt(1) - 49) * 8;
export const nameOf = i => String.fromCharCode(97 + (i & 7)) + ((i >> 3) + 1);
export const file = i => i & 7;
export const rank = i => i >> 3;
export const colorOf = p => (p ? (p < 'a' ? 'w' : 'b') : null);
export const typeOf = p => (p ? p.toLowerCase() : null);
/** what happened after a move in a saved game. sometimes more than the move: then the position is written down (fx) */
export const onward = (p, s) => (s.fx ? new Pos(s.fx) : p.go(s.uci));
export const other = c => (c === 'w' ? 'b' : 'w');
export const isDark = i => ((i & 7) + (i >> 3)) % 2 === 0;

const N_D = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
const K_D = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
const B_D = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
const R_D = [[1, 0], [0, 1], [-1, 0], [0, -1]];

const jump = d => Array.from({ length: 64 }, (_, i) => d.flatMap(([x, y]) => {
  const f = (i & 7) + x, r = (i >> 3) + y;
  return f >= 0 && f < 8 && r >= 0 && r < 8 ? [r * 8 + f] : [];
}));
const slide = d => Array.from({ length: 64 }, (_, i) => d.map(([x, y]) => {
  const out = []; let f = (i & 7) + x, r = (i >> 3) + y;
  while (f >= 0 && f < 8 && r >= 0 && r < 8) { out.push(r * 8 + f); f += x; r += y; }
  return out;
}).filter(a => a.length));
const KN = jump(N_D), KI = jump(K_D), BI = slide(B_D), RO = slide(R_D);
const PW = { w: jump([[1, 1], [-1, 1]]), b: jump([[1, -1], [-1, -1]]) }; // squares a pawn of that colour attacks

/** squares between two squares on one line (exclusive), or null when they are not on a line */
export function between(a, b) {
  for (const rays of [BI[a], RO[a]]) for (const ray of rays) { const k = ray.indexOf(b); if (k >= 0) return ray.slice(0, k); }
  return null;
}
export const kingZone = i => KI[i];
export const dist = (a, b) => Math.max(Math.abs((a & 7) - (b & 7)), Math.abs((a >> 3) - (b >> 3)));

export class Pos {
  constructor(fen = START) {
    const [b, t = 'w', c = '-', e = '-', h = 0, f = 1] = fen.trim().split(/\s+/);
    this.b = new Array(64).fill(null);
    let r = 7, x = 0;
    for (const ch of b) {
      if (ch === '/') { r--; x = 0; } else if (ch >= '1' && ch <= '8') x += +ch;
      else { this.b[r * 8 + x] = ch; x++; }
    }
    this.turn = t; this.castle = c === '-' ? '' : c; this.ep = e === '-' ? -1 : sq(e); this.half = +h || 0; this.full = +f || 1;
  }

  clone() { const p = Object.create(Pos.prototype); p.b = this.b.slice(); p.turn = this.turn; p.castle = this.castle; p.ep = this.ep; p.half = this.half; p.full = this.full; return p; }

  board() {
    let s = '';
    for (let r = 7; r >= 0; r--) {
      let e = 0;
      for (let f = 0; f < 8; f++) { const p = this.b[r * 8 + f]; if (p) { if (e) s += e; e = 0; s += p; } else e++; }
      if (e) s += e; if (r) s += '/';
    }
    return s;
  }
  fen() { return `${this.board()} ${this.turn} ${this.castle || '-'} ${this.ep < 0 ? '-' : nameOf(this.ep)} ${this.half} ${this.full}`; }
  /** key for repetition and opening lookup. En passant only counts when it can really be played. */
  key() { const ep = this.ep >= 0 && PW[other(this.turn)][this.ep].some(i => this.b[i] === (this.turn === 'w' ? 'P' : 'p')); return `${this.board()} ${this.turn} ${this.castle || '-'} ${ep ? nameOf(this.ep) : '-'}`; }

  king(c) { return this.b.indexOf(c === 'w' ? 'K' : 'k'); }
  pieces(c) { const o = []; for (let i = 0; i < 64; i++) if (this.b[i] && colorOf(this.b[i]) === c) o.push(i); return o; }

  /** squares a piece on i attacks (its own pieces count as defended) */
  attacks(i) {
    const p = this.b[i]; if (!p) return [];
    const t = typeOf(p);
    if (t === 'p') return PW[colorOf(p)][i];
    if (t === 'n') return KN[i];
    if (t === 'k') return KI[i];
    const rays = t === 'b' ? BI[i] : t === 'r' ? RO[i] : BI[i].concat(RO[i]); const o = [];
    for (const ray of rays) for (const s of ray) { o.push(s); if (this.b[s]) break; }
    return o;
  }

  /** pieces of colour c that attack square s */
  attackers(s, c) {
    const B = this.b, w = c === 'w', o = [];
    for (const i of PW[other(c)][s]) if (B[i] === (w ? 'P' : 'p')) o.push(i);
    for (const i of KN[s]) if (B[i] === (w ? 'N' : 'n')) o.push(i);
    for (const i of KI[s]) if (B[i] === (w ? 'K' : 'k')) o.push(i);
    const q = w ? 'Q' : 'q', b = w ? 'B' : 'b', r = w ? 'R' : 'r';
    for (const ray of BI[s]) for (const i of ray) { const p = B[i]; if (p) { if (p === b || p === q) o.push(i); break; } }
    for (const ray of RO[s]) for (const i of ray) { const p = B[i]; if (p) { if (p === r || p === q) o.push(i); break; } }
    return o;
  }
  attacked(s, c) {
    const B = this.b, w = c === 'w';
    for (const i of PW[other(c)][s]) if (B[i] === (w ? 'P' : 'p')) return true;
    for (const i of KN[s]) if (B[i] === (w ? 'N' : 'n')) return true;
    const q = w ? 'Q' : 'q', b = w ? 'B' : 'b', r = w ? 'R' : 'r';
    for (const ray of BI[s]) for (const i of ray) { const p = B[i]; if (p) { if (p === b || p === q) return true; break; } }
    for (const ray of RO[s]) for (const i of ray) { const p = B[i]; if (p) { if (p === r || p === q) return true; break; } }
    for (const i of KI[s]) if (B[i] === (w ? 'K' : 'k')) return true;
    return false;
  }
  inCheck(c = this.turn) { const k = this.king(c); return k >= 0 && this.attacked(k, other(c)); }

  pseudo() {
    const B = this.b, us = this.turn, w = us === 'w', out = [];
    const add = (from, to, x) => out.push({ from, to, piece: B[from], cap: B[to], ...x });
    for (let i = 0; i < 64; i++) {
      const p = B[i]; if (!p || colorOf(p) !== us) continue;
      const t = typeOf(p);
      if (t === 'p') {
        const up = w ? 8 : -8, last = w ? 7 : 0, home = w ? 1 : 6;
        const push = (to, x = {}) => { if (rank(to) === last) for (const promo of 'qrbn') add(i, to, { ...x, promo }); else add(i, to, x); };
        if (!B[i + up]) { push(i + up); if (rank(i) === home && !B[i + 2 * up]) add(i, i + 2 * up, { big: true }); }
        for (const s of PW[us][i]) {
          if (B[s] && colorOf(B[s]) !== us) push(s);
          else if (s === this.ep && !B[s]) out.push({ from: i, to: s, piece: p, cap: w ? 'p' : 'P', enp: true });
        }
      } else {
        for (const s of this.attacks(i)) if (!B[s] || colorOf(B[s]) !== us) add(i, s);
        if (t === 'k') {
          const h = w ? 0 : 56;
          if (i === h + 4 && !this.attacked(i, other(us))) {
            if (this.castle.includes(w ? 'K' : 'k') && B[h + 7] === (w ? 'R' : 'r') && !B[h + 5] && !B[h + 6] && !this.attacked(h + 5, other(us)) && !this.attacked(h + 6, other(us))) add(i, h + 6, { castle: 'k' });
            if (this.castle.includes(w ? 'Q' : 'q') && B[h] === (w ? 'R' : 'r') && !B[h + 1] && !B[h + 2] && !B[h + 3] && !this.attacked(h + 3, other(us)) && !this.attacked(h + 2, other(us))) add(i, h + 2, { castle: 'q' });
          }
        }
      }
    }
    return out;
  }

  /** where a piece could go if nothing stood in its way: for planning a move while the other side still thinks */
  dream(i) {
    const p = this.b[i]; if (!p) return []; const t = typeOf(p), w = colorOf(p) === 'w', f = file(i), r = rank(i), o = [], put = (x, y) => { if (x >= 0 && x < 8 && y >= 0 && y < 8 && (x !== f || y !== r)) o.push(y * 8 + x); };
    if (t === 'p') { const u = w ? 1 : -1; put(f, r + u); if (r === (w ? 1 : 6)) put(f, r + 2 * u); put(f - 1, r + u); put(f + 1, r + u); return o; }
    if (t === 'n') { for (const [a, b] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) put(f + a, r + b); return o; }
    if (t === 'k') { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) put(f + a, r + b); if (this.castle.includes(w ? 'K' : 'k')) put(6, r); if (this.castle.includes(w ? 'Q' : 'q')) put(2, r); return o; }
    for (let k = 1; k < 8; k++) { if (t !== 'b') { put(f + k, r); put(f - k, r); put(f, r + k); put(f, r - k); } if (t !== 'r') { put(f + k, r + k); put(f - k, r + k); put(f + k, r - k); put(f - k, r - k); } } return o;
  }

  /** position after a move object from moves() */
  play(m) {
    const n = this.clone(), B = n.b, us = this.turn, w = us === 'w';
    B[m.to] = m.promo ? (w ? m.promo.toUpperCase() : m.promo) : B[m.from]; B[m.from] = null;
    if (m.enp) B[m.to + (w ? -8 : 8)] = null;
    if (m.castle) { const h = w ? 0 : 56; if (m.castle === 'k') { B[h + 5] = B[h + 7]; B[h + 7] = null; } else { B[h + 3] = B[h]; B[h] = null; } }
    if (n.castle) {
      let c = n.castle;
      if (m.piece === 'K') c = c.replace(/[KQ]/g, ''); if (m.piece === 'k') c = c.replace(/[kq]/g, '');
      for (const s of [m.from, m.to]) { if (s === 0) c = c.replace('Q', ''); if (s === 7) c = c.replace('K', ''); if (s === 56) c = c.replace('q', ''); if (s === 63) c = c.replace('k', ''); }
      n.castle = c;
    }
    n.ep = m.big ? (m.from + m.to) / 2 : -1;
    n.half = m.cap || typeOf(m.piece) === 'p' ? 0 : this.half + 1;
    if (!w) n.full++;
    n.turn = other(us);
    return n;
  }

  moves(from = -1) {
    if (!this._m) { const us = this.turn; this._m = this.pseudo().filter(m => !this.play(m).inCheck(us)); for (const m of this._m) m.uci = nameOf(m.from) + nameOf(m.to) + (m.promo || ''); }
    return from < 0 ? this._m : this._m.filter(m => m.from === from);
  }
  find(uci) { return this.moves().find(m => m.uci === uci) || null; }
  /** plays a known move. for going through whole games: it only checks this one move, not all the others */
  go(uci) {
    if (this._m || !uci) { const m = uci && this.find(uci); return m ? this.play(m) : null; } const f = sq(uci.slice(0, 2)), t = sq(uci.slice(2, 4)), x = uci.slice(4);
    for (const m of this.pseudo()) if (m.from === f && m.to === t && (m.promo || '') === x) { m.uci = uci; const q = this.play(m); return q.inCheck(this.turn) ? null : q; } return null;
  }
  /** same position with the other side to move, to see what is threatened */
  pass() { const n = this.clone(); n.turn = other(this.turn); n.ep = -1; return n; }

  mate() { return this.inCheck() && this.moves().length === 0; }
  stale() { return !this.inCheck() && this.moves().length === 0; }
  dead() { // not enough material for mate
    const m = this.b.map((p, i) => [p, i]).filter(([p]) => p && typeOf(p) !== 'k');
    if (!m.length) return true;
    if (m.length === 1 && 'nb'.includes(typeOf(m[0][0]))) return true;
    return m.every(([p]) => typeOf(p) === 'b') && new Set(m.map(([, i]) => isDark(i))).size === 1;
  }

  san(m) {
    if (typeof m === 'string') m = this.find(m);
    if (!m) return '?';
    let s;
    if (m.castle) s = m.castle === 'k' ? 'O-O' : 'O-O-O';
    else {
      const t = typeOf(m.piece), x = m.cap ? 'x' : '';
      if (t === 'p') s = (x ? nameOf(m.from)[0] + 'x' : '') + nameOf(m.to) + (m.promo ? '=' + m.promo.toUpperCase() : '');
      else {
        const same = this.moves().filter(o => o.to === m.to && o.piece === m.piece && o.from !== m.from); let d = '';
        if (same.length) { const f = same.some(o => file(o.from) === file(m.from)), r = same.some(o => rank(o.from) === rank(m.from)); d = !f ? nameOf(m.from)[0] : !r ? nameOf(m.from)[1] : nameOf(m.from); }
        s = t.toUpperCase() + d + x + nameOf(m.to);
      }
    }
    const n = this.play(m);
    return s + (n.inCheck() ? (n.moves().length ? '+' : '#') : '');
  }
  /** read a move written as SAN (forgiving) or UCI */
  parse(str) {
    const t = str.trim().replace(/[!?+#]+$/g, '').replace(/^\d+\.+/, '').replace(/0/g, 'O');
    if (/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(str.trim())) return this.find(str.trim());
    if (/^O-O-O$/i.test(t)) return this.moves().find(m => m.castle === 'q') || null;
    if (/^O-O$/i.test(t)) return this.moves().find(m => m.castle === 'k') || null;
    const g = t.replace(/O/g, '0').match(/^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBNqrbn]))?$/);
    if (!g) return null;
    const [, p = 'P', f, r, to, pr] = g, T = sq(to);
    const c = this.moves().filter(m => m.to === T && m.piece.toUpperCase() === p && (!f || nameOf(m.from)[0] === f) && (!r || nameOf(m.from)[1] === r) && (m.promo || '') === (m.promo ? (pr || 'q').toLowerCase() : ''));
    return c.length ? c[0] : null;
  }

  material(c) { let s = 0; for (const p of this.b) if (p && colorOf(p) === c && typeOf(p) !== 'k') s += VAL[typeOf(p)]; return s; }
  /** material balance in pawns seen from colour c */
  balance(c = this.turn) { return this.material(c) - this.material(other(c)); }

  /** static exchange: what colour c wins (in pawns) by starting to capture on s. 0 when nothing is gained. */
  see(s, c) {
    const p = this.b[s]; if (!p) return 0;
    const n = this.clone();
    const rec = (side, victim, all) => { // all: try every attacker, because a pin can make the queen first the right order. later the cheapest one
      const at = n.attackers(s, side).sort((a, b) => VAL[typeOf(n.b[a])] - VAL[typeOf(n.b[b])]); let best = 0;
      for (const a of at) {
        const pc = n.b[a], old = n.b[s];
        const up = typeOf(pc) === 'p' && rank(s) === (side === 'w' ? 7 : 0); // a pawn that takes on the last row is a queen from now on
        n.b[s] = up ? (side === 'w' ? 'Q' : 'q') : pc; n.b[a] = null;
        if (n.inCheck(side)) { n.b[a] = pc; n.b[s] = old; continue; } // pinned, or king walking into check
        const g = VAL[victim] + (up ? VAL.q - 1 : 0) - rec(other(side), up ? 'q' : typeOf(pc));
        n.b[a] = pc; n.b[s] = old; if (g > best) best = g; if (!all && best > 0) return best; // later the first one that works, the cheapest first
      }
      return best;
    };
    return rec(c, typeOf(p), true);
  }
  /** what c wins if it starts with this exact capture */
  seeMove(m) { const n = this.play(m); return (m.cap ? VAL[typeOf(m.cap)] : 0) + (m.promo ? VAL[m.promo] - 1 : 0) - n.see(m.to, n.turn); }

  /** pieces of colour c that can be won by simple captures: [{sq, piece, gain, by}] biggest first */
  hanging(c) {
    const e = other(c), o = [];
    for (const i of this.pieces(c)) {
      if (typeOf(this.b[i]) === 'k') continue;
      const g = this.see(i, e);
      if (g > 0) o.push({ sq: i, piece: this.b[i], gain: g, by: this.attackers(i, e), free: this.attackers(i, c).length === 0 });
    }
    return o.sort((a, b) => b.gain - a.gain);
  }

  /** pins against the king (or a more valuable piece) of colour c: [{pinned, by, to}] */
  pins(c, onlyKing = false) {
    const e = other(c), out = [];
    for (const a of this.pieces(e)) {
      const t = typeOf(this.b[a]); if (!'brq'.includes(t)) continue;
      const rays = t === 'b' ? BI[a] : t === 'r' ? RO[a] : BI[a].concat(RO[a]);
      for (const ray of rays) {
        let first = -1;
        for (const s of ray) {
          const p = this.b[s]; if (!p) continue;
          if (first < 0) { if (colorOf(p) !== c || typeOf(p) === 'k') break; first = s; continue; }
          if (colorOf(p) === c && (typeOf(p) === 'k' || (!onlyKing && VAL[typeOf(p)] > VAL[typeOf(this.b[first])] && VAL[typeOf(p)] > VAL[t]))) out.push({ pinned: first, by: a, to: s, abs: typeOf(p) === 'k' });
          break;
        }
      }
    }
    return out;
  }

  passed(i) { // is the pawn on i passed?
    const p = this.b[i]; if (!p || typeOf(p) !== 'p') return false;
    const w = p === 'P', f = file(i);
    for (let r = rank(i) + (w ? 1 : -1); r > 0 && r < 7; r += w ? 1 : -1) for (const x of [f - 1, f, f + 1]) if (x >= 0 && x < 8 && this.b[r * 8 + x] === (w ? 'p' : 'P')) return false;
    return true;
  }
  /** 'opening' | 'middlegame' | 'endgame' */
  phase() {
    let big = 0, home = 0;
    for (let i = 0; i < 64; i++) { const p = this.b[i]; if (!p) continue; const t = typeOf(p); if ('nbrq'.includes(t)) big += VAL[t]; if ('nb'.includes(t) && rank(i) === (p < 'a' ? 0 : 7)) home++; }
    if (big <= 26) return 'endgame';
    return this.full <= 10 && home >= 3 ? 'opening' : this.full <= 6 ? 'opening' : 'middlegame';
  }
}

/** Is the game over? hist = array of earlier position keys including the current one */
export function result(pos, hist = []) {
  if (pos.moves().length === 0) return pos.inCheck() ? { over: true, win: other(pos.turn), why: 'checkmate' } : { over: true, win: null, why: 'stalemate' };
  if (pos.dead()) return { over: true, win: null, why: 'not enough pieces left to give mate' };
  if (pos.half >= 100) return { over: true, win: null, why: '50 moves without a capture or pawn move' };
  const k = pos.key(); if (hist.filter(x => x === k).length >= 3) return { over: true, win: null, why: 'the same position three times' };
  return { over: false };
}

/** Read one or many games. Returns [{tags, fen, moves:[{uci, san, clk}]}] */
export function readPgn(text) {
  const games = []; let tags = {}, body = '';
  const flush = () => { if (body.trim() || Object.keys(tags).length) games.push(parseBody(tags, body)); tags = {}; body = ''; };
  for (const line of text.replace(/\r/g, '').split('\n')) {
    const m = line.match(/^\s*\[(\w+)\s+"(.*)"\]\s*$/);
    if (m) { if (body.trim()) flush(); tags[m[1]] = m[2]; } else body += line + '\n';
  }
  flush();
  return games.filter(g => g.moves.length);
}
function parseBody(tags, body) {
  let pos = new Pos(tags.FEN || START); const moves = [];
  // drop side lines, keep clocks
  let depth = 0, clean = '', inC = false;
  for (const ch of body) { if (ch === '{') inC = true; if (!inC && ch === '(') { depth++; continue; } if (!inC && ch === ')') { depth--; continue; } if (depth <= 0) clean += ch; if (ch === '}') inC = false; }
  let error = null;
  for (const t of clean.match(/\{[^}]*\}|;[^\n]*|\$\d+|[^\s{}]+/g) || []) {
    if (t[0] === '{') { const c = t.match(/\[%clk\s+([\d:.]+)\]/); if (c && moves.length) moves[moves.length - 1].clk = c[1].split(':').reduce((a, x) => a * 60 + +x, 0); continue; }
    if (t[0] === '$' || t[0] === ';' || /^(1-0|0-1|1\/2-1\/2|\*)$/.test(t) || /^\d+\.*$/.test(t) || t === '...') continue;
    const m = pos.parse(t.replace(/^\d+\.+/, '')); if (!m) { error = t; break; }
    moves.push({ uci: m.uci, san: pos.san(m) }); pos = pos.play(m);
  }
  return { tags, fen: tags.FEN || START, moves, error };
}

export function writePgn(tags, sans, result = '*', startTurn = 'w', full = 1) {
  const head = Object.entries(tags).map(([k, v]) => `[${k} "${String(v).replace(/["\\]/g, '')}"]`).join('\n');
  let s = '', t = startTurn, n = full;
  sans.forEach((x, i) => { if (t === 'w') s += `${n}. `; else if (i === 0) s += `${n}... `; s += x + ' '; if (t === 'b') n++; t = other(t); });
  return `${head}\n\n${s}${result}\n`;
}
