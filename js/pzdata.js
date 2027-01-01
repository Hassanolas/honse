// The puzzles themselves: where they come from, the 120 levels, and the moments from the player's own games.
import { Pos, onward } from './chess.js';
import { state, getGame, save } from './store.js';
import { YOU } from './you.js';
import { botById } from './bots.js';

export const TH = { mateIn1: ['Checkmate in one move', 'crown'], mateIn2: ['Checkmate in two moves', 'crown'], backRankMate: ['Checkmate on the back row', 'castle'], smotheredMate: ['Smothered checkmate', 'lock'], hangingPiece: ['Free pieces', 'gem'], fork: ['Forks', 'split'], pin: ['Pins', 'target'], skewer: ['Skewers', 'arrow-right'], discoveredAttack: ['Discovered attacks', 'eye'], capturingDefender: ['Remove the guard', 'shield'], deflection: ['Lure away', 'mouse-pointer-2'], trappedPiece: ['Trap a piece', 'lock'], promotion: ['Make a queen', 'crown'], opening: ['Early tricks', 'zap'], endgame: ['Endgames', 'flag'], pawnEndgame: ['Pawn endings', 'flag'], rookEndgame: ['Rook endings', 'castle'], kingsideAttack: ['Attack the king', 'swords'], attackingF2F7: ['Weak spot next to the king', 'target'], defensiveMove: ['Defend', 'shield-check'], quietMove: ['Quiet moves', 'eye'], sacrifice: ['Sacrifices', 'flame'], enPassant: ['En passant', 'sparkles'], doubleCheck: ['Double check', 'zap'] };
export let P = null; let load = null;
export const puzzleData = () => load || (load = fetch('data/puzzles.json').then(r => r.json()).then(d => { P = d; return d; }));
export const asPz = r => ({ id: r[0], fen: r[1], moves: r[2].split(' '), rating: r[3], themes: r[4].map(i => P.themes[i]) });
const seen = () => new Set(state.puz.seen);
/** some rows near a rating. theme: one, a list of them, or nothing */
export function take(theme, rating, n = 1, spread = 110, not = null) { const I = (Array.isArray(theme) ? theme : theme ? [theme] : []).map(t => P.themes.indexOf(t)), s = seen(); let w = spread, l = []; while (l.length < Math.max(n, 6) && w < 900) { l = P.rows.filter(r => (!I.length || r[4].some(x => I.includes(x))) && Math.abs(r[3] - rating) <= w && !s.has(r[0]) && !(not && not.has(r[0]))); w += 90; } return l.sort(() => Math.random() - .5).slice(0, n); }
export const row = id => P.rows.find(r => r[0] === id);

