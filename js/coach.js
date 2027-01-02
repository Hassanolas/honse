// The coach's brain. Everything said here is checked on the board or in the engine's line first.
// "S" is the side that moves, "T" the other side. Texts use you/they depending on who the student is.
import { Pos, VAL, NAME, sq, nameOf, file, rank, colorOf, typeOf, other, between, kingZone, dist, isDark } from './chess.js';
import { win, pawns, winAt } from './engine.js';

const V = p => VAL[typeOf(p)];
const cap1 = s => s[0].toUpperCase() + s.slice(1);
const an = w => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const CENTER = [sq('d4'), sq('e4'), sq('d5'), sq('e5')];

/** words for both sides, from the student's view */
export function words(S, me) {
  return S === me ? { U: 'you', Ur: 'your', T: 'they', Tr: 'their', Tm: 'them' } : { U: 'they', Ur: 'their', T: 'you', Tr: 'your', Tm: 'you' };
}
const pc = (pos, i) => NAME[typeOf(pos.b[i])];
let CODE = false; /** the claim checker wants squares, people want words */ export const codeMode = v => { CODE = v; };
/** a piece in a sentence: a picture, the words, and the square that lights up */
export const piece = (pos, i, own = 'the') => (CODE ? `${own} ${pc(pos, i)} on ${nameOf(i)}` : `⟦${pos.b[i]}|${nameOf(i)}|${own} ${pc(pos, i)}⟧`);
export const capT = s => (s[0] === '⟦' ? s.replace(/^(⟦[^|]*\|[^|]*\|)(.)/, (_, a, b) => a + b.toUpperCase()) : cap1(s));
/** only the words, for reading aloud */
export const flat = s => String(s || '').replace(/⟦@\|[^⟧]*⟧/g, '').replace(/⟦[^|⟧]*\|[^|⟧]*\|([^⟧]*)⟧/g, '$1');

/** best material balance (for the side to move) after simple captures */
export function quiet(pos, d = 4) {
  const chk = pos.inCheck(), mv = pos.moves();
  if (!mv.length) return chk ? -99 : 0;
  let best = chk ? -99 : pos.balance();
  if (d <= 0) return chk ? pos.balance() : best;
  const c = chk ? mv : mv.filter(m => m.cap || m.promo === 'q').filter(m => pos.seeMove(m) > 0);
  c.sort((a, b) => (b.cap ? V(b.cap) : 0) - (a.cap ? V(a.cap) : 0));
  for (const m of c.slice(0, chk ? 12 : 8)) best = Math.max(best, -quiet(pos.play(m), d - 1));
  return best;
}

/** follow a line of uci moves: [{pos, m, san, next}] */
export function walk(pos, uci, max = 12) {
  const out = [];
  for (const u of uci.slice(0, max)) { const m = pos.find(u); if (!m) break; const next = pos.play(m); out.push({ pos, m, san: pos.san(m), next }); pos = next; }
  return out;
}

/** what changed hands between two positions, seen from S. {won:[types], lost:[types], net} with equal things cancelled */
export function swing(a, b, S) {
  const count = (p, c) => { const o = { p: 0, n: 0, b: 0, r: 0, q: 0 }; for (const x of p.b) if (x && colorOf(x) === c && typeOf(x) !== 'k') o[typeOf(x)]++; return o; };
  const T = other(S), t0 = count(a, T), t1 = count(b, T), s0 = count(a, S), s1 = count(b, S); let won = [], lost = [], made = 0;
  for (const k of 'qrbnp') {
    for (let i = t1[k]; i < t0[k]; i++) won.push(k); for (let i = s1[k]; i < s0[k]; i++) lost.push(k);
    if (k !== 'p') { for (let i = s0[k]; i < s1[k]; i++) { won.push(k); made++; } for (let i = t0[k]; i < t1[k]; i++) lost.push(k); }
  }
  if (made) { const i = lost.indexOf('p'); if (i >= 0) lost.splice(i, 1); }
  for (const k of [...won]) { let i = lost.indexOf(k); if (i < 0 && 'bn'.includes(k)) i = lost.findIndex(x => 'bn'.includes(x)); if (i >= 0) { lost.splice(i, 1); won.splice(won.indexOf(k), 1); } }
  const val = x => x.reduce((s, k) => s + VAL[k], 0);
  return { won, lost, net: val(won) - val(lost) };
}
const NUM = ['', 'a', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
const things = a => { const n = {}; for (const k of a) n[k] = (n[k] || 0) + 1; return list(Object.entries(n).map(([k, c]) => c === 1 ? an(NAME[k]) : `${NUM[c]} ${NAME[k]}s`)); };
/** does the queen in this line come from a pawn? returns the step, or -1 */
const newQueen = (st, sw) => (sw.won[0] === 'q' && !st.some((z, i) => i % 2 === 0 && z.m.cap && typeOf(z.m.cap) === 'q') ? st.findIndex((z, i) => i % 2 === 0 && z.m.promo === 'q') : -1);
export const swingText = w => w.won.length && !w.lost.length ? things(w.won) : w.won.length ? `${things(w.won)} for ${things(w.lost)}` : '';

/** the calm end of a line: the last position where nothing is hanging any more */
export function settle(pos, pv, max = 9) {
  const w = walk(pos, pv, max);
  for (let i = w.length - 1; i >= 0; i--) { const q = quiet(w[i].next, 3), s = w[i].next.balance(); if (Math.abs(q - s) < .5 || w[i].next.moves().length === 0) return { end: w[i].next, plies: i + 1, steps: w }; }
  return { end: w.length ? w[w.length - 1].next : pos, plies: w.length, steps: w };
}

/** how many moves of this line have to be shown until everybody can see the point: the captures are over and stay that way, or it is mate */
export function reach(pos, pv, max = 7) {
  const all = walk(pos, pv, 11); if (all.length && !all[all.length - 1].next.moves().length) return all.length;
  const w = all.slice(0, max), n = w.length ? settle(pos, pv, max).plies || 1 : 0; if (!n) return 0; const fin = w[n - 1].next.balance('w');
  for (let i = 0; i < n; i++) { const p = w[i].next; if (Math.abs(p.balance('w') - fin) < .5 && Math.abs(quiet(p, 3) - p.balance()) < .5) return i + 1; } return n;
}

// ---------- single ideas -------------------------------------------------------------------------------------------

/** why the king on k has no way out */
export function mateWhy(Q, w) {
  const T = Q.turn, S = other(T), k = Q.king(T), chk = Q.attackers(k, S); if (!chk.length) return null;
  const x = Q.clone(); x.b[k] = null;
  const blocked = [], cover = new Set(); let covered = 0;
  for (const s of kingZone(k)) {
    if (Q.b[s] && colorOf(Q.b[s]) === T) { blocked.push(s); continue; }
    const a = x.attackers(s, S); if (a.length) { covered++; a.forEach(i => cover.add(i)); }
  }
  const c = chk[0], me1 = capT(piece(Q, c, w.Ur)), t = typeOf(Q.b[c]), near = dist(c, k) === 1, own = groupNames(Q, blocked);
  const guard = near && t !== 'n' ? Q.attackers(c, S).filter(i => i !== c)[0] : undefined;
  const back = 'rq'.includes(t) && rank(c) === rank(k) && rank(k) === homeRank(T) && blocked.some(b => rank(b) !== rank(k));
  const one = chk.length > 1 ? 'Two pieces give check at once, so only the king could move.'
    : t === 'n' ? `${me1} gives check, and a knight's check can't be blocked.`
    : guard !== undefined ? `${me1} stands right next to the king, but he can't take it: ${piece(Q, guard, w.Ur)} protects it.`
    : back ? `${me1} checks along the back row, and nothing can get in between.` : `${me1} gives check and nothing can stop it.`;
  const who = list([...new Set([...cover].map(i => pc(Q, i)))].slice(0, 3));
  const two = blocked.length && covered ? `${cap1(w.Tr)} own ${own} ${blocked.length > 1 || /s$/.test(own) ? 'stand' : 'stands'} in the king's way, and ${w.Ur} ${who} ${cover.size > 1 && /and/.test(who) ? 'cover' : 'covers'} the other squares.`
    : blocked.length ? `The king is locked in by ${w.Tr} own ${own}.` : `${cap1(w.Ur)} ${who} ${/and/.test(who) ? 'cover' : 'covers'} every square around him.`;
  return { text: one + ' ' + two, name: back ? 'Back row checkmate' : t === 'n' && !covered ? 'Smothered checkmate' : 'Checkmate', sq: [k, ...chk], cover: [...cover] };
}
const groupNames = (Q, sqs) => { const g = {}; for (const s of sqs) (g[typeOf(Q.b[s])] = g[typeOf(Q.b[s])] || []).push(s); return list(Object.entries(g).map(([t, a]) => a.length > 1 ? NAME[t] + 's' : NAME[t])); };

/** attackers of a square including pieces lined up behind each other */
export function support(pos, s, c) {
  const n = pos.clone(); let k = 0;
  for (;;) { const a = n.attackers(s, c); if (!a.length) return k; k += a.length; for (const i of a) n.b[i] = null; }
}
const NW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], withN = n => `${NW[n] || 'many'} ${n === 1 ? 'piece' : 'pieces'}`;
/** several pieces in a sentence. two of the same kind are said once: "two of their pawns" */
export const many = (pos, sqs, own, self) => { const g = {}; for (const s of sqs) (g[typeOf(pos.b[s])] = g[typeOf(pos.b[s])] || []).push(s); return list(Object.values(g).flatMap(a => (a.length < 2 || CODE ? a.map(s => piece(pos, s, typeOf(pos.b[s]) === self ? own + ' other' : own)) : [`⟦${pos.b[a[0]]}|${a.map(nameOf).join(' ')}|${a.length === 2 && pos.b.filter(x => x === pos.b[a[0]]).length === 2 ? 'both' : NW[a.length]} of ${own} ${pc(pos, a[0])}s⟧`]))); };

const canWin = (Q, S, from, to) => { // would S win something by taking on `to` with the piece on `from`, if it were S's turn?
  const p = Q.turn === S ? Q : Q.pass(); const m = p.moves(from).find(x => x.to === to); return m ? p.seeMove(m) : -9;
};

function fork(P, m, Q, S) {
  const x = m.to, t = typeOf(Q.b[x]), T = other(S), hit = [];
  if (t === 'k') { // king forks: undefended pieces
    for (const s of Q.attacks(x)) if (Q.b[s] && colorOf(Q.b[s]) === T && V(Q.b[s]) >= 3 && !Q.attackers(s, T).length) hit.push(s);
    return hit.length > 1 ? hit : null;
  }
  for (const s of Q.attacks(x)) {
    const p = Q.b[s]; if (!p || colorOf(p) !== T) continue;
    if (typeOf(p) === 'k') { hit.unshift(s); continue; }
    if (V(p) < 3 && t !== 'q') continue;
    const n = Q.clone(); // could the piece take there with profit?
    const g = n.see.call(Q, s, S) > 0 && (V(p) > VAL[t] || !Q.attackers(s, T).length || Q.see(s, S) >= 2);
    if (g && V(p) >= 1) hit.push(s);
  }
  const good = hit.filter(s => typeOf(Q.b[s]) === 'k' || V(Q.b[s]) >= 3);
  return good.length > 1 ? good : null;
}

