// "Neigh or yeah?": the Neighsayer holds up his sign. Somebody wants to play a move, and he always says no. Who is right, he or the move?
// It trains the one habit that saves the most games: a look at the move before it is played. The questions come from data/neigh.json (engine and coach, made beforehand) and from the player's own games.
import { wave, no } from './special.js';
import { $, el, esc, icon, clicks, calm, wait, pick } from './ui.js';
import { Pos } from './chess.js';
import { Board, pieceImg } from './board.js';
import { state, save, xp } from './store.js';
import { play as snd, babble } from './sound.js';
import { confetti, burst, mid } from './fx.js';
import { mine, whichGame } from './pzdata.js';
import { profile } from './you.js';
import { getGame } from './store.js';
import { flat } from './coach.js';

/** what he can hold up. a new one for every round somebody wins. [words, how he looks] */
export const SIGNS = ['NEIGH', 'NOPE', 'HAY NO', 'STILL NO', 'WHY', 'ASK ME LATER', 'I SAID NO', 'NO (AGAIN)', 'NEVER', 'OK BUT NO', 'FINE.', 'GOOD HORSE'];
const TALK = {
  hi: ['You bring me moves. I bring you no.', 'Ten moves. Ten times no. Let\'s get this over with.', 'Go on. Ask me something. The answer is no.', 'I have a sign, and I know how to use it.'],
  ask: ['No.', 'Absolutely not.', 'I don\'t like it.', 'Who came up with this?', 'My grandmother would not play that.', 'No. Next one.', 'I can smell it from here.', 'Looks wrong. Feels wrong.', 'Don\'t.', 'Hm. No.', 'You would regret that.', 'I have seen horses fall for less.'],
  hesays: ['See?', 'I told you.', 'Every time. Every single time.', 'I said no, and it was no.', 'You agree with me. Disgusting.'],
  wrong: ['...fine.', 'Lucky.', 'It was good. I don\'t want to talk about it.', 'My sign was upside down.', 'Once. You were right once.', 'I need a new sign.'],
  youneigh: ['You said no too early. That is my job.', 'It was good. Even I know that. Secretly.', 'Somebody is more Neighsayer than I am.'],
  youyeah: ['I held up a sign. A whole sign.', 'Nobody ever reads it.', 'That is why I say no.', 'I would say I told you so. I told you so.'],
};
/** he remembers things. one line after every round somebody wins, in this order, and none of it is ever explained */
const KNOWS = ['There was another horse here. He asked the same questions.', 'He said yes to everything. That is how they got him.', 'I was going to be somebody, you know. Then she asked me to step on a square.', 'I said no. It is the only reason why I am still here.', 'She was very friendly about it. She put me on this hill, and gave me a sign.', 'Thirty-eight of them walked past me. I said no to every one. They laughed.', 'One of them came back. He didn\'t laugh any more.', 'He asked if he could borrow the sign. I said no. I think about that a lot.', 'If she asks you to step on it, you know what to say.', 'Say it with me. Neigh.', 'Good.', 'Now go. And take the sign with you.'];
const N = 10, S = () => (state.neigh = state.neigh || { n: 0, w: 0, best: 0, seen: [] });
let data = null; const load = () => data || (data = fetch('data/neigh.json').then(r => r.json()).catch(() => { data = null; return []; }));
/** the sign he holds right now */
export const signNow = () => SIGNS[Math.min(SIGNS.length - 1, S().w)];

/** ten questions: three from the own games when there are any, the rest as hard as the player is */
async function round() {
  const A = await load(), T = S(), lv = state.elo || 400, seen = new Set(T.seen), fit = A.filter(q => !seen.has(q.id)).sort((a, b) => Math.abs(a.r - lv - 60) - Math.abs(b.r - lv - 60)).slice(0, 46), own = []; if (fit.length < 12) T.seen = [];
  const M = mine(null, 6).filter(m => m.s.why && m.s.why.text && m.s.uci && m.s.bestUci && m.s.uci !== m.s.bestUci); M.slice(0, 3).forEach((m, i) => { const good = i === 1 && m.s.bestSay && m.s.bestSay.text; own.push({ id: 'o' + m.id, f: m.fen, a: m.prev, m: good ? m.s.bestUci : m.s.uci, y: good ? 1 : 0, h: good ? m.s.bestSay.head : m.s.why.head || '', t: good ? m.s.bestSay.text : m.s.why.text, l: good ? m.s.pv || [m.s.bestUci] : [m.s.uci, ...((m.s.reply && m.s.reply.pv) || m.s.rpv || [])], b: m.s.bestUci, own: good ? '' : whichGame(m.g).text }); });
  const P = own; const want = [0, 1, 0, 1, 1, 0, 1, 0, 0, 1].sort(() => Math.random() - .5), rest = [...fit].sort(() => Math.random() - .5); let yes = own.filter(x => x.y).length, no = own.length - yes; const goalY = want.filter(Boolean).length; for (const q of rest) { if (P.length >= N) break; if (q.y ? yes < goalY : no < N - goalY) { P.push(q); q.y ? yes++ : no++; } } for (const q of rest) if (P.length < N && !P.includes(q)) P.push(q);
  return P.sort(() => Math.random() - .5);
}

