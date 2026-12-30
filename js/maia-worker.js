// Worker around engine/maia.wasm: "which move would a human of this rating play here?"
// Message in:  {id, url} to load, or {id, hist: [{b: 64 letters, t: 'w'|'b'}] oldest first, elo, opp, moves: [uci]}
// Message out: {id, p: [probability per move], v: [loss, draw, win]} or {id, error}
/* global WebAssembly */
const scope = typeof self !== 'undefined' ? self : globalThis;
const T = { P: 0, N: 1, B: 2, R: 3, Q: 4, K: 5, p: 6, n: 7, b: 8, r: 9, q: 10, k: 11 };
let M = null, inp = null;
const flip = s => s ^ 56;
const sqr = (u, i) => (u.charCodeAt(i) - 97) + (u.charCodeAt(i + 1) - 49) * 8;

async function load(url) {
  let r; try { r = await WebAssembly.instantiateStreaming(fetch(url)); } catch (e) { r = await WebAssembly.instantiate(await (await fetch(url)).arrayBuffer()); }
  use(r.instance.exports);
}
function use(x) { M = x; M.init(); inp = new Float32Array(M.memory.buffer, M.input(), 64 * 96); }

function think({ hist, elo, opp, moves }) {
  inp.fill(0);
  const h = hist.slice(-8); while (h.length < 8) h.unshift(h[0]);
  h.forEach((p, k) => { const w = p.t === 'w'; for (let i = 0; i < 64; i++) { const c = p.b[i]; if (!c) continue; const own = w ? c : c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); inp[(w ? i : flip(i)) * 96 + k * 12 + T[own]] = 1; } });
  const ptr = M.run(elo, opp), o = new Float32Array(M.memory.buffer, ptr, 4355), w = h[7].t === 'w';
  const l = moves.map(u => { let a = sqr(u, 0), b = sqr(u, 2); if (!w) { a = flip(a); b = flip(b); } return u.length > 4 ? o[4096 + (a & 7) * 32 + (b & 7) * 4 + 'qrbn'.indexOf(u[4])] : o[a * 64 + b]; });
  const m = Math.max(...l), e = l.map(x => Math.exp(x - m)), s = e.reduce((x, y) => x + y, 0);
  const v = [o[4352], o[4353], o[4354]], vm = Math.max(...v), ve = v.map(x => Math.exp(x - vm)), vs = ve[0] + ve[1] + ve[2];
  return { p: e.map(x => x / s), v: ve.map(x => x / vs) };
}
if (typeof importScripts === 'function') scope.onmessage = async e => { const d = e.data; try { if (d.url) { await load(d.url); scope.postMessage({ id: d.id }); } else scope.postMessage({ id: d.id, ...think(d) }); } catch (x) { scope.postMessage({ id: d.id, error: String(x && x.message || x) }); } };
scope.__maia = { use, think }; // lets the tests run it without a worker
