// Two people on one screen as a team against the computer. They take turns, or one says which piece and the other one moves it.
import { $, esc, icon, sheet } from './ui.js';
import { typeOf } from './chess.js';
import { pieceImg } from './board.js';
import { moveAccuracy } from './coach.js';
import { badge } from './stage.js';
import { play as snd } from './sound.js';
import { state } from './store.js';

const WORD = { p: 'pawn', n: 'knight', b: 'bishop', r: 'rook', q: 'queen', k: 'king' };
/** whose move is it? 0 or 1. counted from the moves on the board, so taking back always fits */
export const now = g => Math.floor((g.nodes.length - 1 - g.base) / 2) % 2;
export const names = g => [g.duo.a || 'Player 1', g.duo.b || 'Player 2'];
/** the names under the board, the one who has to do something stands out */
export const strip = g => { const N = names(g), mine = g.cur.pos.turn === g.me && !g.over, i = now(g), hand = g.duo.how === 'brain' && g.call ? 1 - i : i; return `<span class="nm duo">${N.map((n, k) => `<b class="${mine && k === hand ? 'on' : ''}">${esc(n)}</b>`).join('<i>+</i>')}</span>`; };
/** the turn begins: the name in the header, and with "one says, one moves" the question which piece */
export function turn(g) {
  const N = names(g), i = now(g); g.call = null; if (g.duo.how !== 'brain') { g.head(`${N[i]} moves`); return; }
  const P = g.cur.pos, T = [...new Set(P.moves().map(m => typeOf(m.piece)))], ord = 'pnbrqk'; g.head(`${N[i]}, which piece?`); g.b.enable(null); g.st.root.classList.add('calls');
  const pick = t => { g.call = t; g.st.root.classList.remove('calls'); snd('select'); g.st.controls(''); g.head(`${N[1 - i]} moves the ${WORD[t]}`); g.b.marks({ arrows: [], lit: P.moves().filter(m => typeOf(m.piece) === t).map(m => m.from).filter((s, k, L) => L.indexOf(s) === k).map(s => [s, 'teal']) }); g.b.enable(g.me); g.strips(); };
  const map = {}; g.st.controls(`<div class="call">${ord.split('').filter(t => T.includes(t)).map(t => { map['call' + t] = () => pick(t); return `<button data-do="call${t}" aria-label="${WORD[t]}">${pieceImg(g.me === 'w' ? t.toUpperCase() : t, 'mp')}</button>`; }).join('')}</div>`, map);
}
/** is this the piece that was called? */
export const allowed = (g, m) => g.duo.how !== 'brain' || !g.call || typeOf(m.piece) === g.call;
export const wrong = g => `${names(g)[now(g)]} said: the ${WORD[g.call]}!`;
/** after the match: who did what */
export function whoDid(g, my) {
  const N = names(g), R = N.map((n, k) => { const L = my.filter((_, i) => i % 2 === (g.duo.how === 'brain' ? 1 - k : k)).map(x => x.s), c = {}; L.forEach(s => { c[s.c] = (c[s.c] || 0) + 1; }); return { n, L, c, acc: L.length ? L.reduce((a, s) => a + moveAccuracy(s.loss || 0), 0) / L.length : 0 }; }), top = Math.abs(R[0].acc - R[1].acc) < 1.5 ? -1 : R[0].acc > R[1].acc ? 0 : 1, K = ['brilliant', 'great', 'best', 'excellent', 'inaccuracy', 'mistake', 'miss', 'blunder'];
  sheet(`<h2 class="h">Who did what?</h2><div class="who2">${R.map((r, k) => `<div class="${k === top ? 'top' : ''}">${k === top ? `<em>${icon('crown')}Player of the match</em>` : ''}<b>${esc(r.n)}</b><strong>${Math.round(r.acc)}</strong><small>accuracy</small><span>${K.filter(c => r.c[c]).map(c => `<i>${badge(c, 's')}${r.c[c]}</i>`).join('')}</span></div>`).join('')}</div>${top < 0 ? '<p class="sub">You two were equally good!</p>' : ''}${g.duo.how === 'brain' ? '<p class="note">Counted for the one who moved the piece.</p>' : ''}`);
}
export const teamNames = () => state.set.two || ['', ''];
