// Everything the app remembers. Kept in this browser and, when the page can, in its own database
// so phone and laptop share it (and Claude can read it to upgrade the course).
const KEY = 'rookie-1', GK = 'rookie-g-';
import { FRIENDS } from './build.js';
const fresh = () => ({ v: 1, at: 0, elo: FRIENDS ? 400 : 364, base: FRIENDS ? 0 : 364, puzzle: 520, done: {}, book: {}, puz: { seen: [], hist: [], best: {} }, tower: {}, days: {}, skills: {}, games: [], seen: {}, set: { sound: true, blips: true, vo: 1, vm: 'all', pace: 'normal', names: false, fx: 2, ...(FRIENDS ? { look: 'miku', board: 'miku' } : { board: 'sea' }), pieces: 'p3', shield: true, ping: true } });
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const f = fresh(), l = read(KEY);
export const state = l ? { ...f, ...l, puz: { ...f.puz, ...l.puz }, set: { ...f.set, ...l.set } } : f;
if (!state.set.v9) { state.set.v9 = 1; if (state.set.vm === 'matter') state.set.vm = 'all'; } // asked for: less to read, more said out loud. the switch in the settings still decides
const subs = new Set(); export const onChange = fn => { subs.add(fn); return () => subs.delete(fn); };

export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => (state.days[day()] = state.days[day()] || { xp: 0, t: {} });
export function xp(n, task) { const t = today(); t.xp += n; if (task) t.t[task] = (t.t[task] || 0) + 1; save(); }
export function streak() { let n = 0; const d = new Date(); if (!(state.days[day(d)] && state.days[day(d)].xp)) d.setDate(d.getDate() - 1); while (state.days[day(d)] && state.days[day(d)].xp) { n++; d.setDate(d.getDate() - 1); } return n; }

let t1, t2, db = null, pushing = false, again = false;
export function save() { state.at = Date.now(); clearTimeout(t1); t1 = setTimeout(() => write(KEY, state), 120); clearTimeout(t2); t2 = setTimeout(push, 1500); subs.forEach(s => s(state)); }
async function push() { if (!db) return; if (pushing) { again = true; return; } pushing = true; try { await db.doc('state/main').set(JSON.parse(JSON.stringify(state))); } catch (e) { /* stays in this browser */ } pushing = false; if (again) { again = false; push(); } }

// ---- the game that is still running, so a closed page loses nothing
export const live = { get: () => { const g = read('rookie-live'); return g && g.nodes && g.nodes.length ? g : null; }, set: g => write('rookie-live', g), drop: () => { try { localStorage.removeItem('rookie-live'); } catch (e) { /* fine */ } } };
// ---- games
export const gameIds = () => state.games.map(g => g.id);
export const getGame = id => read(GK + id);
export function addGame(g) {
  g.id = g.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 5); write(GK + g.id, g);
  state.games.push({ id: g.id, at: g.at, bot: g.bot, me: g.me, res: g.res, why: g.why, acc: g.acc ? Math.round(g.acc[g.me] || 0) : null, op: g.opening ? g.opening[1] : null, n: g.steps.length, name: g.name, opp: g.opp }); state.games.sort((a, b) => a.at - b.at);
  while (state.games.length > 60) { const o = state.games.shift(); try { localStorage.removeItem(GK + o.id); } catch (e) { /* fine */ } }
  save(); if (db) db.doc('games/' + g.id).set(JSON.parse(JSON.stringify(g))).catch(() => {}); return g.id;
}
/** save a stored game again after a change */
export function keepGame(g) { write(GK + g.id, g); if (db) db.doc('games/' + g.id).set(JSON.parse(JSON.stringify(g))).catch(() => {}); }
export async function fetchGame(id) { const g = getGame(id); if (g || !db) return g; try { const s = await db.doc('games/' + id).get(); if (s.exists) { const d = JSON.parse(JSON.stringify(s.data())); write(GK + id, d); return d; } } catch (e) { /* offline */ } return null; }

