// Seven small things that grow out of the matches one has played: places one has been before, the way of a single piece, what an opponent
// has written down about one, a collection of checkmates, letters, the best time of the day, and who hurts the most.
import { el, esc, icon, sheet, toast } from './ui.js';
import { state, save, day } from './store.js';
import { typeOf, colorOf, other, file, rank, dist, VAL, NAME } from './chess.js';
import { matches, idOf, whoIs } from './extra.js';
import { Story } from './rewatch.js';
import { mini, pieceImg } from './board.js';
import { botById } from './bots.js';
import { mateWhy, words as wordsFor, noArrow } from './coach.js';
import { words } from './say.js';
import { victim } from './flavor.js';
import { play as snd } from './sound.js';
import { sayAs } from './voice.js';
import { babble } from './sound.js';

const when = g => g.at || (g.date || 0) * 1000, date = t => new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), plain = g => g.res !== undefined && !/^own-9/.test(g.bot || '') && !g.last, WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], num = n => WORD[n] || String(n);
const stories = (L = matches().filter(plain)) => L.map(g => { try { return new Story(g); } catch (e) { return null; } }).filter(S => S && S.n > 4);

// ---------- 1. you have been here before
let MAP = null;
function places() { const M = matches().filter(plain), k = M.length + idOf(M[M.length - 1] || {}); if (MAP && MAP.k === k) return MAP.m; const m = new Map(); for (const S of stories(M)) { if (S.g.fen) continue; for (let i = 2; i <= Math.min(20, S.n); i++) { const q = S.pos[i].key() + S.me, x = m.get(q) || { n: 0, w: 0, l: 0 }; x.n++; if (S.g.res === 'win') x.w++; else if (!/draw|agreed|stalemate|repetition|insufficient/.test(S.g.res)) x.l++; m.set(q, x); } } MAP = { k, m }; return m; }
/** how often this very position was on your board, with the same colour. '' when it was not, or only once */
export function seen9(pos, me) { if (state.set.bhr === 0) return ''; const x = places().get(pos.key() + me); return x && x.n > 1 ? `You were here ${num(x.n)} times. ${x.w ? `Won ${num(x.w)}.` : x.l === x.n ? 'Never won from here.' : 'No win yet.'}` : ''; }

// ---------- 2. the way of one piece
/** everything a piece did. P: the positions, M: the moves between them, i: now, s: where it stands */
export function wayOf(P, M, i, s) {
  if (!P[i].b[s]) return null; const p = P[i].b[s], back = [], fwd = []; let cur = s, kind = p; for (let k = i - 1; k >= 0; k--) { const m = M[k]; if (m.to === cur && P[k + 1].b[m.to] === kind) { back.unshift([k, m.from, m.to, m.cap]); cur = m.from; kind = P[k].b[m.from]; } else if (m.castle && typeOf(kind) === 'r' && rank(m.from) === rank(cur) && P[k].b[cur] !== kind) { const f = file(m.to) > 4 ? cur - file(cur) + 7 : cur - file(cur); back.unshift([k, f, cur, '']); cur = f; } }
  cur = s; let end = -1; for (let k = i; k < M.length; k++) { const m = M[k]; if (m.from === cur) { fwd.push([k, m.from, m.to, m.cap]); cur = m.to; } else if (m.to === cur || (m.enp && file(m.to) === file(cur) && rank(m.from) === rank(cur))) { end = k; break; } else if (m.castle && typeOf(p) === 'r' && colorOf(p) === colorOf(m.piece) && !P[k + 1].b[cur]) { const t = cur - file(cur) + (file(m.to) > 4 ? 5 : 3); fwd.push([k, cur, t, '']); cur = t; } }
  return { p, kind, steps: [...back, ...fwd], end, start: back.length ? back[0][1] : s, now: cur };
}
/** the same in words, and the arrows for it */
export function lifeOf(P, M, i, s, me) {
  const W = wayOf(P, M, i, s); if (!W) return null; const mine = colorOf(W.p) === me, n = W.steps.length, took = W.steps.filter(x => x[3]), nm = NAME[typeOf(W.p)], born = typeOf(W.kind) === 'p' && typeOf(W.p) !== 'p', no = k => P[k].full, far = W.steps.reduce((a, x) => a + dist(x[1], x[2]), 0);
  const L = [n ? `It moved ${n === 1 ? 'once' : n === 2 ? 'twice' : `${num(n)} times`}, ${num(far)} ${far === 1 ? 'square' : 'squares'} in all.` : 'It never moved.', born ? 'It started as a pawn.' : '', took.length ? `It took ${took.length < 4 ? took.map(x => `a ${NAME[typeOf(x[3])]}`).join(' and ') : `${num(took.length)} pieces`}.` : n ? 'It took nobody.' : '', W.end >= 0 ? `On move ${no(W.end)} it was taken by a ${NAME[typeOf(M[W.end].piece)]}.` : 'It lived until the end.'].filter(Boolean);
  return { head: `The life of ${mine ? 'your' : 'their'} ${nm}`, text: L.join(' '), ar: W.steps.map(([, a, b, c]) => [a, b, c ? '#ff7f45' : mine ? '#ffc83d' : '#5fb0ff']), lit: [[W.start, '#ffffff']] };
}

