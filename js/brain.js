// Starts the two engines once and shares them: Stockfish (what is best) and Maia (what a human would do).
import { Engine } from './engine.js';
import { loadBookSoftly } from './review.js';
import { state } from './store.js';

let eng = null, bad = false, died = 0;
export function engine() {
  if (eng) return eng;
  eng = new Engine(boot()); return eng;
}
/** a new one takes over when it dies, up to five times */
function boot() { const w = new Worker('engine/stockfish-19-lite-single.js'); w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); if (w.dead) return; w.dead = true; try { w.terminate(); } catch (x) { /* gone */ } if (++died > 5) { bad = true; return; } setTimeout(() => eng.revive(boot()), 150); }; return w; }
export const engineDead = () => bad;

let mw = null, n = 0, ready = null; const jobs = new Map();
export function maia() {
  if (ready) return ready;
  ready = new Promise(ok => {
    try { mw = new Worker('js/maia-worker.js'); } catch (e) { return ok(false); }
    mw.onmessage = e => { const j = jobs.get(e.data.id); if (j) { jobs.delete(e.data.id); j(e.data); } }; mw.onerror = () => ok(false);
    jobs.set(0, d => ok(!d.error)); mw.postMessage({ id: 0, url: new URL('engine/maia.wasm', document.baseURI).href }); setTimeout(() => ok(false), 45000);
  });
  return ready;
}
/** what would a human play? hist: positions, oldest first, the last one is the current one. {list:[{m,p}], v} or null */
export async function human(hist, elo, opp = elo) {
  if (!(await maia())) return null; const pos = hist[hist.length - 1], mv = pos.moves(); if (!mv.length) return null;
  const id = ++n, r = await new Promise(ok => { jobs.set(id, ok); mw.postMessage({ id, hist: hist.slice(-8).map(p => ({ b: p.b, t: p.turn })), elo, opp, moves: mv.map(m => m.uci) }); });
  return r.error ? null : { list: mv.map((m, i) => ({ m, p: r.p[i] })).sort((a, b) => b.p - a.p), v: r.v };
}
/** the network's scale for the player: measured on real games, it sits about 250 above chess.com */
export const myLevel = () => Math.max(600, Math.min(2400, (state.elo || 364) + 250));

let bk = null; export const book = () => bk || (bk = fetch('data/openings.json').then(r => r.json()).then(x => loadBookSoftly(x)).catch(() => null));
