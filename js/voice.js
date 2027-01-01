// Miku's voice. Her lines were spoken once, cut into short parts and packed into a few sound files (tools/voice).
// speak() finds the parts of a text, plays them one after the other and tells how long it takes. She stops at the first part that was never recorded.
import { state } from './store.js';
import { LOW, MOODS, md } from './persona.js';

let idx = null, loading = null, ctx = null, gain = null, now = null, run = 0; const shards = new Map(), subs = new Set();
// more people: every one has an own list and own sound files. main: everything Miku says
const BANKS = { rook: 'rook', bots: 'bots' }, more = new Map(); let bots = null, foe = null, foeEnd = 0;
const bank = id => { if (!more.has(id)) more.set(id, fetch(`voice/${BANKS[id]}.json`).then(r => (r.ok ? r.json() : null)).then(d => (d && d.u ? new Map(Object.entries(d.u)) : null)).catch(() => null).then(m => { if (!m) more.delete(id); return m; })); return more.get(id); };
/** whose list counts for the coach right now */
let rk = null; const isRook = () => !!LOW[state.set.co], IDX = () => (isRook() ? rk || new Map() : idx);
/** the coach was changed: get the other list */
export const newCoach = () => { hush(); route(); return isRook() ? bank('rook').then(m => { rk = m; tell(false); return !!m; }) : Promise.resolve(!!idx); };
export const onTalk = f => { subs.add(f); return () => subs.delete(f); };
const tell = on => subs.forEach(f => f(on));
export const canSpeak = () => !!idx;
export const on = () => !!idx && state.set.vo !== 0;
/** the list of everything she can say. loaded once, quietly */
export const load = () => loading || (loading = fetch('voice/index.json').then(r => (r.ok ? r.json() : null)).then(d => { if (d && d.u) { idx = new Map(Object.entries(d.u)); tell(false); if (isRook()) bank('rook').then(m => { rk = m; }); if (state.set.botv !== 0) setTimeout(() => bank('bots').then(m => { bots = m; }), 1500); } return !!idx; }).catch(() => false).then(ok => { if (!ok) loading = null; return ok; }));
/** a click or key wakes the sound up, phones insist on it */
export function wake() { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = state.set.vvo ?? 1; way = ''; route(); if (navigator.audioSession) navigator.audioSession.type = 'playback'; } if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { /* no sound here */ } }

/** how somebody sounds: rate is higher or lower, and what the sound goes through on its way out */
const VOX = { lumi: { rate: 1.09 }, nobody: { rate: .85, fx: 'void' }, sarge: { rate: .98, fx: 'horn' }, wisp: { rate: 1.12, fx: 'air' }, plush: { rate: 1.19, fx: 'cloth' } }, vox = () => VOX[state.set.co] || {};
let way = null, nodes = [];
function route() {
  if (!ctx || !gain) return; const w = vox().fx || 'dry'; if (w === way) return; way = w; try { gain.disconnect(); } catch (e) { /* was never connected */ } nodes.forEach(n => { try { n.disconnect(); } catch (e) { /* gone */ } }); nodes = []; const N = n => { nodes.push(n); return n; }, out = ctx.destination, G = v => { const g = N(ctx.createGain()); g.gain.value = v; return g; }, B = (type, f, q = .7) => { const b = N(ctx.createBiquadFilter()); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }, D = t => { const d = N(ctx.createDelay(1)); d.delayTime.value = t; return d; }, line = (...L) => { L.reduce((a, b) => (a.connect(b), b)); };
  if (w === 'dry') return void gain.connect(out);
  if (w === 'cloth') { const lo = B('lowshelf', 300), lp = B('lowpass', 5200, .6), pk = B('peaking', 1500, .9); lo.gain.value = 2.5; pk.gain.value = 3; return void line(gain, lo, pk, lp, out); } // through a few layers of cotton
  if (w === 'void') { const lo = B('lowshelf', 180), hi = B('lowpass', 4600), dl = D(.092), fb = G(.34), wet = G(.30), d2 = D(.041); lo.gain.value = 4; line(gain, lo, hi, out); line(hi, d2, wet, out); line(hi, dl, wet); line(dl, fb, dl); return; } // a big empty room
  if (w === 'horn') { const h = B('highpass', 420), p = B('peaking', 1700, 1.1), l = B('lowpass', 4300), s = N(ctx.createWaveShaper()), k = 512, c = new Float32Array(k); for (let i = 0; i < k; i++) { const x = i / (k - 1) * 2 - 1; c[i] = Math.tanh(x * 3.4) / Math.tanh(3.4); } s.curve = c; s.oversample = '2x'; p.gain.value = 7; const g = G(.62), dl = D(.028), dg = G(.16); line(gain, h, p, s, l, g, out); line(g, dl, dg, out); return; } // a megaphone
  const h = B('highpass', 260), sh = B('highshelf', 3400), d1 = D(.13), fb = G(.26), wet = G(.26), g = G(.92); sh.gain.value = 5; line(gain, h, sh, g, out); line(sh, d1, wet, out); line(d1, fb, d1); // somebody who is hardly there
}

