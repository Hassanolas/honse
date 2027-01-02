// Everything the app remembers. Kept in this browser and, when the page can, in its own database
// so phone and laptop share it (and Claude can read it to upgrade the course).
const KEY = 'rookie-1', GK = 'rookie-g-';
import { FRIENDS } from './build.js';
import { base, user } from './cloud.js';
import { tally } from './yearmath.js';
const fresh = () => ({ v: 1, at: 0, elo: FRIENDS ? 400 : 364, base: FRIENDS ? 0 : 364, puzzle: 520, done: {}, book: {}, puz: { seen: [], hist: [], best: {} }, tower: {}, days: {}, skills: {}, games: [], seen: {}, set: { sound: true, blips: true, vo: 1, vm: 'all', pace: 'normal', names: false, fx: 2, ...(FRIENDS ? { look: 'miku', board: 'miku' } : { board: 'sea' }), pieces: 'p3', shield: true, ping: true } });
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
const f = fresh(), l = read(KEY);
export const state = l ? { ...f, ...l, puz: { ...f.puz, ...l.puz }, set: { ...f.set, ...l.set } } : f;
if (!state.set.v9) { state.set.v9 = 1; if (state.set.vm === 'matter') state.set.vm = 'all'; } // asked for: less to read, more said out loud. the switch in the settings still decides
const fixers = []; /** f: looks over everything that came in from another device */ export const onTake = f => { fixers.push(f); }; const take = m => { Object.assign(state, m); fixers.forEach(f => f()); };
const subs = new Set(); export const onChange = fn => { subs.add(fn); return () => subs.delete(fn); };

export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => (state.days[day()] = state.days[day()] || { xp: 0, t: {} });
export function xp(n, task) { const t = today(); t.xp += n; if (task) t.t[task] = (t.t[task] || 0) + 1; save(); }
export function streak() { let n = 0; const d = new Date(); if (!(state.days[day(d)] && state.days[day(d)].xp)) d.setDate(d.getDate() - 1); while (state.days[day(d)] && state.days[day(d)].xp) { n++; d.setDate(d.getDate() - 1); } return n; }

let t1, t2, db = null, pushing = false, again = false;
export function save() { state.at = Date.now(); clearTimeout(t1); t1 = setTimeout(() => write(KEY, state), 120); clearTimeout(t2); t2 = setTimeout(push, db && db.cloud ? 3000 : 1500); subs.forEach(s => s(state)); }
async function push(last) { t2 = 0; if (!db) return; if (pushing) { again = true; return; } pushing = true; try { if (db.push) await db.push(() => JSON.parse(JSON.stringify(state)), r => { take(merge(state, r)); write(KEY, state); fetchGames(); }, last === true); else await db.doc('state/main').set(JSON.parse(JSON.stringify(state))); } catch (e) { /* stays in this browser */ } pushing = false; if (again) { again = false; push(); } }

