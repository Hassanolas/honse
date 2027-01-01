// Like them: twelve famous matches. They play by themselves, and at the moments everybody still talks about it is your move.
import { $, el, esc, icon, clicks, wait, calm } from './ui.js';
import { Pos, START, other } from './chess.js';
import { Stage } from './stage.js';
import { mini } from './board.js';
import { state, save, xp } from './store.js';
import { play as snd } from './sound.js';
import { confetti, burst } from './fx.js';
import { moment } from './moments.js';
import { MASTERS } from '../data/masters.js';

const D = () => { const F = (state.fun = state.fun || {}); return (F.mst = F.mst || {}); }, keys = g => Object.keys(g.k).map(Number), full = g => keys(g).length * 3;
export const mastersDone = () => Object.values(D()).filter(x => x > 0).length;
const posAt = (g, n) => { let p = new Pos(START); const M = g.m.split(' '); for (let i = 0; i < n; i++) p = p.go(M[i]); return p; };
export function masters(host, o, nav) { return o.i ? new Play(host, MASTERS.find(g => g.id === o.i) || MASTERS[0], nav) : page(host, nav); }
function page(host, nav) {
  const d = D(); host.innerHTML = `<div class="page msp9"><header class="pt"><span class="sy" style="background:var(--gold)">${icon('landmark')}</span><div><h1>Like them</h1><p class="sub">Famous matches. At the moments people still talk about, it is your move.</p></div></header><div class="msg9">${MASTERS.map(g => { const k = keys(g), p = posAt(g, k[Math.min(1, k.length - 1)]), s = d[g.id]; return `<button data-do="go" data-x="${g.id}"><span>${mini(p.fen(), { flip: g.me === 'b' })}${s ? `<i>${s}<small>/${full(g)}</small></i>` : ''}</span><b>${esc(g.t)}</b><small>${esc(g.who)}<br>${esc(g.w)}</small></button>`; }).join('')}</div></div>`; clicks(host, { go: i => nav('masters', { i }) }); return {};
}
class Play {
  constructor(host, g, nav) {
    Object.assign(this, { g, nav, on: true, i: 0, got: 0, res: [], try: 0, fast: false }); this.M = g.m.split(' '); this.K = keys(g); this.pos = new Pos(START); this.st = new Stage(host, { onMove: m => this.tried(m), strips: false, bar: false, cls: 'mst9' }); this.b = this.st.board; this.b.turn(g.me === 'b'); this.b.noFall = true; this.b.set(this.pos, { anim: false, quiet: true }); this.st.root.addEventListener('leave', e => { e.stopPropagation(); nav('masters'); });
    this.head(); this.st.say({ mood: 'happy', loud: true, head: g.t, text: `${esc(g.w)}. You are <b>${esc(g.who)}</b>, with ${g.me === 'w' ? 'White' : 'Black'}. On the other side: ${esc(g.foe)}.<br>${esc(g.s)}` }); this.st.controls(`<button class="b p big wide" data-do="go">${icon('play')}Start</button>`, { go: () => { this.st.controls(`<button class="b" data-do="fast">${icon('fast-forward')}Faster</button>`, { fast: () => { this.fast = true; } }); this.run(); } });
  }
  destroy() { this.on = false; this.st.stopShow(); }
  head() { this.st.head({ ic: 'landmark', col: 'var(--gold)', title: this.g.who, sub: esc(this.g.w), dots: [this.K.length, this.res.length, this.res.map(r => (r === 3 ? 'ok' : r ? 'hf' : 'no'))] }); }
  /** it plays by itself until the next big moment */
  async run() {
    const id = this.id = (this.id || 0) + 1, ok = () => this.on && this.id === id; while (ok() && this.i < this.M.length && !this.K.includes(this.i)) { const near = this.K.find(k => k > this.i) - this.i, m = this.pos.find(this.M[this.i]), last = this.i === this.M.length - 1; this.pos = this.pos.play(m); this.i++; this.b.set(this.pos, { move: m, slow: !this.fast && near < 4 }); if (!this.fast && near < 5 && near > 0) this.st.say({ mood: 'neutral', head: this.pos.turn === this.g.me ? 'They play' : `${esc(this.g.who.split(' ').pop())} plays`, text: '', instant: true, mute: true }); await wait(this.fast ? 130 : near < 4 ? 900 : 420); if (last) break; } if (!ok()) return; if (this.i >= this.M.length) return this.end(); this.ask();
  }
  ask() { this.try = 0; this.b.enable(this.g.me); this.b.marks({ arrows: [] }); this.st.say({ mood: 'think', loud: true, head: 'Now you.', text: this.res.length ? 'What did they still talk about the next day?' : 'This is one of those moments. What would you play?' }); this.st.controls(`<button class="b" data-do="hint">${icon('lightbulb')}Which piece?</button><button class="b" data-do="tell">${icon('eye')}Show me</button>`, { hint: () => this.hint(), tell: () => this.solve(0) }); }
  hint() { const m = this.pos.find(this.M[this.i]); this.try = Math.max(1, this.try + 1); this.b.marks({ lit: [[m.from, 'teal']] }); this.st.say({ mood: 'point', head: 'This one.', text: 'Where does it go?', instant: true }); }
  async tried(m) {
    const want = this.M[this.i]; if (m.uci === want) return this.solve(Math.max(1, 3 - this.try)); const q = this.pos.play(m), mate = q.inCheck() && !q.moves().length; this.b.enable(null); this.b.set(q, { move: m }); if (mate) { this.st.say({ mood: 'hype', head: 'That is checkmate, too!', text: 'But they played something else. Look.', instant: true }); await wait(1500); if (!this.on) return; this.b.set(this.pos, { quiet: true }); return this.solve(3); } snd('bad'); this.try++; await wait(620); if (!this.on) return; this.b.set(this.pos, { quiet: true, slow: true }); this.b.enable(this.g.me);
    if (this.try >= 3) return this.solve(0); const w = this.pos.find(want); this.st.say({ mood: 'oops', head: this.try === 1 ? 'Not that one.' : 'Still not.', text: this.try === 1 ? 'One more. It is braver than you think.' : 'Look at the piece on the lit square.', instant: true }); if (this.try === 2) this.b.marks({ lit: [[w.from, 'teal']] });
  }
  async solve(pts) {
    const id = this.id = (this.id || 0) + 1, m = this.pos.find(this.M[this.i]), n = this.i, was = this.pos; this.b.enable(null); this.res.push(pts); this.got += pts; this.head(); this.st.controls(''); this.pos = this.pos.play(m); this.i++; if (!pts) { this.b.marks({ arrows: [[m.from, m.to, 'green']] }); await wait(900); if (!this.on || this.id !== id) return; } this.b.set(this.pos, { move: m, slow: true }); if (pts) { const [x, y, w] = this.b.center(m.to); setTimeout(() => this.on && burst(x, y, ['#ffc94d', '#fff'], 18, { kind: 'star', z: w / 7, g: .03 }), 420); snd(pts === 3 ? 'great' : 'good'); } void was; void other;
    await this.st.say({ mood: pts === 3 ? 'hype' : pts ? 'happy' : 'neutral', loud: true, head: pts === 3 ? `Like ${esc(this.g.who.split(' ').pop())}.` : pts ? 'There it is.' : 'This one.', text: esc(this.g.k[n]) }); if (!this.on || this.id !== id) return; this.st.controls(`<button class="b p big wide" data-do="go">Go on${icon('arrow-right')}</button>`, { go: () => { this.fast = false; this.st.controls(`<button class="b" data-do="fast">${icon('fast-forward')}Faster</button>`, { fast: () => { this.fast = true; } }); this.run(); } });
  }
  async end() {
    const g = this.g, d = D(), best = Math.max(d[g.id] || 0, this.got), first = !d[g.id]; d[g.id] = best; save(); xp(10 + this.got, 'master'); this.b.enable(null); if (g.x) { const k = this.pos.king(this.pos.turn), by = this.pos.attackers(k, g.me)[0]; if (calm() || !(await moment(this.b, 'mate', { k, by, me: g.me }))) this.b.fall(k); } if (!this.on) return; const all = full(g), n = MASTERS.findIndex(x => x.id === g.id), nx = MASTERS[(n + 1) % MASTERS.length]; if (this.got >= all * .7) confetti(90); snd('win');
    this.st.say({ mood: this.got >= all * .7 ? 'hype' : 'happy', head: `${this.got} of ${all}`, text: `${g.x ? 'Checkmate.' : `And ${esc(g.foe)} gave up.`} ${this.got === all ? 'Every single one. People would have thrown gold coins.' : first ? 'Now you have seen it. Once more, and you know it by heart.' : `Your best: ${best}.`}`, loud: true }); this.st.controls(`<button class="b" data-do="re">${icon('rotate-ccw')}Once more</button><button class="b p" data-do="nx">${esc(nx.t)}${icon('arrow-right')}</button>`, { re: () => this.nav('masters', { i: g.id }), nx: () => this.nav('masters', { i: nx.id }) });
  }
}
void $; void el;
