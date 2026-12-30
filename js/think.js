// Think first: before the player moves, Miku asks what the last move attacks, and they answer with a tap on the board.
// She asks when there is something to see, now and then when there is nothing (so the question itself is no hint), and less often for somebody who sees it anyway.
import { state, save } from './store.js';
import { helps } from './seek.js';
import { VAL, typeOf } from './chess.js';
import { piece, capT } from './coach.js';
import { beat } from './miku.js';
import { icon, esc, pick } from './ui.js';
import { burst } from './fx.js';
import { play as snd } from './sound.js';

export const on = () => helps() === 'think';
const M = () => state.think || (state.think = { ok: 0, n: 0, h: [] });
/** how many of the last answers were right: 0 to 1, or null when it is too early to say */
export const eye = () => { const h = M().h; return h.length < 5 ? null : h.reduce((a, b) => a + b, 0) / h.length; };
export const RIGHT = ['You saw it!', 'Good eyes!', 'Exactly!'], TEXT = { q: 'What does it attack?', tap: 'Tap your piece. Or press "Nothing".', first: 'Something new: before you move, tap your piece that is in danger. Or press "Nothing".', none: 'Right, nothing!', no: 'Not that one!', look: 'Look at the piece that just moved. What can it take next?', yes: 'It does attack something!', safe: 'That one is safe!', noth: 'This time it attacks nothing you could lose.', here: 'Look here!', this: 'This is what it attacks.', old: 'That one is in danger too! But what does their last move attack?' };

/** is it worth a question? null, or the squares a right answer can be. none of them: it attacks nothing */
export function question(g, prev, n) {
  if (!on() || !g.coach || g.clk || g.cfg.rule || g.helping || n.pos.inCheck() || n.pos.moves().length < 2) return null; const me = g.me, t = n.m.to, H = n.pos.hanging(me).filter(h => h.gain >= .9), was = new Set(prev.pos.hanging(me).filter(h => h.gain >= .9).map(h => h.sq)), q = g.tq = g.tq || { n: 0, ok: 0, last: -9, row: 0 }, ply = g.nodes.length, e = eye();
  if (n.m.cap && n.pos.attackers(t, me).length) return null; // then the question is another one: can you take back?
  const fresh = H.filter(h => !was.has(h.sq)); if (q.n >= 10 || ply - q.last < 2) return null;
  if (fresh.length) { const big = Math.max(...fresh.map(h => VAL[typeOf(h.piece)])), sly = !fresh.some(h => h.by.includes(t)), easy = q.row >= 3 || (e !== null && e >= .9); return easy && !sly && Math.random() < (big >= 3 ? .35 : .65) ? null : fresh.map(h => h.sq); }
  return !H.length && ply > 5 && ply - q.last >= 6 && Math.random() < .2 ? [] : null;
}
/** the question. resolves true or false (seen at once or not), or null when the player did something else */
export function ask(g, n, T) {
  const st = g.st, b = st.board, Q = n.pos, m = M(), q = g.tq, first = !m.n, held = st.onTap; let tries = 0, over = false; q.n++; q.last = g.nodes.length;
  return new Promise(done => {
    const end = async (ok, quiet) => { if (over) return; over = true; g.asking = null; st.onTap = held; st.controls(''); st.root.classList.remove('asks'); if (!quiet) { m.n++; m.ok += ok ? 1 : 0; m.h.push(ok ? 1 : 0); if (m.h.length > 20) m.h.shift(); q.ok += ok ? 1 : 0; q.row = ok ? q.row + 1 : 0; save(); await beat(ok ? 850 : 2100); } done(quiet ? null : ok); };
    const arrows = () => b.marks({ arrows: T.flatMap(s => { const by = Q.hanging(g.me).find(h => h.sq === s); return by ? [[by.by.includes(n.m.to) ? n.m.to : by.by[0], s, 'red']] : []; }), lit: T.map(s => [s, 'teal']) });
    const show = (head, text) => { if (T.length) arrows(); st.say({ mood: 'point', head, text, loud: true, instant: true }); end(false); }, miss = (head, text) => { snd('mistake'); if (++tries > 1) return show(TEXT.here, TEXT.this); st.say({ mood: 'sus', head, text, loud: true, instant: true }); buttons(); };
    const right = s => { snd('good'); if (s !== undefined) { const [x, y, w] = b.center(s); burst(x, y, ['#58c26b', '#fff'], 14, { z: w / 8 }); arrows(); } st.say({ mood: 'happy', head: s === undefined ? TEXT.none : pick(RIGHT), text: '', loud: true, instant: true }); end(!tries); };
    const buttons = () => st.controls(`<button class="b g2" data-do="tn">Nothing</button><button class="b g2" data-do="ts">${icon('eye')}Show me</button>`, { tn: () => (T.length ? miss(TEXT.yes, TEXT.look) : right()), ts: () => (T.length ? show(TEXT.here, TEXT.this) : show(TEXT.none, TEXT.noth)) });
    g.asking = () => end(false, true); st.root.classList.add('asks'); b.enable(null); b.marks({ arrows: [[n.m.from, n.m.to, 'orange']], lit: [] }); g.head('Think first'); st.say({ mood: 'think', hon: 'think', head: TEXT.q, text: first ? TEXT.first : TEXT.tap, loud: true, brief: true }); buttons();
    st.onTap = s => { if (over) return false; const p = Q.b[s]; if (!p || (p === p.toUpperCase()) !== (g.me === 'w')) return true; if (T.includes(s)) right(s); else if (!T.length) { snd('mistake'); show(TEXT.safe, TEXT.noth); } else if (Q.hanging(g.me).some(h => h.sq === s && h.gain >= .9)) st.say({ mood: 'happy', head: `${esc(capT(piece(Q, s, 'your')))}?`, text: TEXT.old, instant: true }); else { b.root.animate([0, -5, 5, -3, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 280 }); miss(TEXT.no, TEXT.look); } return true; };
  });
}
/** for the end of a game */
export const result = g => (g.tq && g.tq.n > 1 ? [g.tq.ok, g.tq.n] : null);
