// The album: every brilliant move and every checkmate of the player stays here, and the scene can be played again.
import { mateShelf, matchById } from './more9.js';
import { $, esc, icon, clicks, wait } from './ui.js';
import { Pos, START, other, onward } from './chess.js';
import { Stage } from './stage.js';
import { mini } from './board.js';
import { state, save, getGame } from './store.js';
import { you, YOU } from './you.js';
import { botById } from './bots.js';
import { moment } from './moments.js';
import { sacrifice, did, headline } from './coach.js';
import { words } from './say.js';
import { play as snd } from './sound.js';
import { clip, canClip } from './clip.js';

/** the pages of one game that belong into the album */
export function best(g, who) {
  const o = [], was = []; let p = new Pos(g.fen || START); (g.steps || []).forEach((s, i) => { const q = onward(p, s); if (!q) return; if (s.turn === g.me) { const mate = q.inCheck() && !q.moves().length; if (mate || s.c === 'brilliant') o.push({ ...(was.length ? { v: [was[0][0], was.map(w => w[1])] } : {}), f: p.fen(), u: s.uci, k: mate ? 'm' : 'b', me: g.me, who, at: g.at || g.date * 1000, i, h: g.coached ? 1 : undefined }); } was.push([p.fen(), s.uci]); if (was.length > 4) was.shift(); p = q; }); return o;
}
/** a new game is over: keep what was great */
export function keep(g) { const n = best(g, g.bot); if (!n.length) return 0; state.album = [...(state.album || []), ...n].slice(-60); save(); return n.length; }
/** everything there is, newest first */
export async function pages() { await you(); const old = ((YOU && YOU.games) || []).flatMap(g => best(g, 'cc')), have = new Set((state.album || []).map(x => x.f + x.u)); return [...(state.album || []), ...old.filter(x => !have.has(x.f + x.u))].sort((a, b) => b.at - a.at); }
const when = t => { const n = Math.round((new Date().setHours(12, 0, 0, 0) - new Date(t).setHours(12, 0, 0, 0)) / 864e5); return n < 1 ? 'today' : n === 1 ? 'yesterday' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }); };
const vs = x => { const b = botById(x.who); return b ? `against ${b.name}` : 'on chess.com'; };
export const card = (x, i) => { const p = new Pos(x.f), m = p.find(x.u); return `<button class="alc k${x.k}" data-do="alb" data-x="${i}"><span class="alb">${mini(p.play(m).fen(), { flip: x.me === 'b', last: [m.from, m.to] })}<i>${icon('play')}</i></span><b>${x.k === 'm' ? 'Checkmate' : 'Brilliant'}</b><small>${vs(x)}, ${when(x.at)}</small></button>`; };

export function album(host, o, nav) {
  let on = true, st = null, list = [], run = 0;
  const grid = () => { setTimeout(() => { const g = host.querySelector('.alg'); if (on && g && !host.querySelector('.mtc9')) { const d = document.createElement('div'); d.innerHTML = mateShelf(); g.parentNode.insertBefore(d.firstElementChild, g); const h = document.createElement('h2'); h.textContent = 'Brilliant moves and last moves'; g.parentNode.insertBefore(h, g); } }, 30); host.classList.remove('lock'); host.innerHTML = `<div class="page"><header class="pt"><span class="sy" style="background:var(--teal)">${icon('sparkles')}</span><div><h1>Your best moves</h1><p class="sub">Every brilliant move and every checkmate stays here. Tap one, and see it again.</p></div></header><div class="alg">${list.map(card).join('')}${Array.from({ length: Math.max(1, 8 - list.length) }, () => `<div class="alc no"><span class="alb"><em>?</em></span><b>Still empty</b><small>Your next great move</small></div>`).join('')}</div>${list.length < 3 ? `<button class="b p big" style="justify-self:start" data-do="play">${icon('swords')}Go and make one</button>` : ''}</div>`; };
  /** one page of the album as a scene */
  const show = async i => {
    const x = list[i], P = new Pos(x.f), m = P.find(x.u), Q = P.play(m), id = ++run, ok = () => on && id === run; if (!st) { host.innerHTML = ''; host.classList.add('lock'); st = new Stage(host, { strips: false, bar: false, cls: 'albm' }); st.root.addEventListener('leave', e => { e.stopPropagation(); run++; st = null; grid(); }); } const b = st.board; b.turn(x.me === 'b'); b.noFall = true; b.set(P, { anim: false, quiet: true }); b.enable(null);
    st.head({ ic: 'sparkles', col: 'var(--teal)', title: x.k === 'm' ? 'Checkmate' : 'Brilliant', sub: `${vs(x).replace(/^./, c => c.toUpperCase())}, ${when(x.at)}`, dots: list.length > 1 ? [list.length, i] : null }); st.say({ mood: 'happy', head: x.k === 'm' ? 'Remember this one?' : 'Look what you found!', text: x.h ? 'You had a little help in this game, but it still counts!' : 'Watch!', instant: true });
    st.controls(`<div class="act4${canClip() ? '' : ' two'}"><button class="b" data-do="re">${icon('repeat')}Once more</button>${canClip() ? `<button class="b" data-do="clp">${icon('video')}Clip</button>` : ''}${list.length > 1 ? `<button class="b p" data-do="nx">Next one${icon('arrow-right')}</button>` : `<button class="b" data-do="all">${icon('sparkles')}All of them</button>`}</div>`, { re: () => show(i), clp: () => { run++; clip({ f: x.f, u: x.u, k: x.k, me: x.me, pre: x.v, vs: vs(x).replace(/^./, c => c.toUpperCase()) }); }, nx: () => show((i + 1) % list.length), all: () => { run++; st = null; grid(); } });
    await wait(1100); if (!ok()) return; b.marks({ arrows: [[m.from, m.to, 'green']] }); await wait(900); if (!ok()) return; b.set(Q, { move: m, slow: true }); await wait(620); if (!ok()) return; b.judge(m.to, x.k === 'm' ? 'great' : 'brilliant', { big: 'soft' });
    if (x.k === 'm') { const k = Q.king(Q.turn), by = Q.attackers(k, x.me)[0]; st.ro.mood('hype', true); if (!(await moment(b, 'mate', { k, by, me: x.me }))) b.fall(k); } else { st.ro.mood('mind', true); await moment(b, 'brilliant', { s: m.to, piece: m.piece, t: sacrifice(P, m) === 'r' ? 'THE ROOOOK!!' : 'BRILLIANT!!' }); } if (!ok()) return;
    snd('good'); st.say({ mood: 'hype', head: x.k === 'm' ? 'And that was the game!' : 'Still brilliant!', text: `${words(headline(P, m, x.me))}.`, instant: true });
  };
  host.innerHTML = '<div class="page"><h1>Your best moves</h1></div>'; pages().then(L => { if (!on) return; list = L; if (o.i !== undefined && list[o.i]) show(+o.i); else grid(); });
  clicks(host, { mate9: id => { const g = matchById(id); if (g) nav('review', { game: g, at: g.steps.length - 1 }); }, alb: i => show(+i), play: () => nav('play') }); return { destroy() { on = false; run++; if (st) st.stopShow(); }, get st() { return st; } };
}