function discovered(P, m, Q, S) {
  const T = other(S);
  for (const a of Q.pieces(S)) {
    if (a === m.to || !'brq'.includes(typeOf(Q.b[a]))) continue;
    for (const s of Q.attacks(a)) {
      const p = Q.b[s]; if (!p || colorOf(p) !== T) continue;
      const g = between(a, s); if (!g || !g.includes(m.from)) continue;
      if (typeOf(p) === 'k') return { a, s, check: true };
      if (V(p) >= 3 && Q.see(s, S) > 0) return { a, s, check: false };
    }
  }
  return null;
}

function skewer(P, m, Q, S) {
  const x = m.to, T = other(S); if (!'brq'.includes(typeOf(Q.b[x]))) return null;
  for (const s of Q.attacks(x)) {
    const p = Q.b[s]; if (!p || colorOf(p) !== T) continue;
    const front = typeOf(p) === 'k' ? 100 : V(p); if (front < 5 || (front !== 100 && front <= V(Q.b[x]))) continue;
    const n = Q.clone(); n.b[s] = null;
    for (const s2 of n.attacks(x)) {
      const q = n.b[s2]; if (!q || colorOf(q) !== T || Q.attacks(x).includes(s2)) continue;
      const g = between(x, s2); if (!g || !g.includes(s)) continue;
      if (V(q) >= 3 && V(q) <= front && (V(q) > V(Q.b[x]) || !n.attackers(s2, T).length)) return { front: s, back: s2 };
    }
  }
  return null;
}

function newPin(P, m, Q, S) {
  const T = other(S), old = new Set(P.pins(T).map(x => x.by + '-' + x.pinned + '-' + x.to));
  const l = Q.pins(T).filter(x => (x.by === m.to || !old.has(x.by + '-' + x.pinned + '-' + x.to)) && V(Q.b[x.pinned]) >= 3 && Q.see(x.by, T) <= 0 && (typeOf(Q.b[x.pinned]) !== typeOf(Q.b[x.by]) || (x.abs && Q.attackers(x.by, S).length > 0)));
  return l.sort((a, b) => (b.abs - a.abs) || V(Q.b[b.pinned]) - V(Q.b[a.pinned]))[0] || null;
}

function trapped(Q, S) { // a piece of T that is attacked and has nowhere safe to go (T to move)
  const T = other(S); if (Q.turn !== T || Q.inCheck()) return null;
  for (const h of Q.hanging(T)) {
    if (V(h.piece) < 3) continue;
    const mv = Q.moves(h.sq); if (!mv.length && V(h.piece) < 5) continue;
    if (mv.every(m => { const n = Q.play(m); return n.see(m.to, S) - (m.cap ? V(m.cap) : 0) >= Math.min(2, h.gain); })) {
      // can it be rescued by taking the attacker or by protecting?
      const saved = Q.moves().some(m => m.from !== h.sq && Q.play(m).see(h.sq, S) < 1.5 && Q.seeMove(m) >= 0);
      if (!saved) return h.sq;
    }
  }
  return null;
}

const mateInOne = pos => pos.moves().find(m => { const n = pos.play(m); return n.inCheck() && !n.moves().length; }) || null;

/** something the side to move in `pos` would like to do next if the other side did nothing */
export function idleThreat(Q, S) {
  if (Q.inCheck()) return null;
  const p = Q.turn === S ? Q : Q.pass(); if (p.inCheck(other(S))) return null;
  const m = mateInOne(p); return m ? { m, san: p.san(m), mate: true } : null;
}

/** a fork that S could play next with the piece on x, if T did nothing, and that was not there before */
function nextThreat(P, Q, S, x) {
  const p = Q.pass(), T = other(S); if (p.inCheck(T)) return null;
  for (const n of p.moves(x)) {
    const R = p.play(n); if (R.see(n.to, T) > (n.cap ? V(n.cap) : 0) - .5 && !(R.inCheck() && R.see(n.to, T) <= 0)) continue;
    const f = fork(p, n, R, S); if (f) return { k: 'fork', m: n, san: p.san(n), hit: f.slice(0, 3), pos: R };
  }
  return null;
}

const homeRank = c => (c === 'w' ? 0 : 7);
const rel = (i, c) => (c === 'w' ? rank(i) : 7 - rank(i));

// ---------- the explanation of one move ----------------------------------------------------------------------------

/**
 * Why is move m good (or what does it do)? Returns a list of facts, strongest first:
 * {k: kind, w: weight, head, text, sq: squares to light up, ar: arrows, skill}
 * pv: the engine's line starting with m. threat: {uci, san, fact} what T was about to do. last: the previous move.
 */