/** the same spelling for the same sound */
export const key = t => t.replace(/[“”"*]/g, '').replace(/[’‘]/g, "'").replace(/…/g, '...').replace(/\s+/g, ' ').replace(/ ([.,!?:;])/g, '$1').trim();
const PIECE = /\b(?:king|queen|rook|bishop|knight|pawn)s?\b/gi, count = t => (t.match(PIECE) || []).length;
/** a text in parts that were recorded alone: sentences, and long ones once more at their commas */
export function parts(text) {
  const out = []; for (const s of (key(text).match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || []).flatMap(x => x.split(/(?<=:)\s+(?=[A-Z])/))) {
    const t = s.trim(); if (!/[a-z]/i.test(t)) continue; if (count(t) <= 2) { out.push(t); continue; }
    let cur = ''; for (const c of t.split(/(?<=[,:])\s+|\s+(?=and (?:your|their|the) )/)) { if (cur && count(cur + c) > 2) { out.push(cur); cur = c; } else cur = cur ? cur + ' ' + c : c; } if (cur) out.push(cur);
  } return out;
}
const shard = n => { if (!shards.has(n)) shards.set(n, fetch(`voice/${n}.mp3`).then(r => { if (!r.ok) throw new Error('voice ' + n); return r.arrayBuffer(); }).catch(e => { shards.delete(n); throw e; })); return shards.get(n); };
const flip = u => (u[0] === u[0].toUpperCase() ? u[0].toLowerCase() : u[0].toUpperCase()) + u.slice(1);
/** the recordings for one part. nobody recorded it as a whole? then it is cut once more, at a colon, a comma or an "and". null: she really can't say it */
export function fit(u, has) {
  if (has(u)) return [u]; const f = flip(u); if (has(f)) return [f];
  for (const m of u.matchAll(/(?<=[:,]) | (?=and |but )/g)) { const a = u.slice(0, m.index), b = u.slice(m.index + 1), x = has(a) ? a : has(flip(a)) ? flip(a) : ''; if (!x) continue; const y = fit(b, has); if (y) return [x, ...y]; } return null;
}
const units = (text, I = IDX()) => parts(text).flatMap(u => fit(u, x => I.has(x)) || [u]);
const made = new Map(); const sound = (u, I = IDX(), who = isRook() ? 'r:' : '') => { const k = who + u; if (!made.has(k)) { const [n, a, l] = I.get(u); made.set(k, shard(n).then(b => ctx.decodeAudioData(b.slice(a, a + l)))); if (made.size > 160) made.delete(made.keys().next().value); } return made.get(k); };
/** can she say all of it? */
export const knows = text => !!idx && units(text).every(u => IDX().has(u));
/** get the sound files for these texts before they are needed */
export function warm(texts) { if (!on()) return; const s = new Set(); texts.forEach(t => units(t).forEach(u => IDX().has(u) && s.add(IDX().get(u)[0]))); [...s].slice(0, 6).forEach(n => shard(n).catch(() => {})); }

/** says it. resolves at once with {ms, done, all, parts:[[text, start, length]]}, or null when she can't. all: false when the rest is only on the screen. force: also when she is muted */
export async function speak(text, { force = false } = {}) {
  if (!idx || (!force && !on()) || !ctx || ctx.state !== 'running') return null; let U = units(text).filter(u => IDX().has(u) || !/^[^.!?]{1,26}:$/.test(u)); /* small headings are for the eyes */ const n0 = U.length, cut = U.findIndex(u => !IDX().has(u)); if (window.__say) window.__say(U, cut); if (cut >= 0) U = U.slice(0, cut); if (!U.length) return null; const id = ++run; hush(false);
  let B; try { B = await Promise.race([Promise.all(U.map(u => sound(u))), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 2500))]); } catch (e) { return null; } if (id !== run) return null;
  if (ctx.currentTime < foeEnd) { await new Promise(r => setTimeout(r, Math.min(3200, (foeEnd - ctx.currentTime) * 1000 + 90))); if (id !== run) return null; } // somebody else is still talking
  route(); const RT = (vox().rate || 1) * (MOODS[md()].rate || 1); let t = ctx.currentTime + .03; const t0 = t, S = [], P = []; gain.gain.value = state.set.vvo ?? 1; B.forEach((b, i) => { const n = ctx.createBufferSource(); n.buffer = b; n.playbackRate.value = RT; n.connect(gain); n.start(t); S.push(n); const D = b.duration / RT; P.push([U[i], (t - t0) * 1000, D * 1000]); t += D + (/[.!?:]$/.test(U[i]) ? .16 : .02); });
  const ms = (t - t0) * 1000; let end; const done = new Promise(r => { end = r; }); const z = now = { S, end, id }; tell(true); S[S.length - 1].onended = () => { if (now === z) { now = null; tell(false); } end(true); }; return { ms, done, parts: P, all: U.length === n0 };
}
/** quiet, now */
export function hush(count = true) { if (count) run++; const n = now; if (!n) return; now = null; n.S.forEach(s => { try { s.onended = null; s.stop(); } catch (e) { /* already over */ } }); n.end(false); tell(false); }
export const speaking = () => !!now;

/** one short line of an opponent, in an own voice. the coach waits until it is over. tells how long it takes, 0: only on the screen */
export async function sayAs(who, text) {
  if (state.set.botv === 0 || !on() || !ctx || ctx.state !== 'running') return 0; const I = bots || (bots = await bank('bots')), k = `${who}:${key(text)}`; if (!I || !I.has(k)) return 0; const id = (sayAs.n = (sayAs.n || 0) + 1);
  let b; try { b = await Promise.race([sound(k, I, ''), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 1800))]); } catch (e) { return 0; } if (id !== sayAs.n) return 0; if (foe) try { foe.stop(); } catch (e) { /* over */ }
  const n = ctx.createBufferSource(), g = ctx.createGain(); g.gain.value = (state.set.vvo ?? 1) * .92; n.buffer = b; n.connect(g); g.connect(ctx.destination); const t = Math.max(ctx.currentTime + .02, now ? ctx.currentTime + .02 : 0); n.start(t); foe = n; foeEnd = t + b.duration; subs.forEach(f => f(true)); n.onended = () => { if (foe === n) { foe = null; if (!now) tell(false); } }; return b.duration * 1000;
}
