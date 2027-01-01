// The graves: every piece that fell for you in a match gets a stone. Who it was, how long it lived, what it did, and how it died. Everything on the stones comes from the moves.
import { $, el, esc, icon, clicks, calm } from './ui.js';
import { Pos, START, typeOf, colorOf } from './chess.js';
import { dio, heroTop } from './dio.js';
import { src } from './board.js';
import { side, LANDS } from './lands.js';
import { whichGame } from './pzdata.js';
import { play as snd } from './sound.js';
import { music } from './music.js';
import { words } from './say.js';

const ONE = { p: 'pawn', n: 'horse', b: 'bishop', r: 'rook', q: 'queen', k: 'king' }, VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 99 }, NTH = ['first', 'second', 'third', 'fourth', 'fifth'], BAD = ['blunder', 'mistake', 'miss'];
/** everybody of mine who died in this match: [{ t, from, at, n: half move, by, took: [what], steps, cause, pos, m }], in the order they fell. mate: the king lies here too */
export function fallen(g) {
  let p = new Pos(g.fen || START); const me = g.me, who = new Map(), out = []; for (let s = 0; s < 64; s++) if (p.b[s] && colorOf(p.b[s]) === me) who.set(s, { t: typeOf(p.b[s]), from: s, born: 0, steps: 0, took: [] }); let last = null;
  g.steps.forEach((st, i) => {
    const m = p.find(st.uci); if (!m) return; const q = p.play(m), mine = p.turn === me; if (mine) { const a = who.get(m.from); if (a) { who.delete(m.from); a.steps++; if (!a.born) a.born = i + 1; if (m.cap) a.took.push(typeOf(m.cap)); if (m.promo) { a.t = m.promo; a.was = 'p'; } who.set(m.to, a); } if (m.castle) for (const [s, x] of [...who]) if (!q.b[s] || colorOf(q.b[s]) !== me) { const to = [...Array(64).keys()].find(z => q.b[z] && colorOf(q.b[z]) === me && typeOf(q.b[z]) === x.t && !who.has(z)); who.delete(s); if (to !== undefined) who.set(to, x); } last = { st, i }; } else if (m.cap) { const at = m.enp ? [...who.keys()].find(s => !q.b[s] || colorOf(q.b[s]) !== me) : m.to, a = who.get(at); if (a) { who.delete(at); out.push({ ...a, at, n: i, by: typeOf(m.piece), pos: p, m, last, back: null }); } }
    const o = out[out.length - 1]; if (mine && o && o.n === i - 1 && m.cap && m.to === o.m.to) o.back = typeOf(m.cap); p = q;
  });
  if (p.inCheck(me) && !p.moves().length) { const k = p.king(me), a = who.get(k) || { t: 'k', from: k, born: 0, steps: 0, took: [] }; out.push({ ...a, t: 'k', at: k, n: g.steps.length - 1, by: null, pos: p, m: null, last, mate: 1 }); } return out;
}
const mv = n => Math.floor(n / 2) + 1, list = a => (a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a[0]), a_ = w => `a ${w}`;
/** what is written under the name. true sentences only */
export function epitaph(x) {
  const he = x.t === 'q' ? 'She' : 'He', took = x.took.map(t => ONE[t]), b = x.last && BAD.includes(x.last.st.c), L = []; if (x.mate) return x.steps ? 'Everybody was there. Nobody could help.' : 'He never left his square.'; if (x.was === 'p') L.push('Born a pawn.');
  if (x.back) L.push(VAL[x.back] >= VAL[x.t] ? `${he} took ${a_(ONE[x.back])} along.` : `Only ${a_(ONE[x.back])} came along.`); else if (b && x.t !== 'p') L.push(x.last.st.why && x.last.st.why.k === 'ignored' ? 'Everybody saw it coming. Almost everybody.' : ['I looked away for one move.', 'Nobody stood behind ' + (x.t === 'q' ? 'her.' : 'him.'), 'It was my hand.'][x.n % 3]); else if (x.t !== 'p') L.push(['Nobody came.', 'It was quick.', `${he} did not complain.`][(x.n + x.from) % 3]);
  if (took.length) L.push(`Before that, ${he.toLowerCase()} took ${list(took.map(a_))}.`); else if (!x.steps) L.push(x.t === 'p' ? 'Never took a step.' : `${he} never left home.`); else if (x.t === 'p' && x.steps > 3) L.push('He almost made it.'); return L.slice(0, 2).join(' ') || 'He had big plans.';
}
const dates = x => (x.mate ? `Move ${mv(x.n)}` : x.born ? `Move ${mv(x.born - 1)} to move ${mv(x.n)}` : `Until move ${mv(x.n)}`);
/** a name for everybody: two horses are the first and the second one */
function names(L) { const n = {}, all = {}; for (const x of L) all[x.t] = (all[x.t] || 0) + 1; return L.map(x => { n[x.t] = (n[x.t] || 0) + 1; return x.t === 'q' ? 'The queen' : x.t === 'k' ? 'The king' : all[x.t] > 1 ? `The ${NTH[n[x.t] - 1] || 'next'} ${ONE[x.t]}` : `The ${ONE[x.t]}`; }); }
/** the way in is only shown when somebody lies there */
export const hasGraves = g => !!(g && g.steps && !g.fun && fallen(g).some(x => x.t !== 'p'));