export function facts(P, m, { pv = [m.uci], me = P.turn, threat = null, last = null, line = null } = {}) {
  const S = P.turn, T = other(S), Q = P.play(m), w = words(S, me), F = [], t = typeOf(m.piece), x = m.to;
  const add = (k, wt, head, text, o = {}) => F.push({ k, w: wt, head, text, sq: [], ar: [], ...o });
  const me1 = `${w.Ur} ${NAME[t]}`;

  if (Q.moves().length === 0) {
    if (Q.inCheck()) { const y = mateWhy(Q, w); add('mate', 100, y ? y.name : 'Checkmate', y ? y.text : '', { sq: y ? y.sq : [x], skill: 'mates' }); return F; }
    add('stalemate', 100, 'Stalemate', `${cap1(w.T)} have no legal move and are not in check, so the game is a draw.`, { sq: [Q.king(T)], skill: 'stalemate' }); return F;
  }
  const set = settle(P, pv), sw = swing(P, set.end, S), st = set.steps, dcEarly = discovered(P, m, Q, S), reply = st[1], next = st[2];
  const mateIn = line && line.mate > 0 ? line.mate : 0;
  if (mateIn) add('mateN', 96, 'Forced checkmate', mateIn === 2 ? `Whatever ${w.T} do, ${w.U} give checkmate on the next move.` : `Whatever ${w.T} do now, it ends in checkmate.`, { skill: 'mates' });

  // --- captures
  if (m.cap) {
    const gain = P.seeMove(m), v = V(m.cap), vs = m.enp ? nameOf(x) : nameOf(x);
    const def = Q.attackers(x, T), realDef = def.filter(d => Q.moves(d).some(z => z.to === x));
    if (last && last.to === x && last.cap) {
      const lostV = V(last.cap), a = NAME[typeOf(m.cap)], b = NAME[typeOf(last.cap)], close = Math.abs(v - lostV) < 1;
      add('recapture', v > lostV + .5 ? 86 : v >= 2.5 ? 81 : 74, v > lostV + .5 ? `Take the ${a}` : 'Take back', v > lostV + .5 ? `${cap1(w.T)} gave ${an(a)} for ${an(b)}, and ${an(a)} is worth more. Good for ${w.U === 'you' ? 'you' : 'them'}!` : close ? `${cap1(w.T)} took ${w.Ur} ${b}, ${w.U} take the ${a}. A fair trade.` : `${cap1(w.T)} took ${w.Ur} ${b}, so ${w.U} at least get the ${a} for it.`, { sq: [x], skill: 'trades' });
    }
    else if (m.enp) add('enp', 50, 'En passant', `The special pawn capture: ${w.Tr} pawn jumped two squares past ${w.Ur} pawn, so it can be taken as if it had moved only one.`, { sq: [x] });
    else if (!realDef.length && def.length && v >= 1) {
      const pinned = Q.pins(T).find(p => p.abs && def.includes(p.pinned)), pin2 = pinned && def.length === 1 && !Q.inCheck();
      add('pinnedDef', 88, `Free ${NAME[typeOf(m.cap)]}`, pin2 ? `${capT(piece(P, x, w.Tr))} looks protected by ${piece(P, pinned.pinned, w.Tr)}. But that one is pinned, so it can't take back.` : def.length === 1 && typeOf(P.b[def[0]]) === 'k' && Q.attackers(x, S).length ? `Only the king protects ${piece(P, x, w.Tr)}, and he can't take back: ${piece(Q, Q.attackers(x, S)[0], w.Ur)} guards that square.` : `${capT(piece(P, x, w.Tr))} looks protected, but nothing can really take back.`, { sq: [x], skill: 'pins' });
    } else if (!def.length) add('free', 70 + Math.min(25, v * 3), v >= 3 ? `Free ${NAME[typeOf(m.cap)]}` : 'A free pawn', `Nothing protects ${piece(P, x, w.Tr)}, so ${w.U} just take it.`, { sq: [x], skill: 'free' });
    else if (v > VAL[t] && gain > 0) add('up', 72 + Math.min(18, (v - VAL[t]) * 2.5), `${cap1(NAME[t])} takes ${NAME[typeOf(m.cap)]}`, `Even if ${w.T} take back, ${w.U} give ${an(NAME[t])} and get ${an(NAME[typeOf(m.cap)])}, and ${an(NAME[typeOf(m.cap)])} is worth more.`, { sq: [x], skill: 'trades' });
    else if (gain > 0) add('count', 72, 'More attackers than defenders', support(P, x, S) > support(P, x, T) ? `${cap1(w.U)} attack ${piece(P, x, w.Tr)} with ${withN(support(P, x, S))}, and ${w.T} protect it with only ${withN(support(P, x, T))}. So ${w.U} come out ahead.` : `If everything gets traded on that square, ${w.U} come out ahead.`, { sq: [x], skill: 'count' });
    else if (v === VAL[t] || ('bn'.includes(typeOf(m.cap)) && 'bn'.includes(t))) {
      const b = P.balance(S);
      if (b >= 3) add('tradeUp', 46, 'Trade when ahead', `${cap1(w.U)} are already ahead, so every even trade helps ${w.U === 'you' ? 'you' : 'them'}.`, { sq: [x], skill: 'trades' });
      else add('trade', 23, `Trade ${NAME[t]}s`, `An even trade: ${an(NAME[t])} for ${an(NAME[typeOf(m.cap)])}.`, { sq: [x] });
    } else if (v < VAL[t] && sw.net >= 1.5) add('sac', dcEarly ? 60 : 80, 'A real sacrifice', `${cap1(w.U)} give up ${an(NAME[t])} for ${an(NAME[typeOf(m.cap)])}, ${newQueen(st, sw) > 0 ? `but then one of ${w.Ur} pawns becomes a queen` : `but get more back: ${w.U} end up winning ${swingText(sw)}`}.`, { sq: [x], skill: 'combos' });
  }
  if (m.promo) add('promo', 90, m.promo === 'q' ? 'New queen' : `Promote to ${an(NAME[m.promo])}`, m.promo === 'q' ? 'The pawn made it all the way and becomes a queen.' : `Not a queen this time: ${an(NAME[m.promo])} does the job better here.`, { sq: [x], skill: 'promotion' });

  // --- stopping what T wanted
  const inChk = P.inCheck();
  if (t === 'k' && !inChk) { // a piece of theirs could step aside any moment, and the one behind it would give check
    for (const z of P.pieces(T)) { const y = typeOf(P.b[z]), g = 'brq'.includes(y) ? between(z, m.from) : null; if (!g || !g.length) continue; const diag = file(z) !== file(m.from) && rank(z) !== rank(m.from); if (y === 'b' ? !diag : y === 'r' && diag) continue; const on = g.filter(i => P.b[i]); if (on.length !== 1 || colorOf(P.b[on[0]]) !== T) continue; const g2 = between(z, x), d2 = g2 && file(z) !== file(x) && rank(z) !== rank(x); if (g2 && !(y === 'b' ? !d2 : y === 'r' && d2) && g2.filter(i => Q.b[i]).length <= 1) continue;
      add('dodge', 45, 'Out of the line', `${capT(piece(P, z, w.Tr))} looks at ${w.Ur} king from behind ${piece(P, on[0], w.Tr)}. ${cap1(w.Ur)} king steps out of that line in time.`, { sq: [x, z], ar: [[nameOf(z), nameOf(m.from), 'red']], skill: 'kingsafety' }); break; }
  }
  if (inChk && !m.cap) add('escape', 30, 'Out of check', t === 'k' ? 'The king steps out of check.' : `${cap1(w.Ur)} ${NAME[t]} blocks the check${Q.see(x, T) <= 0 ? ' and is safe there' : ''}.`, { sq: [x] });
  if (threat && threat.uci && !inChk) {
    const tm = Q.find(threat.uci), tq = tm && Q.play(tm);
    if (threat.mate === 1) { if (!tm || !(tq.inCheck() && !tq.moves().length)) add('stopMate', 93, 'Stops checkmate', `${capT(piece(P, sq(threat.uci.slice(0, 2)), w.Tr))} was about to give checkmate. ${stopHow(P, m, Q, threat, w)}`, { sq: [sq(threat.uci.slice(2, 4))], ar: [[threat.uci.slice(0, 2), threat.uci.slice(2, 4), 'red']], skill: 'defence' }); } else if (threat.fact && ['fork', 'skewer', 'pin', 'disc'].includes(threat.fact.k)) {
      const still = tm && Q.seeMove(tm) >= 0 && { fork, skewer, pin: newPin, disc: discovered }[threat.fact.k](Q, tm, tq, T);
      if (!still && !Q.inCheck()) add('stopTactic', 66, `Stops ${{ fork: 'a fork', skewer: 'a skewer', pin: 'a pin', disc: 'a discovered attack' }[threat.fact.k]}`, `${cap1(w.T)} had a trick ready: ${lower(threat.fact.text)}`, { ar: [[threat.uci.slice(0, 2), threat.uci.slice(2, 4), 'red']], skill: 'defence' });
    } else if (tm && !tm.cap && !Q.inCheck() && t === 'p' && Q.attacks(x).includes(tm.to) && Q.seeMove(tm) < -.9) { // a small pawn move that keeps somebody out
      const p0 = P.pass(), t0 = p0.find(threat.uci), what = tq.inCheck() ? 'give check there' : threat.fact && threat.fact.k === 'attack' && threat.fact.sq && P.b[threat.fact.sq[0]] ? `attack ${piece(P, threat.fact.sq[0], w.Ur)} from there` : ''; if (what && t0 && p0.seeMove(t0) > -.5) add('keepOut', 45, 'Keeps them out', `${capT(piece(P, tm.from, w.Tr))} wanted to come closer and ${what}. Now ${piece(Q, x, w.Ur)} could take it.`, { sq: [tm.to], ar: [[threat.uci.slice(0, 2), threat.uci.slice(2, 4), 'red']], skill: 'defence' });
    }
  }
  const danger = P.pass().inCheck() ? [] : P.hanging(S), after = Q.hanging(S);
  if (danger.length && !inChk) {
    const d = danger[0], now = after.find(a => a.sq === (d.sq === m.from ? m.to : d.sq));
    if (V(d.piece) >= 1 && (!now || now.gain < d.gain - .9) && !F.some(f => f.k === 'stopMate')) {
      const by = d.by.map(i => piece(P, i, w.Tr)), wt = 40 + Math.min(40, d.gain * 6), nm = NAME[typeOf(d.piece)];
      if (d.sq === m.from) { if (!m.cap) add('saveMove', wt, `Saves the ${nm}`, `${capT(piece(Q, x, w.Ur))} was attacked by ${by[0]}, so it moves to a safe square.`, { sq: [x], skill: 'defence' }); } else if (d.by.includes(m.to)) add('saveTake', wt, `Saves the ${nm}`, `This takes the piece that attacked ${piece(P, d.sq, w.Ur)}.`, { sq: [d.sq], skill: 'defence' });
      else if (!d.by.some(b => !(between(b, d.sq) || []).includes(x))) add('saveBlock', wt, `Shields the ${nm}`, `This gets in the way of ${piece(P, d.by[0], w.Tr)}, which was attacking ${piece(P, d.sq, w.Ur)}.`, { sq: [d.sq], skill: 'defence' });
      else if (Q.attackers(d.sq, S).length > P.attackers(d.sq, S).length) add('saveGuard', wt, `Protects the ${nm}`, `${capT(piece(P, d.sq, w.Ur))} was attacked by ${by[0]}. Now it is protected.`, { sq: [d.sq], ar: [[nameOf(x), nameOf(d.sq), 'green']], skill: 'defence' });
      else { const bl = d.by.find(b => (between(b, d.sq) || []).includes(x)); if (bl !== undefined) add('saveBlock', wt, `Shields the ${nm}`, `This gets in the way of ${piece(P, bl, w.Tr)}, which was attacking ${piece(P, d.sq, w.Ur)}.`, { sq: [d.sq], skill: 'defence' }); }
    }
  }

  // --- tactics: only claimed when the engine's line really wins something (or gives mate)
  const pays = sw.net >= 1 || mateIn > 0 || (line && win(line) > .8 && sw.net >= 0);
  const taken = reply && reply.m.to === x, safe = !taken && (Q.see(x, T) <= (m.cap ? V(m.cap) : 0) || !!reply);
  if (safe) {
    const f = fork(P, m, Q, S);
    if (f && pays) {
      add('fork', 86, 'Fork', `${capT(piece(Q, x, w.Ur))} attacks ${many(Q, f.slice(0, 3), w.Tr)} at the same time. ${cap1(w.T)} can only save one.`, { sq: f, ar: f.slice(0, 3).map(s => [nameOf(x), nameOf(s), 'orange']), skill: 'forks' });
    }
    const sk = !f && skewer(P, m, Q, S);
    if (sk && pays) add('skewer', 84, 'Skewer', `${capT(piece(Q, sk.front, w.Tr))} is attacked and has to move. Behind it stands ${piece(Q, sk.back, w.Tr)}, and that falls next.`, { sq: [sk.front, sk.back], ar: [[nameOf(x), nameOf(sk.back), 'orange']], skill: 'skewers' });
    const pn = newPin(P, m, Q, S);
    if (pn) add('pin', pays ? 78 : 44, 'Pin', pn.abs ? `${capT(piece(Q, pn.pinned, w.Tr))} is pinned: if it moves, the king behind it would be in check, so it can't move away.` : `${capT(piece(Q, pn.pinned, w.Tr))} is stuck: if it moves, ${w.U} take ${piece(Q, pn.to, w.Tr)} behind it.`, { sq: [pn.pinned, pn.to], ar: [[nameOf(pn.by), nameOf(pn.to), 'orange']], skill: 'pins' });
  }
  const dc = dcEarly;
  if (dc && (pays || dc.check)) add('disc', 87, dc.check ? 'Discovered check' : 'Discovered attack', `${capT(piece(Q, x, w.Ur))} moves out of the way and opens the line of ${piece(Q, dc.a, w.Ur)}, which now hits ${piece(Q, dc.s, w.Tr)}.`, { sq: [dc.a, dc.s], ar: [[nameOf(dc.a), nameOf(dc.s), 'orange']], skill: 'discovered' });
  if (m.cap && next && reply && sw.net >= 2) {
    const k = st.slice(2).filter((_, i) => i % 2 === 0).find(z => z.m.cap && P.b[z.m.to] === z.m.cap && P.attackers(z.m.to, T).includes(x));
    const at = p => Math.max(-9, ...p.moves().filter(z => z.to === k.m.to && z.cap).map(z => p.seeMove(z))), N = k && !Q.inCheck() ? Q.pass() : null;
    if (k && k.m.to !== x && N && at(N) >= .9 && at(P) < .9) add('removeDef', 79, 'Removes the guard', `${capT(piece(P, x, w.Tr))} was protecting ${piece(P, k.m.to, w.Tr)}. With the guard gone, that one falls next.`, { sq: [x, k.m.to], ar: [[nameOf(k.m.from), nameOf(k.m.to), 'orange']], skill: 'removing' });
  }
  const tr = pays && !Q.inCheck() ? trapped(Q, S) : null;
  if (tr !== null && !F.some(f => f.k === 'fork')) add('trap', 80, `The ${pc(Q, tr)} is trapped`, `${capT(piece(Q, tr, w.Tr))} is attacked and every square it can go to is covered.`, { sq: [tr], skill: 'trapping' });

  const it = mateIn === 0 ? idleThreat(Q, S) : null;
  if (it) add('mateThreat', 76, 'Threatens checkmate', `Next, ${piece(Q, it.m.from, w.Ur)} gives checkmate. ${cap1(w.T)} have to stop that right now.`, { ar: [[it.m.uci.slice(0, 2), it.m.uci.slice(2, 4), 'orange']], sq: [it.m.to], skill: 'mates' });

  if (!it && !mateIn && !Q.inCheck() && !taken) {
    const nt = nextThreat(P, Q, S, x);
    if (nt) add('threatens', nt.k === 'fork' ? 58 : 50, nt.k === 'fork' ? 'Prepares a fork' : `Threatens the ${NAME[nt.piece]}`, nt.k === 'fork' ? `Next, ${piece(Q, nt.m.from, w.Ur)} can attack ${many(nt.pos, nt.hit, w.Tr)} at the same time.` : `Next, ${piece(Q, nt.m.from, w.Ur)} wins the ${NAME[nt.piece]}.`, { ar: [[nameOf(nt.m.from), nameOf(nt.m.to), 'orange']], skill: nt.k === 'fork' ? 'forks' : undefined });
  }

  // the line wins something later that no idea above has named yet
  const agrees = !line || line.cp === undefined || line.cp / 100 >= P.balance(S) + sw.net * .5; // the score has to say so too
  if (sw.net >= 1.5 && agrees && !mateIn && !F.some(f => ['free', 'up', 'count', 'pinnedDef', 'fork', 'skewer', 'removeDef', 'trap', 'sac', 'promo', 'recapture'].includes(f.k))) {
    const nq = newQueen(st, sw), z2 = st[2] && st[2].m, soon = sw.won.length < 2 && z2 && z2.cap && typeOf(z2.cap) === sw.won[0] && !(m.cap && typeOf(m.cap) === sw.won[0]);
    const how = S === me && nq !== 2 && !soon ? story(P, pv, me) : null; add('wins', 73, `Wins ${swingText(sw)}`, nq === 2 ? `On ${w.Ur} next move ${w.Ur} pawn becomes a queen.` : nq > 2 ? `It takes a few moves, but then one of ${w.Ur} pawns becomes a queen.` : soon ? `On ${w.Ur} next move ${w.U} win ${swingText(sw)}.` : `It takes a few moves, but ${w.U} end up winning ${swingText(sw)}.${how ? ` ${how.text}` : ''}`, { skill: 'combos' });
  }

  // --- gaining time by attacking something
  if (!F.some(f => ['fork', 'trap'].includes(f.k)) && !Q.inCheck()) {
    const was = new Set((P.inCheck() ? [] : P.hanging(T)).map(h => h.sq)), hit = Q.hanging(T).filter(h => !was.has(h.sq) && (h.by.includes(x) || dc) && V(h.piece) >= 3)[0];
    if (hit && (safe || Q.see(x, T) < .9)) add('attack', 34 + V(hit.piece) * 2, `Attacks the ${NAME[typeOf(hit.piece)]}`, `${capT(piece(Q, hit.by.includes(x) ? x : hit.by[0], w.Ur))} attacks ${piece(Q, hit.sq, w.Tr)}, so ${w.T} have to do something about it.`, { sq: [hit.sq], ar: [[nameOf(hit.by.includes(x) ? x : hit.by[0]), nameOf(hit.sq), 'orange']] });
  }
  if (Q.inCheck() && !F.some(f => f.w >= 70)) add('check', 24, 'Check', `${cap1(w.Tr)} king is attacked, so ${w.T} have to do something about that first.`, { sq: [Q.king(T)] });

  // --- plans
  const phase = P.phase(), home = rank(m.from) === homeRank(S);
  if (m.castle) add('castle', 62, 'Castle', kingZone(Q.king(S)).filter(s => rel(s, S) >= 1 && Q.b[s] === (S === 'w' ? 'P' : 'p')).length >= 2 ? `${cap1(w.Ur)} king hides behind the pawns, and the rook joins the game.` : `${cap1(w.Ur)} king leaves the middle, and the rook joins the game.`, { sq: [x], skill: 'opening' });
  if (phase !== 'endgame' && 'nb'.includes(t) && home && !m.cap) {
    const c = Q.attacks(x).filter(s => CENTER.includes(s)).map(nameOf);
    add('develop', 42, `Brings out the ${NAME[t]}`, `${capT(piece(Q, x, w.Ur))} joins the game${c.length ? ' and looks at the middle of the board' : ''}.`, { sq: [x], skill: 'opening' });
  }
  if (t === 'q' && phase === 'opening' && P.full <= 5 && !m.cap) {
    const weak = S === 'w' ? sq('f7') : sq('f2'), aims = Q.attacks(x).includes(weak) && dist(weak, Q.king(T)) === 1;
    add('earlyQ', w.U === 'you' && !aims ? 21 : 45, 'The queen comes out early', `${aims ? (Q.b[weak] && colorOf(Q.b[weak]) === T ? `She aims at ${piece(Q, weak, w.Tr)} next to ${w.Tr} king, the weakest spot in ${w.Tr} camp. ` : `She aims at the weak spot next to ${w.Tr} king. `) + `But ${w.T}` : w.U === 'you' ? `Careful with an early queen: ${w.T}` : cap1(w.T)} can attack her while bringing out new pieces.`, { sq: aims ? [x, weak] : [x], skill: 'opening' });
  }
  if (t === 'p' && phase === 'opening' && CENTER.includes(x) && !m.cap) {
    const freed = ['c1', 'f1', 'd1', 'c8', 'f8', 'd8'].map(sq).filter(s => Q.b[s] && colorOf(Q.b[s]) === S && Q.attacks(s).length > P.attacks(s).length).map(s => pc(Q, s));
    add('centre', 44, 'Takes the centre', `${capT(piece(Q, x, w.Ur))} takes space in the middle${freed.length ? ` and opens the way for ${w.Ur} ${list([...new Set(freed)])}` : ''}.`, { sq: [x], skill: 'opening' });
  }
  if (t === 'p' && phase === 'opening' && !m.cap && [2, 5].includes(file(x)) && rel(x, S) === 3) add('flank', 38, 'Looks at the middle', `${capT(piece(Q, x, w.Ur))} watches the middle of the board from the side.`, { sq: [x], skill: 'opening' });
  if (t === 'p' && phase === 'opening' && !m.cap && [1, 6].includes(file(x)) && rel(x, S) === 2) { const b = (S === 'w' ? 0 : 56) + (file(x) === 1 ? 2 : 5); if (Q.b[b] === (S === 'w' ? 'B' : 'b') && !Q.b[m.from]) add('room', 37, 'Room for the bishop', `${capT(piece(Q, x, w.Ur))} makes room, so ${piece(Q, b, w.Ur)} can come out on the long diagonal.`, { sq: [x, b], skill: 'opening' }); }
  if (t === 'r' && phase !== 'opening') {
    const f = file(x), own = [], opp = []; for (let r = 0; r < 8; r++) { const p = Q.b[r * 8 + f]; if (p === (S === 'w' ? 'P' : 'p')) own.push(r); if (p === (S === 'w' ? 'p' : 'P')) opp.push(r); }
    const f0 = file(m.from); let own0 = 0; for (let r = 0; r < 8; r++) if (P.b[r * 8 + f0] === (S === 'w' ? 'P' : 'p')) own0++;
    if (rel(x, S) === 6 && rel(m.from, S) !== 6) { const see = Q.attacks(x), foe = S === 'w' ? 'p' : 'P', n = see.filter(s => rank(s) === rank(x) && Q.b[s] === foe).length, k = Q.king(T), fwd = kingZone(k).filter(s => rank(s) === rank(x)), shut = rank(k) === homeRank(T) && dist(x, k) > 1 && fwd.every(s => see.includes(s) || (Q.b[s] && colorOf(Q.b[s]) === T)); add('seventh', 48, 'Rook deep in the camp', `The rook is deep in ${w.Tr} camp now.${n ? ` It attacks ${n > 1 ? 'two pawns' : 'a pawn'} from the side.` : ''}${shut ? ` ${cap1(w.Tr)} king can't step forward any more.` : ''}`, { sq: [x], skill: 'plans' }); }
    else if (f !== f0 && !own.length && Q.attacks(x).filter(s => file(s) === f && (S === 'w' ? s > x : s < x)).length >= 2) add('openfile', 40, 'A free road for the rook', opp.length ? `None of ${w.Ur} own pawns stands on this line, so the rook has a free road.` : 'There are no pawns at all on this line. That is a good road for a rook.', { sq: [x], skill: 'plans' });
  }
  if (t === 'p' && !m.promo) {
    if (Q.passed(x) && phase === 'endgame') {
      const left = 7 - rel(x, S), pr = S === 'w' ? 56 + file(x) : file(x), k = Q.king(T), noPieces = Q.pieces(T).every(i => 'pk'.includes(typeOf(Q.b[i])));
      const runs = noPieces && dist(k, pr) - 1 > left && !(between(x, pr) || []).some(s => Q.b[s]) && !!line && win(line) > .85; // a race is not a sure thing
      add('passed', runs ? 68 : 52, runs ? 'Nobody can catch this pawn' : 'Push the passed pawn', runs ? `${left === 1 ? 'One more step' : 'Only a few more steps'} to a new queen, and ${w.Tr} king is too far away.` : `No enemy pawn can stop it any more. ${left === 1 ? 'One more step' : 'Every step brings it closer'} to a new queen.`, { sq: [x, pr], skill: 'promotion' });
    }
    if (phase !== 'opening' && [5, 7].includes(file(x)) === false && [6, 7].includes(file(x)) && rel(m.from, S) === 1 && Q.king(S) === (S === 'w' ? sq('g1') : sq('g8')) && !kingZone(Q.king(S)).some(s => !Q.b[s] && rel(s, S) === 1 && !P.attacked(s, T) && s !== m.from) && !Q.attacked(m.from, T)) add('luft', 30, 'Air for the king', 'The king gets a square to escape to. That helps against checkmate on the back row.', { sq: [m.from], skill: 'kingsafety' });
  }
  if (t === 'k' && phase === 'endgame' && !m.castle && !inChk) {
    const mid = s => Math.max(Math.abs(file(s) - 3.5), Math.abs(rank(s) - 3.5)), k2 = Q.king(T);
    const opp = Q.pieces('w').concat(Q.pieces('b')).every(i => 'pk'.includes(typeOf(Q.b[i]))) && ((file(x) === file(k2) && Math.abs(rank(x) - rank(k2)) === 2) || (rank(x) === rank(k2) && Math.abs(file(x) - file(k2)) === 2));
    if (opp) add('opposition', 64, 'The kings face off', `The kings stand face to face, and it is ${w.Tr} turn. Whoever has to move gives way.`, { sq: [x, k2], skill: 'pawnends' });
    else if (!Q.pieces(T).some(i => typeOf(Q.b[i]) === 'q') && (mid(x) < mid(m.from) || Q.pieces(T).some(i => typeOf(Q.b[i]) === 'p' && dist(x, i) < dist(m.from, i)))) add('kingact', 46, 'King joins the fight', 'Few pieces are left, so the king is strong now. He walks into the fight.', { sq: [x], skill: 'endgames' });
  }
  if (t === 'n' && phase !== 'opening' && rel(x, S) >= 3 && rel(x, S) <= 5 && !m.cap) {
    const f = file(x), dir = S === 'w' ? 1 : -1, foe = S === 'w' ? 'p' : 'P'; let chase = false;
    for (let r = rank(x) + dir; r >= 0 && r < 8; r += dir) for (const g of [f - 1, f + 1]) if (g >= 0 && g < 8 && Q.b[r * 8 + g] === foe) chase = true;
    if (!chase && Q.attackers(x, S).some(i => typeOf(Q.b[i]) === 'p')) add('outpost', 47, 'A home for the knight', `The knight is protected by a pawn, and no enemy pawn can ever chase it away.`, { sq: [x], skill: 'plans' });
  }
  if ('bnrq'.includes(t) && !home && !m.cap) {
    const a = P.attacks(m.from).length, b = Q.attacks(x).length;
    if (b >= a + 3) add('active', 26, `Better square for the ${NAME[t]}`, `From here ${piece(Q, x, w.Ur)} can go to many more squares than before.`, { sq: [x], skill: 'plans' });
    const k = Q.king(T), near = Q.attacks(x).filter(s => dist(s, k) <= 1).length - P.attacks(m.from).filter(s => dist(s, k) <= 1).length;
    if (near >= 2 && phase === 'middlegame') add('kingatt', 32, 'Aims at the king', `The ${NAME[t]} joins the attack: it now covers squares right next to ${w.Tr} king.`, { sq: [x, k], skill: 'attack' });
  }
  if (!F.some(f => f.k === 'centre' || f.w >= 60) && !Q.inCheck()) { // somebody steps aside, and a rook, a bishop or the queen behind can look down the whole line
    const z = Q.pieces(S).filter(i => i !== x && 'rbq'.includes(typeOf(Q.b[i])) && P.b[i] === Q.b[i]).map(i => [i, Q.attacks(i).length - P.attacks(i).length]).filter(a => a[1] >= 3).sort((a, b) => b[1] - a[1])[0], k = Q.king(T);
    if (z) { const at = Q.attacks(z[0]).some(i => dist(i, k) <= 1) && !P.attacks(z[0]).some(i => dist(i, k) <= 1); add('line', at ? 36 : 33, 'Opens a line', `That opens the way for ${piece(Q, z[0], w.Ur)}.${at ? ` It looks toward ${w.Tr} king now.` : ''}`, { sq: [z[0]], skill: 'plans' }); }
  }
  if (!F.some(f => f.w >= 24)) { const a = idea(P, m, pv, me); if (a) add('plan', 23.5, 'A plan', `The idea behind it: ${a.text}`, { sq: a.sq, ar: a.ar, skill: 'plans' }); } // nothing happens right away, but something comes next
  if (!F.some(f => f.w >= 24)) {
    const was = new Set(P.attacks(m.from)), nowOn = Q.attacks(x).filter(s => Q.b[s] && s !== m.from);
    const foe = nowOn.filter(s => colorOf(Q.b[s]) === T && typeOf(Q.b[s]) !== 'k' && !(was.has(s) && P.b[s])), mate = nowOn.filter(s => colorOf(Q.b[s]) === S && !was.has(s) && typeOf(Q.b[s]) !== 'k');
    const bits = []; if (mate.length) bits.push(`protects ${many(Q, mate.slice(0, 2), w.Ur, t)}`); if (foe.length) bits.push(`aims at ${many(Q, foe.slice(0, 2), w.Tr)}`);
    const calm = Q.hanging(S).length === 0;
    if (bits.length) add('quiet', 22, 'Useful square', `${capT(piece(Q, x, w.Ur))} ${bits.join(' and ')}.${calm ? ` Nothing of ${w.Ur === 'your' ? 'yours' : 'theirs'} is in danger.` : ''}`, { sq: [x, ...foe.slice(0, 2)] });
    else add('quiet', 20, 'Calm move', calm ? `Nothing of ${w.Ur === 'your' ? 'yours' : 'theirs'} is in danger after it.` : S === me && Q.hanging(S)[0] ? `A quiet move. ${capT(piece(Q, Q.hanging(S)[0].sq, w.Ur))} is still in danger.` : 'A quiet move.', { sq: [x] });
  }
  return F.sort((a, b) => b.w - a.w);
}
export const lower = s => (s[0] === '⟦' ? s.replace(/^(⟦[^|]*\|[^|]*\|)(.)/, (_, a, b) => a + b.toLowerCase()) : s[0].toLowerCase() + s.slice(1));

function stopHow(P, m, Q, threat, w) {
  const to = sq(threat.uci.slice(2, 4)), from = sq(threat.uci.slice(0, 2)), t = NAME[typeOf(m.piece)];
  if (m.to === from) return `This takes the attacker.`;
  if ((between(from, to) || []).includes(m.to)) return `The ${t} blocks the way.`;
  if (Q.attackers(to, P.turn).length > P.attackers(to, P.turn).length) return 'Now that square is protected once more.';
  if (typeOf(m.piece) === 'k') return 'The king steps out of the net.';
  if (typeOf(m.piece) === 'p') return 'The pawn move gives the king room or closes the line.';
  return Q.inCheck() ? 'The check comes first, so there is no time for it.' : 'This breaks it up.';
}

/** short words for one step of a line */
export function caption(step, me) {
  const { pos, m, next } = step, w = words(pos.turn, me), who = capT(piece(pos, m.from, w.Ur)), here = capT(piece(next, m.to, w.Ur));
  if (!next.moves().length) return next.inCheck() ? 'Checkmate.' : 'Stalemate, a draw.';
  const chk = next.inCheck() ? ' with check' : '';
  if (m.promo) return `${cap1(w.U)} make ${an(NAME[m.promo])}${chk}.`;
  if (m.castle) return `${cap1(w.U)} castle${chk}.`;
  if (m.cap) return `${who} takes ${m.enp ? `${w.Tr} pawn` : piece(pos, m.to, w.Tr)}${chk}.`;
  if (pos.inCheck()) return typeOf(m.piece) === 'k' ? `${here} has to move.` : `${here} blocks the check.`;
  if (chk) return `${here} gives check.`;
  const d = pos.hanging(pos.turn).find(h => h.sq === m.from); if (d) return `${here} runs away.`;
  return `${here} goes here.`;
}
/** what can be done about an attack on the piece h (from pos.hanging)? only ways that really work here. me is to move */
export function ways(pos, me, h) {
  const foe = other(me), by = h.by[0], line = between(by, h.sq) || [], out = [], mv = pos.moves(), fine = m => { const q = pos.play(m); return !q.hanging(me).some(x => x.gain >= 1 && (x.sq === h.sq || x.sq === m.to)); };
  if (mv.some(m => m.from === h.sq && !m.cap && fine(m))) out.push('run away'); if (mv.some(m => m.from !== h.sq && !m.cap && !line.includes(m.to) && pos.play(m).attackers(h.sq, me).length > pos.attackers(h.sq, me).length && fine(m))) out.push('protect it'); if (mv.some(m => m.from !== h.sq && !m.cap && line.includes(m.to) && fine(m))) out.push('put something in between'); if (h.by.length === 1 && mv.some(m => m.to === by && pos.seeMove(m) >= 0 && fine(m))) out.push(`take ${piece(pos, by, foe === me ? 'your' : 'their')}`);
  return out.length ? `You can ${out.length > 1 ? out.slice(0, -1).join(', ') + ' or ' + out[out.length - 1] : out[0]}.` : '';
}
/** the ways out of a check that exist right now */
export function checkWays(pos) {
  const me = pos.turn, k = pos.king(me), chk = pos.attackers(k, other(me)), mv = pos.moves(), out = []; if (!chk.length || !mv.length) return '';
  const good = m => pos.seeMove(m) > -.5, by = piece(pos, chk[0], 'their'), T = chk.length === 1 ? mv.filter(m => m.to === chk[0]) : [], B = mv.filter(m => m.from !== k && !m.cap), any = mv.some(m => m.from === k && m.to !== chk[0]) || B.some(good) || T.some(good), dear = T.length && !T.some(good) && any;
  if (mv.some(m => m.from === k && m.to !== chk[0])) out.push('move the king'); if (any ? B.some(good) : B.length) out.push('put something in between'); if (T.length && !dear) out.push(`take ${by}`);
  if (dear && out.length) return `You can ${out.join(' or ')}. Taking ${by} would cost you more than it brings.`;
  return out.length ? `You can ${out.length > 1 ? out.slice(0, -1).join(', ') + ' or ' + out[out.length - 1] : out[0]}.` : '';
}
/** the same words for places without a board, where no green arrow can be seen */
export const noArrow = t => String(t || '').replace(/, the green arrow(?=[.!:,])/g, '').replace('Better was the green arrow:', 'Better:').replace(/([Tt])he green arrow was/g, (_, c) => (c === 'T' ? 'Another move was' : 'another move was'));
/** a short headline for a move: "Your knight takes a pawn" */
export function headline(pos, m, me) {
  const w = words(pos.turn, me), n = NAME[typeOf(m.piece)]; if (m.castle) return `${cap1(w.U)} castle`; if (m.promo) return `${cap1(w.Ur)} pawn becomes ${an(NAME[m.promo])}`; if (m.cap) return `${cap1(w.Ur)} ${n} takes ${an(NAME[typeOf(m.cap)])}`; return `${cap1(w.Ur)} ${n} moves`;
}
/** what somebody did, in the past: "You moved your rook" */
export function did(pos, m, me, end = false) {
  const w = words(pos.turn, me), next = pos.play(m), mine = piece(end ? next : pos, end ? m.to : m.from, w.Ur); if (m.castle) return `${cap1(w.U)} castled`; if (m.cap) return `${cap1(w.U)} took ${m.enp ? `${w.Tr} pawn` : end ? `${w.Tr} ${NAME[typeOf(m.cap)]}` : piece(pos, m.to, w.Tr)} with ${mine}`; if (m.promo) return `${cap1(w.U)} turned a pawn into ${an(NAME[m.promo])}`; return `${cap1(w.U)} moved ${mine}`;
}

// ---------- judging a move ------------------------------------------------------------------------------------------

export const CLASS = {
  brilliant: { name: 'Brilliant', mark: '!!', col: '#1fbfb0' }, great: { name: 'Great', mark: '!', col: '#4f8fd6' }, tricky: { name: 'Tricky', mark: '!?', col: '#9a6be0' }, best: { name: 'Best', mark: '★', col: '#7fb74b' },
  excellent: { name: 'Excellent', mark: '✓', col: '#7fb74b' }, good: { name: 'Good', mark: '✓', col: '#77a37c' }, book: { name: 'Book', mark: 'B', col: '#b08a63' }, forced: { name: 'Forced', mark: '→', col: '#8fa5a7' },
  inaccuracy: { name: 'Inaccuracy', mark: '?!', col: '#f2b632' }, mistake: { name: 'Mistake', mark: '?', col: '#f28c38' }, miss: { name: 'Miss', mark: '×', col: '#ee6b55' }, blunder: { name: 'Blunder', mark: '??', col: '#e5342b' },
  /* only where one certain move is wanted: puzzles, lessons, openings */ decent: { name: 'Decent', mark: '~', col: '#5f9fb4' }, other: { name: 'Another move', mark: '~', col: '#7d97a3' },
};
/** the label of a move in a puzzle that is not the one she is looking for. it counts what the move itself does, not the big chance it leaves out: a decent move
 *  is called decent, and only a move that really gives something away is a mistake or a blunder. real: the coach can prove what is wrong with it. A: winning chance after it */
export function fair(p, m, after, me, { real = false, A = .5 } = {}) {
  if (!real) return A >= .4 ? 'decent' : 'inaccuracy'; const l = after && after[0], q = p.play(m); if (l && l.mate > 0) return 'blunder';
  return swing(p, l ? settle(q, l.pv).end : q, me).net <= -2.5 ? 'blunder' : 'mistake';
}

/** Did this move give up material on purpose? returns the piece type offered, or null */
export function sacrifice(P, m) {
  const S = P.turn, Q = P.play(m), T = other(S);
  if (typeOf(m.piece) === 'k' || P.inCheck()) return null;
  const got = m.cap ? V(m.cap) : 0; let best = null;
  for (const h of Q.hanging(T === Q.turn ? S : T)) {
    if (V(h.piece) < 3) continue;
    const net = h.gain - (h.sq === m.to ? got : got);
    if (net >= 1.9 && (h.sq === m.to || !P.hanging(S).some(o => o.sq === h.sq))) if (!best || V(h.piece) > V(best)) best = h.piece;
  }
  return best ? typeOf(best) : null;
}

/**
 * Judge move m played in P. before: engine lines for P (best first). after: engine lines for the position after m
 * (scores from the other side's view). book: true when the move is still opening theory. prevSwing: how much winning chance the
 * opponent's last move gave away.
 */
/** what the other side can simply take after move x, minus what x itself took */
const handed = (P, x) => { const Q = P.play(x); let g = 0; for (const r of Q.moves()) if (r.cap || r.promo) g = Math.max(g, Q.seeMove(r)); return g - (x.cap ? V(x.cap) : 0) - (x.promo ? VAL[x.promo] - 1 : 0); };
/** in a game that is won or lost anyway the winning chances do not move any more. a piece given away for nothing still is one, so nobody gets praised for it */
function simply(P, m, best, after, E, A, loss, fine) {
  const lost = E <= .1 && A <= .1, won = E >= .93 && A >= .93; if (fine || !best || !(after && after[0]) || !(lost || won) || loss > .05) return null; const l = after[0], b = P.find(best.uci); if (!b) return null;
  const cap = v => Math.max(-14, Math.min(14, v)), drop = cap(pawns(best)) - cap(-pawns(l)), blind = lost && (best.mate < 0 || l.mate > 0); if (won && l.mate < 0) return null;
  const T = other(P.turn), g = handed(P, m) - handed(P, b), put = lost && P.see(m.from, T) < .9 ? P.play(m).see(m.to, T) - (m.cap ? V(m.cap) : 0) : 0, cp = best.mate === undefined && l.mate === undefined; // put: the moved piece itself lands where it gets taken
  if (put >= 2.5 || (g >= 2.5 && (blind || drop >= .8)) || (lost && cp && drop >= 3)) return { c: 'mistake', drop }; if (put >= .9 || (g >= .9 && (blind || drop >= .8)) || (cp && drop >= (lost ? 1.5 : 3))) return { c: 'inaccuracy', drop };
  return g >= .9 || lost ? { c: 'good', drop } : null;
}
/** how to show what a bad move costs: a piece that simply gets taken says more than a deep trick, as long as it costs about as much */
export function plainReply(P, m, after) {
  const l = after && after[0]; if (!l || (l.mate > 0 && l.mate <= 3)) return l; const Q = P.play(m), r0 = Q.find(l.uci); if (!r0) return l;
  let v = Math.max(2.4, (r0.cap ? Q.seeMove(r0) : 0) + .9, swing(Q, settle(Q, l.pv || [l.uci]).end, Q.turn).net - 1.1), b = null; for (const r of Q.moves()) if (r.cap) { const g = Q.seeMove(r); if (g > v) { v = g; b = r; } }
  if (!b) return l; const k = after.find(x => x.uci === b.uci); return k ? (win(l) - win(k) <= .08 ? k : l) : win(l) >= .95 ? { cp: l.cp ?? 900, uci: b.uci, pv: [b.uci] } : l;
}

/** lv: the level of whoever moved. with it the sign follows the rules chess.com gives for its own: how many expected points a move loses for somebody of this level. without it, Honse's own way */
export function judge(P, m, before, after, opt = {}) { const o = ownWay(P, m, before, after, opt); return opt.lv ? { ...o, ...likeThem(P, m, before, after, opt), own: o.c, lv: opt.lv } : o; }
/** Excellent up to .02, Good up to .05, Inaccuracy up to .10, Mistake up to .20, then Blunder. Miss: the other side slipped and gave a winning position away, and this move did not take it */
export const WINNING = .64;
export const byLoss = x => (x <= .02 ? 'excellent' : x <= .05 ? 'good' : x <= .10 ? 'inaccuracy' : x <= .20 ? 'mistake' : 'blunder');
export const isMiss = (E, A, loss, prevEp) => prevEp >= .08 && E >= WINNING && A < WINNING && loss > .05 && loss < prevEp + .1;
function likeThem(P, m, before, after, { book = false, prevEp = 0, last = null, lv }) {
  const Q = P.play(m), best = before[0], over = !Q.moves().length, W = l => winAt(l, lv), E = W(best), same = !!best && best.uci === m.uci, listed = before.find(l => l.uci === m.uci); let A = over ? (Q.inCheck() ? 1 : .5) : after && after[0] ? 1 - W(after[0]) : listed ? W(listed) : E; if (same) A = Math.max(A, E - .008);
  const loss = Math.max(0, E - A), sec = before[1] ? W(before[1]) : null, r = c => ({ c, ep: loss }); if (P.moves().length === 1) return r('forced'); if (over && Q.inCheck()) return r(sec !== null && sec < .8 ? 'great' : 'best');
  const sac = loss <= .02 ? sacrifice(P, m) : null; if (sac && A >= .48 && (sec === null || sec < .88) && (same || loss <= .01)) return r('brilliant'); if (book && loss <= .05) return r('book');
  if (same || loss <= .003) { const easy = (last && last.to === m.to && m.cap) || (m.cap && P.seeMove(m) >= 2); return r(same && sec !== null && E - sec >= .11 && E >= .42 && !easy ? 'great' : same ? 'best' : 'excellent'); }
  if (best && best.mate > 0 && !(after && after[0] && after[0].mate < 0) && A >= .5) return r(best.mate === 1 || A < WINNING ? 'miss' : byLoss(loss)); // a checkmate in one that was not played, or a win that is gone
  const c = isMiss(E, A, loss, prevEp) ? 'miss' : byLoss(loss); return r(['good', 'inaccuracy'].includes(c) && tricky(P, m, before, after, { last, lv }) ? 'tricky' : c);
}
/**
 * Tricky: chess.com has it since December 2026 and only says "an OK move that is difficult to play against". The exact rule is not public, so this is Honse's own version of it:
 * a good move or an inaccuracy that gives a piece away or threatens something (a fork, a checkmate, a line that opens), with one good answer that is not simply taking, while the best move does nothing of that kind.
 * {k, hit}: what it threatens, or null
 */
export function tricky(P, m, before, after, { last = null, lv = 1000 } = {}) {
  const S = P.turn, Q = P.play(m), a = after && after[0], b = after && after[1]; if (!a || !b || P.inCheck() || m.promo || m.castle || (last && last.cap && last.to === m.to) || a.mate > 0) return null;
  const r = Q.find(a.uci), W = l => winAt(l, lv); if (!r || W(a) - W(b) < .13 || 1 - W(a) < .25) return null; // the second best answer has to be clearly worse
  const t = x => { const q = P.play(x), chk = q.inCheck(), it = chk ? null : idleThreat(q, S); if (it) return { k: 'mate' }; const f = fork(P, x, q, S); if (f) return { k: 'fork', hit: f }; const d = discovered(P, x, q, S); if (d) return { k: 'disc', hit: [d.s] }; const g = sacrifice(P, x); return g ? { k: 'sac', hit: g } : null; };
  const k = t(m); if (!k) return null; if (r.cap && (r.to === m.to || Q.seeMove(r) >= 1.9)) return null; // taking something for free is no riddle
  const best = before && before[0] && P.find(before[0].uci), y = best && t(best); return y && y.k === k.k ? null : k;
}
/** why a tricky move is tricky, in words */
export function trickyWhy(P, m, k, me) {
  const w = words(P.turn, me), Q = P.play(m), lead = k.k === 'mate' ? `It threatens checkmate on ${w.Ur} next move.` : k.k === 'fork' ? `${capT(piece(Q, m.to, w.Ur))} attacks ${many(Q, k.hit.slice(0, 3), w.Tr)} at the same time.` : k.k === 'disc' ? `It opens a line, and now ${piece(Q, k.hit[0], w.Tr)} is attacked.` : `${cap1(w.U)} leave ${an(NAME[k.hit])} there to be taken.`;
  const mine = P.turn === me; return { k: 'tricky', head: 'Hard to answer', lead, text: `${lead} ${mine ? 'Not the best move, but they have only one good answer.' : 'There is only one good answer.'}`, sq: k.hit && Array.isArray(k.hit) ? k.hit : [m.to], ar: Array.isArray(k.hit) ? k.hit.slice(0, 3).filter(() => k.k === 'fork').map(s => [nameOf(m.to), nameOf(s), 'orange']) : [], kinds: ['tricky'] };
}
function ownWay(P, m, before, after, { book = false, prevSwing = 0, last = null } = {}) {
  const Q = P.play(m), best = before[0], E = win(best), over = Q.moves().length === 0;
  const same = best && best.uci === m.uci, listed = before.find(l => l.uci === m.uci);
  let A = over ? (Q.inCheck() ? 1 : .5) : after && after[0] ? 1 - win(after[0]) : listed ? win(listed) : E;
  if (same) A = Math.max(A, E - .015); // same move: search noise is not a mistake
  const loss = Math.max(0, E - A), second = before[1] ? win(before[1]) : null;
  const out = { loss, before: E, after: A, best: best ? best.uci : null, isBest: same };
  const set = c => ({ ...out, c });
  if (P.moves().length === 1) return set('forced');
  if (over && Q.inCheck()) return set(second !== null && second < .8 ? 'great' : 'best');
  const sac = loss <= .02 ? sacrifice(P, m) : null;
  if (sac && A >= .5 && (second === null || second < .93 || E < .97) && (same || loss <= .01)) return set('brilliant');
  if (book && loss <= .06) return set('book');
  const given = simply(P, m, best, after, E, A, loss, same || over); if (given) return { ...out, ...given };
  const hadMate = best && best.mate > 0, keepsMate = over || (after && after[0] && after[0].mate < 0);
  if (same || loss <= .004) {
    const easy = (last && last.to === m.to && m.cap) || (m.cap && P.seeMove(m) >= 2);
    if (same && second !== null && E - second >= .18 && E >= .4 && !easy) return set('great');
    return set(same ? 'best' : 'excellent');
  }
  // what the move costs in pawns: for learning, dropping a piece matters even in a lost position
  const cap = v => Math.max(-14, Math.min(14, v)), pb = cap(pawns(best)), pa = over ? 0 : after && after[0] ? cap(-pawns(after[0])) : pb, drop = pb - pa;
  out.drop = drop;
  // a normal move that only walked past a pawn: nothing is lost and the game is still even, so it is "not the best one" and no miss
  const small = A >= .45 && !hadMate && drop < 2.3 && loss < .2 && handed(P, m) < .9;
  if (drop >= 2.3 && loss > .02 && !(hadMate && keepsMate)) {
    if (prevSwing >= .06 && E - A < prevSwing + .12 && pa > -7) return set('miss');
    if (loss <= .20) return set(drop >= 5 && A < .8 ? 'blunder' : 'mistake');
  }
  if (loss <= .02) return set('excellent');
  if (loss <= .05) return set('good');
  if (hadMate && best.mate <= 3 && !keepsMate) return set(A >= .45 ? 'miss' : 'blunder');
  if (loss <= .10 || small) return set('inaccuracy');
  if (prevSwing >= .10 && E >= .62 && A >= .38) return set('miss');
  if (loss <= .20) return set('mistake');
  if (A >= .62) return set('mistake'); // still clearly better: not the end of the world
  return set('blunder');
}

/** 0..100 from the lost winning chances of one move (Lichess' published curve) */
export const moveAccuracy = loss => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * loss * 100) - 3.1669 + 1));
export function gameAccuracy(losses) {
  if (!losses.length) return null;
  const a = losses.map(moveAccuracy), mean = a.reduce((x, y) => x + y, 0) / a.length, harm = a.length / a.reduce((x, y) => x + 1 / Math.max(y, 4), 0);
  return (mean + harm) / 2;
}

