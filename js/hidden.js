// Small things on the board that nobody is told about. At most one of each in a match, and never in the way.
import { el, calm } from './ui.js';
import { state, save } from './store.js';
import { typeOf, file, rank, colorOf } from './chess.js';
import { src } from './board.js';
import { play as snd } from './sound.js';

const on = () => state.set.refs !== 'off', got = k => { const T = (state.sec9 = state.sec9 || {}); T[k] = (T[k] || 0) + 1; save(); };
/** what is left behind where somebody big of yours fell */
function shade(G, s, p) { const B = G.b, [x, y] = B.xy(s), d = el(`<div class="shd9" style="left:${x * 12.5}%;top:${y * 12.5}%" aria-hidden="true"><img src="${src(p)}" alt=""><i></i><i></i></div>`); B.mk.after(d); G.shd = { s, d, f: B.flip }; if (!calm()) d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1400 }); }
function away(G) { const S = G.shd; if (!S) return; G.shd = null; if (calm()) return S.d.remove(); S.d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' }); setTimeout(() => S.d.remove(), 520); }
/** in at one side of the board, out at the other */
function doors(G, a, b) { const B = G.b, up = file(a) === file(b); [[a, '#3f97f0'], [b, '#ff9a3c']].forEach(([s, c], i) => { const [x, y] = B.xy(s), d = el(`<div class="dor9${up ? ' up' : ''}" style="left:${x * 12.5}%;top:${y * 12.5}%;--c:${c}" aria-hidden="true"></div>`); B.root.append(d); if (!calm()) d.animate([{ scale: up ? '1 0' : '0 1', opacity: 0 }, { scale: '1 1', opacity: 1, offset: .18 }, { scale: '1 1', opacity: 1, offset: .75 }, { scale: up ? '1 0' : '0 1', opacity: 0 }], { duration: 1500, delay: i * 90, fill: 'both' }); setTimeout(() => d.remove(), 1700); }); }

/** after every move of a match. gives back the name of a line, when there is something to say */
export function hidden(G, n, mine, P) {
  if (!on() || !G.b || !G.b.mk) return ''; const m = n.m, t = typeOf(m.piece); if (G.shd && G.shd.f !== G.b.flip) { const [x, y] = G.b.xy(G.shd.s); G.shd.d.style.left = `${x * 12.5}%`; G.shd.d.style.top = `${y * 12.5}%`; G.shd.f = G.b.flip; }
  if (mine && G.shd && m.to === G.shd.s) { away(G); snd('star'); got('shade'); return 'shadeback'; }
  if (!mine && !G.sShd && m.cap && 'qr'.includes(typeOf(m.cap)) && colorOf(m.cap) === G.me && !n.pos.attackers(m.to, G.me).length && Math.random() < .45) { G.sShd = 1; const s = m.to, p = m.cap; setTimeout(() => { if (G.on && !G.over) shade(G, s, p); }, 900); return ''; }
  if (mine && !G.sDor && 'rq'.includes(t) && ((file(m.from) === file(m.to) && Math.abs(rank(m.from) - rank(m.to)) === 7) || (rank(m.from) === rank(m.to) && Math.abs(file(m.from) - file(m.to)) === 7))) { G.sDor = 1; doors(G, m.from, m.to); got('doors'); return 'doors'; }
  if (mine) { // the same piece there and back again, twice
    const L = G.nodes, a = L[L.indexOf(n) - 2], b = L[L.indexOf(n) - 4]; if (!G.sBck && a && b && a.m && b.m && a.m.from === m.to && a.m.to === m.from && b.m.from === m.from && b.m.to === m.to) { G.sBck = 1; return 'loop'; }
    if (!G.sPac && P.full === 15 && P.pieces('w').length + P.pieces('b').length === 32) { G.sPac = 1; return 'nobody'; }
    if (!G.sLong && P.full === 70) { G.sLong = 1; return 'endless'; } if (!G.sSolo && P.phase() === 'endgame' && P.pieces(G.me).filter(s => !'pk'.includes(typeOf(P.b[s]))).length === 1 && P.pieces(G.me).length > 2) { G.sSolo = 1; return 'solo'; }
  }
  return '';
}