// ---- database
function merge(a, b) { // b: what the database has
  const played = s => !!(s.check || Object.keys(s.done || {}).length || (s.games || []).length || Object.values(s.days || {}).some(d => d && d.xp)), pa = played(a), pb = played(b); // somebody who only opened the page is never the newer one
  const newer = pa !== pb ? (pa ? a : b) : (b.at || 0) > (a.at || 0) ? b : a, older = newer === a ? b : a, o = { ...fresh(), ...older, ...newer };
  o.done = { ...older.done }; for (const k in newer.done || {}) o.done[k] = !o.done[k] || newer.done[k].s >= o.done[k].s ? newer.done[k] : o.done[k];
  o.tower = {}; for (const k of new Set([...Object.keys(a.tower || {}), ...Object.keys(b.tower || {})])) { const x = (a.tower || {})[k] || {}, y = (b.tower || {})[k] || {}; o.tower[k] = { w: Math.max(x.w || 0, y.w || 0), l: Math.max(x.l || 0, y.l || 0), d: Math.max(x.d || 0, y.d || 0) }; }
  o.days = { ...(older.days || {}) }; for (const k in newer.days || {}) if (!o.days[k] || newer.days[k].xp >= o.days[k].xp) o.days[k] = newer.days[k];
  o.book = { ...(older.book || {}) }; for (const k in newer.book || {}) if (!o.book[k] || (newer.book[k].t || 0) >= (o.book[k].t || 0)) o.book[k] = newer.book[k];
  const ca = a.cc || {}, cb = b.cc || {}; o.cc = { ...ca, ...cb, last: Math.max(ca.last || 0, cb.last || 0), seen: [...new Set([...(ca.seen || []), ...(cb.seen || [])])].slice(-80), done: { ...(ca.done || {}), ...(cb.done || {}) }, rating: (ca.last || 0) > (cb.last || 0) ? ca.rating : cb.rating || ca.rating }; o.peak = Math.max(a.peak || 0, b.peak || 0); o.miku = Math.max(a.miku || 0, b.miku || 0); o.hello = Math.max(a.hello || 0, b.hello || 0); o.secret = { ...(a.secret || {}), ...(b.secret || {}) };
  const g = new Map(); for (const x of [...(a.games || []), ...(b.games || [])]) g.set(x.id, x); o.games = [...g.values()].sort((x, y) => x.at - y.at).slice(-60);
  o.set = { ...fresh().set, ...(older.set || {}), ...(newer.set || {}) }; if (a.at && a.set) for (const k of ['sound', 'blips', 'vo', 'fx']) o.set[k] = a.set[k]; /* loudness belongs to the device, everything else to the player */ o.puz = { ...fresh().puz, ...(older.puz || {}), ...(newer.puz || {}) };
  if ((older.set || {}).v9 && !(newer.set || {}).v9) o.set.vm = older.set.vm;
  // the Path: what was done on either device counts, as long as it is the same road
  const same = (x, y) => x.t === y.t && x.s.length === y.s.length && x.s.every((z, i) => z.k === y.s[i].k && z.id === y.s[i].id); if (a.road && b.road && a.road.ch && b.road.ch) { const hi = (b.road.pts || 0) > (a.road.pts || 0) ? b.road : a.road, lo = hi === a.road ? b.road : a.road, r = JSON.parse(JSON.stringify(hi)); r.ch.forEach((c, i) => { const l = lo.ch[i]; if (l && same(c, l)) c.d = { ...l.d, ...c.d }; }); r.pts = Math.max(hi.pts || 0, r.ch.reduce((n, c) => n + 10 * Object.keys(c.d).length, 0)); o.road = r; } else o.road = a.road || b.road;
  if (a.album || b.album) { const m = new Map(); for (const x of [...(a.album || []), ...(b.album || [])]) m.set(x.f + x.u, x); o.album = [...m.values()].sort((x, y) => x.at - y.at).slice(-60); } return o;
}
export let refGames = []; // newer chess.com games, added by Claude on request
export let coachNotes = null; // extra course material written by Claude after studying the games
export async function connect(onMerged) {
  try {
    if (FRIENDS || !window.claude || !window.claude.use) return false;
    const d = await window.claude.use('db'); if (!d) return false;
    const s = await Promise.race([d.doc('state/main').get(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 10000))]);
    if (s.exists) { const m = merge(state, JSON.parse(JSON.stringify(s.data()))); Object.assign(state, m); write(KEY, state); onMerged && onMerged(); } else if (s.metadata && s.metadata.fromCache) return false;
    db = d; if (state.at) push();
    try { const r = await d.collection('ref').limit(80).get(); refGames = r.docs.map(x => JSON.parse(JSON.stringify(x.data()))); if (refGames.length) onMerged && onMerged(); } catch (e) { /* none yet */ }
    try { const c = await d.doc('coach/notes').get(); if (c.exists) { coachNotes = JSON.parse(JSON.stringify(c.data())); onMerged && onMerged(); } } catch (e) { /* none yet */ }
    return true;
  } catch (e) { return false; }
}
/** now it is known how good somebody is. Honse grows from here */
export function level(n) { state.elo = state.base = state.peak = Math.round(Math.max(100, Math.min(3000, n))); state.grown = 0; save(); }
/** progress that comes from another Honse: both count, nothing gets lost */
export function takeOver(s, G) { for (const g of G) write(GK + g.id, g); const b = state.base, m = merge(state, s); Object.assign(state, m); state.base = s.base || b; state.from0 = s.from0 || 0; for (const g of [...state.games]) if (!getGame(g.id)) state.games.splice(state.games.indexOf(g), 1); state.hello = 3; state.grown = undefined; if (db) for (const g of G) db.doc('games/' + g.id).set(JSON.parse(JSON.stringify(g))).catch(() => {}); save(); }
export const synced = () => !!db;
/** look again what the other device has saved */
export async function refresh() { if (!db || Date.now() - (state.pulled || 0) < 20000) return false; state.pulled = Date.now(); try { const s = await db.doc('state/main').get(); if (!s.exists) return false; const d = JSON.parse(JSON.stringify(s.data())); if ((d.at || 0) <= (state.at || 0)) return false; Object.assign(state, merge(state, d)); write(KEY, state); return true; } catch (e) { return false; } }
export function reset() { for (const g of state.games) try { localStorage.removeItem(GK + g.id); } catch (e) { /* fine */ } const s = state.set; Object.assign(state, fresh(), { set: s }); save(); }