// ---- the game that is still running, so a closed page loses nothing
const LK = 'rookie-live', SK = 'rookie-spots', gone = k => { try { localStorage.removeItem(k); } catch (e) { /* fine */ } };
export const live = { get: () => { const g = read(LK); return g && g.nodes && g.nodes.length ? g : null; }, set: g => { write(LK, { ...g, t: Date.now() }); runs(); }, drop: () => { if (!read(LK)) return; gone(LK); write('rookie-live-t', Date.now()); runs(); } };
/** the same for everything else you can leave in the middle: a puzzle, a lesson, a run. it goes on exactly there, on every device */
export const spot = { get: k => { const x = (read(SK) || {})[k]; return x && x.v ? x.v : null; }, set: (k, v) => { const S = read(SK) || {}; S[k] = { t: Date.now(), v }; const all = Object.keys(S).sort((a, b) => S[b].t - S[a].t); let n = 0; for (const x of all) if (S[x].v ? ++n > 12 : S[x].t < Date.now() - 30 * 864e5) delete S[x]; write(SK, S); runs(); }, drop: k => { const S = read(SK) || {}; if (!S[k] || !S[k].v) return; S[k] = { t: Date.now() }; write(SK, S); runs(); }, at: k => ((read(SK) || {})[k] || {}).t || 0, list: (p = '') => Object.entries(read(SK) || {}).filter(([k, x]) => x.v && k.startsWith(p)).sort((a, b) => b[1].t - a[1].t).map(([k, x]) => ({ k, t: x.t, v: x.v })) };
let t3, sent = 0; const runs = () => { if (!db || !db.cloud) return; clearTimeout(t3); t3 = setTimeout(sendLive, 5000); };
const sendLive = last => { clearTimeout(t3); t3 = 0; if (!db || !db.cloud) return; sent = Date.now(); db.doc('live').set({ game: read(LK) || { gone: 1, t: read('rookie-live-t') || 0 }, spots: read(SK) || {}, t: sent }, last === true).catch(() => {}); };
async function pullLive() {
  try {
    const x = await db.doc('live').get(); if (!x.exists) return false; const d = x.data(), g = d.game || {}, l = read(LK), t = Math.max((l && l.t) || 0, read('rookie-live-t') || 0); let y = false;
    if ((g.t || 0) > t) { if (g.gone) { gone(LK); write('rookie-live-t', g.t); } else write(LK, g); y = true; }
    const S = read(SK) || {}; for (const k in d.spots || {}) if (!S[k] || d.spots[k].t > S[k].t) { S[k] = d.spots[k]; y = true; } if (y) write(SK, S); return y;
  } catch (e) { return false; }
}
// ---- games
export const gameIds = () => state.games.map(g => g.id);
export const getGame = id => read(GK + id);
export function addGame(g) {
  g.id = g.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 5); write(GK + g.id, g);
  state.games.push({ id: g.id, at: g.at, bot: g.bot, me: g.me, res: g.res, why: g.why, acc: g.acc ? Math.round(g.acc[g.me] || 0) : null, op: g.opening ? g.opening[1] : null, n: g.steps.length, name: g.name, opp: g.opp }); state.games.sort((a, b) => a.at - b.at);
  while (state.games.length > 60) { const o = state.games.shift(), q = getGame(o.id); if (q && q.steps) { const y = new Date(q.at).getFullYear(); state.yt = state.yt || {}; try { const T = tally([q], y, state.yt[y]); delete T.at; state.yt[y] = T; } catch (e) { /* the numbers can wait */ } } try { localStorage.removeItem(GK + o.id); } catch (e) { /* fine */ } }
  save(); if (db) db.doc('games/' + g.id).set(JSON.parse(JSON.stringify(g))).catch(() => {}); return g.id;
}
/** save a stored game again after a change */
export function keepGame(g) { write(GK + g.id, g); if (db) db.doc('games/' + g.id).set(JSON.parse(JSON.stringify(g))).catch(() => {}); }
export async function fetchGame(id) { const g = getGame(id); if (g || !db) return g; try { const s = await db.doc('games/' + id).get(); if (s.exists) { const d = JSON.parse(JSON.stringify(s.data())); write(GK + id, d); return d; } } catch (e) { /* offline */ } return null; }

