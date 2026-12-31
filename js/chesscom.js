// Games from chess.com. Only finished ones: chess.com lists a game when it is over, and nothing here ever looks at a running one.
import { lvBoth, likeCC } from './labels.js';
import { Pos, readPgn, onward } from './chess.js';
import { engine, book } from './brain.js';
import { reviewGame } from './review.js';
import { state, save, addGame, getGame, refGames, level } from './store.js';
import { FRIENDS, SITE } from './build.js';
import { YOU, you } from './you.js';

const cc = () => (state.cc = state.cc || { last: 0, seen: [], done: {} }), OWN = '';
/** the player's name on chess.com. in the version for friends everybody types their own */
export const me = () => (FRIENDS ? cc().name || '' : OWN), api = (n = me()) => `https://api.chess.com/pub/player/${encodeURIComponent(n.toLowerCase())}`;
const pad = n => String(n).padStart(2, '0');
const tell = d => dispatchEvent(new CustomEvent('cc', { detail: d }));
/** the month a game that ends now is listed under, and the one before when it just turned over */
export const months = (d = new Date()) => { const l = [[d.getUTCFullYear(), d.getUTCMonth() + 1]]; if (d.getUTCDate() < 3) { const p = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() - 1, 1)); l.unshift([p.getUTCFullYear(), p.getUTCMonth() + 1]); } return l; };
export const pgnLink = () => { const [y, m] = months().pop(); return `${api()}/games/${y}/${pad(m)}/pgn`; };

// ---------- reading
function ending(t, me) { const x = (t.Termination || '').toLowerCase(); if (t.Result === '1/2-1/2') return /repetition/.test(x) ? 'repetition' : /stalemate/.test(x) ? 'stalemate' : /insufficient/.test(x) ? 'insufficient' : 'agreed'; if (t.Result === (me === 'w' ? '1-0' : '0-1')) return 'win'; return /checkmate/.test(x) ? 'checkmated' : /time/.test(x) ? 'timeout' : /abandon/.test(x) ? 'abandoned' : 'resigned'; }
/** the text of a PGN file or the site's own list. gives [{url, end, me, my, opp, res, tc, cls, pg}], finished standard games of the player only */
export function parse(text) {
  text = String(text).trim(); const M = me().toLowerCase(), who = (w, b) => (String(w).toLowerCase() === M ? 'w' : String(b).toLowerCase() === M ? 'b' : null);
  if (text[0] === '{') return (JSON.parse(text).games || []).filter(g => g.rules === 'chess' && g.pgn && g.end_time).map(g => { const me = who(g.white.username, g.black.username), a = me === 'w' ? g.white : g.black, o = me === 'w' ? g.black : g.white; return me && { url: g.url, end: g.end_time, me, my: a.rating, opp: o.rating, res: a.result, tc: g.time_control, cls: g.time_class, pgn: g.pgn }; }).filter(Boolean);
  return readPgn(text).filter(g => ['1-0', '0-1', '1/2-1/2'].includes(g.tags.Result) && !g.tags.Variant).map(g => { const t = g.tags, me = who(t.White, t.Black), end = Date.parse(`${(t.EndDate || t.UTCDate || t.Date || '').replace(/\./g, '-')}T${t.EndTime || t.UTCTime || '00:00:00'}Z`) / 1000; return me && end ? { url: t.Link || `${t.Date} ${end}`, end, me, my: +(me === 'w' ? t.WhiteElo : t.BlackElo) || null, opp: +(me === 'w' ? t.BlackElo : t.WhiteElo) || null, res: ending(t, me), tc: t.TimeControl || '', cls: '', pg: g } : null; }).filter(Boolean);
}
const newest = async () => { await you(); return Math.max(0, cc().last || 0, ...((YOU && YOU.games) || []).map(g => g.date), ...refGames.map(g => g.date || 0)); };

