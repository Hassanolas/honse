// Miku's voice. Her lines were spoken once, cut into short parts and packed into a few sound files (tools/voice).
// speak() finds the parts of a text, plays them one after the other and tells how long it takes. She stops at the first part that was never recorded.
import { state } from './store.js';

let idx = null, loading = null, ctx = null, gain = null, now = null, run = 0; const shards = new Map(), subs = new Set();
// more people: every one has an own list and own sound files. main: everything Miku says
const BANKS = { rook: 'rook', bots: 'bots' }, more = new Map(); let bots = null, foe = null, foeEnd = 0;
const bank = id => { if (!more.has(id)) more.set(id, fetch(`voice/${BANKS[id]}.json`).then(r => (r.ok ? r.json() : null)).then(d => (d && d.u ? new Map(Object.entries(d.u)) : null)).catch(() => null).then(m => { if (!m) more.delete(id); return m; })); return more.get(id); };
/** whose list counts for the coach right now */
let rk = null; const isRook = () => state.set.co === 'rook', IDX = () => (isRook() ? rk || new Map() : idx);
/** the coach was changed: get the other list */
export const newCoach = () => { hush(); return isRook() ? bank('rook').then(m => { rk = m; tell(false); return !!m; }) : Promise.resolve(!!idx); };
export const onTalk = f => { subs.add(f); return () => subs.delete(f); };
const tell = on => subs.forEach(f => f(on));
export const canSpeak = () => !!idx;
export const on = () => !!idx && state.set.vo !== 0;
/** the list of everything she can say. loaded once, quietly */
export const load = () => loading || (loading = fetch('voice/index.json').then(r => (r.ok ? r.json() : null)).then(d => { if (d && d.u) { idx = new Map(Object.entries(d.u)); tell(false); if (isRook()) bank('rook').then(m => { rk = m; }); if (state.set.botv !== 0) setTimeout(() => bank('bots').then(m => { bots = m; }), 1500); } return !!idx; }).catch(() => false).then(ok => { if (!ok) loading = null; return ok; }));
/** a click or key wakes the sound up, phones insist on it */
export function wake() { try { if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); gain = ctx.createGain(); gain.gain.value = state.set.vvo ?? 1; gain.connect(ctx.destination); if (navigator.audioSession) navigator.audioSession.type = 'playback'; } if (ctx.state !== 'running') ctx.resume().catch(() => {}); } catch (e) { /* no sound here */ } }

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
const made = new Map(); const sound = (u, I = IDX(), who = isRook() ? 'r:' : '') => { const k = who + u; if (!made.has(k)) { const [n, a, l] = I.get(u); made.set(k, shard(n).then(b => ctx.decodeAudioData(b.slice(a, a + l)))); if (made.size > 160) made.delete(made.keys().next().value); } return made.get(k); };
/** can she say all of it? */
export const knows = text => !!idx && parts(text).every(u => IDX().has(u));
/** get the sound files for these texts before they are needed */
export function warm(texts) { if (!on()) return; const s = new Set(); texts.forEach(t => parts(t).forEach(u => IDX().has(u) && s.add(IDX().get(u)[0]))); [...s].slice(0, 6).forEach(n => shard(n).catch(() => {})); }

/** says it. resolves at once with {ms, done, all, parts:[[text, start, length]]}, or null when she can't. all: false when the rest is only on the screen. force: also when she is muted */
export async function speak(text, { force = false } = {}) {
  if (!idx || (!force && !on()) || !ctx || ctx.state !== 'running') return null; let U = parts(text).filter(u => IDX().has(u) || !/^[^.!?]{1,26}:$/.test(u)); /* small headings are for the eyes */ const n0 = U.length, cut = U.findIndex(u => !IDX().has(u)); if (window.__say) window.__say(U, cut); if (cut >= 0) U = U.slice(0, cut); if (!U.length) return null; const id = ++run; hush(false);
  let B; try { B = await Promise.race([Promise.all(U.map(u => sound(u))), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 2500))]); } catch (e) { return null; } if (id !== run) return null;
  if (ctx.currentTime < foeEnd) { await new Promise(r => setTimeout(r, Math.min(3200, (foeEnd - ctx.currentTime) * 1000 + 90))); if (id !== run) return null; } // somebody else is still talking
  const RT = state.set.co === 'lumi' ? 1.09 : 1; let t = ctx.currentTime + .03; const t0 = t, S = [], P = []; gain.gain.value = state.set.vvo ?? 1; B.forEach((b, i) => { const n = ctx.createBufferSource(); n.buffer = b; n.playbackRate.value = RT; n.connect(gain); n.start(t); S.push(n); const D = b.duration / RT; P.push([U[i], (t - t0) * 1000, D * 1000]); t += D + (/[.!?:]$/.test(U[i]) ? .16 : .02); });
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
