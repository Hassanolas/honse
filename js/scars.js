// The wall: every match that was lost comes back as somebody. They stand where the match went wrong, and wait.
// The fight starts at exactly that position, before the move that lost it. Beat them, and the picture gets crossed out.
import { cross9 } from './special.js';
import { $, $$, el, esc, icon, clicks, wait, calm, toast, sheet } from './ui.js';
import { state, save, xp } from './store.js';
import { typeOf, other, NAME } from './chess.js';
import { victim } from './flavor.js';
import { mini } from './board.js';
import { doll, stage9 } from './maker.js';
import { power } from './mikubot.js';
import { matches, idOf, whoIs } from './extra.js';
import { Story } from './rewatch.js';
import { you, here } from './you.js';
import { words } from './say.js';
import { noArrow } from './coach.js';
import { play as snd, babble } from './sound.js';
import { mood } from './music.js';
import { shake, fxOn, ring, burst } from './fx.js';

/** kind: [names, face, what they say when the fight starts, when they get hurt, when they win, when they fall] */
const WHO = {
  queen: [['The Queen Eater', 'The Widower', 'Long Fingers', 'Empty Throne', 'Her Last Guest'], { head: 'drop', eyes: 'one', mouth: 'teeth', hair: 'hood', more: 'crown', c: 0 }, 'She is still with me. Do you want to see her?', 'You looked at her this time.', 'Another crown for the shelf.', 'Take her. She never liked it here.'],
  rook: [['Tower Breaker', 'Brick', 'The Landlord', 'Rubble', 'Loose Stone'], { head: 'box', eyes: 'slits', mouth: 'teeth', hair: 'none', more: 'horns', c: 3 }, 'I took one wall. The house fell by itself.', 'So you do lock your doors.', 'Rent is due.', 'You can have the keys back.'],
  knight: [['The Horse Thief', 'Saddle', 'Empty Stable', 'Hoofprints', 'Cold Hay', 'The Rider'], { head: 'egg', eyes: 'tired', mouth: 'sewn', hair: 'fringe', more: 'thread', c: 1 }, 'You saw me coming. You looked the other way.', 'You noticed. Finally.', 'He followed me on his own.', 'He wants to go home with you.'],
  bishop: [['Crooked Line', 'The Undertaker', 'Mr. Diagonal', 'Long Shadow', 'From Afar'], { head: 'drop', eyes: 'rings', mouth: 'line', hair: 'hood', more: 'none', c: 4 }, 'From far away you never look at me.', 'You checked the corners.', 'Quiet, wasn\'t it?', 'I should have come closer.'],
  pawn: [['Small Change', 'The Collector', 'Crumbs', 'Pocket Thief', 'Just One'], { head: 'ball', eyes: 'button', mouth: 'small', hair: 'none', more: 'bow', c: 6 }, 'Only one pawn. That is what you said.', 'You count them now?', 'Small things add up.', 'Keep your pawn.'],
  fork: [['Both Hands', 'The Split', 'Two At Once', 'Crossroads'], { head: 'sheet', eyes: 'big', mouth: 'tongue', hair: 'tails', more: 'none', c: 2 }, 'You have two hands. So do I.', 'You only gave me one thing to hold.', 'Which one did you want to save?', 'My hands are empty.'],
  mate: [['The Last Door', 'The Locksmith', 'Nowhere To Go', 'Cold Hallway', 'Dead End'], { head: 'box', eyes: 'dots', mouth: 'none', hair: 'hood', more: 'tear', c: 5 }, 'Your king had one door. I stood in it.', 'You left a window open.', 'Locked.', 'You found a way out. Nobody does.'],
  missed: [['Got Away', 'Almost', 'So Close', 'One Step Late', 'What If'], { head: 'ball', eyes: 'big', mouth: 'tongue', hair: 'bob', more: 'glasses', c: 3 }, 'You had me. You really had me.', 'Oh. You see it this time.', 'And gone again.', 'Fine. You were always faster.'],
  trade: [['Bad Deal', 'The Merchant', 'Fair Enough', 'Small Print'], { head: 'tower', eyes: 'button', mouth: 'line', hair: 'bun', more: 'plaster', c: 7 }, 'We shook hands on it. Remember?', 'You read the small print.', 'Pleasure doing business.', 'No refunds. Except this one.'],
  other: [['The Stranger', 'Grey Day', 'Nobody', 'Quiet Loss', 'Fog', 'Late Evening'], { head: 'ball', eyes: 'sewn', mouth: 'small', hair: 'spikes', more: 'phones', c: 0 }, 'You don\'t know why you lost. I do.', 'So you have a plan today.', 'It just slipped away, didn\'t it?', 'Now you know.'],
};
const kindOf = s => { const w = s.why || {}, k = w.k || '', v = victim(w); return w.head === 'Bad trade' ? 'trade' : /^(missMate|missed|miss)/.test(k) && !/hang|ignored/.test(k) ? 'missed' : /mate/i.test(k) ? 'mate' : /fork/.test(k) ? 'fork' : WHO[v] ? v : 'other'; };
const day = g => new Date(g.at || g.date * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), BAD = ['mistake', 'miss', 'blunder'], hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 900000; return 100000 + h; };
let memo = null;
/** one for every match that was not won and had a moment where it went wrong. oldest first */
export function scars() {
  const M = matches(), key = M.map(idOf).join(); if (memo && memo.key === key) return memo.L; const L = [], N = {};
  for (const g of M) {
    if (g.res === 'win' || /^own-9/.test(g.bot || '') || g.last) continue; try {
      const S = new Story(g); let b = -1; for (let i = Math.max(5, S.b0); i < S.n; i++) { const s = S.S[i]; if (s.turn !== S.me || !BAD.includes(s.c) || (s.wb ?? S.P[i]) < .35 || S.pos[i].moves().length < 3) continue; if (b < 0 || (s.loss || 0) > (S.S[b].loss || 0)) b = i; } if (b < 0) continue;
      const s = S.S[b], k = kindOf(s), W = WHO[k], n = N[k] = (N[k] || 0) + 1, id = idOf(g), nm = W[0][(n - 1) % W[0].length] + (n > W[0].length ? `, ${['', 'the second', 'the third', 'the fourth'][Math.floor((n - 1) / W[0].length)] || 'again'}` : ''), look = { ...W[1] }; if (n % 3 === 2) { look.more = ['tear', 'plaster', 'horns', 'phones'][n % 4]; look.c = (look.c + 3) % 7; } else if (n > 1) { look.eyes = ['slits', 'rings', 'one', 'dots'][n % 4]; look.c = (look.c + 5) % 7; }
      const lv = Math.max(250, Math.min(g.opp || 900, (state.elo || 400) + 200)); L.push({ id, g, i: b, k, n: nm, f: look, lv, v: s.wb ?? S.P[b], p: S.pos[b], last: b ? S.mv[b - 1] : null, mv: S.mv[b], best: s.bestUci, no: S.no(b), why: s.why ? words(noArrow(s.why.head)) : 'It slipped away', bot: `own-9${hash(id)}`, W });
    } catch (e) { /* not readable */ }
  }
  memo = { key, L }; return L;
}
export const scarWon = id => ((state.scr = state.scr || {})[id] || 0);
/** the opponent for the match page */
const body = x => ({ id: x.bot, n: x.n, lv: x.lv, f: x.f, h: x.W[2], w: x.W[4], l: x.W[5], st: '' });
export function duelWith(x) { stage9(body(x)); return { bot: x.bot, me: x.g.me, clock: null, coach: true, fun: 'free', scar: x.id, leave: 'wall', start: { fen: x.p.fen(), name: 'the moment it went wrong' } }; }