// ---------- reviewing
export let busy = null; // {i, n, k, of}: what is being looked at right now
/** review every game that is new. resolves with the list of new games (newest last) */
export async function take(list, { onStep, most = 6 } = {}) {
  if (busy) return []; if (FRIENDS) measure(list); const from = await newest(), S = new Set(cc().seen), L = list.filter(g => g.end > from && !S.has(g.end)).sort((a, b) => a.end - b.end).slice(-most), out = []; if (!L.length) return out; busy = { i: 0, n: 1, k: 1, of: L.length }; tell({ start: L.length });
  try {
    await book(); for (const [k, g] of L.entries()) {
      const p = g.pg || readPgn(g.pgn)[0], c = cc(), seen = () => { c.seen = [...(c.seen || []), g.end].slice(-80); c.last = Math.max(c.last || 0, g.end); }; if (!p || p.moves.length < 8) { seen(); continue; }
      const r = await reviewGame(p, engine(), { me: g.me, lv: lvBoth(g.me, g.my, g.opp), depth: 12, tag: 'cc', prio: -2, onStep: (i, n) => { busy = { i, n, k: k + 1, of: L.length }; onStep && onStep(busy); } }); if (!r) break; const won = g.res === 'win';
      const G = { ...(likeCC() ? { cc: 1 } : {}), id: 'cc' + g.end, /* the link differs between the list and the file, the end time never does */ at: g.end * 1000, date: g.end, bot: 'chesscom', name: `chess.com, against ${g.opp ? 'a ' + g.opp : 'somebody'}`, me: g.me, my: g.my, opp: g.opp, res: g.res, why: won ? 'won' : g.res, fen: p.fen, tc: g.tc, cls: g.cls, moves: p.moves.map(m => ({ uci: m.uci, clk: m.clk })), steps: r.steps.map(slim), acc: r.acc, opening: r.opening }; seen(); if (g.my) c.rating = g.my; if (!getGame(G.id) && !state.games.some(x => x.id === G.id)) { addGame(G); out.push(G); }
    }
  } finally { busy = null; save(); tell({ done: out.length, games: out }); } return out;
}
export const slim = s => ({ uci: s.uci, san: s.san, c: s.c, loss: s.loss, drop: s.drop ? +s.drop.toFixed(1) : undefined, wb: s.wb, wa: s.wa, phase: s.phase, turn: s.turn, line: s.line, bestSan: s.bestSan, bestUci: s.bestUci, bestSay: s.bestSay ? { head: s.bestSay.head, text: s.bestSay.text } : null, why: s.why ? { k: s.why.k, v: s.why.v, head: s.why.head, text: s.why.text, skill: s.why.skill, ar: s.why.ar } : null, pv: (s.pv || []).slice(0, 8), reply: (s.reply || []).slice(0, 6) });

/** new games nobody has gone through yet, newest first */
export const fresh = () => state.games.filter(g => g.bot === 'chesscom' && !(cc().done || {})[g.id] && Date.now() - g.at < 7 * 864e5).sort((a, b) => b.at - a.at);
export const finished = id => { const c = cc(); (c.done = c.done || {})[id] = 1; save(); };
/** the moments worth replaying: where one move cost the most, in the order they happened */
export function misses(g, n = 3) {
  const o = []; let p = new Pos(g.fen || undefined); g.steps.forEach((s, i) => { const fen = p.fen(); p = onward(p, s) || p; if (s.turn === g.me && ['blunder', 'miss', 'mistake'].includes(s.c) && s.bestUci && s.pv && s.pv.length && s.bestUci !== s.uci && (s.loss > .08 || (s.drop || 0) > 1.8)) o.push({ i, s, fen, w: s.loss + (s.drop || 0) / 40 + (s.why && s.why.k === 'missMate' ? .5 : 0) }); });
  return o.sort((a, b) => b.w - a.w).slice(0, n).sort((a, b) => a.i - b.i).map(({ i, s, fen }) => ({ id: `${g.id}-${i}`, fen, g, i, s, mine: true, prev: i ? g.steps[i - 1].uci : null }));
}

