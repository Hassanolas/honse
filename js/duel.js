// Puzzle duel: the same ten puzzles for two people, against the clock. The code carries the puzzles and the result, so no server is needed.
import { $, icon, clicks, wait, toast, esc, copy } from './ui.js';
import { src } from './board.js';
import { duo9 } from './pair.js';
import { heroTop } from './dio.js';
import { side as land } from './lands.js';
import { pic } from './cast.js';
import { Stage } from './stage.js';
import { Pos } from './chess.js';
import { puzzleData, asPz } from './pzdata.js';
import { state, save, xp } from './store.js';
import { roll, seedOf } from './base.js';
import { play as snd } from './sound.js';
import { confetti } from './fx.js';
import { SITE } from './build.js';

const A = 'ACDEFGHJKLMNPQRTUVWXY34679', B = A.length, LV = [450, 650, 900, 1200, 1600], NAMES = ['Easy', 'Normal', 'Tricky', 'Hard', 'Very hard'], N = 10, fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const chk = s => A[[...s].reduce((a, c, i) => a + (A.indexOf(c) + 1) * (i + 3), 0) % B];
/** the puzzles as five letters (the first one is how hard), and with a result four more */
export const newCode = lv => { const s = A[lv] + Array.from({ length: 3 }, () => A[Math.floor(Math.random() * B)]).join(''); return s + chk(s); };
export const withResult = (c, right, secs) => { let v = right * 1000 + Math.min(999, Math.round(secs)), t = ''; for (let i = 0; i < 3; i++) { t = A[v % B] + t; v = Math.floor(v / B); } return `${c}-${t}${chk(c + t)}`; };
export function readCode(x) { const t = String(x).toUpperCase().replace(/[^A-Z0-9]/g, ''), c = t.slice(0, 5), r = t.slice(5, 9); if (c.length !== 5 || [...t].some(q => !A.includes(q)) || chk(c.slice(0, 4)) !== c[4] || A.indexOf(c[0]) >= LV.length) return null; if (!r) return { c }; if (r.length !== 4 || chk(c + r.slice(0, 3)) !== r[3]) return null; const v = [...r.slice(0, 3)].reduce((a, q) => a * B + A.indexOf(q), 0); return { c, right: Math.floor(v / 1000), secs: v % 1000 }; }
function puzzles(P, c) { const st = { s: seedOf('duel' + c) }, lo = LV[A.indexOf(c[0])], out = [], used = new Set(); for (let i = 0; i < N; i++) { const at = lo - 90 + i * 38, L = P.rows.filter(r => Math.abs(r[3] - at) < 70 && r[2].split(' ').length <= 6 && !used.has(r[0])).sort((a, b) => (a[0] < b[0] ? -1 : 1)); const r = L[Math.floor(roll(st) * L.length)]; used.add(r[0]); out.push(asPz(r)); } return out; }
const better = (a, b) => (a.right !== b.right ? a.right > b.right : a.secs < b.secs);

