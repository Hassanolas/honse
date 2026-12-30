// Two players, one screen. The board turns around after every move, nobody gets any help, and it can go on another day.
import { $, icon, wait, sheet, esc, seg, segs, segVal } from './ui.js';
import { Stage, taken } from './stage.js';
import { Pos, START, other, result } from './chess.js';
import { spot, state, save } from './store.js';
import { pieceImg } from './board.js';
import { moment } from './moments.js';
import { confetti } from './fx.js';
import { play as snd } from './sound.js';
import { KINDS } from './variants.js';

const KEY = 'pass', fmt = s => (s < 20 ? s.toFixed(1) : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`), WHY = { stalemate: 'Stalemate: no move left, but no check.', time: 'The time is up.', resigned: 'Somebody gave up.', agreed: 'You agreed on it.' };
export function pass(host, o, nav) {
  const was = spot.get(KEY); let S = null, st = null, b = null, alive = true, tm = 0, lt = 0, over = false, fwd = [];
  if (was && o.go !== 0) return open(was.s), api(); setup(); return api();
  function api() { return { get S() { return S; }, get b() { return b; }, destroy() { alive = false; clearInterval(tm); keep(); } }; }
  function keep() { if (!S || over || S.m.length < 1) return; spot.set(KEY, { s: S, o: {}, info: { t: `${S.n.w} against ${S.n.b}`, s: `On this screen, move ${pos().full}`, fen: pos().fen(), ic: 'users', col: '#ffc94d' } }); }
  function pos() { let p = new Pos(S.f); for (const u of S.m) p = p.go(u); return p; }
  function setup() {
    const N = state.set.two || ['', '']; host.innerHTML = `<div class="page slim"><header class="pt"><span class="sy" style="background:#ffc94d">${icon('users')}</span><div><h1>Two players</h1></div></header><section class="sec"><div class="two2"><label>${pieceImg('K', 'mp')}<input type="text" id="pw" maxlength="16" placeholder="White" value="${esc(N[0])}" aria-label="Name of the white player"></label><label>${pieceImg('k', 'mp')}<input type="text" id="pb" maxlength="16" placeholder="Black" value="${esc(N[1])}" aria-label="Name of the black player"></label></div><div class="lab">Clock ${seg('pc', [['0', 'None'], ['60+0', '1 min'], ['180+2', '3 min'], ['300+3', '5 min'], ['600+0', '10 min']], '0')}</div><div class="lab">How ${seg('pk', [['', 'Normal'], ['shuffle', 'Shuffled'], ['horses', 'Horses'], ['pawns', 'Pawns'], ['queens', 'Queens']], '')}</div><div class="lab">The board ${seg('pf', [['1', 'Turns around'], ['0', 'Stays']], state.set.flip2 === 0 ? '0' : '1')}</div><button class="b p big wide" id="pgo">${icon('play')}Start</button></section></div>`; segs(host);
    $('#pgo', host).onclick = () => { const v = i => segVal($('#' + i, host)), n = { w: $('#pw', host).value.trim() || 'White', b: $('#pb', host).value.trim() || 'Black' }, c = v('pc').split('+').map(Number); state.set.two = [$('#pw', host).value.trim(), $('#pb', host).value.trim()]; state.set.flip2 = +v('pf'); save(); snd('start'); open({ n, f: v('pk') ? KINDS[v('pk')][4]('w') : START, m: [], c: c[0] ? { w: c[0], b: c[0], i: c[1] || 0 } : null }); };
  }
  function open(s) {
    S = s; over = false; st = new Stage(host, { onMove: play, cls: 'game duo2', bar: false, ask: null }); b = st.board; const p = pos(); st.menu = () => (over ? [] : [['handshake', 'Call it a draw', 'If you both agree', () => end({ over: true, win: null, why: 'agreed' })], ['flag', `${S.n[pos().turn]} gives up`, '', () => end({ over: true, win: other(pos().turn), why: 'resigned' })]]); st.turned = strips; b.turn(state.set.flip2 !== 0 && p.turn === 'b'); b.set(p, { quiet: true, anim: false, last: lastOf() }); st.say({ mood: 'happy', head: `${S.n[p.turn]} to move`, text: 'I only watch today.', instant: true }); ui(); lt = performance.now(); if (S.c) tm = setInterval(tick, 100);
  }
  const lastOf = () => { const u = S.m[S.m.length - 1]; if (!u) return null; const f = s => s.charCodeAt(0) - 97 + (+s[1] - 1) * 8; return [f(u), f(u.slice(2))]; };
  function strips() { const p = pos(), one = c => `<span class="nm"><b>${esc(S.n[c])}</b></span>${taken(p, c, new Pos(S.f))}${S.c ? `<span class="clk${p.turn === c && !over ? ' run' : ''}${S.c[c] < 20 ? ' low' : ''}" data-c="${c}">${fmt(S.c[c])}</span>` : ''}`; st.strip('top', one(b.flip ? 'w' : 'b')); st.strip('bot', one(b.flip ? 'b' : 'w')); }
  function ui() { const p = pos(); strips(); st.head({ ic: 'users', title: over ? 'The game is over' : `${S.n[p.turn]} to move`, sub: `${esc(S.n.w)} against ${esc(S.n.b)}`, col: '#ffc94d' }); let q = new Pos(S.f); st.moves(S.m.map(u => { const m = q.find(u); q = q.play(m); return { m, mine: m.piece < 'a' }; }), S.m.length - 1, 'none'); st.tools([['back', 'undo-2', 'Undo', S.m.length > 0 && !over], ['fwd', 'redo-2', 'Redo', fwd.length > 0 && !over]], { back: () => { fwd.push(S.m.pop()); again(); }, fwd: () => { S.m.push(fwd.pop()); again(); } }); b.enable(over ? null : p.turn); keep(); }
  function again() { const p = pos(); if (state.set.flip2 !== 0) b.turn(p.turn === 'b'); b.set(p, { quiet: true, last: lastOf() }); snd('rewind'); st.say({ mood: 'neutral', head: `${S.n[p.turn]} to move`, text: '', instant: true }); ui(); }
  function tick() { if (over || !S.c || !S.m.length) { lt = performance.now(); return; } const n = performance.now(), c = pos().turn; S.c[c] -= (n - lt) / 1000; lt = n; const e = $(`.clk[data-c="${c}"]`, st.root); if (e) { e.textContent = fmt(Math.max(0, S.c[c])); e.classList.toggle('low', S.c[c] < 20); } if (S.c[c] <= 0) { S.c[c] = 0; end({ over: true, win: other(c), why: 'time' }); } }
  async function play(m, how = {}) {
    if (over) return; const P = pos(), n = P.play(m); S.m.push(m.uci); fwd = []; if (S.c) S.c[P.turn] += S.c.i; let q = new Pos(S.f); const K = [q.key()]; for (const u of S.m) { q = q.go(u); K.push(q.key()); } const r = result(n, K); b.noFall = r.why === 'checkmate'; b.set(n, { move: m, dropped: how.dropped }); b.enable(null); if (r.over) return end(r); st.say({ mood: n.inCheck() ? 'shock' : 'neutral', head: n.inCheck() ? 'Check!' : `${S.n[n.turn]} to move`, text: '', instant: true }); ui(); b.enable(null); await wait(state.set.flip2 !== 0 ? 620 : 120); if (!alive || over || pos().key() !== n.key()) return; if (state.set.flip2 !== 0) { b.turn(n.turn === 'b'); strips(); } b.enable(n.turn);
  }
  async function end(r) {
    over = true; clearInterval(tm); spot.drop(KEY); b.enable(null); ui(); if (r.why === 'checkmate') { const p = pos(), k = p.king(p.turn), by = p.attackers(k, r.win)[0]; await moment(b, 'mate', { k, by, me: r.win }); } if (!alive) return; snd('win'); if (r.win) confetti(); const t = r.win ? `${S.n[r.win]} wins!` : 'A draw!'; st.say({ mood: 'hype', head: t, text: r.why === 'checkmate' ? 'Checkmate.' : WHY[r.why] || (r.why || '').replace(/^./, c => c.toUpperCase()) + '.', loud: false, instant: true });
    st.controls(`<div class="act4 two"><button class="b p" data-do="re">${icon('repeat')}Play again</button><button class="b" data-do="out">${icon('gamepad-2')}Other games</button></div>`, { re: () => { const n = { w: S.n.b, b: S.n.w }; S = null; const d = sheet(`<h2 class="h">Again?</h2><div class="row"><button class="b p" data-r="1">${icon('refresh-cw')}Swap sides</button><button class="b" data-r="0">Same sides</button><button class="b" data-r="2">Change something</button></div>`); const L = r0 => open(r0); d.root.addEventListener('click', e => { const x = e.target.closest('[data-r]'); if (!x) return; d.close(); if (x.dataset.r === '2') { spot.drop(KEY); return setup(); } L({ n: x.dataset.r === '1' ? n : { w: n.b, b: n.w }, f: START, m: [], c: null }); }); }, out: () => nav('fun') });
  }
}