// ---------- 3. what an opponent has written down
/** true sentences about how somebody plays, out of the matches against this one, or out of all of them */
export function notesOn(b) {
  const A = matches().filter(plain), O = A.filter(g => g.bot === b.id), own = O.length > 1, L = stories((own ? O : A).slice(-20)), n = L.length; if (n < 2) return null; const T = [], add = (w, t) => T.push([w, t]);
  const mv = L.map(S => S.mv.map((m, i) => [m, i, S]).filter(([, i]) => S.S[i].turn === S.me)), first = {}; L.forEach((S, k) => { if (S.me !== 'w' || S.g.fen || !mv[k][0]) return; const m = mv[k][0][0]; const w = typeOf(m.piece) === 'p' ? `the pawn ${file(m.to) === 4 ? 'in front of the king' : file(m.to) === 3 ? 'in front of the queen' : 'on the side'}` : `a ${NAME[typeOf(m.piece)]}`; first[w] = (first[w] || 0) + 1; }); const f = Object.entries(first).sort((a, c) => c[1] - a[1])[0]; if (f && f[1] > 1) add(2 + f[1] / n, `Starts with ${f[0]}. I can prepare for that.`);
  const q = mv.filter(M => M.some(([m, i]) => typeOf(m.piece) === 'q' && i < 10)).length; if (q / n > .35) add(4 + q / n, `Brought the queen out early in ${q} of ${n} matches. I attack her and win time.`);
  const c = mv.filter(M => M.some(([m]) => m.castle)).length; if (c / n < .4) add(4.5, `Rarely castles. The king stays in the middle.`); else if (c / n > .8) add(1.5, 'Nearly always castles. Annoying.');
  const H = {}; for (const S of L) S.S.forEach(s => { if (s.turn === S.me && ['mistake', 'miss', 'blunder'].includes(s.c) && s.why && /^(hang|ignored|leftGuard|openLine)/.test(s.why.k || '')) { const v = victim(s.why); if (v) H[v] = (H[v] || 0) + 1; } }); const h = Object.entries(H).sort((a, d) => d[1] - a[1])[0]; if (h && h[1] > 1) add(5 + h[1] / n, `Look for the ${h[0]}s. I could have taken one for free ${h[1] === 2 ? 'twice' : `${num(h[1])} times`}.`);
  const t = L.filter(S => /^(timeout|time)$/.test(S.g.res)).length; if (t > 1) add(4.8, `Lost ${t} of ${n} matches on time. Ask hard questions, and wait.`); const late = L.filter(S => S.g.res === 'win' && S.n > 70).length; if (late > 1) add(3, 'Gets better the longer it takes. Finish early.');
  const br = L.reduce((a, S) => a + S.S.filter(s => s.turn === S.me && ['brilliant', 'great'].includes(s.c)).length, 0); if (br) add(3.5, `Found ${num(br)} ${br === 1 ? 'move' : 'moves'} I did not see coming. Careful.`); const w = L.filter(S => S.g.res === 'win').length; add(1, own ? `Against me: ${num(w)} won, ${num(n - w)} not.` : 'We never really played. This is what the others told me.');
  return { own, n, L: T.sort((a, d) => d[0] - a[0]).slice(0, 3).map(x => x[1]) };
}
export function notesSheet(b) { const N = notesOn(b); if (!N) return toast('There is nothing in it yet. Play a few matches.'); snd('flip'); sheet(`<div class="ntb9"><img src="img/bots/${b.pic || b.id}_neutral.webp" alt=""><div><small>${esc(b.name)}'s notebook</small><h2>About you</h2></div></div><ul class="ntl9">${N.L.map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="note">${N.own ? `Out of ${N.n} matches against ${esc(b.name)}.` : `Out of your last ${N.n} matches.`} Every line is true.</p>`, { cls: 'ntp9' }); }