export function graves(host, o, nav) {
  const g = o.game; if (!g || !g.steps) { setTimeout(() => nav('games')); return null; } const A = fallen(g), B = A.filter(x => x.t !== 'p'), P = A.filter(x => x.t === 'p'), nm = names(B), won = g.res === 'win', lost = /loss|checkmated|resigned|timeout|abandoned|lose/.test(g.res), W = whichGame(g); host.scrollTop = 0; music('cemetery', 'full');
  const stone = (x, i) => `<button class="gv9 g-${x.t}" data-do="g" data-x="${i}" style="--i:${i}"><span><img src="${src(g.me === 'w' ? x.t.toUpperCase() : x.t)}" alt=""><b>${nm[i].replace('The ', '')}</b><small>${dates(x)}</small></span>${x.last && BAD.includes(x.last.st.c) && !x.back ? '<i class="cdl9"></i>' : ''}</button>`;
  host.innerHTML = `<div class="page mhp grvp"><section class="mh grv"><div class="mhb">${side(LANDS.findIndex(l => l.id === 'cemetery'))}</div><div class="mht"><button class="b ic1" data-do="up" aria-label="Back">${icon('arrow-left')}</button><h1>The graves</h1></div><div class="grr"><div>${B.map(stone).join('') || '<p class="sub">Nobody lies here. Well played.</p>'}</div></div></section>
    <section class="sec grt"><small>${esc(W.when[0].toUpperCase() + W.when.slice(1))}</small><h2>${won ? 'You won. They didn\'t see it.' : lost ? 'They believed in you.' : 'Nobody won. They died anyway.'}</h2><p class="sub">${B.length ? 'Tap a stone.' : ''} ${P.length ? `${P.length === 1 ? 'One pawn lies' : `${P.length} pawns lie`} behind the fence.` : ''}</p></section><section class="sec grd9" hidden></section>
    ${P.length ? `<section class="sec"><h2>Behind the fence</h2><div class="pwg">${P.map((x, i) => `<button data-do="p" data-x="${i}" aria-label="A pawn, ${dates(x)}"><i></i><small>${mv(x.n)}</small></button>`).join('')}</div></section>` : ''}</div>`;
  const show = (x, name, b) => {
    const box = $('.grd9', host), ar = x.m ? [x.m.from, x.m.to] : null, s = x.last && x.last.st, why = s && BAD.includes(s.c) && !x.back && s.why && s.why.text ? words(s.why.text) : ''; for (const q of host.querySelectorAll('.gv9.on,.pwg .on')) q.classList.remove('on'); b.classList.add('on'); snd('select');
    box.hidden = false; box.innerHTML = `<div class="grx"><div class="grq">${dio(x.pos.fen(), { flip: g.me === 'b', arrow: ar, view: 'review', tilt: .5 })}</div><div><small>${dates(x)}</small><h2>${esc(name)}</h2><p class="ept">${esc(epitaph(x))}</p>${why ? `<p>${esc(why)}</p>` : ''}<p class="sub">${x.mate ? 'Checkmate.' : `Taken by ${a_(ONE[x.by])}.`}</p><button class="b" data-do="see" data-x="${Math.max(0, x.n - (x.mate ? 0 : 1))}">${icon('eye')}See it again</button></div></div>`; if (!calm()) box.firstChild.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' }); box.scrollIntoView({ block: innerWidth > 860 ? 'center' : 'start', behavior: calm() ? 'auto' : 'smooth' });
  };
  clicks(host, { up: () => nav('games'), g: (i, b) => show(B[+i], nm[+i], b), p: (i, b) => show(P[+i], 'A pawn', b), see: i => nav('review', { game: g, at: +i }) }); void el; void heroTop;
}
