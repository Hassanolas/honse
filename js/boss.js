// The last fight. Whoever was beaten once in the tower asks for one more game, and brings a trick of their own.
// A trick is always told before the fight, it stays on the screen, and it only changes what stands on the board or what may be moved.
// After it the game is plain chess again, so everything the coach says about a position stays true.
import { el, $, $$, icon, esc, wait, calm, pick, sheet } from './ui.js';
import { Pos, other, typeOf, colorOf, VAL, NAME, nameOf, rank, file, kingZone } from './chess.js';
import { tooMany, countChecks } from './variants.js';
import { engine, human } from './brain.js';
import { win } from './engine.js';
import { botById, decide } from './bots.js';
import { pieceImg } from './board.js';
import { state, save } from './store.js';
import { play as snd, babble } from './sound.js';
import { burst, ring, shake, confetti, fxOn } from './fx.js';
import { sayAs } from './voice.js';
import { banner } from './film.js';
import { rewind } from './flavor.js';
import { spin } from './setfx.js';
import { mood } from './music.js';
import { addWon } from './boards.js';

const NORMAL = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', HOME = { w: ['d1', 'c1', 'b1', 'e1', 'f1', 'g1', 'a1', 'h1'], b: ['d8', 'c8', 'b8', 'e8', 'f8', 'g8', 'a8', 'h8'] };
const at = s => s.charCodeAt(0) - 97 + (s.charCodeAt(1) - 49) * 8, own = (t, c) => (c === 'w' ? t.toUpperCase() : t), rnd = L => L[Math.floor(Math.random() * L.length)], mix = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
/** what somebody's army is worth, without the king */
export const army = (P, c) => P.b.reduce((n, x) => n + (x && colorOf(x) === c && typeOf(x) !== 'k' ? VAL[typeOf(x)] : 0), 0);
/** the same position with something else on some squares: [[square, piece or null]]. null when the rules of chess don't allow it, or when a king would suddenly stand in check */
export function edit(P, put, calmly = true) {
  const Q = P.clone(); for (const [s, x] of put) { if (x && typeOf(x) === 'p' && (rank(s) === 0 || rank(s) === 7)) return null; Q.b[s] = x; } Q.ep = -1; const b = Q.b, R = { K: b[4] === 'K' && b[7] === 'R', Q: b[4] === 'K' && b[0] === 'R', k: b[60] === 'k' && b[63] === 'r', q: b[60] === 'k' && b[56] === 'r' }; Q.castle = [...Q.castle].filter(c => R[c]).join('');
  return tooMany(b) || Q.inCheck(other(Q.turn)) || (calmly && Q.inCheck() && !P.inCheck()) || !Q.moves().length ? null : Q;
}