/** what a position of the player is about: the trick that would have been there, or the one they ran into */
const TAG = { cont: /leftGuard|openLine/, fork: /fork/i, pin: /\bpin\b|_pin/i, skewer: /skewer/i, disc: /discovered|_disc/i, guard: /removes the guard|removeDef/i, trap: /trap/i, road: /road for the rook|rook deep/i, pawns: /centre|passed pawn|catch this pawn/i }, about = (s, t) => TAG[t].test(`${s.bestSay ? s.bestSay.head : ''} ${s.why ? `${s.why.k} ${s.why.skill}` : ''}`);
/** a good answer that nobody can explain well teaches little: those come last */
const dull = (s, k) => (!s.bestSay || /^(Calm move|Useful square|Check$|Better square)/.test(s.bestSay.head) ? 2 : !['opening', 'plans'].includes(k) && /^(Brings out|A free road|Takes the centre)/.test(s.bestSay.head) ? 1 : 0);
/** an own mistake comes back: after one day, three days, eight days and three weeks. solved at once four times: then it has stuck. wrong: tomorrow again */
const DAY = 864e5, GAP = [1, 3, 8, 21];
export function stuck(id, ok) { const R = (state.sr = state.sr || {}), n = ok ? ((R[id] || {}).n || 0) + 1 : 0; R[id] = { n, at: Date.now() + GAP[Math.min(n, 3)] * DAY }; const K = Object.keys(R); if (K.length > 400) for (const k of K.sort((a, b) => R[a].at - R[b].at).slice(0, K.length - 400)) delete R[k]; save(); }
export const isDue = id => { const r = (state.sr || {})[id]; return !!r && r.n < 4 && r.at <= Date.now(); };
/** which moves of a match went wrong, and how the board stood. worked out once per match, not at every opening of a page */
const SL = new Map(), slips = g => {
  const k = `${g.date || g.at || g.id}:${g.steps.length}:${g.steps.map(s => (s.c || '-')[0]).join('')}`; if (SL.has(k)) return SL.get(k);
  const o = []; let p = new Pos(g.fen || undefined); g.steps.forEach((s, i) => { if (s.turn === g.me && !s.lim && ['blunder', 'miss', 'mistake'].includes(s.c) && s.bestUci && s.pv && s.pv.length && (s.loss > .1 || (s.drop || 0) > 2.3)) o.push([i, p.fen()]); p = onward(p, s) || p; }); SL.set(k, o); return o;
};
/** positions from the player's own games where one move spoiled it. tag: only those about one trick */
export function mine(skill, n = 2, phase = null, tag = '') {
  const G = [...((YOU && YOU.games) || []), ...state.games.slice(-25).map(g => getGame(g.id)).filter(g => g && !g.duo)], o = [];
  G.forEach((g, gi) => { slips(g).forEach(([i, fen]) => { const s = g.steps[i]; if ((tag ? about(s, tag) : !skill || (s.why && s.why.skill === skill)) && (!phase || s.phase === phase)) o.push({ id: `${g.date || g.at}-${i}`, fen, g, i, s, mine: true, prev: i ? g.steps[i - 1].uci : null, w: s.loss * (1 + gi / G.length) }); }); });
  (state.oops || []).forEach(x => { const s = x.s; if ((tag ? about(s, tag) : !skill || (s.why && s.why.skill === skill)) && (!phase || s.phase === phase)) o.push({ id: `u${x.at}`, fen: s.fen, g: { at: x.at, bot: x.bot, me: x.me, fen: s.fen, steps: [], res: '' }, i: 0, s, mine: true, prev: s.prev, w: (s.loss || .1) * (x.wn ? 4 : 1.6) }); });
  const done = state.mineDone || {}, D = o.filter(x => isDue(x.id)).sort((a, b) => state.sr[a.id].at - state.sr[b.id].at).slice(0, n); if (D.length >= n) return D; /* what wants to come back today comes first */ return [...D, ...rest()]; function rest() { const m = n - D.length; return o.filter(x => !D.includes(x)).sort((a, b) => (done[a.id] || 0) - (done[b.id] || 0) || dull(a.s, skill) - dull(b.s, skill) || b.w - a.w).slice(0, m * 3).sort(() => Math.random() - .5).slice(0, m); }
}
/** the other side of the board: what you allowed, and now it is you who does it. from your own matches */
export function chair(n = 6) {
  const G = [...((YOU && YOU.games) || []), ...state.games.slice(-25).map(g => getGame(g.id)).filter(g => g && !g.duo)], o = [], done = state.chr || {};
  G.forEach((g, gi) => { let p = new Pos(g.fen || undefined); g.steps.forEach((s, i) => { const m = p.find(s.uci); if (m && s.turn === g.me && ['blunder', 'mistake'].includes(s.c) && s.reply && s.reply[0] && ((s.drop || 0) >= 2 || s.loss > .15)) { const q = p.play(m), r = q.find(s.reply[0]), t = r && q.play(r), mate = t && t.inCheck() && !t.moves().length; if (r && (mate || (r.cap && q.seeMove(r) >= 2) || (t.inCheck() && (s.drop || 0) >= 2.5))) { const id = `ch${g.date || g.at}-${i}`; o.push({ id, own9: 1, fen: p.fen(), moves: [s.uci, s.reply[0]], rating: 600, themes: ['chair'], from: whichGame(g).text, w: (done[id] || 0) * 9 - gi / G.length + Math.random() * .9 }); } } p = onward(p, s) || p; }); });
  return o.sort((a, b) => a.w - b.w).slice(0, n);
}
/** all such moments of one game, the worst first. the ones nobody can explain well come last */
export function moments(g) {
  const o = []; let p = new Pos(g.fen || undefined); g.steps.forEach((s, i) => { if (s.turn === g.me && !s.lim && ['blunder', 'miss', 'mistake'].includes(s.c) && s.bestUci && s.pv && s.pv.length && (s.loss > .07 || (s.drop || 0) > 1.8)) o.push({ id: `${g.date || g.at}-${i}`, fen: p.fen(), g, i, s, mine: true, prev: i ? g.steps[i - 1].uci : null, w: s.loss }); p = onward(p, s) || p; });
  (g.und || []).forEach((s, k) => o.push({ id: `${g.date || g.at}-u${k}`, fen: s.fen, g, i: s.i, s, mine: true, prev: s.prev, w: s.loss || .1 }));
  return o.sort((a, b) => dull(a.s, a.s.why && a.s.why.skill) - dull(b.s, b.s.why && b.s.why.skill) || b.w - a.w);
}
/** which game was that? in words */
export function whichGame(g) {
  const t = g.date ? g.date * 1000 : g.at, days = Math.round((new Date().setHours(12, 0, 0, 0) - new Date(t).setHours(12, 0, 0, 0)) / 864e5), when = days < 1 ? 'today' : days === 1 ? 'yesterday' : new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), b = botById(g.bot), src = b ? `game against ${b.name}` : g.bot === 'import' ? 'game' : g.bot === 'friend' ? `game against ${g.oppName || 'your friend'}` : 'chess.com game', from = ` from ${when}`;
  return { src, when, text: `your ${g.last ? 'last fight against ' + b.name : src}${from}`, side: g.me === 'w' ? 'white' : 'black' };
}

