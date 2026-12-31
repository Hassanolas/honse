// "Everything in black and white", a switch for the MARETU looks, off unless somebody wants it. Every picture is turned grey once and then kept: a filter in the style sheet would be worked out again in every frame, and that stutters on phones.
import { state } from './store.js';

const WANT = /(^|\/)img\/(bots|room|land|honse|hero|fun)\/(?!rv_)[\w-]+\.webp$/, made = new Map(), run = new Map(); let eye = null, bad = false, W = null, n = 0; const back = new Map();
/** colours are the normal way, in the MARETU looks too. black and white only for somebody who switched it on */
export const greyOn = () => !bad && /^gry/.test(state.set.look || '') && state.set.gall === 1;
/** the same sum in the worker and on the page: grey, a bit more contrast */
const SUM = 'p => { for (let k = 0; k < p.length; k += 4) { if (!p[k + 3]) continue; const v = (.299 * p[k] + .587 * p[k + 1] + .114 * p[k + 2] - 128) * 1.17 + 121; p[k] = p[k + 1] = p[k + 2] = v; } }';
const sum = p => { for (let k = 0; k < p.length; k += 4) { if (!p[k + 3]) continue; const v = (.299 * p[k] + .587 * p[k + 1] + .114 * p[k + 2] - 128) * 1.17 + 121; p[k] = p[k + 1] = p[k + 2] = v; } };
function worker() {
  if (W !== null) return W; try { if (typeof OffscreenCanvas === 'undefined') throw 0; const src = `const sum = ${SUM}; onmessage = async e => { const [id, url] = e.data; try { const i = await createImageBitmap(await (await fetch(url)).blob()), c = new OffscreenCanvas(i.width, i.height), g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, i.width, i.height); sum(d.data); g.putImageData(d, 0, 0); postMessage([id, await c.convertToBlob({ type: 'image/webp', quality: .92 })]); } catch (x) { postMessage([id, null]); } };`; W = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); W.onmessage = e => { const f = back.get(e.data[0]); back.delete(e.data[0]); if (f) f(e.data[1]); }; W.onerror = () => { W = false; for (const f of back.values()) f(null); back.clear(); }; } catch (e) { W = false; } return W;
}
/** on the page itself, when there is no worker for it. one picture after the other, so nothing waits for long */
let line = Promise.resolve(); const here = url => (line = line.then(async () => { await new Promise(r => setTimeout(r, 0)); const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const d = g.getImageData(0, 0, c.width, c.height); sum(d.data); g.putImageData(d, 0, 0); return new Promise(r => c.toBlob(r, 'image/webp', .92)); }).catch(() => null));
const abs = u => new URL(u, document.baseURI).href;
function make(u) {
  if (run.has(u)) return run.get(u); const w = worker(), p = (w ? new Promise(r => { const id = ++n; back.set(id, r); w.postMessage([id, abs(u)]); }).then(b => b || here(abs(u))) : here(abs(u))).then(b => { const x = b ? URL.createObjectURL(b) : null; if (x) made.set(u, x); return x; }); run.set(u, p); return p;
}
function fix(i) {
  const s = i.getAttribute('src'); if (!s || !WANT.test(s)) return; i.dataset.col0 = s; if (made.has(s)) { i.src = made.get(s); return; } i.classList.add('gwt');
  make(s).then(u => { i.classList.remove('gwt'); if (!u || i.getAttribute('src') !== s || !greyOn()) return; i.addEventListener('error', () => { /* pictures like this are not allowed here: then everything keeps its colours */ bad = true; grey(); }, { once: true }); i.src = u; });
}
const all = r => { if (r.nodeType !== 1) return; if (r.tagName === 'IMG') fix(r); else for (const i of r.querySelectorAll('img')) fix(i); };
/** called whenever the look changes */
export function grey() {
  const on = greyOn(); document.body.dataset.col = on || !/^gry/.test(state.set.look || '') ? '' : '1'; if (on || !document.body.dataset.col) delete document.body.dataset.col;
  if (!on) { if (eye) { eye.disconnect(); eye = null; } for (const i of document.querySelectorAll('img[data-col0]')) { i.src = i.dataset.col0; delete i.dataset.col0; i.classList.remove('gwt'); } return; }
  all(document.body); if (eye) return; eye = new MutationObserver(L => { for (const m of L) if (m.type === 'attributes') fix(m.target); else m.addedNodes.forEach(all); }); eye.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
}
/** pictures that will be needed soon: one by one, and only while nobody waits for a picture that is on the screen */
let soon = []; const step = () => { if (!soon.length || !greyOn()) return; if (!back.size) { const u = soon.shift(); if (!run.has(u)) make(u); } setTimeout(step, 40); };
export function greySoon(L) { if (!greyOn()) return; const idle = !soon.length; soon.push(...L.filter(u => WANT.test(u))); if (idle) step(); }