export function duel(host, o, nav) {
  let alive = true, st = null, tm = 0; const D = (state.fun = state.fun || {}).duel = (state.fun || {}).duel || {}; const foe = o.code ? readCode(o.code) : null; home(); return { get st() { return st; }, get now() { return st && st.now; }, destroy() { alive = false; clearInterval(tm); } };
  function home() {
    const near = LV.reduce((b, v, i) => (Math.abs(v - state.puzzle) < Math.abs(LV[b] - state.puzzle) ? i : b), 0);
    const you = foe && foe.right !== undefined ? `${foe.right} of ${N} in ${fmt(foe.secs)}` : 'Your friend';
    host.innerHTML = `<div class="page mhp duel1 two9">${heroTop({ page: 'Puzzle duel', cls: 'hr9', k: foe ? 'You got a challenge' : 'The same ten for both of you', t: foe ? (foe.right === undefined ? 'Who is faster?' : `${foe.right} of ${N} in ${fmt(foe.secs)}`) : 'Ten puzzles', s: foe && foe.right !== undefined ? 'That is what your friend did. Can you do better?' : 'More right ones win. The same? Then the faster one.', act: foe ? 'take' : 'new', ic: 'swords', btn: foe ? 'Take it' : 'Start', back: land(7), side: duo9({ a: 'You', b: you, mid: '10' }) }, esc, icon)}
      ${foe ? '' : `<section class="sec"><h2>How hard?</h2><div class="lv5" id="dl">${NAMES.map((t, i) => `<button data-l="${i}" aria-pressed="${i === near}"><img src="${src('PNBRQ'[i])}" alt=""><b>${t}</b></button>`).join('')}</div></section>
      <section class="sec"><h2>How it works</h2><ol class="st5"><li><i>1</i>One try for every puzzle, and the clock is running</li><li><i>2</i>You get a code. Send it to your friend</li><li><i>3</i>More right ones win. The same? Then the faster one</li></ol></section>`}
      <section class="sec"><h2>Do you have a code?</h2><form class="row" id="dcf"><input type="text" id="dc" autocomplete="off" autocapitalize="characters" placeholder="ABCDE-1234" aria-label="Code"><button class="b">Open</button></form></section>${D.last ? `<p class="note">${icon('info')} Your last one: ${esc(D.last)}</p>` : ''}</div>`; let lvl = near; const row = $('#dl', host); if (row) row.onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; lvl = +b.dataset.l; for (const x of row.children) x.setAttribute('aria-pressed', x === b); snd('select'); }; $('#dcf', host).onsubmit = e => { e.preventDefault(); const r = readCode($('#dc', host).value); if (!r) { snd('bad'); return toast('That is not a code from here'); } nav('duel', { code: $('#dc', host).value }); }; clicks(host, { take: () => run(foe.c, foe), new: () => run(newCode(lvl), null) });
  }
  async function run(c, vs) {
    host.className = 'lock'; document.body.dataset.view = 'game';
    st = new Stage(host, { onMove: move, strips: false, bar: false, cls: 'duel', ask: null }); st.nolook = true; st.head({ ic: 'timer', title: 'Puzzle duel', sub: 'One try each.', col: '#ff8ac0', dots: [N, 0, []] }); st.say({ mood: 'hype', head: 'Ready?', text: 'One try for every puzzle. Fast is good, right is better.', instant: true }); const P = await puzzleData(); if (!alive) return; const L = puzzles(P, c), b = st.board, res = []; let k = -1, p = null, z = null, i = 0, t0 = 0, busy = false; st.menu = () => [];
    b.set(new Pos(L[0].fen), { quiet: true, anim: false }); b.turn(new Pos(L[0].fen).turn === 'w'); b.enable(null); for (const t of ['3', '2', '1']) { b.stamp(t, 'great'); snd('tick'); await wait(600); if (!alive) return; } t0 = performance.now(); const el1 = () => (performance.now() - t0) / 1000; const gh = vs && vs.right !== undefined ? vs : null; st.extra.innerHTML = `<div class="rc9"><div class="rcl"><b id="dt">0:00</b><span>${gh ? `Your friend: ${gh.right} in ${fmt(gh.secs)}` : 'One try each'}</span><b><u id="dr">0</u> right</b></div><div class="rct">${gh ? `<img class="gh" src="${pic('honse', 'cool')}" alt="">` : ''}<img class="me" src="${pic('honse', 'cool')}" alt=""><i></i></div></div>`; const go9 = (q, v) => { const e = $(q, st.root); if (e) e.style.left = `calc(${(v / N * 100).toFixed(1)}% - ${(v / N * 46).toFixed(1)}px)`; };
    /** two horses on one track: a right answer is a step. the other one runs the way the friend did */
    tm = setInterval(() => { const t = el1(), e = $('#dt', st.root); if (e) e.textContent = fmt(t); if (gh) go9('.gh', gh.right * Math.min(1, t / Math.max(1, gh.secs))); }, 200); run.go9 = () => { go9('.me', res.filter(Boolean).length); const m = $('.rc9 .me', st.root); if (m && m.animate) m.animate([{ translate: '0 0' }, { translate: '0 -11px', offset: .4 }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' }); }; next();
    async function next() {
      if (!alive) return; k++; if (k >= N) return done(); z = L[k]; i = 0; p = new Pos(z.fen); b.clear(); b.turn(p.turn === 'w'); b.set(p, { quiet: true, anim: false }); st.head({ dots: [N, k, res.map(r => (r ? 'ok' : 'no'))] }); st.say({ mood: 'think', head: `Number ${k + 1}`, text: `You have the ${p.turn === 'w' ? 'black' : 'white'} pieces.`, instant: true }); await wait(330); if (!alive) return; const m = p.find(z.moves[0]); p = p.play(m); b.set(p, { move: m }); i = 1; st.now = z.moves[1]; b.enable(p.turn);
    }
    st.go = m => move(m);
    async function mv(m, how) {
      if (busy || i % 2 !== 1) return; busy = true; const q = p.play(m), ok = m.uci === z.moves[i] || (q.inCheck() && !q.moves().length); b.enable(null); b.set(q, { move: m, dropped: how && how.dropped });
      if (!ok) { res.push(0); b.judge(m.to, 'mistake', { big: false }); snd('mistake'); const g = p.find(z.moves[i]); await wait(420); if (!alive) return; b.set(p, { quiet: true }); b.marks({ arrows: [[g.from, g.to, 'green']] }); await wait(850); busy = false; return next(); }
      p = q; i++; if (i >= z.moves.length || !q.moves().length) { res.push(1); b.judge(m.to, 'best', { big: false }); $('#dr', st.root).textContent = res.filter(Boolean).length; run.go9(); snd('star'); await wait(380); busy = false; return next(); }
      b.judge(m.to, 'best', { big: false }); await wait(300); if (!alive) return; const r = p.find(z.moves[i]); p = p.play(r); b.set(p, { move: r }); i++; st.now = z.moves[i]; b.enable(p.turn); busy = false;
    }
    run.mv = mv;
    function done() {
      clearInterval(tm); const secs = Math.min(999, Math.round(el1())), right = res.filter(Boolean).length, me = { right, secs }, code = withResult(c, right, secs), hasFoe = vs && vs.right !== undefined, win = hasFoe && better(me, vs), same = hasFoe && !win && !better(vs, me); D.last = code; D.n = (D.n || 0) + 1; if (win) D.w = (D.w || 0) + 1; xp(8, 'duel'); save(); b.enable(null); st.head({ title: 'Done!', sub: `${right} right in ${fmt(secs)}`, dots: [N, N, res.map(r => (r ? 'ok' : 'no'))] }); if (!hasFoe || win) confetti(win ? 130 : 50); snd(win || !hasFoe ? 'win' : same ? 'good' : 'lose');
      const link = SITE ? `${location.origin}${location.pathname}#duel=${code}` : '', msg = `I got ${right} of ${N} puzzles right in ${fmt(secs)}. The same ones for you: ${link || 'code ' + code}`;
      host.className = ''; document.body.dataset.view = 'duel';
      host.innerHTML = `<div class="page mhp duel1 two9">${heroTop({ page: 'Puzzle duel', cls: `hr9 ${hasFoe ? (win ? 'w1' : same ? '' : 'w2') : 'w1'}`, k: `${right} right in ${fmt(secs)}`, t: hasFoe ? (win ? 'You win!' : same ? 'Exactly the same' : 'They win this one') : right === N ? 'All of them!' : right > 6 ? 'Strong!' : right > 3 ? 'Not bad!' : 'Tough ones', s: hasFoe ? `Your friend: ${vs.right} right in ${fmt(vs.secs)}.` : 'Now it is their turn.', act: 'send', ic: 'send', btn: hasFoe ? 'Send it back' : 'Send it', back: land(3), side: duo9({ a: `You: ${right}`, b: hasFoe ? `Your friend: ${vs.right}` : 'Your friend: ?', mid: hasFoe ? (win ? `${right}:${vs.right}` : `${right}:${vs.right}`) : '' }) }, esc, icon)}<section class="sec dres">${hasFoe ? `<h1 class="sr9">${win ? 'You win!' : same ? 'Exactly the same!' : 'They win this one.'}</h1><div class="dvs"><span class="${win ? 'w' : ''}"><small>You</small><b>${right}</b>${fmt(secs)}</span><span class="${!win && !same ? 'w' : ''}"><small>Your friend</small><b>${vs.right}</b>${fmt(vs.secs)}</span></div>` : `<h1 class="sr9">Done</h1><div class="dvs"><span class="w"><small>You</small><b>${right}</b>${fmt(secs)}</span></div>`}<div class="dcode"><small>Your code</small><b>${code}</b></div><button class="b wide" data-do="again">${icon('repeat')}New duel</button><button class="b wide" data-do="out">${icon('gamepad-2')}Other games</button></section></div>`;
      clicks(host, { send: async () => { try { if (navigator.share) await navigator.share({ text: msg }); else await copy(msg, 'Copied. Paste it into your chat'); } catch (e) { if (e.name !== 'AbortError') copy(msg, 'Copied. Paste it into your chat'); } }, again: () => nav('duel'), out: () => nav('fun') });
    }
  }
  function move(m, how) { if (run.mv) run.mv(m, how); }
}