// ---------- how the game stands, in words ---------------------------------------------------------------------------
/** l: a line, c: whose line it is, me: the player */
export const standing = (l, c, me) => { if (!l || l.cp === undefined) return ''; const v = l.cp / 100 * (c === me ? 1 : -1), a = Math.abs(v), who = v > 0 ? 'you are' : 'they are'; return a < .5 ? 'the game is about even' : a < 1.3 ? `${who} a little better` : a < 3 ? `${who} clearly better` : `${who} winning`; };

// ---------- a line of moves, told step by step -----------------------------------------------------------------------
const HITS = ['mate', 'fork', 'skewer', 'disc', 'trap', 'free', 'pinnedDef', 'removeDef', 'promo'];
/**
 * why a line works: taken, taken back, and then the move that hits two things at once. only when every step is that simple, otherwise null.
 * {text, at, f}: at is the move of the line with the trick in it
 */
export function story(P, pv, me = P.turn) {
  const S = P.turn, w = words(S, me), say = []; let p = P;
  for (let i = 0; i < 4 && pv && pv[i + 2]; i += 2) {
    const m = p.find(pv[i]), Q = m && p.play(m), r = Q && Q.find(pv[i + 1]); if (!r || (m.cap && !p.b[m.to]) || m.promo) return null; const chk = Q.inCheck(), who = piece(p, m.from, w.Ur), back = !!r.cap && r.to === m.to;
    if (m.cap) say.push(`${i ? 'Then' : 'First'} ${who} takes ${piece(p, m.to, w.Tr)}${chk && !back ? ' with check' : ''}.`); else if (chk) say.push(`${i ? 'Then' : 'First'} ${who} gives check.`); else return null;
    if (back) say.push(`${capT(piece(Q, r.from, w.Tr))} takes back.`); else if (chk && typeOf(r.piece) === 'k' && !r.cap) say.push(`${cap1(w.Tr)} king moves away.`); else return null;
    p = Q.play(r); const n = p.find(pv[i + 2]); if (!n) return null; const f = facts(p, n, { pv: pv.slice(i + 2), me, last: r })[0];
    if (f && HITS.includes(f.k)) return { text: `${say.join(' ')} And then: ${f.k === 'mate' ? `${capT(piece(p, n.from, w.Ur))} gives checkmate.` : f.text}`, at: i + 2, f };
  }
  return null;
}

