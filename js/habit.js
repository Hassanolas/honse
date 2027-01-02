// One habit per week: the mistake that costs the most, one question against it, a few puzzles for it, and after seven days the honest
// answer whether it got better. Counted in every match, here and on chess.com, always the same way.
import { $, esc, icon, sheet, toast } from './ui.js';
import { state, save, xp, day } from './store.js';
import { matches, whoIs } from './extra.js';
import { mine } from './pzdata.js';
import { play as snd } from './sound.js';

const D = 864e5, BAD = ['mistake', 'miss', 'blunder'], k9 = s => (s.why && s.why.k) || '', hard = s => BAD.includes(s.c);
/** id: [name, the question to ask, what goes wrong without it, is it this one?, puzzles out of own matches, puzzles for everybody] */
export const HABITS = {
  see: ['Look at their move first', 'After every move of theirs, ask: what does it attack now?', 'They attack something of yours, and you play somewhere else', s => hard(s) && k9(s) === 'ignored', 'threats', 'defensiveMove'],
  safe: ['Check the square', 'Before you let go of a piece, ask: can anything take it there?', 'You put a piece where it can be taken', s => hard(s) && /^(hangMoved|hang)/.test(k9(s)) && s.why.head !== 'Bad trade', 'safety', 'hangingPiece'],
  miss: ['Checks, captures, threats', 'Look at every check first, then at every capture. Only then think.', 'Something big was there, and you played past it', s => hard(s) && /^miss/.test(k9(s)), 'mates', 'mateIn1'],
  trade: ['Count before you trade', 'Who takes first, and who takes last? Count it to the end.', 'You swap, and give more than you get', s => hard(s) && (s.why || {}).head === 'Bad trade', 'trades', 'hangingPiece'],
  guard: ['Ask whom it protects', 'Before a piece leaves, ask: whom did it protect?', 'A piece leaves, and what stood behind it falls', s => hard(s) && /^(leftGuard|openLine)/.test(k9(s)), 'safety', 'capturingDefender'],
  trick: ['Watch for double attacks', 'Before your move, look where their knights and their queen can jump.', 'You allow a move that attacks two at once', s => hard(s) && /^allow_/.test(k9(s)), 'tacticsD', 'fork'],
  clock: ['Move in time', 'A simple move gets three seconds. Keep the time for the hard ones.', 'You lose matches on the clock', null, 'time', null],
};
const when = g => g.at || (g.date || 0) * 1000, real = g => !/^own-9/.test(g.bot || ''), late = g => /^(timeout|time)$/.test(g.res);
/** how often it happened in this match, and the moves */
export const slips = (k, g) => (k === 'clock' ? (late(g) ? [0] : []) : g.steps.map((s, i) => [s, i]).filter(([s]) => s.turn === g.me && HABITS[k][3](s)).map(([, i]) => i));
const rate = (k, L) => (L.length ? L.reduce((n, g) => n + slips(k, g).length, 0) / L.length : 0);
/** what costs the most in the last twenty matches: [{k, n, cost, per}], dearest first */
export function ranking() {
  const L = matches().filter(real).slice(-20); if (L.length < 3) return []; return Object.keys(HABITS).map(k => { let n = 0, cost = 0; for (const g of L) { const S = slips(k, g); n += S.length; cost += k === 'clock' ? S.length * .45 : S.reduce((a, i) => a + (g.steps[i].loss || 0), 0); } return { k, n, cost, per: n / L.length, of: L.length }; }).filter(x => x.n > 1).sort((a, b) => b.cost - a.cost);
}
export const habit = () => (state.hb9 && HABITS[state.hb9.k] ? state.hb9 : null);
export function begin(k) { const B = matches().filter(real).slice(-20); state.hb9 = { k, at: Date.now(), base: +rate(k, B).toFixed(3), of: B.length, d: {} }; save(); }
/** the week so far */
export function week(h = habit()) { const L = matches().filter(g => real(g) && when(g) > h.at), cc = L.filter(g => whoIs(g) === 'chess.com'), days = Math.floor((Date.now() - h.at) / D); return { L, cc, n: L.reduce((a, g) => a + slips(h.k, g).length, 0), per: rate(h.k, L), perCc: rate(h.k, cc), days, over: days >= 7 }; }
/** something was done for it today */
export function did9() { const h = habit(); if (!h) return; (h.d = h.d || {})[day()] = 1; save(); }