// ---------- the installed laptop app: it may run one small program, curl, to read the public list of finished games
let desk = null, timer = 0; const tags = {}; export const live = { state: 'off', at: 0, err: '' };
const run = (cmd, args) => new Promise((ok, no) => { let o = '', c; try { c = desk.childProcess.spawn(cmd, args); } catch (e) { return no(e); } const t = setTimeout(() => { c.kill().catch(() => {}); no(new Error('no answer')); }, 40000); c.stdout.on('data', x => { o += x; }); c.on('error', e => { clearTimeout(t); no(e); }); c.on('close', code => { clearTimeout(t); if (code) no(new Error('curl ' + code)); else ok(o); }); });
async function month(y, m, cmd) {
  const url = `${api()}/games/${y}/${pad(m)}`; if (SITE) return web(url); const out = await run(cmd, ['-sS', '-i', '-m', '30', '-A', 'chess-study-tool/1.0', ...(tags[url] ? ['-H', `If-None-Match: ${tags[url]}`] : []), url]);
  let rest = out, head = ''; while (/^HTTP\/[\d.]+ \d+/.test(rest)) { const k = rest.search(/\r?\n\r?\n/); if (k < 0) break; head = rest.slice(0, k); rest = rest.slice(k).replace(/^\r?\n\r?\n/, ''); } const code = +(head.match(/^HTTP\/[\d.]+ (\d+)/) || [0, 0])[1];
  if (code === 304 || code === 404) return []; if (code !== 200) throw new Error('chess.com says ' + (code || 'nothing')); const l = parse(rest), t = (head.match(/^etag:\s*(.+)$/im) || [])[1]; if (t) tags[url] = t.trim(); return l;
}
export async function check() {
  if (!(desk || (SITE && me())) || busy) return; try { const win = desk && (await desk.os.platform()) === 'win32', l = []; for (const [y, m] of SITE && !cc().last ? await firsts() : months()) l.push(...await month(y, m, win ? 'curl.exe' : 'curl')); live.at = Date.now(); live.err = ''; live.state = 'on'; tell({ check: true }); const g = await take(l); if (g.length) call(g); } catch (e) { live.err = String(e.message || e).slice(0, 120); if (/^(EPERM|ENOSYS)/.test(live.err)) { live.state = 'ask'; clearInterval(timer); timer = 0; } tell({ check: true }); }
}
function call(g) { const l = g[g.length - 1], n = misses(l).length; if (state.set.ping === false || !desk) return; desk.notification.show({ body: `${l.res === 'win' ? 'You won!' : /^(agreed|stalemate|repetition|insufficient|50move|timevsinsufficient)$/.test(l.res) ? 'A draw.' : 'You lost.'} ${n ? `Miku found ${n === 1 ? 'one moment' : 'some moments'} you should try again.` : 'Miku found no big mistake!'}` }).catch(() => {}); }
const begin = () => { if (timer) return; live.state = 'on'; check(); timer = setInterval(() => { if (!SITE || !document.hidden) check(); }, SITE ? 180000 : 60000); if (SITE) document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - live.at > 20000) check(); }); };