/** the rules of the fight. it has the same doors as the tricks of the last fights, so a match can carry it */
export class Scar {
  constructor(G, keep) {
    this.G = G; this.x = scars().find(q => q.id === G.cfg.scar) || { n: G.bot.name, W: WHO.other, v: .5 }; this.s = { h: 3, k: 0, ...(keep ? keep.s : {}) }; this.old = 1; this.v0 = Math.min(.8, Math.max(.35, this.x.v)); G.st.root.classList.add('last8');
    this.e = el('<button class="msn trk8" aria-label="Your hearts"></button>'); $('.hd .more', G.st.root).before(this.e); this.e.addEventListener('click', () => this.tell()); this.chip(); const hb = $('.ev', G.st.root); if (hb) { hb.classList.add('hb8'); this.hb = hb; hb.style.setProperty('--h', this.health()); }
  }
  get keep() { return { s: this.s, k: {} }; }
  chip() { this.e.innerHTML = [0, 1, 2].map(i => `<i class="hrt9${i < this.s.h ? '' : ' no'}">${icon('heart')}</i>`).join(''); }
  tell() { sheet(`<div class="msw"><span class="sy">${icon('swords')}</span><div><h2 class="h">${esc(this.x.n)}</h2><p>Your position from a match you lost, right before the move that lost it.</p><p><b>The bar</b> is how good it still looks for your opponent. Strong moves empty it.</p><p><b>Your three hearts:</b> a mistake costs one, and the move goes back.</p><p><b>You win</b> with checkmate, or when you stay clearly ahead for three moves.</p></div></div>`); }
  /** what is left of him: how good it looks for him, compared with the start */
  health() { const G = this.G; let w = this.x.v; for (let i = G.nodes.length - 1; i > G.base; i--) { const n = G.nodes[i]; if (n.wa !== undefined) { w = G.nodes[i - 1].pos.turn === G.me ? n.wa : 1 - n.wa; break; } } if (G.over) return G.res && G.res.win === G.me ? 0 : Math.max(.2, 1 - w); return Math.max(.04, Math.min(1, (1 - w) / (1 - this.v0) * .97)); }
  bar() { const h = this.health(), o = this.old; this.old = h; if (this.hb) this.hb.style.setProperty('--h', h.toFixed(3)); return `<span class="lhp8" role="img" aria-label="${Math.round(h * 100)} percent left" style="--v:${h.toFixed(3)};--o:${o.toFixed(3)}"><i></i><b></b></span>`; }
  paint() { /* nothing on the board */ } only() { return null; } may() { return ''; } over() { return null; } pin() { /* none */ } mark() { /* the hearts never come back */ } back() { this.s.k = 0; } before() { return Promise.resolve(); } after() { return Promise.resolve(false); }
  async think() { return null; }
  /** a mistake costs a heart, and the move does not count */
  async mine(prev, n, end) {
    const G = this.G; if (end.over || !BAD.includes(n.c)) { if (!this.first && n.c) { this.first = 1; if (this.x.best && n.m.uci === this.x.best) { snd('star'); G.chat('ouch'); toast('The move you missed back then.'); } } return ''; }
    this.s.h--; this.s.k = 0; this.chip(); snd('boss'); const [x, y, w] = G.b.center(n.m.to); if (!calm()) { ring(x, y, '#ff5f52', w * 1.8, 8, .5); this.e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: 380 }); }
    const t = n.why ? esc(noArrow(n.why.text)) : ''; G.st.say({ mood: this.s.h ? 'shock' : 'sad', badge: n.c, head: this.s.h ? `That costs a heart. ${this.s.h === 1 ? 'One is' : 'Two are'} left.` : 'That was your last heart.', text: t, loud: true }); if (n.why && n.why.ar) G.b.marks({ arrows: n.why.ar }); await wait(calm() ? 900 : 2600); if (!G.on || G.cur !== n) return ''; if (!this.s.h) { setTimeout(() => G.finish({ win: other(G.me), why: 'hearts' }), 60); return 'no'; } return 'no';
  }
  /** clearly ahead for three moves: he gives up */
  async late(prev, n) { if (n.wa === undefined) return null; this.s.k = n.wa >= .93 ? this.s.k + 1 : 0; return this.s.k >= 3 ? { win: this.G.me, why: 'boss' } : null; }
  off() { this.G.st.root.classList.remove('ang8'); }
}
/** who it is, where it was, what happened there */
export async function appear(T) {
  const G = T.G, x = T.x, id = G.bot.id, n = el(`<div class="ent8 scr9" style="--c:#c3122d"><i class="ry8"></i><div class="et8"><small>${x.g ? `${esc(day(x.g))}, move ${x.no}` : 'A lost match'}</small><h2>${esc(x.n)}</h2></div><div class="ep8"><img src="img/bots/${id}_neutral.webp" alt=""><p class="fsy"></p></div><div class="ec8"><span class="sy">${icon('heart')}</span><div><b>${esc(x.why || 'It slipped away')}</b><p>You lost this match here. A mistake costs a heart, you have three. Checkmate him, or stay clearly ahead for three moves.</p></div></div><button class="b p big">${icon('swords')}Fight!</button></div>`); G.st.root.append(n);
  mood('tense'); snd('boss'); const go = new Promise(r => $('button', n).addEventListener('click', r)), key = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); $('button', n).click(); } }; document.addEventListener('keydown', key, true); go.then(() => document.removeEventListener('keydown', key, true)); setTimeout(() => { const p = $('.fsy', n); if (!p || !n.isConnected) return; p.classList.add('on'); babble(p, x.W[2], id, 26); }, calm() ? 60 : 700); await go; snd('slam'); n.classList.add('out'); await wait(300); n.remove();
}
/** crossed out */
let just = ''; export function scarDone(id) { just = id; const T = (state.scr = state.scr || {}), first = !T[id]; T[id] = Date.now(); save(); if (first) xp(25, 'game'); return first; }