// ---- database
/** records from two devices: the bigger number wins, everything else comes from the newer one. n: newer, o: older */
function fuse(n, o) { if (o === undefined) return n; if (n === undefined) return o; if (typeof n === 'number' && typeof o === 'number') return Math.max(n, o); if (n && o && typeof n === 'object' && typeof o === 'object' && !Array.isArray(n) && !Array.isArray(o)) { if (n.d && o.d && n.d !== o.d) return n.d > o.d ? n : o; const r = {}; for (const k of new Set([...Object.keys(o), ...Object.keys(n)])) r[k] = fuse(n[k], o[k]); return r; } return n; }
function merge(a, b) { // b: what the database has
  if ((a.zero || 0) > (b.at || 0)) return { ...fresh(), ...a }; if ((b.zero || 0) > (a.at || 0)) return { ...fresh(), ...b }; // somebody started from zero after the other one was saved
  const played = s => !!(s.check || Object.keys(s.done || {}).length || (s.games || []).length || Object.values(s.days || {}).some(d => d && d.xp)), pa = played(a), pb = played(b); // somebody who only opened the page is never the newer one
  const newer = pa !== pb ? (pa ? a : b) : (b.at || 0) > (a.at || 0) ? b : a, older = newer === a ? b : a, o = { ...fresh(), ...older, ...newer };
  o.done = { ...older.done }; for (const k in newer.done || {}) o.done[k] = !o.done[k] || newer.done[k].s >= o.done[k].s ? newer.done[k] : o.done[k];
  o.tower = {}; for (const k of new Set([...Object.keys(a.tower || {}), ...Object.keys(b.tower || {})])) { const x = (a.tower || {})[k] || {}, y = (b.tower || {})[k] || {}; o.tower[k] = { w: Math.max(x.w || 0, y.w || 0), l: Math.max(x.l || 0, y.l || 0), d: Math.max(x.d || 0, y.d || 0), ...(x.x || y.x ? { x: Math.max(x.x || 0, y.x || 0) } : {}) }; }
  // the story of the course: every clue counts, wherever it was found. the short rounds: the last answer counts
  if (a.ep || b.ep) o.ep = { ...(older.ep || {}), ...(newer.ep || {}) }; if (a.rev || b.rev) { o.rev = { ...(older.rev || {}) }; for (const k in newer.rev || {}) { const x = o.rev[k], y = newer.rev[k]; o.rev[k] = !x || (y.last || 0) > (x.last || 0) || ((y.last || 0) === (x.last || 0) && y.at >= x.at) ? y : x; } }
  o.days = { ...(older.days || {}) }; for (const k in newer.days || {}) { const x = o.days[k], y = newer.days[k]; if (!x) o.days[k] = y; else { const m = y.xp >= x.xp ? y : x, n = m === y ? x : y; o.days[k] = { ...n, ...m, t: { ...(n.t || {}), ...(m.t || {}) } }; for (const q in n.t || {}) if (typeof n.t[q] === 'number') o.days[k].t[q] = Math.max(n.t[q], (m.t || {})[q] || 0); } }
  o.book = { ...(older.book || {}) }; for (const k in newer.book || {}) if (!o.book[k] || (newer.book[k].t || 0) >= (o.book[k].t || 0)) o.book[k] = newer.book[k];
  const ca = a.cc || {}, cb = b.cc || {}; o.cc = { ...ca, ...cb, last: Math.max(ca.last || 0, cb.last || 0), seen: [...new Set([...(ca.seen || []), ...(cb.seen || [])])].slice(-80), done: { ...(ca.done || {}), ...(cb.done || {}) }, rating: (ca.last || 0) > (cb.last || 0) ? ca.rating : cb.rating || ca.rating }; o.peak = Math.max(a.peak || 0, b.peak || 0); o.miku = Math.max(a.miku || 0, b.miku || 0); o.hello = Math.max(a.hello || 0, b.hello || 0); o.secret = { ...(a.secret || {}), ...(b.secret || {}) }; if (a.lk || b.lk) { const x = a.lk || {}, y = b.lk || {}, l = { sv: { ...((older.lk || {}).sv || {}), ...((newer.lk || {}).sv || {}) } }; for (const k of ['k', 'm']) if (x[k] || y[k]) l[k] = ((x[k] || {}).t || 0) >= ((y[k] || {}).t || 0) ? x[k] : y[k]; o.lk = l; }
  const g = new Map(); for (const x of [...(a.games || []), ...(b.games || [])]) g.set(x.id, x); o.games = [...g.values()].sort((x, y) => x.at - y.at).slice(-60);
  o.set = { ...fresh().set, ...(older.set || {}), ...(newer.set || {}) }; if (a.at && a.set) for (const k of ['sound', 'blips', 'vo', 'fx']) o.set[k] = a.set[k]; /* loudness belongs to the device, everything else to the player */ o.puz = { ...fresh().puz, ...(older.puz || {}), ...(newer.puz || {}) }; for (const k of ['lv', 'l6', 'best']) if ((older.puz || {})[k]) o.puz[k] = fuse((newer.puz || {})[k], older.puz[k]);
  if ((older.set || {}).v9 && !(newer.set || {}).v9) o.set.vm = older.set.vm;
  // the Path: what was done on either device counts, as long as it is the same road
  const same = (x, y) => x.t === y.t && x.s.length === y.s.length && x.s.every((z, i) => z.k === y.s[i].k && z.id === y.s[i].id); if (a.road && b.road && a.road.ch && b.road.ch) { const hi = (b.road.pts || 0) > (a.road.pts || 0) ? b.road : a.road, lo = hi === a.road ? b.road : a.road, r = JSON.parse(JSON.stringify(hi)); r.ch.forEach((c, i) => { const l = lo.ch[i]; if (l && same(c, l)) c.d = { ...l.d, ...c.d }; }); r.pts = Math.max(hi.pts || 0, r.ch.reduce((n, c) => n + 10 * Object.keys(c.d).length, 0)); const th = hi.tl, tl = lo.tl; if (th || tl) r.tl = !th || !tl ? th || tl : (th.v === 4) !== (tl.v === 4) ? (th.v === 4 ? th : tl) : { ...tl, ...th, sc: { ...tl.sc, ...th.sc }, lt: { ...tl.lt, ...th.lt }, ...(tl.ends || th.ends ? { ends: { ...tl.ends, ...th.ends } } : {}) }; /* letters and scenes from both */ o.road = r; } else o.road = a.road || b.road;
  if (a.fun || b.fun) o.fun = fuse(newer.fun, older.fun); if (a.rv || b.rv) { const x = a.rv || {}, y = b.rv || {}, h = (x.n || 0) > (y.n || 0) ? x : (y.n || 0) > (x.n || 0) ? y : newer.rv || older.rv; o.rv = { ...h, met: x.met || y.met || 0 }; }
  if (a.album || b.album) { const m = new Map(); for (const x of [...(a.album || []), ...(b.album || [])]) m.set(x.f + x.u, x); o.album = [...m.values()].sort((x, y) => x.at - y.at).slice(-60); } return o;
}
export let refGames = []; // newer chess.com games, added by Claude on request
export let coachNotes = null; // extra course material written by Claude after studying the games
export async function connect(onMerged) {
  try {
    if (FRIENDS || !window.claude || !window.claude.use) return false;
    const d = await window.claude.use('db'); if (!d) return false;
    const s = await Promise.race([d.doc('state/main').get(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 10000))]);
    if (s.exists) { const m = merge(state, JSON.parse(JSON.stringify(s.data()))); take(m); write(KEY, state); onMerged && onMerged(); } else if (s.metadata && s.metadata.fromCache) return false;
    db = d; if (state.at) push();
    try { const r = await d.collection('ref').limit(80).get(); refGames = r.docs.map(x => JSON.parse(JSON.stringify(x.data()))); if (refGames.length) onMerged && onMerged(); } catch (e) { /* none yet */ }
    try { const c = await d.doc('coach/notes').get(); if (c.exists) { coachNotes = JSON.parse(JSON.stringify(c.data())); onMerged && onMerged(); } } catch (e) { /* none yet */ }
    return true;
  } catch (e) { return false; }
}
/** now it is known how good somebody is. Honse grows from here */
export function level(n) { state.elo = state.base = state.peak = Math.round(Math.max(100, Math.min(3000, n))); state.grown = 0; save(); }
/** progress that comes from another Honse: both count, nothing gets lost */
export function takeOver(s, G) { for (const g of G) write(GK + g.id, g); const b = state.base, m = merge(state, s); take(m); state.base = s.base || b; state.from0 = s.from0 || 0; for (const g of [...state.games]) if (!getGame(g.id)) state.games.splice(state.games.indexOf(g), 1); state.hello = 3; state.grown = undefined; if (db) for (const g of G) db.doc('games/' + g.id).set(JSON.parse(JSON.stringify(g))).catch(() => {}); save(); }
export const synced = () => !!db;
// ---------- the online storage of the app of its own (cloud.js)
/** a copy of this device from before the very first sync, in a place of its own */
const CK = 'https://honse.local/before', box = () => caches.open('keep-honse');
async function keepCopy() { try { const c = await box(); if (await c.match(CK)) return; const G = {}; for (const g of state.games) { const x = getGame(g.id); if (x) G[g.id] = x; } await c.put(CK, new Response(JSON.stringify({ at: Date.now(), state, G }))); } catch (e) { /* no room for a copy */ } }
export const kept = async () => { try { return !!(await (await box()).match(CK)); } catch (e) { return false; } };
export async function bringBack() { try { const r = await (await box()).match(CK); if (!r) return false; const d = await r.json(); for (const k in d.G) write(GK + k, d.G[k]); const lk = state.lk; for (const k of Object.keys(state)) delete state[k]; take({ ...fresh(), ...d.state, lk: lk || d.state.lk, at: Date.now() }); write(KEY, state); return true; } catch (e) { return false; } }
/** the games themselves: what is missing online goes up, what is missing here comes down */
let fetching = false; async function fetchGames() { if (!db || !db.cloud || fetching) return; fetching = true; try { const have = new Set(await db.ids()); for (const g of [...state.games].reverse()) { const l = getGame(g.id); if (l && !have.has(g.id)) await db.doc('games/' + g.id).set(l); else if (!l && have.has(g.id)) { const s = await db.doc('games/' + g.id).get(); if (s.exists) { write(GK + g.id, s.data()); lately(); } } } } catch (e) { /* next time */ } fetching = false; }
let told = null, t4; const lately = () => { clearTimeout(t4); t4 = setTimeout(() => told && told(), 900); };
/** connects this device. on(): something new came in from another device */
export async function link(on) {
  if (on) told = on; if (!user()) return false; await keepCopy(); const d = base();
  try { const s = await d.doc('state/main').get(); if (s.exists) { take(merge(state, s.data())); write(KEY, state); } db = d; await pullLive(); await db.push(() => JSON.parse(JSON.stringify(state)), r => { take(merge(state, r)); write(KEY, state); }); fetchGames(); db.live(async () => { state.pulled = 0; if (await refresh()) { fetchGames(); told && told(); } }, async t => { if (t !== sent && await pullLive()) told && told(); }); if (told) told(); return true; } catch (e) { db = d; return false; }
}
export function unlink() { db = null; clearTimeout(t2); clearTimeout(t3); }
export async function syncNow() { if (!db || !db.cloud) return link(); state.pulled = 0; try { await refresh(); await db.push(() => JSON.parse(JSON.stringify(state)), r => { take(merge(state, r)); write(KEY, state); }); await fetchGames(); if (told) told(); return true; } catch (e) { return false; } }
/** leaving the app: what is still waiting goes out now */
document.addEventListener('visibilitychange', () => { if (!document.hidden || !db || !db.cloud) return; if (t2) { clearTimeout(t2); t2 = 0; push(true); } if (t3) sendLive(true); }); addEventListener('online', () => { if (db && db.cloud) { state.pulled = 0; refresh().then(y => y && told && told()); push(); } });
/** look again what the other device has saved */
export async function refresh() { if (!db || Date.now() - (state.pulled || 0) < 20000) return false; state.pulled = Date.now(); try { const lv = db.cloud ? await pullLive() : false; if (db.newer && !(await db.newer())) return lv; const s = await db.doc('state/main').get(); if (!s.exists) return false; const d = JSON.parse(JSON.stringify(s.data())); if (!db.cloud && (d.at || 0) <= (state.at || 0)) return false; take(merge(state, d)); write(KEY, state); return true; } catch (e) { return false; } }
export function reset() { gone(SK); write('rookie-live-t', Date.now()); for (const g of state.games) try { localStorage.removeItem(GK + g.id); } catch (e) { /* fine */ } const s = state.set; Object.assign(state, fresh(), { set: s, zero: Date.now() - 1 }); save(); }
