// Talks to Stockfish (running in a worker) and hands back tidy results.
// Every score is from the side to move: cp = hundredths of a pawn, mate = moves to mate (negative: getting mated).

/** more pieces than pawns could ever turn into: the engine doesn't survive that, so it is never asked */
const impossible = fen => { const b = fen.split(' ')[0]; for (const k of ['PNBRQK', 'pnbrqk']) { const [p, n, i, r, q, w] = [...k].map(c => b.split(c).length - 1); if (w !== 1 || p > 8 || p + Math.max(0, n - 2) + Math.max(0, i - 2) + Math.max(0, r - 2) + Math.max(0, q - 1) > 8) return true; } return false; };

export class Engine {
  constructor(port) {
    this.queue = []; this.run = null; this.cache = new Map(); this.ready = new Promise(ok => { this._ok = ok; }); this._plug(port);
  }
  _plug(port) { this.port = port; this.up = false; this.opt = {}; port.onmessage = e => { const d = typeof e === 'string' ? e : e.data; for (const l of String(d).split('\n')) this._line(l.trim()); }; this.send('uci'); }
  /** it died: the question it died of gets no answer, everything else goes on with a new one */
  revive(port) { const r = this.run; this.run = null; this._plug(port); if (r && !r.dropped) r.done(null); }
  send(s) { this.port.postMessage(s); }
  set(k, v) { if (this.opt[k] !== v) { this.opt[k] = v; this.send(`setoption name ${k} value ${v}`); } }

  _line(l) {
    if (l === 'uciok') { this.up = true; this._ok(); this._next(); return; }
    const r = this.run; if (!r) return;
    if (l.startsWith('info ') && l.includes(' pv ')) {
      if (/ (lower|upper)bound /.test(l)) return;
      const d = +l.match(/ depth (\d+)/)[1], k = +(l.match(/ multipv (\d+)/) || [0, 1])[1], s = l.match(/ score (cp|mate) (-?\d+)/);
      if (!s) return;
      const pv = l.split(' pv ')[1].split(' ');
      r.lines[k - 1] = { uci: pv[0], pv, depth: d, [s[1]]: +s[2] };
      if (r.onInfo && k === 1) r.onInfo(r.lines[0]);
    } else if (l.startsWith('bestmove')) {
      this.run = null;
      const lines = r.lines.filter(Boolean), out = { lines, best: l.split(' ')[1], depth: lines[0]?.depth || 0 };
      if (r.dropped) r.done(null);
      else { if (this.cache.size > 600) this.cache.delete(this.cache.keys().next().value); this.cache.set(r.key, out); r.done(out); }
      this._next();
    }
  }
  _next() {
    if (this.run || !this.up || !this.queue.length) return;
    this.queue.sort((a, b) => b.prio - a.prio || a.n - b.n);
    const r = this.run = this.queue.shift();
    this.set('Skill Level', r.skill ?? 20);
    this.set('MultiPV', r.multipv);
    this.send('position fen ' + r.fen);
    this.send('go ' + [r.depth ? 'depth ' + r.depth : '', r.time ? 'movetime ' + r.time : '', r.only ? 'searchmoves ' + r.only.join(' ') : ''].filter(Boolean).join(' '));
  }
  /** look at a position. opts: depth, time (ms cap), multipv, only (uci moves), prio, tag, skill, onInfo. Resolves null when dropped. */
  look(fen, o = {}) {
    if (impossible(fen)) return Promise.resolve(null);
    const r = { fen, depth: o.depth ?? 12, time: o.time, multipv: o.multipv ?? 1, only: o.only, prio: o.prio ?? 0, tag: o.tag, skill: o.skill, onInfo: o.onInfo, lines: [], n: this.n = (this.n || 0) + 1 };
    r.key = [fen, r.depth, r.time || '', r.multipv, r.only || '', r.skill ?? ''].join('|');
    const hit = this.cache.get(r.key); if (hit) return Promise.resolve(hit);
    // somebody already asked exactly this: wait for the same answer, and let it hurry when this one is more urgent
    const same = [this.run, ...this.queue].find(x => x && !x.dropped && x.key === r.key && !r.onInfo); if (same) return new Promise(ok => { const d = same.done; same.done = x => { d(x); ok(x); }; if (r.prio > same.prio) { same.prio = r.prio; same.tag = r.tag; if (same !== this.run) this._push(same); } });
    return new Promise(done => { r.done = done; this.queue.push(r); this._push(r); this._next(); });
  }
  /** let an urgent one through, put the one that is running back */
  _push(r) {
    const old = this.run; if (!old || old.dropped || r.prio <= old.prio || old.tag === 'game') return;
    this.queue.push({ ...old, lines: [], dropped: false }); old.dropped = true; old.done = () => {}; this.send('stop');
  }
  drop(tag) {
    this.queue = this.queue.filter(r => { if (r.tag === tag) { r.done(null); return false; } return true; });
    if (this.run && this.run.tag === tag && !this.run.dropped) { this.run.dropped = true; this.send('stop'); }
  }
}

/** winning chances 0..1 for a score of the side to move */
export function win(l) {
  if (!l) return .5;
  if (l.mate !== undefined) return l.mate > 0 ? 1 : 0;
  return 1 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, l.cp))));
}
/** the same for somebody of this level. where both players still make many mistakes, an advantage is worth less, so a slip costs less */
export const slope = lv => .0019 + .0008 * Math.max(100, Math.min(3000, lv)) / 1000;
export function winAt(l, lv) { if (!l) return .5; if (l.mate !== undefined) return l.mate > 0 ? 1 : 0; return 1 / (1 + Math.exp(-slope(lv) * Math.max(-1500, Math.min(1500, l.cp)))); }
/** one comparable number in pawns, mates counted as very large */
export const pawns = l => (l.mate !== undefined ? (l.mate > 0 ? 100 - l.mate : -100 - l.mate) : l.cp / 100);
