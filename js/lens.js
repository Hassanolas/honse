// "Look": ways to see the board instead of reading about it. One at a time, drawn right on the squares, and it stays on while the game goes on.
// Everything in here is counted on the board itself. Only "What do they want" asks the engine.
import { icon, esc } from './ui.js';
import { typeOf, colorOf, other, VAL } from './chess.js';
import { piece, capT } from './coach.js';
import { engine } from './brain.js';
import { threatOf } from './review.js';
import { words } from './say.js';

const W = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], n_ = (n, a, b) => `${W[n] || n} ${n === 1 ? a : b || a + 's'}`, cap = s => s[0].toUpperCase() + s.slice(1), all = (P, c) => P.pieces(c), list = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]);
/** how one looks at the board: name, symbol, what it is good for */
export const LENS = {
  danger: ['In danger', 'triangle-alert', 'What can be taken right now'],
  rule: ['Who rules', 'grid-2x2', 'Every square: yours or theirs'],
  alone: ['All alone', 'unlink', 'Pieces that nobody protects'],
  want: ['Their wish', 'crosshair', 'What they would do next'],
  lines: ['Long lines', 'move-diagonal', 'Queens, rooks and bishops look far'],
  count: ['Count', 'calculator', 'Tap anybody: who attacks, who protects'],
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
  } else if (kind === 'count') {
    if (sq < 0 || !P.b[sq]) { o.text = 'Tap any piece on the board. Then you see everybody who attacks it, and everybody who protects it.'; return o; }
    const c = colorOf(P.b[sq]), A = P.attackers(sq, other(c)), D = P.attackers(sq, c); for (const s of A) { o.ar.push([s, sq, 'red']); o.cls.push([s, 'l-bad']); } for (const s of D) { o.ar.push([s, sq, 'blue']); o.cls.push([s, 'l-me']); } o.cls.push([sq, 'l-sel']); o.tag.push([sq, `<b>${A.length}</b>:<b>${D.length}</b>`, 'n']);
    const win = typeOf(P.b[sq]) !== 'k' && A.length ? P.see(sq, other(c)) : 0, who = c === me ? 'your' : 'their'; o.head = esc(capT(piece(P, sq, who))); o.text = `<b class="cr">${A.length ? cap(n_(A.length, 'attacks it', 'attack it')) : 'Nobody attacks it'}</b>, <b class="ct">${D.length ? n_(D.length, 'protects it', 'protect it') : 'nobody protects it'}</b>. ${!A.length ? '' : win >= .9 ? (c === me ? 'They can win something here!' : 'You can win something here!') : 'Whoever takes first gets nothing out of it.'}`;
  } else {
    const t = await threatOf(P, engine(), { me, prio: 6, tag: 'game' }).catch(() => null); if (!t) { o.text = P.inCheck() ? 'You are in check. That is what they want.' : 'Nothing special right now. They only move their pieces.'; return o; } const at = i => (t.uci.charCodeAt(i) - 97) + (t.uci.charCodeAt(i + 1) - 49) * 8, from = at(0), to = at(2); if (from >= 0) { o.ar.push([from, to, 'red']); o.cls.push([to, 'l-bad']); } o.text = `If it was their turn now, they would play this. ${t.fact && t.fact.text ? esc(t.fact.text) : ''}`;
  }
  return o;
}
/** the strip with the six ways, shown in her box. now: the one that is on */
export const bar = now => `<div class="lnb" role="group" aria-label="Ways to look at the board">${Object.entries(LENS).map(([k, [t, i, s]]) => `<button data-do="lens" data-x="${k}" aria-pressed="${now === k}" title="${s}">${icon(i)}<span>${t}</span></button>`).join('')}</div>`;
void capT;
