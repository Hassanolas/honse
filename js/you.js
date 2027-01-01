// The report made from the player's own games.
import { insights } from './insights.js';
import { state, refGames, getGame } from './store.js';
import { FRIENDS } from './build.js';
import { relabel } from './labels.js';
let p = null; export let YOU = null;
/** the player's own reviewed games, newest last */
const mine = load => state.games.slice(-25).map(g => load(g.id)).filter(x => x && !x.duo && x.steps && x.steps.length > 8).map(relabel).map(g => ({ ...g, ores: '', own: g.bot !== 'chesscom', date: Math.floor((g.at || 0) / 1000) }));
export const you = () => p || (p = (FRIENDS ? Promise.resolve({ games: [] }) : fetch('data/you.json').then(r => (r.ok ? r.json() : null))).then(d => { if (d && d.games) d.games = d.games.map(relabel); YOU = d; if (d) d.ins = insights(FRIENDS ? mine(getGame) : d.games, state.skills); return d; }).catch(() => null));
/** new chess.com games that arrived through the database */
function add(d) { if (!d) return; const have = new Set(d.games.map(g => g.date)), n = refGames.filter(g => g.steps && !have.has(g.date)).map(relabel); if (n.length) { d.games = [...d.games, ...n].sort((a, b) => a.date - b.date).slice(-60); d.ins = insights(d.games, state.skills); } }
/** chess.com games and games from this app together, for "what should I train". ins.games: the games its examples point to */
export async function profile(load) { const d = await you(); add(d); const own = mine(load), n = own.filter(g => g.own).length, all = [...((d && d.games) || []).slice(Math.min(18, n * 2)), ...own], ins = insights(all, state.skills); if (FRIENDS && d) d.ins = ins; return { ins, own: n, base: d }; }

/** already here? then a page is drawn once, not twice */
let came = false;
you().then(() => { came = true; });
export const here = () => came;