const num = x => (x === 0 ? '0' : x < .1 ? 'under 0.1' : x.toFixed(1)), times = n => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
/** before and now, as two bars. the same scale for both */
const bars = (a, b, t1, t2) => { const m = Math.max(a, b, .01), r = (v, t, c) => `<div class="hbr9 ${c}"><span>${t}</span><i><b style="width:${Math.max(2, v / m * 100).toFixed(0)}%"></b></i><em>${num(v)}</em></div>`; return `<div class="hbs9">${r(a, t1, 'hq0')}${r(b, t2, b < a ? 'hq1' : 'hq2')}</div>`; };
const dots = h => { const s = new Date(h.at); s.setHours(12, 0, 0, 0); const P = new Set(matches().filter(g => real(g) && when(g) > h.at).map(g => day(new Date(when(g))))); return `<div class="hbd9" aria-hidden="true">${Array.from({ length: 7 }, (_, i) => { const d = new Date(+s + i * D), k = day(d), on = (h.d || {})[k] || P.has(k); return `<i class="${on ? 'on' : ''}${k === day() ? ' now' : ''}"><small>${d.toLocaleDateString('en-GB', { weekday: 'narrow' })}</small></i>`; }).join('')}</div>`; };

/** the band on Home */
export function habitBand() {
  if (state.set.hab === 0) return ''; const h = habit(); if (!h) { const R = ranking(); if (!R.length) return ''; const r = R[0], H = HABITS[r.k]; return `<section class="sec hab9 hnw9"><div class="hbt9"><small>One habit for this week</small><h2>${H[0]}</h2><p>${H[2]}: ${times(r.n)} in your last ${r.of} matches. Nothing else costs you more.</p></div><div class="hbx9"><button class="b p big" data-do="hb" data-x="take:${r.k}">${icon('target')}Take it on</button><button class="b big" data-do="hb" data-x="list">Another one</button></div></section>`; }
  const H = HABITS[h.k], W = week(h); if (W.over) return `<section class="sec hab9 hnw9"><div class="hbt9"><small>The week is over</small><h2>${H[0]}</h2><p>${W.L.length ? `${W.L.length} ${W.L.length === 1 ? 'match' : 'matches'} counted. See what it did.` : 'No match this week, so there is nothing to compare.'}</p></div><div class="hbx9"><button class="b p big" data-do="hb" data-x="end">${icon('chart-line')}How did it go?</button></div></section>`;
  return `<section class="sec hab9"><div class="hbt9"><small>Your habit, day ${W.days + 1} of 7</small><h2>${H[0]}</h2><p>${H[1]}</p></div><div class="hbm9">${W.L.length ? bars(h.base, W.per, 'Before', 'This week') : `<p class="hbn9">Before: <b>${num(h.base)}</b> per match. Your next match counts.</p>`}${dots(h)}</div><div class="hbx9"><button class="b p big" data-do="hb" data-x="train">${icon(h.k === 'clock' ? 'timer' : 'puzzle')}Practise it</button><button class="b big" data-do="hb" data-x="list" aria-label="Another habit">${icon('repeat')}</button></div></section>`;
}
/** all of them, the dearest first */
function choose(done) {
  const R = ranking(), rest = Object.keys(HABITS).filter(k => !R.some(r => r.k === k)), cur = habit(), d = sheet(`<h2 class="h">Which habit?</h2><p class="sub">Sorted by what it costs you in real matches.</p><div class="hbl9">${[...R.map(r => [r.k, `${times(r.n)} in ${r.of} matches`]), ...rest.map(k => [k, 'rarely happens to you'])].map(([k, t]) => `<button data-x="${k}" aria-pressed="${!!cur && cur.k === k}"><b>${HABITS[k][0]}</b><small>${HABITS[k][2]}</small><em>${t}</em></button>`).join('')}</div>${cur ? '<button class="b wide" data-x="">No habit for now</button>' : ''}`, { cls: 'wide' });
  d.root.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; d.close(); if (b.dataset.x) { begin(b.dataset.x); snd('star'); } else { delete state.hb9; save(); } done(); });
}
/** the end of the week: what was, what is */
function result(done) {
  const h = habit(), H = HABITS[h.k], W = week(h), L = W.L.length, good = L && W.per < h.base * .8, same = L && !good && W.per <= h.base * 1.2, own = L - W.cc.length; const d = sheet(`<h2 class="h">${!L ? 'Nothing to compare' : good ? 'It got better' : same ? 'About the same' : 'Not yet'}</h2><p class="sub">${H[0]}</p>${L ? `${bars(h.base, W.per, `Before, ${h.of} matches`, `This week, ${L}`)}<p>${W.cc.length && own ? `On chess.com ${num(W.perCc)} per match, in Honse ${num(rate(h.k, W.L.filter(g => whoIs(g) !== 'chess.com')))}.` : W.cc.length ? 'All of them on chess.com.' : 'All of them in Honse. Play on chess.com too, then it counts there as well.'}${L < 4 ? ' That is only a few matches, so it can be luck.' : ''}</p>` : '<p>Play a few matches, and it starts to count.</p>'}<div class="row"><button class="b p" data-x="next">${icon('arrow-right')}Next habit</button><button class="b" data-x="again">One more week</button></div>`);
  d.root.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b) return; d.close(); (state.hb8 = state.hb8 || []).push({ k: h.k, at: h.at, a: h.base, b: +W.per.toFixed(2), n: L }); if (good) { xp(30, 'habit'); toast('A habit of yours now.'); } const k = h.k; delete state.hb9; save(); if (b.dataset.x === 'again') begin(k); done(); if (b.dataset.x === 'next') choose(done); });
}
/** the taps on the band. draw: show it again */
export function habitTap(x, nav, draw) {
  const [a, k] = x.split(':'); if (a === 'take') { begin(k); snd('star'); return draw(); } if (a === 'list') return choose(draw); if (a === 'end') return result(draw);
  if (a === 'train') { const H = HABITS[habit().k]; did9(); if (habit().k === 'clock') return nav('clock'); const n = mine(H[4], 5).length; nav('puzzle', n >= 3 ? { mode: 'mine', skill: H[4], n: Math.min(5, n) } : { mode: 'theme', theme: H[5], n: 5 }); }
}
/** before the first move of a match: the question of the week. once */
export const remind = () => { const h = habit(); return h && state.set.hab !== 0 && !week(h).over ? `This week: ${HABITS[h.k][1]}` : ''; };
/** after a match: was it kept? g: the saved match */
export function verdict9(g) {
  const h = habit(); if (!h || state.set.hab === 0 || !g || !g.steps || !real(g)) return ''; const S = slips(h.k, { ...g, me: g.me }), H = HABITS[h.k], ok = !S.length; return `<div class="ide9 hbv9${ok ? ' ok' : ''}">${icon(ok ? 'check' : 'target')}<p><b>${H[0]}:</b> ${ok ? 'kept for the whole match.' : h.k === 'clock' ? 'this one was lost on time.' : `slipped ${times(S.length)}, on move ${S.slice(0, 3).map(i => Math.floor(i / 2) + 1).join(' and ')}.`}</p></div>`;
}
void $; void esc;