// ---------- 4. the collection of checkmates
export const MATES = {
  back: ['Back row', 'The king is stuck behind his own pawns'], kiss: ['The kiss', 'Your queen right next to him, and somebody protects her'], ladder: ['The ladder', 'Two heavy pieces, one line each'], knight: ['The jump', 'A knight gives the last check'], smother: ['No air', 'A knight, and his own pieces lock him in'], pawn: ['The smallest', 'A pawn gives the last check'],
  bishop: ['From the corner', 'A bishop gives the last check'], double: ['Two at once', 'Two of your pieces give check together'], far: ['Long distance', 'From at least five squares away'], fast: ['Short evening', 'Before move twelve'], promo: ['Just arrived', 'A pawn becomes something, and it is over'], castle: ['Moving in', 'You castle, and it is checkmate'],
};
/** which ones a last move was. Q: the position after it */
export function mateKinds(m, Q, full) {
  const T = Q.turn, S = other(T), k = Q.king(T), C = Q.attackers(k, S), K = []; if (!C.length || Q.moves().length) return K; const c = C[0], t = typeOf(Q.b[c]), w = mateWhy(Q, wordsFor(S, S)); if (C.length > 1) K.push('double'); if (w && w.name === 'Back row checkmate') K.push('back'); if (w && w.name === 'Smothered checkmate') K.push('smother'); if (t === 'n') K.push('knight'); if (t === 'p') K.push('pawn'); if (t === 'b') K.push('bishop'); if (t === 'q' && dist(c, k) === 1) K.push('kiss'); if (dist(c, k) >= 5) K.push('far');
  if ('rq'.includes(t) && !K.includes('back') && (rank(c) === rank(k) || file(c) === file(k))) { const h = rank(c) === rank(k), o = Q.pieces(S).find(s => s !== c && 'rq'.includes(typeOf(Q.b[s])) && Math.abs((h ? rank(s) - rank(k) : file(s) - file(k))) === 1); if (o !== undefined) K.push('ladder'); } if (m.promo) K.push('promo'); if (m.castle) K.push('castle'); if (full < 12) K.push('fast'); return K;
}
export function mates() { const O = {}; for (const S of stories()) { if (S.g.res !== 'win' || !S.n) continue; const Q = S.pos[S.n], m = S.mv[S.n - 1]; if (S.S[S.n - 1].turn !== S.me || !Q.inCheck() || Q.moves().length) continue; for (const k of mateKinds(m, Q, S.pos[S.n - 1].full)) (O[k] = O[k] || []).push({ S, Q, m }); } return O; }
export function mateShelf() { const O = mates(), n = Object.keys(O).length; return `<section class="sec mtc9"><h2 class="hrow">Your checkmates<small>${n} of ${Object.keys(MATES).length} kinds</small></h2><div class="mtg9">${Object.entries(MATES).map(([k, [t, s]]) => { const L = O[k], x = L && L[L.length - 1]; return x ? `<button data-do="mate9" data-x="${esc(idOf(x.S.g))}"><span>${mini(x.Q.fen(), { flip: x.S.me === 'b', last: [x.m.from, x.m.to] })}${L.length > 1 ? `<em>${L.length}</em>` : ''}</span><b>${t}</b><small>${esc(whoIs(x.S.g))}, ${date(when(x.S.g))}</small></button>` : `<div><span class="no">${icon('lock')}</span><b>${t}</b><small>${s}</small></div>`; }).join('')}</div></section>`; }
export const matchById = id => matches().find(g => idOf(g) === String(id));