/** what a move is for: if the other side did nothing, what would come next that was not possible before? a fact, or null */
export function idea(P, m, pv, me = P.turn) {
  const Q = m && pv && pv[2] && P.play(m); if (!Q || Q.inCheck() || !Q.moves().length) return null; const N = Q.pass(), n = N.inCheck(other(N.turn)) ? null : N.find(pv[2]); if (!n) return null;
  const good = (p, x) => facts(p, x, { pv: [x.uci], me }).find(f => ['mate', 'pinnedDef', 'free', 'up', 'count', 'attack', 'promo'].includes(f.k)), f = good(N, n), was = f && P.find(pv[2]), b = was && good(P, was); return f && !(b && b.k === f.k) ? f : null;
}

// ---------- why was that move bad? ----------------------------------------------------------------------------------

/**
 * P: position, m: the move played, reply: engine line for the position after m, bestFacts: facts about the best move, bestSan.
 * Returns {k, head, text, sq, ar, skill, reply: uci}
 */
/** the better move by its name, for the page to say now and then: e4, knight to f3 */
const nameIt = (P, b) => (b.castle ? 'castling' : typeOf(b.piece) === 'p' ? nameOf(b.to) : `${NAME[typeOf(b.piece)]}_to_${nameOf(b.to)}`);
export function badWhy(P, m, reply, opt = {}) { const r = badWhy1(P, m, reply, opt); if (r && !CODE && opt.best && typeof r.text === 'string' && /he green arrow/.test(r.text)) r.text += `⟦@|${nameIt(P, opt.best)}|⟧`; return r; }
function badWhy1(P, m, reply, { me = P.turn, best = null, bestFacts = [], threat = null, last = null, judged = null, bpv = [], bl = null, al = null } = {}) {
  const S = P.turn, T = other(S), Q = P.play(m), w = words(S, me), t = typeOf(m.piece), bestSan = best ? P.san(best) : '';
  const mk = (k, head, text, o = {}) => ({ k, head, text, sq: [], ar: [], reply: reply ? reply.uci : null, ...o });
  if (Q.moves().length === 0 && !Q.inCheck()) return mk('stalemate', 'Stalemate!', `${cap1(w.T)} have no legal move left and are not in check, so it is a draw. ${cap1(w.U)} were winning, so always leave ${w.Tm} one move.`, { skill: 'stalemate', sq: [Q.king(T)] });
  if (!reply) return mk('worse', 'There was better', best ? 'The green arrow was stronger.' : '', {});
  const r = Q.find(reply.uci), rs = piece(Q, r.from, w.Tr), Rs = capT(rs), R = Q.play(r), arrow = [[reply.uci.slice(0, 2), reply.uci.slice(2, 4), 'red']];
  const mine = new Set(facts(P, m, { me, threat, last }).filter(f => /^(save|stop|recapture|castle|develop|centre|escape)/.test(f.k)).map(f => f.k.replace(/Move|Take|Guard|Block/, '')));
  bestFacts = bestFacts.filter(f => !mine.has(f.k.replace(/Move|Take|Guard|Block/, '')));
  const missed = bestFacts[0] && bestFacts[0].w >= 70 ? bestFacts[0] : null;
  if (R.moves().length === 0 && R.inCheck()) {
    const y = mateWhy(R, words(T, me)), had = threat && threat.mate === 1;
    return mk('allowMate', 'That allows checkmate', `${Rs} gives checkmate. ${had ? `${cap1(w.T)} were already threatening it, so it had to be stopped.` : y ? y.text : ''}`, { ar: arrow, sq: [Q.king(S)], skill: 'defence' });
  }
  const set = settle(Q, reply.pv || [reply.uci]), sw = swing(Q, set.end, T);
  const missMate = missed && ['mate', 'mateN'].includes(missed.k);
  if (missMate && (judged && judged.after > .45)) return mk('missMate', missed.k === 'mate' ? 'You missed checkmate'.replace('You', cap1(w.U)) : `${cap1(w.U)} missed a forced checkmate`, missed.k === 'mate' ? `${capT(piece(P, best.from, w.Ur))} could give checkmate right there. ${missed.text}` : `${cap1(w.U)} could force checkmate. It starts with ${piece(P, best.from, w.Ur)}${CODE ? '' : ', the green arrow'}.`, { ar: [[best.uci.slice(0, 2), best.uci.slice(2, 4), 'green']], skill: 'mates' });

  if (r.cap && (reply.mate > 0 || sw.net >= 1 || Q.seeMove(r) >= 1)) {
    const f2 = V(r.cap) < 2 && facts(Q, r, { pv: reply.pv, me, line: reply, last: m }).find(f => f.k === 'fork'), bh = R.inCheck() ? R.attackers(R.king(S), T).find(x => x !== r.to) : undefined, more = `${bh !== undefined ? ` And behind it, ${piece(R, bh, w.Tr)} gives check.` : ''}${f2 ? ` Next, ${lower(f2.text)}` : ''}`;
    const v = r.to, victim = Q.b[v] ? typeOf(Q.b[v]) : 'p', nm = NAME[victim], before = P.hanging(S).find(h => h.sq === v), free = R.attackers(v, S).length === 0, realLoss = Q.see(v, T) > 0 && Q.seeMove(r) > 0; // a plain trade is not a loss
    if (!realLoss) { /* only a trade here, the real reason comes later in the line */ } else if (v === m.to) {
      if (m.cap && V(m.cap) >= VAL[t] - .5 && sw.net - V(m.cap) < 1) { /* just a trade, look further */ } else {
        const text = m.cap ? `${cap1(w.U)} took ${an(NAME[typeOf(m.cap)])}, but now ${rs} takes ${piece(Q, v, w.Ur)}${VAL[t] > V(m.cap) + .4 ? `. ${cap1(an(nm))} is worth more than ${an(NAME[typeOf(m.cap)])}.` : f2 ? `. And then: ${f2.text}` : `, and in the end ${w.T} win more.`}` : free ? `Nothing protects ${piece(Q, v, w.Ur)} there. ${Rs} just takes it.` : Q.see(v, T) >= VAL[victim] && Q.attackers(v, S).length && Q.attackers(v, T).length > Q.attackers(v, S).length ? `${cap1(w.T)} attack ${piece(Q, v, w.Ur)} with ${withN(Q.attackers(v, T).length)}, and ${w.U} protect it with only ${withN(Q.attackers(v, S).length)}. So it falls.` : Q.see(v, T) >= VAL[victim] ? `${capT(piece(Q, v, w.Ur))} looks protected, but ${R.moves().some(z => z.to === v) ? `when everything gets traded there, ${w.T} come out ahead` : `${rs} takes it and nothing can really take back`}.` : r.promo ? `${Rs} takes the ${nm} and becomes ${an(NAME[r.promo])} in the same move. ${cap1(w.U)} can take that ${NAME[r.promo]}, but the ${nm} is gone for a pawn.` : `${Rs} takes ${piece(Q, v, w.Ur)}, and that is worth more than what ${w.U} get back.`;
        return mk('hangMoved', m.cap ? 'Bad trade' : `That square isn't safe`, text, { v: nm, sq: [v], ar: arrow, skill: m.cap ? 'trades' : 'safety' });
      }
    } else {
      if (before && before.by.includes(r.from)) return mk('ignored', `The ${nm} was under attack`, bh !== undefined ? `${Rs} takes ${piece(Q, v, w.Ur)}.${more}` : `${capT(piece(Q, v, w.Ur))} was already attacked by ${rs}. This move doesn't help it, so it gets taken.${more}`, { v: nm, sq: [v], ar: arrow, skill: 'threats' });
      if (P.attackers(v, S).includes(m.from) && !Q.attackers(v, S).includes(m.to)) return mk('leftGuard', `The ${nm} lost its guard`, `${capT(piece(Q, m.to, w.Ur))} was protecting ${piece(Q, v, w.Ur)}. Now that it moved, ${rs} takes it.${more}`, { v: nm, sq: [v, m.from], ar: arrow, skill: 'safety' });
      const g = between(r.from, v); if (g && g.includes(m.from)) return mk('openLine', 'That opened a line', `${capT(piece(Q, m.to, w.Ur))} was standing in the way. Now ${rs} takes ${piece(Q, v, w.Ur)}.${more}`, { v: nm, sq: [v, m.from], ar: arrow, skill: 'safety' });
      if (sw.net >= 1) return mk('hang', `The ${nm} falls`, `${Rs} takes ${piece(Q, v, w.Ur)}${free ? ', which nothing protects' : ''}.${more}`, { v: nm, sq: [v], ar: arrow, skill: 'safety' });
    }
  }
  const rf = facts(Q, r, { pv: reply.pv, me, line: reply, last: m })[0];
  if (rf && ['fork', 'skewer', 'disc', 'trap', 'removeDef', 'mateN', 'pin'].includes(rf.k) && (sw.net >= 1 || reply.mate > 0)) {
    const h = { fork: 'That allows a fork', skewer: 'That allows a skewer', disc: 'That allows a discovered attack', trap: `The ${rf.sq[0] !== undefined && R.b[rf.sq[0]] ? pc(R, rf.sq[0]) : 'piece'} gets trapped`, removeDef: 'They take away a guard', mateN: 'That allows a forced checkmate', pin: 'That allows a pin' }[rf.k];
    return mk('allow_' + rf.k, h, rf.k === 'mateN' ? `Whatever ${w.U} do now, ${w.T} give checkmate.` : rf.k === 'removeDef' ? `${Rs} takes a guard: ${lower(rf.text)}` : `Next, ${lower(rf.text)}`, { sq: rf.sq, ar: arrow, skill: rf.k === 'mateN' ? 'defence' : 'tacticsD', deep: rf.k === 'mateN' ? 0 : 1 });
  }
  if (reply.mate > 0) return mk('allowMateN', 'The king is in danger', `Now ${w.T} can force checkmate. It starts with ${rs}.`, { ar: arrow, sq: [Q.king(S)], skill: 'kingsafety' });
  const tale = best && bpv.length > 2 ? story(P, bpv, me) : null;
  if (tale && bpv.slice(2, 5).some((u, i) => i % 2 === 0 && u === m.uci)) { // the same move, only later: first the forcing one
    let p = P, v = -1; for (let i = 0; i < Math.min(bpv.length, tale.at + 4) && v < 0; i++) { const x = p.find(bpv[i]); if (!x) break; if (i > tale.at && i % 2 === 0 && x.cap) v = x.to; p = p.play(x); }
    const runs = v >= 0 && Q.b[v] && P.b[v] === Q.b[v] && (reply.pv || []).slice(0, 4).some((u, i) => i % 2 === 0 && u.slice(0, 2) === nameOf(v));
    return mk('order', 'Right idea, wrong order', `Right idea, but one move too early! ${runs ? `Like this, ${piece(Q, v, w.Tr)} gets away. ` : ''}${tale.text}`, { ar: [[best.uci.slice(0, 2), best.uci.slice(2, 4), 'green']], skill: tale.f.skill || 'combos' });
  }
  if (missed && missed.k === 'wins' && tale) return mk('missed', `${cap1(w.U)} missed something`, `${judged && judged.after >= .45 && judged.before >= .6 ? 'That move is not bad. ' : ''}There was something much better${CODE ? '' : ', the green arrow'}. ${tale.text}`, { ar: [[best.uci.slice(0, 2), best.uci.slice(2, 4), 'green']], sq: missed.sq, skill: missed.skill || 'combos' });
  if (missed) return mk('missed', `${cap1(w.U)} missed something`, missed.k === 'mate' ? `There was checkmate${CODE ? '' : ', the green arrow'}! ${missed.text}` : `${judged && judged.after >= .45 && judged.before >= .6 ? 'That move is not bad. ' : ''}There was something much better${CODE ? '' : ', the green arrow'}: ${lower(missed.text)}`, { ar: [[best.uci.slice(0, 2), best.uci.slice(2, 4), 'green']], sq: missed.sq, skill: missed.skill || 'combos' });
  if (sw.net >= 1) {
    const g = set.steps.findIndex((z, i) => i % 2 === 0 && swing(Q, z.next, T).net >= sw.net - .1);
    const fits = reply.cp === undefined || reply.cp / 100 >= Q.balance(T) + sw.net * .6; // the score has to say so too
    const had = m.cap ? V(m.cap) : 0; // what was taken with this move counts, too: a trade is not a loss
    if (fits && sw.net - had >= 1 && (sw.net >= 2 || (g >= 0 && g <= 2))) return mk('loses', `This loses ${things(sw.won)}`, `${had ? `${cap1(w.U)} took ${an(NAME[typeOf(m.cap)])}, but it doesn't last. ` : ''}Now ${newQueen(set.steps, sw) >= 0 ? `one of ${w.Tr} pawns can become a queen` : `${w.T} can win ${swingText(sw)}`}. It starts with ${rs}.`, { ar: arrow, skill: 'combos', deep: 1 });
  }

  // slower mistakes
  const phase = P.phase(), full = P.full;
  if (phase === 'opening' && t === 'q' && full <= 6) return mk('earlyQueen', 'The queen is out too early', `${cap1(w.T)} can chase ${w.Tm === 'you' ? 'the' : 'your'} queen while bringing out new pieces.`.replace('your queen', w.Ur + ' queen').replace('the queen', w.Ur + ' queen'), { sq: [m.to], skill: 'opening' });
  if (t === 'k' && !m.castle && /[KQkq]/.test(P.castle) && !P.inCheck() && (S === 'w' ? /[KQ]/ : /[kq]/).test(P.castle)) return mk('kingMove', 'No more castling', `The king moved, so ${w.U} can't castle any more, and he is stuck in the middle.`, { sq: [m.to], skill: 'opening' });
  if (t === 'p' && phase !== 'endgame') { const k = P.king(S); if (dist(m.from, k) <= 1 && rel(k, S) === 0 && [0, 1, 2, 5, 6, 7].includes(file(k)) && full > 4) return mk('weakKing', 'Careful with the king\'s pawns', `Pawns can't go back. This one was protecting ${w.Ur} king.`, { sq: [m.to, k], skill: 'kingsafety' }); }
  const bf = bestFacts.find(f => f.k !== 'earlyQ') || null, solid = bf && !['quiet', 'trade', 'plan'].includes(bf.k) && bf.w >= 26, aim = best && !(solid && bf.w >= 41) ? idea(P, best, bpv, me) : null, good = best ? [[best.uci.slice(0, 2), best.uci.slice(2, 4), 'green']] : [];
  if (aim) return mk('betterPlan', 'There was a better move', CODE ? `Better was ${piece(P, best.from, w.Ur)}. The idea behind it: ${aim.text}` : `Better was the green arrow. The idea behind it: ${aim.text}`, { ar: good, sq: aim.sq, skill: aim.skill || 'plans' });
  if (!solid && t === 'k' && best && typeOf(best.piece) === 'k' && !best.castle) return mk('betterPlan', 'There was a better move', CODE ? `Better was ${piece(P, best.from, w.Ur)} to ${nameOf(best.to)}. ${cap1(w.Ur)} king is safer there.` : `Better was the green arrow: ${w.Ur} king is safer there.`, { ar: good, sq: [best.to], skill: 'kingsafety' });
  if (!solid && bf && bf.k === 'check') return mk('betterPlan', 'There was a better move', CODE ? `Better was ${piece(P, best.from, w.Ur)}. ${bf.text}` : `Better was the green arrow: ${lower(bf.text)}`, { ar: good, sq: bf.sq, skill: 'plans' });
  if (solid) return mk('betterPlan', 'There was a better move', CODE ? `Better was ${piece(P, best.from, w.Ur)}. ${bf.text}` : `Better was the green arrow: ${lower(bf.text).replace(/\. Now it is protected\.$/, ', and that move protects it.')}`, { ar: good, sq: bf.sq, skill: bf.skill || 'plans' });
  const s0 = standing(bl, S, me), s1 = standing(al, T, me), now = !s0 || !s1 ? '' : s0 === s1 ? ` ${cap1(s1.replace(/ (is|are) /, ' $1 still '))}.` : ` With it ${s0}, and now ${s1}.`; // when there is no nicer reason: what it changed
  if (rf && /^save(Guard|Move|Block)$/.test(rf.k)) return mk('worse', 'There was better', `${cap1(w.T)} just ${rf.k === 'saveMove' ? 'move away' : 'protect it'}, and nothing is won. The green arrow was stronger.${now}`, { ar: good, skill: 'plans' });
  if (rf && rf.w >= 30 && /^(attack|threatens|pin|mateThreat|free|up|count|wins|passed|promo|kingatt|seventh|tradeUp|disc|fork|skewer|trap|removeDef|pinnedDef|enp)$/.test(rf.k)) return mk('worse', `${cap1(w.T)} get a good answer`, `Now ${w.T} have a good answer: ${lower(rf.text)}`, { ar: arrow, sq: rf.sq, skill: 'plans' });
  return mk('worse', 'There was better', `${judged && (judged.loss >= .1 || ['mistake', 'miss', 'blunder'].includes(judged.c)) ? 'The green arrow was clearly stronger here' : 'Not terrible, but the green arrow was a bit stronger'}${bf && (bf.head === 'Useful square' || bf.k === 'trade') ? `: ${lower(bf.text.split('. ')[0]).replace(/\.$/, '')}` : ''}.${now}`, { ar: good, skill: 'plans' });
}

// ---------- the honest part ------------------------------------------------------------------------------------------
/** something falls a few moves later, even though the move was fine as such (mostly in games that are decided). then nobody says that all is well */
export const costly = (P, m, after) => { const a = after && after[0]; return !!a && swing(P, settle(P, [m.uci, ...a.pv]).end, P.turn).net <= -1.9; };
/**
 * a move that was judged as fine, because the game is decided anyway, or because it made no difference any more. nobody gets praised for giving something away,
 * and what can't be saved any more is called that. before, after: engine lines. gives back {honest, head, text, …}, {gone, text} or nothing
 */
export function honest(P, m, before, after) {
  const S = P.turn, b = before && before[0], a = after && after[0]; if (!b || !a || b.cp === undefined || a.cp === undefined) return null;
  const Q = P.play(m), r = Q.find(a.uci); if (!r || !r.cap) return null; const gain = Q.seeMove(r), v = r.to; if (gain < 1.9 || !Q.b[v]) return null;
  if (v === m.to && m.cap && VAL[typeOf(m.cap)] >= gain - .5) return null; const less = b.cp + a.cp, it = piece(Q, v, 'your'), by = piece(Q, r.from, 'their');
  const net = l => swing(P, settle(P, l).end, S).net, lost = Math.abs(b.cp) >= 600 && b.cp * a.cp < 0 && net(b.pv) - net([m.uci, ...a.pv]) >= 1.9; // far behind or far ahead the score hardly moves any more. then the pieces count
  if (less >= 150 || lost) { const t = `${m.cap ? `You took ${an(NAME[typeOf(m.cap)])}, but look: ` : ''}${capT(by)} can take ${it}.`; return { honest: 1, k: 'gives', head: 'Careful!', lead: t, text: `${t} ${a.cp > 0 ? 'The game was hard to save already. Still, ask every time' : 'You are far ahead, so it does not hurt much. Still, ask every time'}: can anything take it here?`, sq: [v], ar: [[nameOf(r.from), nameOf(v), 'red']], skill: v === m.to ? 'safety' : 'threats', kinds: [] }; }
  if (v !== m.to && less < 100 && P.hanging(S).some(h => h.sq === v && h.gain >= 1.9)) { if (net(b.pv) <= -1.5 && net([m.uci, ...a.pv]) <= -1.5) return { gone: 1, text: `${capT(it)} can't be saved any more.` }; }
  return null;
}

// ---------- words for the score ---------------------------------------------------------------------------------------
/** l: line from the side to move; S: that side; me: student */
export function scoreText(l, S, me) {
  if (!l) return ''; const s = S === me ? 1 : -1;
  if (l.mate !== undefined) { const a = l.mate * s > 0; return a ? 'You have a forced checkmate' : 'They have a forced checkmate'; }
  const v = l.cp / 100 * s, a = Math.abs(v), who = v > 0 ? 'You are' : 'They are';
  return a < .5 ? 'About equal' : a < 1.3 ? `${who} a little better` : a < 3 ? `${who} clearly better` : a < 6 ? `${who} winning` : `${who} completely winning`;
}
/** number for the bar, from White's side */
export const scoreShort = (l, turn) => { if (!l) return '0.0'; const s = turn === 'w' ? 1 : -1; return l.mate !== undefined ? (l.mate * s > 0 ? '' : '-') + 'M' + Math.abs(l.mate) : (l.cp * s / 100 > 0 ? '+' : '') + (l.cp * s / 100).toFixed(1); };

/** Put facts into one coach message: headline + one or two sentences */
export function sayFacts(F, n = 2) {
  if (!F.length) return null;
  const top = F[0], more = F.slice(1).filter(f => f.w >= 30 && f.head !== top.head && !/^mate(N)?$/.test(top.k)).slice(0, n - 1);
  return { head: top.head, lead: top.text, text: [top.text, ...more.map(f => (f.w >= 60 && f.k !== 'wins' ? `${f.head}: ${lower(f.text)}` : f.text))].join(' '), sq: top.sq, ar: top.ar, skill: top.skill, kinds: [top.k, ...more.map(f => f.k)] };
}
