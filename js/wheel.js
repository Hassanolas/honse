// The wheel: it decides what has to happen in the next match. Twelve dares. What was done once stays marked.
import { $, el, esc, icon, clicks, wait, calm } from './ui.js';
import { state, save } from './store.js';
import { Pos } from './chess.js';
import { play as snd, wake } from './sound.js';
import { confetti } from './fx.js';
import { foe } from './guide.js';
import { against } from './fun.js';

const W = () => { const F = (state.fun = state.fun || {}); return (F.whl = F.whl || { ok: {} }); };
/** every position of a match, to look for things that are not in the moves themselves */
const walk = all => { let p = new Pos(); const o = [p]; for (const s of all) { const m = p.find(s.uci); if (!m) break; p = p.play(m); o.push(p); } return o; }, has = (p, c) => p.b.filter(x => x === c).length, my = (c, me) => (me === 'w' ? c.toUpperCase() : c);
const R = (x, ok, end, more = {}) => ({ x, ok, end, bad: 0, ...more });
/** they look like the missions in match.js: look(my moves, all moves, me) */
export const DARES = {
  dq: { t: 'She stays at home', how: 'Your queen doesn\'t move before move ten.', ic: 'chess-queen', look: m => { const i = m.findIndex(s => /^Q/.test(s.san)), late = i >= 0 && i < 9; return R(late || m.length >= 9 ? '' : `${m.length}/9`, !late && m.length >= 9, late ? `She left on move ${i + 1}.` : 'She stayed.', { open: !late && m.length < 9, done: !late && m.length >= 9, bad: late ? 1 : 0 }); } },
  dk: { t: 'The cloud', how: 'Move the pawn in front of your king first. On move two the king steps out.', ic: 'cloud', look: m => { const ok = m[1] && /^K[e][27]/.test(m[1].san); return R('', !!ok, ok ? 'Very brave. Or very lazy.' : 'Your king stayed inside.', { open: m.length < 2, done: !!ok, bad: m.length >= 2 && !ok ? 1 : 0 }); } },
  dn: { t: 'Horses first', how: 'Your first four moves are all horse moves.', ic: 'chess-knight', look: m => { const n = m.slice(0, 4).filter(s => /^N/.test(s.san)).length, c = Math.min(4, m.length), bad = n < c; return R(c < 4 && !bad ? `${n}/4` : '', n >= 4, n >= 4 ? 'Nobody else got to play.' : 'Somebody else wanted to play, too.', { open: !bad && c < 4, done: n >= 4, bad: bad ? 1 : 0 }); } },
  dl: { t: 'The long way', how: 'Castle to the side of the queen.', ic: 'castle', look: m => { const ok = m.some(s => /^O-O-O/.test(s.san)), no = m.some(s => /^O-O(?!-O)/.test(s.san)); return R('', ok, ok ? 'The long way round.' : 'Your king never went there.', { open: !ok && !no, done: ok, bad: no ? 1 : 0 }); } },
  dt: { t: 'Without her', how: 'Both queens are gone by move fifteen.', ic: 'scissors', look: (m, all) => { const P = walk(all), i = P.findIndex(p => !has(p, 'Q') && !has(p, 'q')), ok = i >= 0 && i <= 30, late = !ok && m.length >= 15; return R(ok || late ? '' : `${m.length}/15`, ok, ok ? `Both gone on move ${Math.ceil(i / 2)}.` : 'They are still here.', { open: !ok && !late, done: ok, bad: late ? 1 : 0 }); } },
  de: { t: 'Both come home', how: 'Keep both of your horses until the end. At least twenty moves.', ic: 'heart', look: (m, all, me) => { const P = walk(all), ok = has(P[P.length - 1], my('n', me)) >= 2; return R(ok ? (m.length < 20 ? `${m.length}/20` : '') : '', ok && m.length >= 20, ok ? (m.length >= 20 ? 'Both came home.' : 'Both alive, but it was a short trip.') : 'One of them stayed there.', { open: ok && m.length < 20, done: false, bad: ok ? 0 : 1 }); } },
  dc: { t: 'Knock knock', how: 'Give five checks in one match.', ic: 'bell-ring', look: m => { const n = m.filter(s => /[+#]/.test(s.san)).length; return R(n >= 5 ? '' : `${n}/5`, n >= 5, `You gave ${n} ${n === 1 ? 'check' : 'checks'}.`, { open: n < 5, done: n >= 5 }); } },
  dp: { t: 'Somebody grows up', how: 'Bring a pawn all the way to the other side.', ic: 'sprout', look: m => { const ok = m.some(s => /=/.test(s.san)); return R('', ok, ok ? 'They grow up so fast.' : 'Nobody made it.', { open: !ok, done: ok }); } },
  dm: { t: 'No mercy', how: 'End it with checkmate.', ic: 'skull', look: m => { const ok = m.length > 0 && /#/.test(m[m.length - 1].san); return R('', ok, ok ? 'That was the end of it.' : 'No checkmate.', { open: !ok, done: ok }); } },
  da: { t: 'On the edge', how: 'Your first three moves are pawns from the edge of the board.', ic: 'move-horizontal', look: m => { const c = Math.min(3, m.length), n = m.slice(0, 3).filter(s => /^[ah]\d/.test(s.san)).length, bad = n < c; return R(c < 3 && !bad ? `${n}/3` : '', n >= 3, n >= 3 ? 'The middle is overrated.' : 'You went inside.', { open: !bad && c < 3, done: n >= 3, bad: bad ? 1 : 0 }); } },
  dw: { t: 'A little walk', how: 'Your king goes to the middle of the board, and comes out of the match alive.', ic: 'footprints', look: (m, all, me) => { const P = walk(all), at = p => { const k = p.king(me), r = k >> 3; return me === 'w' ? r >= 3 : r <= 4; }, was = P.some(at), dead = all.length && /#/.test(all[all.length - 1].san) && all[all.length - 1].turn !== me; return R('', was && !dead, was ? (dead ? 'He saw a lot. Too much.' : 'Fresh air.') : 'He stayed inside.', { open: !was, done: was && !dead, bad: dead ? 1 : 0 }); } },
  df: { t: 'Give it away', how: 'Open with a gambit: as White, the pawn next to your king\'s bishop goes two steps before move four.', ic: 'gift', me: 'w', look: m => { const ok = m.slice(0, 3).some(s => /^f4/.test(s.san)); return R('', ok, ok ? 'Generous.' : 'You kept it.', { open: !ok && m.length < 3, done: ok, bad: !ok && m.length >= 3 ? 1 : 0 }); } },
};
const K = Object.keys(DARES), N = K.length, A = 360 / N;
/** a dare was done in a match */
export function dareDone(k) { const w = W(); w.ok[k] = (w.ok[k] || 0) + 1; w.won = (w.won || 0) + 1; save(); }
export const daresDone = () => Object.keys(W().ok).filter(k => DARES[k]).length;
export const DARE_N = N;

const slice = i => { const a = (i * A - 90 - A / 2) * Math.PI / 180, b = a + A * Math.PI / 180, q = t => `${(100 + 97 * Math.cos(t)).toFixed(2)} ${(100 + 97 * Math.sin(t)).toFixed(2)}`; return `<path class="c${i % 3}" d="M100 100L${q(a)}A97 97 0 0 1 ${q(b)}Z"/>`; };
export function wheel(host, o, nav) {
  let on = true, turn = 0, busy = false, k = ''; const ok = W().ok;
  host.innerHTML = `<div class="page whp9"><header class="pt"><span class="sy" style="background:var(--acc)">${icon('dices')}</span><div><h1>The wheel</h1><p class="sub">It decides what has to happen in your next match.</p></div><span class="cnt big">${icon('star')}${daresDone()}<small>/${N}</small></span></header><div class="whl9"><i class="ptr9"></i><div class="whr9"><svg viewBox="0 0 200 200" aria-hidden="true">${K.map((_, i) => slice(i)).join('')}<circle cx="100" cy="100" r="17"/></svg>${K.map((x, i) => `<span class="${ok[x] ? 'ok' : ''}" style="--a:${i * A}deg">${icon(DARES[x].ic)}</span>`).join('')}</div><button class="spn9" data-do="spin" aria-label="Spin">${icon('rotate-cw')}</button></div><div class="whc9"><p class="note">Tap the middle.</p></div></div>`;
  const R9 = $('.whr9', host), C = $('.whc9', host), card = () => { const d = DARES[k], f = foe(); C.innerHTML = `<div class="drc9"><span class="sy">${icon(d.ic)}</span><div><h2>${esc(d.t)}${ok[k] ? ` <i>${icon('star')}</i>` : ''}</h2><p>${esc(d.how)}</p></div></div><div class="row"><button class="b p big" data-do="go" data-x="${f.id}">${icon('swords')}Against ${esc(f.name)}</button><button class="b big" data-do="who">Somebody else</button></div>`; };
  const spin = async () => {
    if (busy) return; busy = true; wake(); const open = K.filter(x => !ok[x] && x !== k), L = open.length ? open : K.filter(x => x !== k); const nx = L[Math.floor(Math.random() * L.length)], i = K.indexOf(nx); C.innerHTML = '<p class="note">…</p>'; const from = turn, goal = Math.ceil(turn / 360) * 360 + 360 * 4 - i * A + (Math.random() - .5) * A * .6; turn = goal; const ms = calm() ? 500 : 3800, e = 'cubic-bezier(.12,.72,.14,1)';
    const a = R9.animate([{ transform: `rotate(${from}deg)` }, { transform: `rotate(${goal}deg)` }], { duration: ms, easing: e, fill: 'forwards' }); let last = Math.floor((from + A / 2) / A); const tick = () => { if (!on || a.playState !== 'running') return; const p = a.effect.getComputedTiming().progress || 0, d = from + (goal - from) * p, n = Math.floor((d + A / 2) / A); if (n !== last) { last = n; snd('tick'); } requestAnimationFrame(tick); }; if (!calm()) tick();
    await a.finished.catch(() => 0); if (!on) return; await wait(160); if (!on) return; k = nx; busy = false; snd('star'); card();
  };
  const go = bot => { const d = DARES[k]; nav('game', { bot, me: d.me || (Math.random() < .5 ? 'w' : 'b'), clock: null, coach: true, goal: k, dare: 1 }); };
  clicks(host, { spin, go, who: () => against('Against whom?', DARES[k].t, go) }); void el; void confetti; return { destroy() { on = false; } };
}