// ---------- a puzzle in the smallest form, so a round can be put away and opened again, here or on another device
export const packZ = z => (z.own9 ? { x: z } : z.mine ? { m: { id: z.id, i: z.i, prev: z.prev, fen: z.fen, s: z.s, g: { id: z.g.id, date: z.g.date, at: z.g.at, bot: z.g.bot, oppName: z.g.oppName, me: z.g.me, fen: z.g.fen, steps: z.g.steps.slice(0, z.i + 1).map(s => ({ uci: s.uci, c: s.c, turn: s.turn, why: s.why ? { text: s.why.text } : undefined })) } } } : { r: z.id, want: z.want });
export const openZ = x => { if (x.x) return x.x; if (x.m) return { ...x.m, mine: true }; const r = row(x.r); return r ? { ...asPz(r), want: x.want } : null; };

// ---------- 120 levels in twelve worlds, from before. always the same puzzles, for everybody
export const WORLDS = [
  { t: 'One move and it is over', s: 'Checkmate in one move', ic: 'crown', col: '#ffc94d', th: ['mateIn1'], lo: 380, hi: 720 },
  { t: 'Free stuff', s: 'Pieces nobody protects', ic: 'gem', col: '#8fca57', th: ['hangingPiece'], lo: 380, hi: 900 },
  { t: 'Two at once', s: 'Forks', ic: 'split', col: '#5fb7e8', th: ['fork'], lo: 500, hi: 1050 },
  { t: 'The back row', s: 'Checkmate where nobody looks', ic: 'castle', col: '#ff9d6b', th: ['backRankMate'], lo: 380, hi: 1050 },
  { t: 'Stuck', s: 'Pins and skewers', ic: 'target', col: '#c08cff', th: ['pin', 'skewer'], lo: 600, hi: 1300 },
  { t: 'The little one becomes big', s: 'Pawns that run', ic: 'sprout', col: '#7fd3a0', th: ['promotion', 'pawnEndgame', 'advancedPawn'], lo: 500, hi: 1300 },
  { t: 'Two steps ahead', s: 'Checkmate in two moves', ic: 'footprints', col: '#ff8ac0', th: ['mateIn2'], lo: 500, hi: 1300 },
  { t: 'Out of the way', s: 'Hidden attacks', ic: 'eye', col: '#4fd0c6', th: ['discoveredAttack', 'doubleCheck'], lo: 600, hi: 1400 },
  { t: 'No bodyguard', s: 'Take the guard, lure it away, close the trap', ic: 'shield', col: '#e8b04a', th: ['capturingDefender', 'deflection', 'trappedPiece'], lo: 600, hi: 1500 },
  { t: 'Calm down', s: 'Defend and stay cool', ic: 'shield-check', col: '#8fb0d8', th: ['defensiveMove', 'quietMove'], lo: 600, hi: 1600 },
  { t: 'Hunt the king', s: 'Everybody attacks', ic: 'swords', col: '#ff6b5c', th: ['kingsideAttack', 'attackingF2F7', 'exposedKing', 'smotheredMate'], lo: 800, hi: 1600 },
  { t: 'Give it away', s: 'Sacrifices', ic: 'flame', col: '#ff5aa5', th: ['sacrifice'], lo: 800, hi: 1600 },
];
/** the levels of today: six bigger worlds, and as hard as the player was on the day they began. so nobody has to walk through what is too easy */
export const SIX = [
  { t: 'Free stuff', s: 'Nobody protects it, or not any more', ic: 'gem', col: '#8fca57', th: ['hangingPiece', 'capturingDefender', 'trappedPiece'] },
  { t: 'Two at once', s: 'Forks, pins and skewers', ic: 'split', col: '#5fb7e8', th: ['fork', 'pin', 'skewer'] },
  { t: 'Two moves, and it is over', s: 'Checkmate, and the back row', ic: 'crown', col: '#ffc94d', th: ['mateIn2', 'backRankMate'] },
  { t: 'Look again', s: 'Hidden attacks and calm answers', ic: 'eye', col: '#4fd0c6', th: ['discoveredAttack', 'doubleCheck', 'defensiveMove', 'quietMove', 'deflection'] },
  { t: 'The little one becomes big', s: 'Pawns that run, and rooks that help', ic: 'sprout', col: '#7fd3a0', th: ['promotion', 'pawnEndgame', 'advancedPawn', 'rookEndgame'] },
  { t: 'Hunt the king', s: 'Everybody attacks, somebody gives himself away', ic: 'swords', col: '#ff6b5c', th: ['kingsideAttack', 'sacrifice', 'attackingF2F7', 'exposedKing', 'smotheredMate'] },
];
/** the 120 smaller levels from before are still there (Settings, and at the end of the page with all levels) */
export const oldLv = () => state.set.lvo === 1;
export const worlds = () => (oldLv() ? WORLDS : SIX);
export const levels = () => worlds().length * 10;
/** the stars of the levels in use */
export const lvDone = () => (oldLv() ? (state.puz.lv = state.puz.lv || {}) : (state.puz.l6 = state.puz.l6 || {}));
const PER = 5, BOSS = 6; let sets = null, made = '';
function build() {
  const key = oldLv() ? 'old' : `b${state.puz.b6 = state.puz.b6 || Math.max(450, Math.min(1050, Math.round((state.puzzle || 520) / 50) * 50))}`; if (sets && made === key) return; made = key; const B = state.puz.b6;
  const used = new Set(); sets = (oldLv() ? WORLDS : SIX.map((w, i) => ({ ...w, lo: B - 90 + i * 45, hi: B + 330 + i * 60 }))).map(w => { const I = w.th.map(t => P.themes.indexOf(t)), need = PER * 9 + BOSS, L = P.rows.filter(r => !used.has(r[0]) && r[3] >= w.lo && r[3] <= w.hi && r[4].some(x => I.includes(x))).sort((a, b) => a[3] - b[3] || (a[0] < b[0] ? -1 : 1)), o = []; for (let j = 0; j < need && L.length; j++) { const r = L[Math.floor(j * L.length / need)]; if (!o.includes(r)) o.push(r); } for (const r of L) { if (o.length >= need) break; if (!o.includes(r)) o.push(r); } o.sort((a, b) => a[3] - b[3]); o.forEach(r => used.add(r[0])); return o; });
}
/** the puzzles of level n (1 to 120). the tenth of every world is the big one */
export function levelSet(n) { build(); const w = Math.floor((n - 1) / 10), k = (n - 1) % 10; return sets[w].slice(k * PER, k === 9 ? k * PER + BOSS : k * PER + PER).map(asPz); }
export const worldOf = n => worlds()[Math.floor((n - 1) / 10)] || worlds()[0];
export const stars = n => lvDone()[n] || 0;
/** the first level without any stars: that one is next */
export const nextLevel = () => { const N = levels(); for (let n = 1; n <= N; n++) if (!stars(n)) return n; return N; };

/** the puzzle of a day, the same for everybody. d: a date */
export function daily(d = new Date()) { const n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5), l = P.rows.filter(r => r[3] > 650 && r[3] < 1050); return asPz(l[(n * 7919) % l.length]); }
