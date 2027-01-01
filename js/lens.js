// "Look": ways to see the board instead of reading about it. One at a time, drawn right on the squares, and it stays on while the game goes on.
// Everything in here is counted on the board itself. Only "What do they want" asks the engine.
import { icon, esc } from './ui.js';
import { typeOf, colorOf, other, VAL } from './chess.js';
import { piece, capT } from './coach.js';
import { engine } from './brain.js';
import { threatOf } from './review.js';
import { words } from './say.js';
import { state } from './store.js';
import { way } from './seek.js';

const W = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], n_ = (n, a, b) => `${W[n] || n} ${n === 1 ? a : b || a + 's'}`, cap = s => s[0].toUpperCase() + s.slice(1), all = (P, c) => P.pieces(c), list = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]);
/** how one looks at the board: name, symbol, what it is good for */
export const LENS = {
  danger: ['In danger', 'triangle-alert', 'What can be taken right now'],
  rule: ['Who rules', 'grid-2x2', 'Every square: yours or theirs'],
  alone: ['All alone', 'unlink', 'Pieces that nobody protects'],
  want: ['Their wish', 'crosshair', 'What they would do next'],
  lines: ['Long lines', 'move-diagonal', 'Queens, rooks and bishops look far'],
  count: ['Count', 'calculator', 'Tap anybody: who attacks, who protects'],
  sleep: ['Who sleeps', 'moon', 'Pieces that never moved'],
  room: ['King\'s room', 'crown', 'Where the two kings can still go'],
  jumps: ['Two jumps', 'footprints', 'Where your horses get to'],
  holes: ['Weak spots', 'target', 'Squares their pawns can never guard again'],
};
const RAY = { b: [[1, 1], [1, -1], [-1, 1], [-1, -1]], r: [[1, 0], [-1, 0], [0, 1], [0, -1]] }; RAY.q = [...RAY.b, ...RAY.r];
/** the squares a slider sees in one direction: up to the first piece, and behind it up to the second */
function ray(P, s, [a, b]) { const o = [[], null, [], null]; let x = s & 7, y = s >> 3, k = 0; for (;;) { x += a; y += b; if (x < 0 || y < 0 || x > 7 || y > 7) return o; const i = y * 8 + x; if (P.b[i]) { o[k + 1] = i; k += 2; if (k > 2) return o; } else o[k].push(i); } }
/** what to draw and what to say. gives back { cls: [[square, class, extra style]], tag: [[square, html, class]], ar: [[from, to, colour]], head, text } */
export async function see(kind, P, me, { sq = -1 } = {}) {
  const th = other(me), o = { cls: [], tag: [], ar: [], head: LENS[kind][0], text: '' }, nm = (s, w) => esc(piece(P, s, w));
  if (kind === 'danger') {
    const A = P.hanging(me), B = P.hanging(th); for (const h of A) { o.cls.push([h.sq, 'l-bad']); for (const f of h.by.slice(0, 2)) o.ar.push([f, h.sq, 'red']); } for (const h of B) { o.cls.push([h.sq, 'l-gold']); o.ar.push([h.by[0], h.sq, 'green']); }
    o.text = [A.length ? `<b class="cr">Red:</b> they can win ${list(A.slice(0, 3).map(h => nm(h.sq, 'your')))}.` : 'Nobody of yours is in danger.', B.length ? `<b class="cg">Gold:</b> you can win ${list(B.slice(0, 3).map(h => nm(h.sq, 'their')))}.` : 'And you can\'t win anybody for free.'].join(' ');
  } else if (kind === 'rule') {
    let a = 0, b = 0, c = 0; for (let s = 0; s < 64; s++) { const m = P.attackers(s, me).length, t = P.attackers(s, th).length; if (!m && !t) continue; const k = m > t ? 'l-me' : t > m ? 'l-th' : 'l-eq'; if (m > t) a++; else if (t > m) b++; else c++; o.cls.push([s, k, `--n:${Math.min(3, Math.abs(m - t) || 1)}`]); }
    o.text = `<b class="ct">Teal</b> is yours: ${a} squares. <b class="cr">Red</b> is theirs: ${b}. ${c ? `On ${c} you are equal.` : ''} ${a > b + 6 ? 'You have more room. Use it!' : b > a + 6 ? 'They have more room. Bring somebody out.' : 'That is about the same.'}`;
  } else if (kind === 'alone') {
    const L = c => all(P, c).filter(s => !'k'.includes(typeOf(P.b[s])) && !P.attackers(s, c).length), A = L(me), B = L(th); for (const s of A) { o.cls.push([s, 'l-bad l-ring']); o.tag.push([s, icon('unlink'), 'r']); } for (const s of B) { o.cls.push([s, 'l-gold l-ring']); o.tag.push([s, icon('unlink'), 'g']); }
    o.text = `${A.length ? `Nobody protects ${n_(A.length, 'piece', 'pieces')} of yours.` : 'All your pieces have a friend.'} ${B.length ? `${cap(W[B.length] || String(B.length))} of theirs ${B.length === 1 ? 'stands' : 'stand'} alone. Attack two at once, and one of them falls.` : 'All of theirs have one too.'}`;
  } else if (kind === 'lines') {
    const hid = []; for (const c of [me, th]) for (const s of all(P, c)) { const t = typeOf(P.b[s]); if (!RAY[t]) continue; for (const d of RAY[t]) { const [f, a, g, b] = ray(P, s, d); for (const q of f) o.cls.push([q, c === me ? 'l-me l-thin' : 'l-th l-thin']); if (a === null || b === null) continue; const A = P.b[a], B = P.b[b]; if (colorOf(B) === c || typeOf(B) === 'p') continue; if (VAL[typeOf(B)] > VAL[t] || typeOf(B) === 'k' || !P.attackers(b, colorOf(B)).length) { hid.push([s, a, b, c, colorOf(A) === c]); } } }
    for (const [s, a, b, c, own] of hid.slice(0, 5)) { o.ar.push([s, b, c === me ? 'green' : 'red']); o.cls.push([a, own ? 'l-step' : 'l-pin']); }
    const mine = hid.filter(x => x[3] === me), his = hid.filter(x => x[3] === th); o.text = hid.length ? [mine[0] ? `Behind ${nm(mine[0][1], mine[0][4] ? 'your' : 'their')} stands ${nm(mine[0][2], 'their')}. ${mine[0][4] ? 'Move him out of the way with a threat!' : 'That one in front is stuck.'}` : '', his[0] ? `Careful: behind ${nm(his[0][1], his[0][4] ? 'their' : 'your')} stands ${nm(his[0][2], 'your')}.` : ''].filter(Boolean).join(' ') : 'Every square that queens, rooks and bishops see. Nobody hides behind somebody.';
  } else if (kind === 'sleep') {
    const H = { w: { r: [0, 7], n: [1, 6], b: [2, 5], q: [3] }, b: { r: [56, 63], n: [57, 62], b: [58, 61], q: [59] } }, L = c => Object.entries(H[c]).flatMap(([t, S]) => S.filter(s => P.b[s] && typeOf(P.b[s]) === t && colorOf(P.b[s]) === c)), A = L(me), B = L(th), few = a => a.filter(s => 'nb'.includes(typeOf(P.b[s]))).length; for (const s of A) { o.cls.push([s, 'l-me l-ring']); o.tag.push([s, icon('moon'), 'g']); } for (const s of B) { o.cls.push([s, 'l-bad l-ring']); o.tag.push([s, icon('moon'), 'r']); }
    o.text = `${A.length ? `${cap(n_(A.length, 'piece', 'pieces'))} of yours ${A.length === 1 ? 'is' : 'are'} still at home` : 'All of yours are awake'}, and ${B.length ? W[B.length] || B.length : 'none'} of theirs. ${few(A) ? 'Wake up the knights and bishops first.' : A.length ? 'Now the rooks need an open road.' : 'Well done.'}`;
  } else if (kind === 'room') {
    const R = c => { const k = P.king(c), x = k & 7, y = k >> 3, S = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if ((a || b) && x + a >= 0 && x + a < 8 && y + b >= 0 && y + b < 8) S.push((y + b) * 8 + x + a); let free = 0; for (const s of S) { const own = P.b[s] && colorOf(P.b[s]) === c, hit = P.attackers(s, other(c)).length; if (hit) o.cls.push([s, 'l-bad']); else if (!own) { free++; o.cls.push([s, 'l-me']); } } o.cls.push([k, 'l-sel']); return { free, hit: S.filter(s => P.attackers(s, other(c)).length).length }; }, a = R(me), b = R(th);
    o.text = `Your king has ${a.free ? n_(a.free, 'free square', 'free squares') : 'no free square'}, theirs has ${b.free ? W[b.free] || b.free : 'none'}. ${!b.free ? 'One safe check, and it can be over!' : !a.free ? 'Look out for checks. Make some air for him.' : 'Red squares are watched.'}`;
  } else if (kind === 'jumps') {
    const J = s => [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].map(([a, b]) => [(s & 7) + a, (s >> 3) + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < 8 && y < 8).map(([x, y]) => y * 8 + x), K = all(P, me).filter(s => typeOf(P.b[s]) === 'n'), one = new Set(), two = new Set(); for (const k of K) for (const s of J(k)) { if (P.b[s] && colorOf(P.b[s]) === me) continue; one.add(s); if (!P.b[s]) for (const t of J(s)) if (!(P.b[t] && colorOf(P.b[t]) === me)) two.add(t); }
    for (const s of two) if (!one.has(s)) o.cls.push([s, P.b[s] ? 'l-gold' : 'l-me l-thin']); for (const s of one) o.cls.push([s, P.b[s] ? 'l-gold' : 'l-me', '--n:3']); o.text = K.length ? 'Bright: one jump. Pale: two jumps. <b class="cg">Gold</b> is somebody of theirs you could reach.' : 'You have no horses left. Honse is sad about that.';
  } else if (kind === 'holes') {
    const up = th === 'w' ? 1 : -1, pw = all(P, th).filter(s => typeOf(P.b[s]) === 'p'), can = new Set(); for (const s of pw) for (let y = s >> 3; y >= 0 && y < 8; y += up) for (const a of [-1, 1]) { const x = (s & 7) + a, q = (y + up) * 8 + x; if (x >= 0 && x < 8 && y + up >= 0 && y + up < 8) can.add(q); }
    const hs = []; for (let s = 0; s < 64; s++) { const r = th === 'w' ? s >> 3 : 7 - (s >> 3); if (r < 2 || r > 4 || can.has(s)) continue; hs.push(s); o.cls.push([s, P.attackers(s, me).length ? 'l-gold' : 'l-me l-thin']); } const g = hs.filter(s => P.attackers(s, me).length).length;
    o.text = hs.length ? `No pawn of theirs can ever guard these again. ${g ? '<b class="cg">Gold</b>: you look at it already. A horse there never gets chased away by a pawn.' : 'Bring somebody closer. A horse loves squares like that.'}` : 'Their pawns can still guard everything. Nothing is weak yet.';
  } else if (kind === 'count') {
    if (sq < 0 || !P.b[sq]) { o.text = 'Tap any piece on the board. Then you see everybody who attacks it, and everybody who protects it.'; return o; }
    const c = colorOf(P.b[sq]), A = P.attackers(sq, other(c)), D = P.attackers(sq, c); for (const s of A) { o.ar.push([s, sq, 'red']); o.cls.push([s, 'l-bad']); } for (const s of D) { o.ar.push([s, sq, 'blue']); o.cls.push([s, 'l-me']); } o.cls.push([sq, 'l-sel']); o.tag.push([sq, `<b>${A.length}</b>:<b>${D.length}</b>`, 'n']);
    const win = typeOf(P.b[sq]) !== 'k' && A.length ? P.see(sq, other(c)) : 0, who = c === me ? 'your' : 'their'; o.head = esc(capT(piece(P, sq, who))); o.text = `<b class="cr">${A.length ? cap(n_(A.length, 'attacks it', 'attack it')) : 'Nobody attacks it'}</b>, <b class="ct">${D.length ? n_(D.length, 'protects it', 'protect it') : 'nobody protects it'}</b>. ${!A.length ? '' : win >= .9 ? (c === me ? 'They can win something here!' : 'You can win something here!') : 'Whoever takes first gets nothing out of it.'}`;
  } else {
    const t = await threatOf(P, engine(), { me, prio: 6, tag: 'game' }).catch(() => null); if (!t) { o.text = P.inCheck() ? 'You are in check. That is what they want.' : 'Nothing special right now. They only move their pieces.'; return o; } const at = i => (t.uci.charCodeAt(i) - 97) + (t.uci.charCodeAt(i + 1) - 49) * 8, from = at(0), to = at(2); if (from >= 0) { o.ar.push([from, to, 'red']); o.cls.push([to, 'l-bad']); } o.text = `If it was their turn now, they would play this. ${t.fact && t.fact.text ? esc(t.fact.text) : ''}`;
  }
  return o;
}
// ---------- what stays on the board by itself, without a word. each one can be switched on and off alone
export const EYES = { vsq: ['Which squares are safe', 'Tap a piece. Red: you lose it there. Gold: you win something'], vat: ['What their last move attacks', 'Red arrows, until you move'], vhg: ['My pieces in danger', 'A red frame around them'] };
const BY = { quiet: { vsq: 1, vat: 1 }, think: {}, all: { vsq: 1, vat: 1, vhg: 1 }, none: {} };
/** is it on? by hand, or because it belongs to the way somebody learns */
export const eyeOn = k => (state.set[k] !== undefined && state.set[k] !== null ? !!state.set[k] : !!(BY[way()] || {})[k]);
/** one square for one move: does the piece survive there, or does it win something? a mate is never given away */
export function safeDot(P, m) { const me = P.turn, v = m.cap ? VAL[typeOf(m.cap)] : 0, t = typeOf(m.piece); if (t === 'k') return v ? ' dsw' : ''; const Q = P.play(m); if (!Q.moves().length) return ''; const A = Q.attackers(m.to, other(me)), lose = A.length ? Math.max(0, Q.see(m.to, other(me))) : 0, n = v - lose; return n <= -.9 ? ' dsb' : n >= .9 ? ' dsw' : ''; }
/** the quiet marks for a position where it is my move */
export function watch(P, me, last) { const o = { cls: [], ar: [] }; if (P.turn !== me) return o; const th = other(me), H = P.hanging(me); if (eyeOn('vhg')) for (const h of H) o.cls.push([h.sq, 'l-bad l-ring']); if (eyeOn('vat') && last && P.b[last[1]] && colorOf(P.b[last[1]]) === th) { const a = last[1], va = VAL[typeOf(P.b[a])]; for (const s of all(P, me)) if (P.attackers(s, th).includes(a) && (typeOf(P.b[s]) === 'k' || VAL[typeOf(P.b[s])] > va || H.some(h => h.sq === s) || (!P.attackers(s, me).length))) o.ar.push([a, s, '#ff5a4e']); } return o; }
/** the strip with the ways, shown in her box. now: the one that is on */
export const bar = now => `<div class="lnb" role="group" aria-label="Ways to look at the board">${Object.entries(LENS).map(([k, [t, i, s]]) => `<button data-do="lens" data-x="${k}" aria-pressed="${now === k}" title="${s}">${icon(i)}<span>${t}</span></button>`).join('')}</div>`;
void capT;