// ---------- friends: their own name. as an app of its own the page may read chess.com's public list of finished games by itself
async function web(url) { const r = await fetch(url, { cache: 'no-cache' }).catch(() => null); if (!r) throw new Error('no connection'); if (r.status === 404) return []; if (!r.ok) throw new Error('chess.com says ' + r.status); return parse(await r.text()); }
/** somebody new: the last two months with games */
async function firsts() { const r = await fetch(`${api()}/games/archives`, { cache: 'no-cache' }).catch(() => null); if (!r || !r.ok) return months(); return ((await r.json()).archives || []).slice(-2).map(u => u.match(/(\d{4})\/(\d{2})$/)).filter(Boolean).map(m => [+m[1], +m[2]]); }
/** the level on chess.com says more than twelve puzzles: rapid games first */
function measure(l) { const c = cc(); if (c.cal || !l.length) return; const s = [...l].filter(g => g.my).sort((a, b) => a.end - b.end), sec = g => +String(g.tc).split('+')[0] || 0, x = s.filter(g => g.cls === 'rapid' || (sec(g) >= 600 && sec(g) < 36000)).pop() || s.pop(); if (!x) return; c.cal = 1; if (state.games.filter(g => g.bot !== 'chesscom').length < 5) level(x.my); }
/** says who they are. gives back '' or what is wrong */
export const QUIET = 'chess.com does not answer the app right now. You can get your games as a file instead.';
export async function named(n, blind = false) {
  n = String(n).trim().replace(/^@/, ''); if (!/^[\w-]{2,30}$/.test(n)) return 'That does not look like a chess.com name.'; if (SITE && !blind) { const r = await fetch(api(n)).catch(() => null); if (!r) return QUIET; if (r.status === 404) return 'chess.com does not know that name. Check the spelling.'; }
  const c = cc(); if ((c.name || '').toLowerCase() !== n.toLowerCase()) Object.assign(c, { last: 0, seen: [], cal: 0 }); c.name = n; save(); live.state = SITE ? 'on' : 'file'; if (SITE) { clearInterval(timer); timer = 0; begin(); } tell({ check: true }); return '';
}
/** called once at the start. finds out what this window can do */
export async function setup() {
  if (FRIENDS) { live.state = !me() ? 'noname' : SITE ? 'on' : 'file'; if (SITE && me()) begin(); return; } if (!window.claude || !window.claude.use) return; const d = await window.claude.use('desktop').catch(() => null); if (!d) return;
  if (!d.childProcess) { const s = d.install ? await d.install.state().catch(() => 'unavailable') : 'unavailable'; if (s !== 'unavailable') { live.state = s; live.install = d.install; live.hand = !d.install.open; tell({ check: true }); } return; }
  desk = d; const p = await d.permissions.state('full-access').catch(() => 'unavailable'); live.state = p === 'granted' ? 'on' : p === 'denied' ? 'denied' : 'ask'; tell({ check: true }); if (p === 'granted') begin(); if (p === 'unavailable') setTimeout(async () => { if ((await d.permissions.state('full-access').catch(() => '')) === 'granted') begin(); }, 9000);
}
/** from a click: ask Windows or the Mac for permission, install, or open the installed app */
export async function allow() {
  try { if (live.install) { if (live.state === 'installed') { const r = live.install.open ? await Promise.race([live.install.open().catch(() => 'failed'), new Promise(ok => setTimeout(() => ok('failed'), 6000))]) : 'failed'; live.hand = r !== 'opened'; tell({ check: true }); return r === 'opened' ? r : 'hand'; } const r = await live.install.request(); if (r === 'installed') live.state = 'installed'; tell({ check: true }); return r; }
    if (live.state === 'denied') { await desk.permissions.manage(); } const r = await desk.permissions.request(['full-access', 'notifications']); live.state = r['full-access'] === 'granted' ? 'on' : r['full-access'] === 'denied' ? 'denied' : 'ask'; if (live.state === 'on') begin(); tell({ check: true }); return live.state; } catch (e) { live.err = String(e.message || e).slice(0, 120); tell({ check: true }); return 'failed'; }
}
/** Honse on the taskbar */
export async function badge(src) { if (!desk || !desk.app) return; const i = new Image(); i.src = src; try { await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#1c5f7a'; x.beginPath(); x.roundRect(0, 0, 256, 256, 58); x.fill(); x.save(); x.clip(); x.drawImage(i, -34, -6, 324, 324); x.restore(); await desk.app.dock.setIcon(c.toDataURL('image/png')); } catch (e) { /* the plain icon stays */ } }