// ---------- the wall
const face = (x, m = 'neutral') => doll(x.f, m);
export function wall(host, o, nav) {
  let on = true, at = o.x || null; const draw = () => {
    const L = scars().slice().reverse(), W = L.filter(x => scarWon(x.id)), open = L.filter(x => !scarWon(x.id)), cur = L.find(x => x.id === at) || open[0] || L[0]; if (!on) return;
    if (!L.length) { host.innerHTML = `<div class="page wal9"><header class="wlh9"><h1>The wall</h1></header><div class="wle9"><p>${here() ? 'Nobody here yet. A match you lose hangs here afterwards.' : 'One moment…'}</p></div></div>`; return; }
    const won = scarWon(cur.id); host.innerHTML = `<div class="page wal9"><header class="wlh9"><h1>The wall</h1><p>${W.length} of ${L.length} crossed out</p></header>
      <section class="wlm9"><div class="wlp9${won ? ' ok' : ''}">${face(cur, won ? 'sad' : 'neutral')}${won ? '<i class="wlx9"></i>' : ''}</div><div class="wlt9"><small>Against ${esc(whoIs(cur.g) === 'chess.com' ? 'somebody on chess.com' : whoIs(cur.g))}, ${day(cur.g)}</small><h2>${esc(cur.n)}</h2><p>Move ${cur.no}. ${esc(cur.why)}. ${cur.v > .65 ? 'You were winning until then.' : cur.v > .45 ? 'It was still even until then.' : 'It was not lost until then.'}</p><div class="row"><button class="b p big" data-do="go" data-x="${esc(cur.id)}">${icon('swords')}${won ? 'Once more' : 'Fight'}</button><button class="b big" data-do="see" data-x="${esc(cur.id)}">${icon('film')}The match</button></div></div><div class="wlb9">${mini(cur.p.fen(), { flip: cur.g.me === 'b', last: cur.last ? [cur.last.from, cur.last.to] : null })}<small>Here you sit down again</small></div></section>
      <section class="wlg9">${L.map(x => `<button data-do="pick" data-x="${esc(x.id)}" class="${scarWon(x.id) ? 'ok' : ''}" aria-pressed="${x === cur}"><span>${face(x)}${scarWon(x.id) ? '<i class="wlx9"></i>' : ''}</span><b>${esc(x.n)}</b><small>${day(x.g)}</small></button>`).join('')}</section></div>`;
  };
  if (just && !at) at = just; draw(); if (just) { const b = $('.wlp9', host); just = ''; cross9(b); } if (!here()) you().then(() => { memo = null; if (on) draw(); }); clicks(host, { pick: id => { at = id; snd('tab'); const t = host.scrollTop; draw(); host.scrollTop = innerWidth < 860 ? 0 : t; }, go: id => { const x = scars().find(q => q.id === id); if (x) nav('game', duelWith(x)); }, see: id => { const x = scars().find(q => q.id === id); if (x) nav('review', { game: x.g, at: x.i }); } });
  return { destroy() { on = false; } };
}
/** the way to it, on the page with the matches */
export function wallBand() { const L = scars(); if (!L.length) return ''; const W = L.filter(x => scarWon(x.id)).length, S = L.filter(x => !scarWon(x.id)).slice(-4).reverse(); return `<button class="wbn9" data-do="wall"><span class="wbf9">${(S.length ? S : L.slice(-4)).map(x => `<i>${face(x)}</i>`).join('')}</span><span class="wbt9"><b>The wall</b><small>${W === L.length ? 'All of them crossed out' : `Your lost matches want to fight. ${W} of ${L.length} beaten`}</small></span>${icon('chevron-right')}</button>`; }
/** the match that was just lost: does it hang there now? */
export const hangs = id => { memo = null; return scars().find(x => x.id === String(id)) || null; };
void NAME; void typeOf; void shake; void fxOn; void burst; void $$; void power;