// ---------- 5. a letter now and then
const LET = {
  good: [(b, p, t) => `I have thought about your ${p} all night. Move ${t}. I still don't see what I should have done.`, (b, p, t) => `Move ${t}. Your ${p}. I tell everybody it was luck. We both know it was not.`], bad: [(b, p, t) => `Thank you for the ${p} on move ${t}. I have put it on my shelf. Come and get it.`, (b, p, t) => `Move ${t}, your ${p}. I waited for you to take it back. You did not, so I took it.`],
  won: [() => 'You won, and I was polite about it. I am not polite any more. Again?', () => 'I went through the match three times. In two of them I win.'], lost: [() => 'You played better than the result says. I would not write this if it was not true.', () => 'It was closer than it looks. Sit down again, before you forget how it felt.'],
};
/** today's letter, when somebody has a reason to write. one a day at most */
export function letter() {
  if (state.set.let === 0) return null; const M = (state.ml9 = state.ml9 || {}); if (M.d === day()) return M.l || null; const G = matches().filter(g => plain(g) && g.at && Date.now() - g.at < 4 * 864e5 && botById(g.bot) && !botById(g.bot).secret && !(M.had || []).includes(idOf(g))).slice(-5); M.d = day(); M.l = null; if (!G.length || (day().charCodeAt(9) + G.length) % 3 === 0) { save(); return null; }
  const g = G[G.length - 1], b = botById(g.bot); let S; try { S = new Story(g); } catch (e) { save(); return null; } const pick = L => L[(day().charCodeAt(9) + day().charCodeAt(8)) % L.length], my = S.S.map((s, i) => [s, i]).filter(([s]) => s.turn === S.me), top = my.find(([s]) => ['brilliant', 'great'].includes(s.c)), low = my.filter(([s]) => s.c === 'blunder' && s.why && victim(s.why)).sort((a, c) => (c[0].loss || 0) - (a[0].loss || 0))[0]; let t, i;
  if (top) { i = top[1]; t = pick(LET.good)(b, NAME[typeOf(S.mv[i].piece)], S.pos[i].full); } else if (low && g.res !== 'win') { i = low[1]; t = pick(LET.bad)(b, victim(low[0].why), S.pos[i].full); } else { i = S.n - 1; t = pick(g.res === 'win' ? LET.won : LET.lost)(); } M.l = { b: b.id, g: idOf(g), i, t, n: 1 }; M.had = [...(M.had || []), idOf(g)].slice(-30); save(); return M.l;
}
export function readLetter(nav, done) {
  const l = letter(), b = l && botById(l.b), g = l && matchById(l.g); if (!b || !g) return; const S = new Story(g), P = S.pos[l.i + 1], m = S.mv[l.i]; l.n = 0; save(); snd('flip'); if (done) done(); const d = sheet(`<article class="ltr9"><p class="lta9">To you</p><p class="ltx9">${esc(l.t)}</p><div class="lts9">${mini(P.fen(), { flip: S.me === 'b', last: [m.from, m.to] })}<div><b>${esc(b.name)}</b><small>${date(when(g))}</small><img src="img/bots/${b.pic || b.id}_neutral.webp" alt=""></div></div></article><div class="row"><button class="b p" data-x="re">${icon('swords')}Play ${esc(b.name)}</button><button class="b" data-x="see">${icon('film')}Look at the move</button></div>`, { cls: 'ltp9' });
  const v = sayAs(b.pic || b.id, l.t); void v; d.root.addEventListener('click', e => { const q = e.target.closest('[data-x]'); if (!q) return; d.close(); if (q.dataset.x === 're') nav('game', { bot: b.id, me: Math.random() < .5 ? 'w' : 'b', clock: null, coach: true }); else nav('review', { game: g, at: l.i }); });
}

// ---------- 6. the best time of the day, and 7. who hurts the most
const PART = [['Night', h => h < 6, 'moon'], ['Morning', h => h >= 6 && h < 12, 'sunrise'], ['Afternoon', h => h >= 12 && h < 18, 'sun'], ['Evening', h => h >= 18, 'sunset']];
export function dayCard(box) { const L = matches().filter(g => plain(g) && when(g)), R = PART.map(([t, f, ic]) => { const G = L.filter(g => f(new Date(when(g)).getHours())); return { t, ic, n: G.length, w: G.filter(g => g.res === 'win').length }; }), K = R.filter(r => r.n > 2); if (K.length < 2) { box.innerHTML = '<p class="note">Play at different times of the day, then it shows when you are at your best.</p>'; return; } const b = [...K].sort((x, y) => y.w / y.n - x.w / x.n)[0], flat = K.every(r => Math.abs(r.w / r.n - b.w / b.n) < .05); box.innerHTML = `<p class="note">${flat ? 'The time makes no difference for you.' : `You win the most in the <b>${b.t.toLowerCase()}</b>: ${b.w} of ${b.n}.`}</p><div class="wrb st2">${R.map(r => `<div><span>${r.t}</span><i><u style="width:${r.n ? Math.max(1.5, 100 * r.w / r.n) : 0}%"></u></i><b>${r.n ? `${r.w}/${r.n}` : '0'}</b></div>`).join('')}</div>`; }
export function hurtCard(box) {
  const T = {}; let n = 0; for (const S of stories()) { n++; S.mv.forEach((m, i) => { if (S.S[i].turn !== S.me && m.cap) { const t = typeOf(m.piece), x = T[t] = T[t] || { n: 0, v: 0 }; x.n++; x.v += VAL[typeOf(m.cap)]; } }); } const L = Object.entries(T).sort((a, b) => b[1].v - a[1].v); if (n < 3 || !L.length) { box.innerHTML = '<p class="note">Play a few matches first.</p>'; return; }
  const mx = L[0][1].v, [t, x] = L[0]; box.innerHTML = `<p class="note">Their <b>${NAME[t]}</b> takes the most from you: ${x.n} pieces in ${n} matches. Look at ${t === 'q' ? 'her' : 'it'} before every move.</p><div class="hrt8">${L.map(([k, y]) => `<div>${pieceImg(k)}<i><u style="width:${Math.max(2, 100 * y.v / mx)}%"></u></i><b>${y.n}</b></div>`).join('')}</div>`;
}
void el; void words; void noArrow; void babble;