export function neigh(host, o, nav) { return new Neigh(host, o, nav); }
class Neigh {
  constructor(host, o, nav) {
    this.nav = nav; this.o = o; this.on = true; this.host = host; host.innerHTML = `<div class="ngh"><header class="ngt"><button class="b ic1" data-do="leave" aria-label="Leave">${icon('arrow-left')}</button><b>Neigh or yeah?</b><span class="ngd" aria-hidden="true"></span></header><div class="ngb"></div><div class="ngs"><div class="ngw"><p class="ngq"></p><p class="ngx"></p></div><button class="ngm" data-do="poke" aria-label="The Neighsayer"><img src="img/bots/neigh_neutral.webp" alt="" draggable="false"></button></div><div class="ngc"></div></div>`;
    this.b = new Board($('.ngb', host), {}); this.q = $('.ngq', host); this.x = $('.ngx', host); this.c = $('.ngc', host); this.b.set(new Pos(), { anim: false, quiet: true });
    clicks(host, { leave: () => nav('fun'), no: () => this.say(0), yes: () => this.say(1), next: () => this.next(), start: () => this.start(), again: () => this.start(), show: () => this.show(), poke: () => this.live && this.tell(pick(TALK.ask)) });
    this.key = e => { if (e.target.closest && e.target.closest('input,textarea')) return; if (this.live) { if (e.key === 'ArrowLeft') this.say(0); if (e.key === 'ArrowRight') this.say(1); } else if (this.wait && (e.key === 'Enter' || e.key === 'ArrowRight')) { e.preventDefault(); this.next(); } }; document.addEventListener('keydown', this.key);
    load(); this.hello();
  }
  destroy() { this.on = false; document.removeEventListener('keydown', this.key); }
  face(m) { const i = $('.ngm img', this.host), u = `img/bots/neigh_${m}.webp`; if (i.getAttribute('src') !== u) { i.src = u; if (!calm()) i.animate([{ transform: 'rotate(-4deg)' }, { transform: 'rotate(3deg)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); } }
  tell(t) { babble(this.q, t, 'neigh'); }
  dots() { $('.ngd', this.host).innerHTML = Array.from({ length: N }, (_, i) => `<i class="${i < this.r.length ? (this.r[i] ? 'ok' : 'no') : i === this.r.length ? 'nw' : ''}"></i>`).join(''); }
  hello() { const T = S(); this.face('neutral'); this.tell(pick(TALK.hi)); this.x.innerHTML = `Somebody wants to play a move. Is it good? <b>Yeah.</b> Does it lose something? <b>Neigh.</b>${T.best ? `<br>Your best: ${T.best} of ${N}.` : ''}`; this.c.innerHTML = `<button class="b p big wide" data-do="start">${icon('play')}Ten moves</button>`; }
  async start() { this.c.innerHTML = ''; this.r = []; this.list = null; await profile(getGame).catch(() => 0); const L = await round(); if (!this.on) return; if (L.length < 4) { this.x.textContent = 'The questions did not arrive. Try again in a moment.'; this.c.innerHTML = `<button class="b p big wide" data-do="start">${icon('rotate-ccw')}Again</button>`; return; } this.L = L; this.next(); }
  next() {
    if (!this.on) return; this.wait = false; const i = this.r.length; if (i >= this.L.length) return this.end(); const q = this.g = this.L[i]; let p; try { p = new Pos(q.f); this.mv = p.find(q.m); } catch (e) { this.mv = null; } if (!this.mv) { this.L.splice(i, 1); return this.next(); }
    this.p = p; this.b.turn(p.turn === 'b'); this.b.clear(); this.b.set(p, { quiet: true, last: q.a ? [q.a.slice(0, 2), q.a.slice(2, 4)].map(s => (s.charCodeAt(0) - 97) + 8 * (+s[1] - 1)) : null, arrows: [[this.mv.from, this.mv.to, 'blue']] }); this.dots(); this.face('neutral'); this.tell(pick(TALK.ask)); this.x.innerHTML = `<span class="me7" data-c="${p.turn}" title="You play ${p.turn === 'w' ? 'white' : 'black'}">${pieceImg(p.turn === 'w' ? 'K' : 'k')}<b>You</b></span> Would you play it?`; this.live = true;
    this.c.innerHTML = `<button class="b big nga no" data-do="no">Neigh</button><button class="b big nga ye" data-do="yes">Yeah</button>`;
  }
  async say(v) {
    if (!this.live) return; this.live = false; const q = this.g, ok = v === q.y; this.r.push(ok ? 1 : 0); this.dots(); const T = S(); if (!q.id.startsWith('o')) { T.seen.push(q.id); T.seen = T.seen.slice(-160); }
    snd(ok ? 'good' : 'bad'); if (ok) wave(this.b, this.mv.to); else no(this.b, this.mv.to); if (ok) { const [x, y, w] = this.b.center(this.mv.to); burst(x, y, ['#ffd34f', '#fff', '#8fca57'], 18, { kind: 'star', v: 6, z: w / 6, g: .05 }); } this.face(q.y ? 'happy' : 'neutral'); this.tell(pick(ok ? (q.y ? TALK.wrong : TALK.hesays) : v ? TALK.youyeah : TALK.youneigh));
    this.x.innerHTML = `<b class="${q.y ? 'gy' : 'gn'}">${q.y ? 'Yeah!' : 'Neigh!'} ${esc(flat(q.h || ''))}</b> ${esc(flat(q.t || ''))}${q.own ? `<small>${icon('history')}You played this in ${esc(q.own)}.</small>` : ''}`; this.c.innerHTML = `<button class="b big" data-do="show">${icon('rotate-ccw')}Once more</button><button class="b p big" data-do="next">${this.r.length >= this.L.length ? 'The result' : 'Next'}${icon('arrow-right')}</button>`; this.wait = true; await wait(260); if (this.on && this.wait) this.show();
  }
  /** plays what happens: the move, and the answer to it */
  async show() {
    const id = (this.sh = (this.sh || 0) + 1), q = this.g; let p = this.p; this.b.clear(); this.b.set(p, { quiet: true }); await wait(350); for (const [i, u] of (q.l.length ? q.l : [q.m]).slice(0, q.y ? 3 : 4).entries()) { if (!this.on || this.sh !== id || this.g !== q || !this.wait) return; const m = p.find(u); if (!m) break; p = p.play(m); this.b.set(p, { move: m, slow: true }); if (i === 1 && !q.y) this.b.marks({ arrows: [[m.from, m.to, 'red']] }); await wait(1050); }
  }
  end() {
    const T = S(), k = this.r.filter(Boolean).length, n = this.r.length, won = k >= Math.ceil(n * .8); T.n++; const first = k > T.best; T.best = Math.max(T.best, k); let sign = '', line = ''; if (won) { line = KNOWS[Math.min(T.w, KNOWS.length - 1)]; T.w++; sign = SIGNS[Math.min(T.w, SIGNS.length - 1)]; } const F = (state.fun = state.fun || {}), C = (F.cnt = F.cnt || {}); C.pz = (C.pz || 0) + n; xp(k, 'neigh'); save();
    this.live = this.wait = false; this.b.clear(); this.face(won ? 'sad' : 'happy'); this.tell(won ? line : k >= 5 ? 'Not bad. Not good. Come back.' : 'And that is why I have a sign.'); this.x.innerHTML = `<b class="ngr">${k} of ${n}</b>${won ? `<span class="ngn">His new sign</span><span class="nsg">${esc(sign)}</span>` : `<small>Eight of ten, and he needs a new sign.</small>`}${first && T.n > 1 ? '<small>Your best so far.</small>' : ''}`; this.c.innerHTML = `<button class="b big" data-do="leave">${icon('arrow-left')}Done</button><button class="b p big" data-do="again">Ten more</button>`; if (won) { confetti(90); snd('win'); } else snd('star'); if (this.o.road) import('./road.js').then(R => R.roadDone(this.o.road, won ? 'win' : 'ok'));
  }
}