// ---------- what the tricks look like. every one of these can be switched on and off
/** the light is out: only what the player's own pieces can reach is lit */
function seen(P, me) { const V = new Set(); P.b.forEach((x, s) => { if (x && colorOf(x) === me) { V.add(s); P.attacks(s).forEach(q => V.add(q)); kingZone(s).forEach(q => V.add(q)); } }); return V; }
function dark(T, b, on) {
  let c = T.dk; if (!on) { if (c) { c.classList.remove('on'); b.els.forEach(p => p.classList.remove('hid8')); $$('.eys', b.root).forEach(x => x.remove()); } return; } if (!c) { c = T.dk = el('<canvas class="drk8" width="40" height="40" aria-hidden="true"></canvas>'); b.pcs.after(c); }
  const me = T.G.me, V = seen(b.pos, me), S = [...V].map(s => b.xy(s).map(v => v + .5)), g = c.getContext('2d'), I = g.createImageData(40, 40); for (let y = 0; y < 40; y++) for (let x = 0; x < 40; x++) { let d = 9; const X = (x + .5) / 5, Y = (y + .5) / 5; for (const [u, v] of S) { const k = Math.max(Math.abs(u - X), Math.abs(v - Y)) * .6 + Math.hypot(u - X, v - Y) * .4; if (k < d) d = k; } I.data[(y * 40 + x) * 4 + 3] = Math.round(250 * Math.min(1, Math.max(0, (d - .5) / .42))); } g.putImageData(I, 0, 0);
  $$('.eys', b.root).forEach(x => x.remove()); let n = 0; for (const [s, p] of b.els) { const h = colorOf(p.dataset.p) !== me && !V.has(s); p.classList.toggle('hid8', h); if (h && !calm()) { const [x, y] = b.xy(s); b.tops.append(el(`<i class="eys" style="left:${(x + .5) * 12.5}%;top:${(y + .42) * 12.5}%;animation-delay:-${(n++ * 2.7 % 11).toFixed(1)}s"></i>`)); } } requestAnimationFrame(() => T.dk && T.dk.classList.add('on'));
}
/** his king can't be seen. only when he stands in check, for a moment */
function ghost(T, b, on) { const k = b.pos.king(other(T.G.me)); for (const [s, p] of b.els) if (typeOf(p.dataset.p) === 'k' && colorOf(p.dataset.p) !== T.G.me) { const chk = b.pos.inCheck(colorOf(p.dataset.p)); p.classList.toggle('nob8', !!on && !chk); p.classList.toggle('nobs', !!on && chk && s === k); } }
/** everybody wears the same colour */
function twins(T, b, on) { const f = on ? x => x.toLowerCase() : null; if (!!b.skin === !!f) return; b.skin = f; b.redress(); }
/** a small sign on some pieces: [[square, symbol, class]] */
function pins(b, L) { $$('.pin8', b.tops).forEach(x => x.remove()); for (const [s, ic, c = ''] of L) { const [x, y] = b.xy(s); b.tops.append(el(`<i class="pin8 ${c}${y ? '' : ' lo'}" style="left:${x * 12.5}%;top:${y * 12.5}%">${icon(ic)}</i>`)); } }
const pop = (b, s, C, n = 26, k = 2.2) => { const [x, y, w] = b.center(s); ring(x, y, C[0], w * k, 9, .55); burst(x, y, C, n, { kind: 'star', v: w / 11, z: w / 7, g: .04 }); };
/** they rise into the air and are gone */
const leave = async (b, L) => { if (calm()) return; for (const s of L) { const p = b.els.get(s); if (p) { p.classList.add('top'); spin(p, [{ translate: '0 0', rotate: '0deg', opacity: 1 }, { translate: '0 -26%', rotate: '-9deg', opacity: 1, offset: .3 }, { translate: '16% -190%', rotate: '24deg', opacity: 0 }], { duration: 760, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' }); } } snd('whoosh'); await wait(660); };
/** one or two pieces of one kind, that can go away without a king suddenly standing in check */
function pair(P, me, kinds) { for (const t of kinds) { const A = mix(P.pieces(me).filter(s => typeOf(P.b[s]) === t)), B = mix(P.pieces(other(me)).filter(s => typeOf(P.b[s]) === t)); for (const a of A) for (const b of B) if (edit(P, [[a, null], [b, null]])) return [a, b, t]; } return null; }
/** follow marked pieces when they move. gone: -1 */
const follow = (L, n) => L.map(s => (s === n.m.from ? n.m.to : s === n.m.to || (n.m.enp && s === n.m.to + (n.m.piece === 'P' ? -8 : 8)) ? -1 : s));
/** the piece that just moved has to rest. nobody else can move: then it may */
function rests(T, n) { const N = T.G.nodes, i = N.indexOf(n), b = i >= 2 && i - 2 >= T.G.base ? N[i - 1] : null; if (!b || !b.m) return -1; const s = b.m.to; return n.pos.b[s] && colorOf(n.pos.b[s]) === n.pos.turn ? s : -1; }
function resting(T, n) { const s = rests(T, n); if (s < 0) return null; const L = n.pos.moves().filter(m => m.from !== s).map(m => m.uci); return L.length ? L : null; }

const CHAT = ['LETS GOOO', 'W', 'GIFTED!!', 'pawns pawns pawns', 'no way', 'CLIP IT', 'he is so back', '5 GIFTED', 'chat is this real', 'W chat', 'PAWN STORM', 'gg already', 'I was here', 'rook army'];
const COLL = ['hush', 'cond', 'nobody', 'mare'];

/** everybody's last fight. t: the name of the trick, how: what it does, in one or two short sentences, ic: symbol, fen and me: how it starts, k: what is never given back, s: what goes back with an undo,
 *  chip: the number beside the symbol, only: which moves are allowed, before: right before they think, after: right after they moved, mine: right after the player moved, paint: how the board looks, over: another way to end, say: their lines */
export const LAST = {
  pip: { t: 'Undo! Undo!', tip: 'Just keep taking what he leaves behind. After three undos he has none left!', how: 'Pip may take a move back too. Three times.', ic: 'undo-2', k: { n: 3 }, chip: T => String(T.k.n), bd: ['Pip\'s playmat', '#e9f7ee', '#8fd0ab', 'dots'],
    say: { hi: ['This time I brought something. It is called undo!'], do: ['Wait! Undo! UNDO!', 'That one did not count!', 'My finger slipped!'], rage: ['Okay. Now I really try!'], lose: ['Three undos, and you still won. Can you teach me?'], win: ['Undo is the best button in the world!'] },
    async before(T) {
      const G = T.G, N = G.nodes, B = N[N.length - 1], A = N[N.length - 2]; if (!T.k.n || !B.m || !B.m.cap || N.length - 2 <= G.base || B.pos.turn === G.me || !B.pos.moves().length) return; const back = B.pos.attackers(B.m.to, B.pos.turn).length ? VAL[typeOf(B.m.piece)] : 0; if (VAL[typeOf(B.m.cap)] - back < 2) return;
      T.k.n--; const C = N[N.length - 3]; T.G.chat('do'); G.sign('sweat', 2600); await wait(calm() ? 200 : 620); if (!T.ok(B)) return; rewind(G.b); snd('rewind'); N.splice(-2); T.at = C; C.bot = null; C.bad = [...(C.bad || []), A.m.uci]; T.back(C); G.fwd = []; G.b.set(C.pos, { last: C.m ? [C.m.from, C.m.to] : null, quiet: true }); G.strips(); G.list(); T.chip(); await wait(700); if (!T.ok(C)) return; G.st.say({ mood: 'shock', hon: 'shock', head: 'Hey! Pip pressed undo!', text: T.k.n ? `${T.k.n === 1 ? 'One more undo' : `${T.k.n} more undos`}, then it is over.` : 'That was the last one.', loud: true });
    } },
  sam: { t: 'The plan is already running', tip: 'Look at the pawn next to your king! First stop the checkmate.', how: 'Sam starts with the attack on the board. And when his queen is gone, he has another one.', ic: 'crosshair', me: 'b', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3', k: { q: 1 }, chip: T => (T.k.q ? '+1' : ''), bd: ['Sam\'s video', '#e8f1fb', '#7fb2dd', 'play'],
    say: { hi: ['I was here early. Look where my queen is!'], do: ['Good that I brought two!'], rage: ['There was a part two of that video!'], lose: ['Two queens and no checkmate. I need a new hobby.'], win: ['Four moves. Or a few more.'] },
    async before(T) { const G = T.G, n = G.cur, P = n.pos, foe = other(G.me); if (!T.k.q || !n.m || typeOf(n.m.cap || '') !== 'q' || colorOf(n.m.cap) !== foe) return; const s = HOME[foe].map(at).find(q => !P.b[q] && edit(P, [[q, own('q', foe)]], false)); if (s === undefined) return; T.k.q = 0; G.chat('do'); await wait(700); if (!T.ok(n)) return void (T.k.q = 1); await banner(G.b, 'A second queen!', 'crown', 'Sam had one in his pocket.', 1500); if (!T.ok(n)) return void (T.k.q = 1); T.change(n, edit(P, [[s, own('q', foe)]], false)); snd('promote'); pop(G.b, s, ['#ffd35a', '#fff', '#8cc4ee']); T.chip(); await wait(500); } },
  dot: { t: 'The copycat', tip: 'Give a check, or take something she can\'t take back. A copycat can\'t copy that!', how: 'Dot copies every move you make, for as long as she can. Then she plays for real.', ic: 'copy', me: 'w', s: { c: 1 }, chip: T => (T.s.c ? '' : 'off'), bd: ['Dot\'s mirror', '#fdeef2', '#eda9bb', 'mirror'],
    say: { hi: ['I do everything you do. Hi! I do everything you do.'], do: ['That one I can\'t copy. Now I play for real!'], same: ['Me too!', 'Same!', 'Good idea. Mine now!'], rage: ['Copying was more fun. For me.'], lose: ['You found the one move I should not copy!'], win: ['I learned all of that from you.'] },
    paint: (T, b, off) => b.root.classList.toggle('mir8', !off && !!T.s.c),
    async think(T, n) { if (!T.s.c || !n.m) return null; const m = n.m, u = nameOf(m.from ^ 56) + nameOf(m.to ^ 56) + (m.promo || ''), c = n.pos.find(u); return c || null; },
    async before(T) { if (!T.s.c) return; const G = T.G, n = G.cur, m = n.m; if (!m || n.pos.find(nameOf(m.from ^ 56) + nameOf(m.to ^ 56) + (m.promo || ''))) return; T.s.c = 0; n.bot = null; T.paint(); T.chip(); G.chat('do'); const [x, y, w] = G.b.center(27); snd('mistake'); shake(G.b.root, .9); if (fxOn()) burst(x + w / 2, y - w / 2, ['#fff', '#ffd0dd', '#bfe8ff'], 46, { v: w / 6, z: w / 5, kind: 'tri', g: .09 }); await banner(G.b, 'The mirror breaks!', 'flip-horizontal-2', 'Now Dot plays for real.', 1400); },
    after(T, p, n) { if (!T.s.c) return; T.G.b.marks({ lit: [[n.m.from ^ 56, 'teal'], [n.m.to ^ 56, 'teal'], [n.m.from, 'teal'], [n.m.to, 'teal']] }); if (Math.random() < .3) T.G.chat('same'); } },
  basil: { t: 'Everybody needs a vacation', tip: 'Look who has a palm tree on the head. That one leaves next.', how: 'Every few moves one of your pieces goes to the beach, together with one of his. Three moves later they are back.', ic: 'tree-palm', s: { c: 4 }, chip: T => String(T.s.out ? T.s.out.n : T.s.c), bd: ['Basil\'s beach', '#fbeccb', '#5cc0b7', 'waves'],
    say: { hi: ['I brought tickets. For everybody!'], do: ['Off to the beach, you two!', 'Bring me a postcard!', 'Do not forget the sunscreen.'], back: ['Oh. Back already?', 'They look so relaxed.'], rage: ['You are ruining my vacation!'], lose: ['Fine. You win. I need a vacation from my vacation.'], win: ['Told you. Rest is part of training.'] },
    pins: T => (T.s.go && !T.s.out ? T.s.go.filter(s => s >= 0).map(s => [s, 'tree-palm', 'sun']) : []), track: (T, n) => { if (T.s.go) T.s.go = follow(T.s.go, n); },
    async after(T, p, n) {
      const G = T.G, S = T.s, me = G.me, foe = other(me); if (S.out) {
        S.out.n--; if (S.out.n > 0) return false; const free = (s, c) => [s, ...mix([...HOME[c].map(at), ...HOME[c].map(q => at(q) + (c === 'w' ? 8 : -8))])]; let Q = null, A = -1, B = -1; for (const a of free(S.out.a, me)) { if (n.pos.b[a]) continue; for (const b of free(S.out.b, foe)) { if (b === a || n.pos.b[b]) continue; Q = edit(n.pos, [[a, own(S.out.t, me)], [b, own(S.out.t, foe)]]); if (Q) { A = a; B = b; break; } } if (Q) break; }
        if (!Q) { S.out.n = 1; return false; } const t = S.out.t; S.out = null; S.c = 5; G.chat('back'); await postcard(G.b, t, me, 'Back from the beach!', 'They brought sand.'); if (!T.ok(n)) return true; T.change(n, Q); snd('land'); pop(G.b, A, ['#ffd35a', '#7fd8ee', '#fff']); pop(G.b, B, ['#ffd35a', '#7fd8ee', '#fff']); G.st.say({ mood: 'happy', hon: 'happy', head: `Your ${NAME[t]} is back!`, text: 'And his is back too.', loud: true }); return true;
      }
      S.c--; if (S.c > 1) return false; if (S.c === 1) { const x = pair(n.pos, me, mix(['n', 'b', 'r'])); S.go = x ? [x[0], x[1]] : null; T.pin(); if (x) { snd('select'); G.b.ping([x[0], x[1]]); } return false; }
      let x = S.go && S.go.every(s => s >= 0 && n.pos.b[s]) && edit(n.pos, [[S.go[0], null], [S.go[1], null]]) ? [...S.go, typeOf(n.pos.b[S.go[0]])] : pair(n.pos, me, mix(['n', 'b', 'r'])); S.go = null; if (!x) { S.c = 2; T.pin(); return false; }
      T.pin(); G.chat('do'); await leave(G.b, [x[0], x[1]]); if (!T.ok(n)) return true; T.change(n, edit(n.pos, [[x[0], null], [x[1], null]])); S.out = { a: x[0], b: x[1], t: x[2], n: 3 }; await postcard(G.b, x[2], me, 'Greetings from the beach!', 'Back in three moves.'); if (T.ok(n)) G.st.say({ mood: 'shock', hon: 'shock', head: `Your ${NAME[x[2]]} is on vacation!`, text: 'His too. Three moves, then they are back.', loud: true }); return true;
    } },
  gus: { t: 'Taken is taken', tip: 'Protect everything. Every piece you lose comes back against you!', how: 'When Gus takes one of your pieces, one of his pawns turns into it.', ic: 'hand-coins', bd: ['Gus\'s shop', '#fdf1d3', '#e3a94a', 'coins'],
    say: { hi: ['Everything I take today stays with me.'], do: ['Mine now!', 'Thanks, I can use that!', 'Welcome to my team!'], rage: ['You took too much! That is MY job!'], lose: ['You may keep them. Just this once.'], win: ['What is yours is mine. What is mine is mine.'] },
    async after(T, p, n) { const G = T.G, foe = other(G.me), t = typeOf(n.m.cap || ''); if (!'nbrq'.includes(t || '-')) return false; const L = mix(n.pos.pieces(foe).filter(s => typeOf(n.pos.b[s]) === 'p' && s !== n.m.to)).sort((a, b) => n.pos.attackers(a, G.me).length - n.pos.attackers(b, G.me).length), s = L.find(q => edit(n.pos, [[q, own(t, foe)]])); if (s === undefined) return false; G.chat('do'); await wait(420); if (!T.ok(n)) return true; T.change(n, edit(n.pos, [[s, own(t, foe)]])); snd('promote'); pop(G.b, s, ['#ffd35a', '#efb556', '#fff']); G.st.say({ mood: 'shock', hon: 'shock', head: `He keeps your ${NAME[t]}!`, text: `One of his pawns turned into a ${NAME[t]}. Give him nothing!`, loud: true }); return true; } },
  neigh: { t: 'He says no', tip: 'Let him say no to small things first. Then play the big one!', how: 'Three times he says no to one of your best moves. Then you need another one.', ic: 'hand', k: { n: 3 }, chip: T => String(T.k.n), bd: ['The Neighsayer\'s stable', '#efe3d3', '#a98468', 'hoof'],
    say: { hi: ['I have three of them with me. No, no and no.'], do: ['NO.', 'Not that one. Neigh.', 'Denied.'], rage: ['Neigh! NEIGH! NEEEIGH!'], lose: ['Yes. Fine. Yes. You won.'], win: ['Did you win? No.'] },
    async mine(T, prev, n, end) {
      const G = T.G, m = n.m, A = T.only(prev) || prev.pos.moves().map(x => x.uci); if (!T.k.n || prev.no || prev.pos.inCheck() || A.length < 4 || (m.promo && !end.over)) return ''; const mate = end.over && n.pos.inCheck(), big = m.cap && VAL[typeOf(m.cap)] >= 3 && !(n.pos.attackers(m.to, n.pos.turn).length && VAL[typeOf(m.piece)] >= VAL[typeOf(m.cap)]); if (!(mate || big || ['brilliant', 'great'].includes(n.c)) || (end.over && !mate)) return '';
      T.k.n--; prev.no = [m.uci]; G.chat('do'); snd('slam'); G.b.stamp('NO.', 'no8'); shake(G.b.root, 1.2); await wait(calm() ? 300 : 950); if (!T.ok(n)) return 'no'; T.chip(); G.st.say({ mood: 'wow', hon: 'angry', head: 'He said no!', text: `${mate ? 'To a checkmate! ' : ''}Find another move. ${T.k.n ? `He has ${T.k.n === 1 ? 'one no' : `${T.k.n} of them`} left.` : 'That was his last one.'}`, loud: true }); return 'no';
    } },
  nettie: { t: 'Four knights', tip: 'Before every move, look where her knights can jump.', how: 'She left her bishops at home and brought two more knights. Look out for forks!', ic: 'chess-knight', me: 'w', fen: 'rnnqknnr/1pppppp1/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', bd: ['Nettie\'s book', '#f3eefc', '#b3a0e6', 'lines'],
    say: { hi: ['Chapter one: the more knights, the better.'], rage: ['Chapter two: revenge!'], lose: ['The book says nothing about you.'], win: ['And that was the last chapter.'] } },
  rook: { t: 'The sub goal', tip: 'Count the captures! Before the fifth one, be ready.', how: 'After every fifth piece that gets taken, the chat sends him his lost pawns back.', ic: 'gift', s: { n: 0 }, chip: T => `${Math.min(5, T.s.n)}/5`, bd: ['The stream', '#fff0e6', '#f0885a', 'chat'],
    say: { hi: ['Boss stream, chat! Five captures and we hit the goal!'], do: ['GIFTED SUBS! Chat, I love you!', 'SUB GOAL! LET\'S GOOO!'], rage: ['Chat, this is not funny any more!'], lose: ['Chat, that one is actually good.'], win: ['And THAT is going on the channel!'] },
    count: (T, n) => { if (n.m.cap) { T.s.n++; T.chip(); } },
    async after(T, p, n) {
      const G = T.G, foe = other(G.me); if (T.s.n < 5) return false; const own1 = own('p', foe), have = n.pos.b.filter(x => x === own1).length, row = foe === 'w' ? 8 : 48; let P = n.pos, k = 0; const S = []; for (const f of mix([0, 1, 2, 3, 4, 5, 6, 7])) { if (have + k >= 8) break; const s = row + f; if (P.b[s]) continue; const Q = edit(P, [[s, own1]]); if (Q) { P = Q; k++; S.push(s); } } if (!k) return false;
      T.s.n = 0; G.chat('do'); const c = el(`<div class="cht8" aria-hidden="true">${mix(CHAT).slice(0, 9).map((t, i) => `<span style="--i:${i}"><b style="color:hsl(${(i * 67) % 360} 80% 72%)">${['tower', 'castle', 'h7', 'rookie', 'pawn'][i % 5]}${(i * 137) % 90 + 9}</b>${t}</span>`).join('')}</div>`); G.b.root.append(c); setTimeout(() => c.remove(), 3600); await banner(G.b, 'Sub goal!', 'gift', `${k} ${k === 1 ? 'pawn comes' : 'pawns come'} back.`, 1500); if (!T.ok(n)) return true; T.change(n, P); confetti(90); snd('unlock'); S.forEach((s, i) => setTimeout(() => G.on && pop(G.b, s, ['#f07a45', '#fff', '#ffd35a'], 12, 1.4), i * 90)); T.chip(); G.st.say({ mood: 'shock', hon: 'shock', head: 'His pawns are back!', text: 'The chat paid for them. Five more captures, and it happens again.', loud: true }); return true;
    } },
  boris: { t: 'The double wall', tip: 'He only built on one side. Nobody protects the other one!', how: 'Boris had the whole night to build. In front of his king stand two walls.', ic: 'brick-wall', me: 'w', fen: 'r1bq1rk1/pp1nbppp/2n2ppp/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1', bd: ['Boris\'s wall', '#e6ecf4', '#8fa6c6', 'bricks'],
    say: { hi: ['I was here all night. With bricks.'], rage: ['You touched my wall.'], lose: ['A wall is only as good as its plan. Respect.'], win: ['Walls win.'] } },
  hush: { t: 'Lights out', tip: 'Remember where everybody stands, before the light goes out.', how: 'Every few moves the light goes out. Then you only see what your own pieces can reach.', ic: 'moon', s: { c: 3, off: 0 }, chip: T => String(T.s.c), bd: ['Hush\'s wings', '#f8ece6', '#c98f97', 'moon'],
    say: { hi: ['I like it dark.'], do: ['Lights out.', 'Shh. Now.'], light: ['Too bright.', 'Hm. Light.'], rage: ['Darker.'], lose: ['You can see in the dark. Like me.'], win: ['You should have listened.'] },
    paint: (T, b, off) => dark(T, b, !off && !!T.s.off),
    async after(T, p, n) { const G = T.G, S = T.s; S.c--; if (S.c > 0) return false; S.off = S.off ? 0 : 1; S.c = S.off ? 3 : 4; snd('switch'); G.chat(S.off ? 'do' : 'light'); if (S.off && !calm()) { T.paint(); G.b.root.classList.add('flk8'); setTimeout(() => G.b.root.classList.remove('flk8'), 700); } else T.paint(); T.chip(); if (S.off) G.st.say({ mood: 'shock', hon: 'shock', head: 'The light is out!', text: 'You only see what your pieces can reach. Three moves long.', loud: true }); else G.st.say({ mood: 'happy', hon: 'happy', head: 'Light!', text: 'Look at everything, quickly. It will not stay on.', loud: true }); await wait(300); return true; } },
  vera: { t: 'Three hits', tip: 'Castle early, and keep her lines to your king closed.', how: 'Every check costs your king a heart. He has three.', ic: 'heart', chip: T => String(3 - T.hits()), bd: ['Vera\'s velvet', '#fbe9ec', '#d0596c', 'hearts'],
    say: { hi: ['Three hearts. So I need three checks. Easy.'], do: ['One heart less, darling.', 'I can hear it breaking.'], rage: ['Now it gets personal.'], lose: ['Your king has a better bodyguard than I thought.'], win: ['Three out of three.'] },
    over: (T, n) => (n.pos.turn === T.G.me && n.pos.inCheck() && T.hits() >= 3 ? { over: true, win: other(T.G.me), why: 'hits' } : null),
    async hit(T, n) { const G = T.G; if (n.pos.turn !== G.me || !n.pos.inCheck()) return; const k = G.b.els.has(n.pos.king(G.me)) ? n.pos.king(G.me) : 0, h = 3 - T.hits(), [x, y, w] = G.b.center(k); snd('hurt'); shake(G.b.root, 1); burst(x, y, ['#ff3b5c', '#fff', '#7d1713'], 26, { v: w / 9, z: w / 7 }); const f = el(`<div class="hit8" aria-hidden="true">${icon('heart-crack')}</div>`); G.b.root.append(f); setTimeout(() => f.remove(), 900); T.chip(); if (h > 0) G.chat('do'); await wait(620); },
    async after(T, p, n) { await this.hit(T, n); return false; } },
  cond: { t: 'Nobody plays twice', tip: 'Bring everybody out. Then you always have somebody who can move.', how: 'The piece that just moved has to rest for one turn. That goes for both of you.', ic: 'music', only: resting, bd: ['The concert hall', '#f6e8dc', '#a4475a', 'notes'],
    say: { hi: ['In my orchestra nobody plays two notes in a row!'], rage: ['Louder! Faster! Fortissimo!'], lose: ['At last, somebody who uses the whole orchestra.'], win: ['And cut. Thank you, everybody.'] },
    pins: T => { const s = rests(T, T.G.cur); return s >= 0 ? [[s, 'music', 'rst']] : []; }, no: 'This one has to rest for one turn' },
  otto: { t: 'Let us simplify', tip: 'Look at the teacups. Don\'t count on those two!', how: 'Every five moves two equal pieces leave the board: one of yours and one of his.', ic: 'coffee', s: { c: 5 }, chip: T => String(T.s.c), bd: ['Otto\'s tea room', '#eef5ea', '#78b08d', 'cups'],
    say: { hi: ['Too many pieces. Let us tidy up a little.'], do: ['Tea time. Off you go, you two.', 'Much better already.'], rage: ['Now we reach my favourite part.'], lose: ['A most elegant ending. My compliments.'], win: ['The fewer pieces, the better I am.'] },
    pins: T => (T.s.go ? T.s.go.filter(s => s >= 0).map(s => [s, 'coffee', 'tea']) : []), track: (T, n) => { if (T.s.go) T.s.go = follow(T.s.go, n); },
    async after(T, p, n) { const G = T.G, S = T.s, O = ['q', 'r', 'n', 'b']; if (S.end) return false; S.c--; if (S.c > 2) return false; if (S.c > 0) { if (!S.go || S.go.some(s => s < 0)) { const x = pair(n.pos, G.me, O); S.go = x ? [x[0], x[1]] : null; T.pin(); if (x) G.b.ping([x[0], x[1]]); } return false; }
      const x = S.go && S.go.every(s => s >= 0 && n.pos.b[s]) && edit(n.pos, [[S.go[0], null], [S.go[1], null]]) ? [...S.go, typeOf(n.pos.b[S.go[0]])] : pair(n.pos, G.me, O); S.go = null; S.c = 5; if (!x) { if (!O.some(t => n.pos.b.includes(t) && n.pos.b.includes(t.toUpperCase()))) S.end = 1; T.pin(); return false; } T.pin(); G.chat('do'); await leave(G.b, [x[0], x[1]]); if (!T.ok(n)) return true; T.change(n, edit(n.pos, [[x[0], null], [x[1], null]])); G.st.say({ mood: 'shock', hon: 'shock', head: `The ${NAME[x[2]]}s go and drink tea.`, text: 'One of yours, one of his. The next two leave in five moves.', loud: true }); return true; } },
  sable: { t: 'Three candles', tip: 'No hurry. Ask before every move: can anything take it?', how: 'Every big mistake blows out a candle. When all three are out, you have lost.', ic: 'flame', k: { h: 3 }, chip: T => String(T.k.h), bd: ['Sable\'s candles', '#dcd8e6', '#6b6479', 'flames'],
    say: { hi: ['Three candles. Three mistakes. No more.'], do: ['One candle less.', 'I saw that.'], rage: ['Interesting. I will concentrate now.'], lose: ['The light is still on. Impressive.'], win: ['Dark. As expected.'] },
    async late(T, prev, n) { const G = T.G; if (!['blunder', 'mistake'].includes(n.c)) return null; T.k.h--; T.chip(); snd('switch'); G.chat('do'); const f = el(`<div class="hit8 cdl" aria-hidden="true">${icon('flame')}</div>`); G.b.root.append(f); setTimeout(() => f.remove(), 900); await wait(700); return T.k.h <= 0 ? { over: true, win: other(G.me), why: 'candles' } : null; } },
  mare: { t: 'Everybody looks the same', tip: 'Tap a piece. Only yours answer.', how: 'All pieces have the same colour today. Remember which ones are yours.', ic: 'users', paint: (T, b, off) => twins(T, b, !off), bd: ['Behind the curtain', '#cfcfcf', '#2b2b2d', 'cracks'], say: {} },
  nobody: { t: 'Nobody is there', tip: 'Look where his pieces stand close together. Somewhere in there is nobody.', how: 'You can\'t see his king. Only when you give check, he shows up for a moment.', ic: 'eye-off', paint: (T, b, off) => ghost(T, b, !off), hide: 1, bd: ['Nobody\'s cloak', '#dfe2f4', '#5a64b0', 'crowns'],
    say: { hi: ['You are looking for the king? Nobody is here.'], do: ['Who said that? Nobody.', 'Nobody saw me.'], rage: ['Nobody makes me angry!'], lose: ['Somebody found nobody.'], win: ['You lost against nobody. How does that feel?'] } },
  mort: { t: 'The collector', tip: 'It starts in the dark. Remember where everybody stands!', how: 'Mortimer knows the tricks of the others. Every five moves he uses a new one.', ic: 'layers', s: { i: 0, c: 5 }, chip: T => String(T.s.c), bd: ['The throne room', '#ece6f2', '#6d5a8c', 'diamonds'],
    say: { hi: ['I collect tricks. You will like my collection.'], do: ['Next one.', 'This one is an old favourite.'], rage: ['You want more? You get more.'], lose: ['The tower is yours. And the tricks as well.'], win: ['The collection stays complete.'] },
    paint: (T, b, off) => { const k = off ? -1 : T.s.i % 4; dark(T, b, k === 0); ghost(T, b, k === 2); twins(T, b, k === 3); }, only: (T, n) => (T.s.i % 4 === 1 ? resting(T, n) : null), pins: T => (T.s.i % 4 === 1 ? LAST.cond.pins(T) : []), no: 'This one has to rest for one turn',
    async after(T, p, n) { const G = T.G, S = T.s; if (S.c === 5 && !S.i && !S.said) S.said = 1; S.c--; if (S.c > 0) return false; S.i++; S.c = 5; n.an = n.D = null; const L = LAST[COLL[S.i % 4]]; G.chat('do'); await banner(G.b, L.t, L.ic, '', 1300); if (!T.ok(n)) return true; T.paint(); T.chip(); G.st.say({ mood: 'shock', hon: 'shock', head: `Now it is: ${L.t}`, text: S.i % 4 === 0 ? 'You only see what your own pieces can reach.' : L.how, loud: true }); return true; } },
  nova: { t: 'Only pawns', tip: 'Bring your king forward. Without queens he is strong!', how: 'Nothing but kings and pawns. Who reaches the end first?', ic: 'chess-pawn', me: 'w', fen: '4k3/pppppppp/8/8/8/8/PPPPPPPP/4K3 w - - 0 1', bd: ['Up in orbit', '#e3eafc', '#6f8fe8', 'stars'],
    say: { hi: ['I was a pawn once. Let us see how far yours get!'], rage: ['Full speed ahead!'], lose: ['You kept going. Just like me.'], win: ['Keep walking, little ones.'] } },
  kevin: { t: 'Bedtime', tip: '30 moves are enough. Bring everybody, then open a door to the king!', how: 'His army is tiny, but in 30 moves he goes to bed. Give checkmate before that!', ic: 'bed', me: 'w', fen: 'r4rk1/ppp2ppp/2n5/8/8/8/PPPPPPPP/RNBQKBNR w KQ - 0 1', chip: T => String(Math.max(0, 30 - T.my())), bd: ['Kevin\'s blanket', '#fbe6e6', '#c4606c', 'plaid'],
    say: { hi: ['I am only staying up for 30 moves. Then it is bedtime!'], do: ['I am getting sleepy...', 'Is it time yet?'], rage: ['That is my favourite blanket!'], lose: ['In my pyjamas? How embarrassing.'], win: ['Good night! Close the door behind you.'] },
    paint: (T, b, off) => T.G.st.root.style.setProperty('--n8', off ? 0 : (Math.max(0, T.my() - 8) / 30).toFixed(2)), over: (T, n) => (T.my() >= 30 && n.pos.turn !== T.G.me && n.pos.moves().length ? { over: true, win: other(T.G.me), why: 'bed' } : null), after(T) { T.chip(); const l = 30 - T.my(); if (l === 10 || l === 4) { T.G.chat('do'); T.G.sign('zzz', 5000); } return false; } },
  fish: { t: 'It has a virus', tip: 'When it plays nonsense, look at once: what can you take?', how: 'Every fourth move of the computer is completely random. Use it!', ic: 'bug', s: { c: 3 }, chip: T => (T.s.c ? String(T.s.c) : '!'), bd: ['Circuit board', '#dbe7ec', '#6f8791', 'chips'],
    say: { hi: ['Running last_fight. One error found.'], do: ['ERROR. ERROR.', 'Move not found.'], rage: ['Turning the fan up.'], lose: ['System failure. Well played, human.'], win: ['Error fixed.'] },
    async think(T, n) { if (T.s.c) return null; const L = n.pos.moves(), k = L.filter(m => typeOf(m.piece) !== 'k'); return rnd(k.length ? k : L); },
    async before(T) { if (T.s.c) return; const G = T.G; G.b.root.classList.add('gli8'); snd('blunder'); G.chat('do'); await wait(calm() ? 200 : 700); G.b.root.classList.remove('gli8'); }, after(T) { T.s.c = T.s.c ? T.s.c - 1 : 3; T.chip(); return false; } },
  miku: { t: 'Not even trying', tip: 'That is me! Take my pieces, if you dare.', how: 'She starts easy. The more of her pieces you take, the stronger she gets.', ic: 'sparkles', k: { p: 1 }, chip: T => `${T.k.p}/3`, bd: ['The big stage', '#e3fbf8', '#25a89e', 'notes'],
    say: { hi: ['Let us play! I will go easy on you, promise!'], do: ['Oh, you are good! Then I look at the board from now on.', 'Okay. Now for real.'], lose: ['You beat me. At the very top. I always knew it.'], win: ['That was so much fun! One more song?'] },
    level: T => (T.k.p === 1 ? { m: 800, temp: 1.15, slip: .05 } : T.k.p === 2 ? { m: 1500, temp: .8, care: [.2, .8] } : { depth: 22 }),
    async before(T) { const G = T.G, h = T.health(), p = h <= .36 ? 3 : h <= .68 ? 2 : 1; if (p <= T.k.p) return; T.k.p = p; G.cur.bot = null; T.chip(); const t = LAST.miku.say.do[p - 2]; await phase(T, p === 3 ? 'For real' : 'She looks at the board', t); G.st.root.classList.toggle('mk38', p === 3); mood('tense'); } },
};
addWon(Object.entries(LAST).map(([id, d]) => [id, d.bd]));
/** a small card from the beach */
async function postcard(b, t, me, head, sub) { const n = el(`<div class="pst8" aria-hidden="true"><div><span class="pw">${pieceImg(own(t, me))}${pieceImg(own(t, other(me)))}</span><b>${head}</b><small>${sub}</small></div></div>`); b.root.append(n); snd('star'); await wait(calm() ? 600 : 1650); n.classList.add('out'); setTimeout(() => n.remove(), 320); await wait(200); }
/** somebody gets serious: the picture slides over the board */
async function phase(T, title, line) {
  const G = T.G, id = G.bot.pic || G.bot.id, n = el(`<div class="phs8" style="--c:${G.bot.col}" aria-hidden="true"><i></i><img src="img/bots/${id}_happy.webp" alt=""><b></b><p></p></div>`); $('b', n).textContent = title; G.st.root.append(n); snd('boss'); if (fxOn()) setTimeout(() => shake(n, .8), 260); const p = $('p', n), v = line ? sayAs(id, line) : null; if (line) babble(p, line, id, 26, v); let tap; const off = new Promise(r => { tap = r; n.addEventListener('pointerdown', r); }); const s = v ? await Promise.race([v, wait(700).then(() => 0)]) : 0; await Promise.race([off, wait(calm() ? 700 : Math.max(1500, Math.min(3200, ((s || (line || '').length * 42) + 500))))]); tap(); n.classList.add('out'); await wait(300); n.remove();
}

/** the trick of one fight, while it runs */
export class Trick {
  constructor(G, keep) {
    this.G = G; this.id = G.cfg.last; this.d = LAST[this.id]; this.s = { ...this.d.s }; this.k = { ...this.d.k }; if (keep) { this.s = { ...this.s, ...keep.s }; this.k = { ...this.k, ...keep.k }; } this.max = army(G.nodes[0].pos, other(G.me)) || 1; this.old = 1;
    const b = G.b, p0 = b.paint.bind(b); b.paint = () => { const L = b.last; if (L && b.pos && !G.over) { const k = this.sub(); if (k === 'hush' && (this.id !== 'hush' || this.s.off)) { const V = seen(b.pos, G.me); b.last = L.filter(s => V.has(s)); } else if (k === 'nobody' && L.some(s => s === b.pos.king(other(G.me)))) b.last = null; } p0(); b.last = L; this.paint(); };
    b.o.lock = s => !!this.d.no && !G.xpl && !!this.only(G.cur) && s === rests(this, G.cur); const h = $('.hd .more', G.st.root); this.e = el(`<button class="msn trk8" aria-label="The trick: ${esc(this.d.t)}">${icon(this.d.ic)}<b></b></button>`); h.before(this.e); this.e.addEventListener('click', () => this.tell()); this.chip(true); b.paint(); G.st.root.classList.add('last8'); let hb = $('.ev', G.st.root); if (!hb) { hb = el('<div class="ev"><i></i></div>'); $('.fit', G.st.root).before(hb); } hb.classList.add('hb8'); hb.style.setProperty('--h', this.health()); this.hb = hb;
  }
  /** whose trick is on the board right now */
  sub() { return this.id === 'mort' ? COLL[this.s.i % 4] : this.id; }
  get keep() { return { s: this.s, k: this.k }; }
  chip(first) { const t = this.d.chip ? this.d.chip(this) : '', b = $('b', this.e), old = b.textContent; b.textContent = t; b.hidden = !t; if (!first && old !== t && !calm()) this.e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.28)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.3,1.2,.5,1)' }); }
  tell() { const d = this.d, L = this.id === 'mort' ? LAST[this.sub()] : null; sheet(`<div class="msw"><span class="sy">${icon(d.ic)}</span><div><small>${esc(this.G.bot.name)}, the last fight</small><h2 class="h">${d.t}</h2><p>${d.how}</p>${L ? `<p class="now">${icon(L.ic)}Right now: ${L.t}. ${L.how}</p>` : ''}<p class="note">The signs on your moves are for normal chess. The trick you have to watch yourself!</p></div></div>`); }
  paint() { const b = this.G.b; if (!b.pos) return; if (this.d.paint) this.d.paint(this, b, this.G.over); this.pin(); }
  pin() { const G = this.G; pins(G.b, this.d.pins && !G.over && !G.xpl && G.b.pos === G.cur.pos ? this.d.pins(this) : []); }
  /** how many moves the player made, and how many checks they gave */
  my() { const G = this.G; return G.nodes.filter((n, i) => i > G.base && G.nodes[i - 1].pos.turn === G.me).length; }
  hits() { return countChecks(this.G.nodes, this.G.base)[other(this.G.me)]; }
  health() { return Math.min(1, army(this.G.cur.pos, other(this.G.me)) / this.max); }
  bar() { const h = this.health(), o = this.old; this.old = h; this.hb.style.setProperty('--h', h.toFixed(3)); this.hb.classList.toggle('ang', !!this.k.ang); return `<span class="lhp8${this.k.ang ? ' ang' : ''}" role="img" aria-label="${Math.round(h * 100)} percent of their army is left" style="--v:${h.toFixed(3)};--o:${o.toFixed(3)}"><i></i><b></b></span>`; }
  /** which moves are allowed. null: all */
  only(n) { let L = this.d.only ? this.d.only(this, n) : null; if (n.no) { const A = (L || n.pos.moves().map(m => m.uci)).filter(u => !n.no.includes(u)); if (A.length) L = A; } return L; }
  may(m) { const n = this.G.cur, L = this.only(n); if (!L || L.includes(m.uci)) return ''; return (n.no || []).includes(m.uci) ? 'He said no. Find another one!' : this.d.no || 'Not this one'; }
  over(n) { return this.d.over ? this.d.over(this, n) : null; }
  /** is this still the position the game stands in? somebody may have pressed undo in the meantime */
  ok(n) { const G = this.G; return G.on && !G.over && G.cur === n; }
  /** something on the board changes, and the game goes on from there */
  change(n, Q) { const G = this.G; if (!Q || !this.ok(n)) return; n.pos = Q; n.fx = Q.fen(); n.an = n.D = n.bot = null; G.fwd = []; G.b.set(Q, { last: n.m ? [n.m.from, n.m.to] : null, quiet: true }); G.strips(); }
  /** remember how it stands, so that undo can bring it back */
  mark(n) { n.ts = JSON.stringify(this.s); }
  back(n) { this.s = n.ts ? JSON.parse(n.ts) : { ...this.d.s }; this.chip(); this.paint(); }
  /** the player moved. 'no': the move does not count */
  async mine(prev, n, end) { const r = this.d.mine ? await this.d.mine(this, prev, n, end) : ''; if (r || this.G.cur !== n) return r; if (this.d.track) this.d.track(this, n); if (this.d.count) this.d.count(this, n); this.mark(n); this.chip(); return ''; }
  async late(prev, n) { return this.d.late ? this.d.late(this, prev, n) : null; }
  /** right before they think about their move */
  async before() {
    const G = this.G; if (this.d.before) { await this.d.before(this); if (!this.ok(this.at)) return; } if (!this.k.ang && this.id !== 'miku' && this.health() <= .5) { this.k.ang = 1; const L = this.d.say.rage; G.cur.bot = null; await phase(this, `${G.bot.name} gets serious`, L && L[0]); if (!G.on) return; mood('tense'); G.st.root.classList.add('ang8'); G.strips(); }
  }
  /** they moved. true: something happened, and that is what everybody talks about now */
  async after(prev, n) { if (this.d.track) this.d.track(this, n); if (this.d.count) this.d.count(this, n); const r = this.d.after ? await this.d.after(this, prev, n) : false; if (!this.ok(n)) return r; this.mark(n); this.chip(); this.paint(); return r; }
  /** how well they play today: better than usual, and better still when they get serious */
  async think(n) {
    if (this.d.think) { const m = await this.d.think(this, n); if (m && !(n.bad || []).includes(m.uci)) return m; } const b = this.G.bot, a = this.k.ang, real = this.id === 'dot' && !this.s.c ? 200 : 0, L = this.d.level ? this.d.level(this) : b.engine ? { ...b.engine } : { m: b.m + (a ? 220 : 80) + real, temp: (b.temp || 1) * (a ? .75 : .88), slip: (b.slip || 0) * (a ? 0 : .4), care: b.care || (a ? [.4, .35] : null), style: b.style };
    if (n.bad) Object.assign(L, { depth: 7, m: 0 }); return choose(this, n, L);
  }
  off() { const G = this.G; G.b.o.lock = null; this.paint(); G.st.root.classList.remove('ang8'); }
}
/** a move of a certain strength, only from the moves that are allowed */
async function choose(T, n, { m, temp = 1, slip = 0, care = null, depth, time, style }) {
  const P = n.pos, all = P.moves(), A = T.only(n), L = all.filter(x => (!A || A.includes(x.uci)) && !(n.bad || []).includes(x.uci)), ok = L.length ? L : all; if (ok.length === 1) return ok[0]; const U = ok.map(x => x.uci), F = P.fen(), E = { look: (f, o) => engine().look(f, f === F && !o.only && U.length < all.length ? { ...o, only: U } : o) };
  if (!depth && m) { const h = await human(T.G.hist, m, m).catch(() => null), l = h ? h.list.filter(x => U.includes(x.m.uci)) : []; if (l.length) return decide({ ...T.G.bot, m, temp, slip, care, style }, P, l, E, win); }
  const r = await E.look(F, { depth: depth || 5, ...(depth ? { time: time || 1500 } : {}), multipv: depth ? 1 : 4, prio: 6, tag: 'bot' }), x = r && r.lines.length ? (depth ? r.lines[0] : pick(r.lines)) : null; return (x && ok.find(z => z.uci === x.uci)) || pick(ok);
}

// ---------- before and after
/** everybody who was beaten once */
export const canLast = id => !!LAST[id] && !!(state.tower[id] && state.tower[id].w);
export const crowned = id => !!(state.tower[id] && state.tower[id].x);
export const crowns = () => Object.keys(LAST).filter(crowned).length;
/** the opponent as they are today */
export const fighter = b => { const S = LAST[b.id].say; return Object.assign(Object.create(Object.getPrototypeOf(b)), { ...b, say: { ...b.say, ...S, ...(S.lose ? { lose: S.lose, win: S.win } : {}) } }); };
/** what nav('game', …) needs for it */
export function lastFight(id) { const d = LAST[id]; return { bot: id, me: d.me || rnd(['w', 'b']), clock: null, coach: true, last: id, fun: 'last', start: { fen: d.fen || NORMAL, name: d.t } }; }
/** the curtain opens: who it is, and what the trick does. it waits for a tap, because this has to be read */
export async function entrance(T) {
  const G = T.G, b = G.bot, d = T.d, id = b.pic || b.id, hi = d.say.hi ? d.say.hi[0] : '', n = el(`<div class="ent8" style="--c:${b.col}"><i class="ry8"></i><div class="et8"><small>The last fight</small><h2>${esc(b.name)}</h2></div><div class="ep8"><img src="img/bots/${id}_happy.webp" alt="">${hi ? '<p class="fsy"></p>' : ''}</div><div class="ec8"><span class="sy">${icon(d.ic)}</span><div><b>${d.t}</b><p>${d.how}</p></div></div><button class="b p big">${icon('swords')}Fight!</button></div>`); G.st.root.append(n);
  mood('tense'); snd('boss'); const go = new Promise(r => $('button', n).addEventListener('click', r)); const key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); $('button', n).click(); } }; document.addEventListener('keydown', key, true); go.then(() => document.removeEventListener('keydown', key, true)); if (hi) setTimeout(() => { const p = $('.fsy', n); if (!p || !n.isConnected) return; p.classList.add('on'); const v = sayAs(id, hi); babble(p, hi, id, 26, v); }, calm() ? 60 : 900); if (fxOn()) setTimeout(() => n.isConnected && shake(n, .7), 520); await go; snd('slam'); n.classList.add('out'); await wait(300); n.remove();
}
/** the crown, and the board they leave behind. first: it is new */
export function reward(id) { const t = state.tower[id] = state.tower[id] || { w: 1, l: 0, d: 0 }, first = !t.x; t.x = (t.x || 0) + 1; save(); return { first, id: 'w_' + id, name: LAST[id].bd[0], n: crowns(), all: Object.keys(LAST).length }; }
export { file };
