// Miku as a training partner: any level from 200 to 3600 and any way of playing. Her id says everything: mk-800-attack
import { VAL, Pos, typeOf, other, nameOf } from './chess.js';
import { state, getGame } from './store.js';
import { YOU } from './you.js';
import { has } from './lock.js';

/** level, scale of the human network, how freely she picks, how often she plays anything at all, how carefully she checks (most she may lose, how often she looks). measured in games of the tower against itself */
const STEP = [[150, 600, 1.35, .15, 0, 0], [250, 600, 1.2, .07, 0, 0], [350, 600, 1, .02, 0, 0], [450, 670, 1, .02, 0, 0], [600, 820, 1, 0, 0, 0], [700, 900, 1, 0, .5, .2], [850, 980, .95, 0, .4, .3], [970, 1130, .9, 0, .3, .5], [1100, 1250, .95, 0, .22, .75], [1230, 1380, .85, 0, .18, .85], [1350, 1480, .8, 0, .15, .9], [1550, 1700, .8, 0, .13, .9], [1750, 1950, .7, 0, .09, 1], [1950, 2200, .55, 0, .05, 1], [2100, 2300, .5, 0, .04, 1], [2250, 2400, .4, 0, .03, 1]];
export const LOW = 200, HIGH = 3600;
export const STYLES = {
  '': ['Normal', 'Plays like a person', 'chess-pawn'], me: ['Like me', 'Your openings, your habits', 'user'], against: ['Against me', 'Goes for what you miss the most', 'crosshair'], attack: ['Attacker', 'Everything at your king', 'swords'], solid: ['Wall', 'Protects everything', 'shield'], knights: ['Trickster', 'Jumps around and looks for forks', 'chess-knight'], scholar: ['Early mate', 'Queen and bishop, as fast as possible', 'zap'], trade: ['Endgame', 'Trades until few pieces are left', 'flag'], rnd: ['Surprise', 'You find out during the game', 'shuffle'],
};
const HI = ['I hold back today. Promise!', 'Hehe. Just us two!', 'I tied one hand behind my back. I have small hands.', 'Ready? I am a little bit ready!'], SAY = { hi: HI, take: ['Thank you! Hehe.', 'Snack time!', 'Yoink!'], lost: ['You can have that one!', 'Hey! That was mine!', 'Rude!'], check: ['Check! Is this not fun?', 'Check! Hehe!', 'Knock knock!'], win: ['Good game! Again?', 'I won! Do not tell anybody how hard it was.'], lose: ['You beat me! I want a rematch!', 'Okay, okay. You were better today.'], idle: ['Are you still there?', 'I can hum while you think.'], up: ['Hehe. I like this position.'], down: ['Hmm. I do not like this at all.'], blun: ['Wait. Was that a present?'], wow: ['Ooh! Where did you learn that?'] };
const made = new Map();
/** as long as Miku is behind her lock, The Rook trains with you. bots.js puts his lines in here */
export const stand = { say: null };
/** the opponent that belongs to such an id */
export function mikuBot(id) {
  if (made.has(id)) return made.get(id); const [, l, st = ''] = id.split('-'), lvl = Math.max(LOW, Math.min(HIGH, +l || 400)), b = { id, get pic() { return has('k') ? 'miku' : 'rook'; }, get name() { return has('k') ? 'Miku' : 'The Rook'; }, lvl, get col() { return has('k') ? '#1f9d94' : '#c2562a'; }, job: 'Your training partner', get about() { return has('k') ? 'Your coach, with one hand behind her back.' : 'Plays on exactly the level you choose.'; }, train: 'Whatever you like', get say() { return has('k') ? SAY : stand.say || SAY; }, mk: st };
  Object.assign(b, power(lvl));
  const real = st === 'rnd' ? ['', 'attack', 'solid', 'knights', 'trade'][Math.floor(Math.random() * 5)] : st; if (real && real !== '') b.style = real; made.set(id, b); return b;
}
/** how somebody of this level plays */
export function power(lvl) {
  const b = {}; if (lvl > 2280) { const d = 8 + (Math.min(lvl, 3200) - 2300) / 112 + Math.max(0, lvl - 3200) / 40; b.engine = { get depth() { return Math.max(7, Math.floor(d + Math.random())); }, time: lvl > 3200 ? 700 + (lvl - 3200) * 5 : 700 }; }
  else { const i = Math.max(0, STEP.findIndex(s => s[0] >= lvl) - 1), a = STEP[i], c = STEP[Math.min(STEP.length - 1, i + 1)], t = c[0] === a[0] ? 0 : Math.max(0, Math.min(1, (lvl - a[0]) / (c[0] - a[0]))), mix = k => a[k] + (c[k] - a[k]) * t; Object.assign(b, { m: Math.round(mix(1)), temp: mix(2), slip: mix(3) }); if (c[4]) b.care = [a[4] ? mix(4) : c[4], mix(5)]; }
  return b;
}

// ---------- playing like the player, and against them
let H = null, at = 0;
/** what their own games say: their answers in the opening, what hurt them there, and which kinds of moves they like more than the people they play */
function habits() {
  if (H && Date.now() - at < 6e5) return H; at = Date.now(); const G = [...((YOU && YOU.games) || []), ...state.games.slice(-25).map(g => getGame(g.id)).filter(g => g && g.steps)], book = new Map(), hurt = new Map(), n = { me: {}, op: {} }, tot = { me: 0, op: 0 };
  for (const g of G) { let p = new Pos(g.fen || undefined); g.steps.forEach((s, i) => { const me = s.turn === g.me; if (p && i < 26 && !g.fen) { const k = p.key(), T = me ? book : hurt, e = T.get(k) || {}; if (me) e[s.uci] = (e[s.uci] || 0) + 1; else { const x = g.steps[i + 1]; e[s.uci] = [((e[s.uci] || [0, 0])[0]) + (x ? x.loss || 0 : 0), ((e[s.uci] || [0, 0])[1]) + 1]; } T.set(k, e); p = p.go(s.uci); } else p = null; const w = me ? 'me' : 'op', san = s.san || '', t = /^[KQRBN]/.test(san) ? san[0].toLowerCase() : san[0] === 'O' ? 'castle' : 'p', c = k => { n[w][k] = (n[w][k] || 0) + 1; }; tot[w]++; c(t); if (/x/.test(san)) c('x'); if (/\+/.test(san)) c('+'); if (t === 'p' && /^[ah]/.test(san)) c('edge'); if (t === 'q' && i < 16) c('early'); }); }
  const like = k => { const a = ((n.me[k] || 0) + 4) / (tot.me + 40), b = ((n.op[k] || 0) + 4) / (tot.op + 40); return Math.max(.45, Math.min(2.2, a / b)); }; const S = Object.entries((YOU && YOU.ins && YOU.ins.skills) || {}).filter(([k]) => k !== 'plans' && k !== 'time').sort((a, b) => (b[1].w || 0) - (a[1].w || 0)).slice(0, 3).map(x => x[0]);
  return (H = { book, hurt, like: Object.fromEntries(['p', 'n', 'b', 'r', 'q', 'k', 'x', '+', 'edge', 'early', 'castle'].map(k => [k, like(k)])), miss: S.length ? S : ['threats', 'forks', 'defence'] });
}
/** the way of playing, as weights for the moves a person would think of */
export const MINE = {
  me(pos, m, w) { const h = habits(), e = h.book.get(pos.key()), L = h.like, t = typeOf(m.piece); if (e) { const s = Object.values(e).reduce((a, b) => a + b, 0); return w * .12 + 2.4 * (e[m.uci] || 0) / s; } return w * (m.castle ? L.castle : L[t] || 1) * (m.cap ? L.x : 1) * (t === 'p' && /^[ah]/.test(nameOf(m.from)) ? L.edge : 1) * (t === 'q' && pos.full < 9 ? L.early : 1); },
  against(pos, m, w) {
    const h = habits(), e = h.hurt.get(pos.key()), me = other(pos.turn); let k = 1; if (e && e[m.uci]) k *= 1 + Math.min(4, 14 * e[m.uci][0] / e[m.uci][1]); const q = pos.play(m), M = h.miss, hang = q.hanging(me).filter(x => x.gain >= .9 && x.by.includes(m.to)), hit = hang.reduce((a, x) => a + VAL[typeOf(x.piece)], 0);
    if (M.some(x => ['threats', 'safety', 'free', 'count'].includes(x)) && hang.length) k *= 1.6 + Math.min(2.4, hit * .35); if (M.some(x => ['forks', 'tacticsD', 'pins', 'skewers', 'discovered'].includes(x)) && hang.length > 1) k *= 3.2; if (M.some(x => ['mates', 'defence', 'kingsafety', 'attack'].includes(x)) && q.inCheck()) k *= 1.7; if (M.includes('trades') && m.cap && Math.abs(VAL[typeOf(m.cap)] - VAL[typeOf(m.piece)]) < 1) k *= 1.5; if (M.some(x => ['endgames', 'pawnends', 'promotion'].includes(x)) && m.cap && Math.abs(VAL[typeOf(m.cap)] - VAL[typeOf(m.piece)]) < 1) k *= 1.8; return w * k;
  },
};

// ---------- what was chosen last
export const mkSet = () => (state.mk = state.mk || { lv: 0, auto: 'me', st: '' });
export function mkLevel(s = mkSet()) { const e = state.elo || 400, r = x => Math.max(LOW, Math.min(HIGH, Math.round(x / 10) * 10)); return s.auto === 'me' ? r(e) : s.auto === 'plus' ? r(e + 80) : s.auto === 'grow' ? r(s.grow || e) : r(s.lv || e); }
export const mkId = (s = mkSet()) => `mk-${mkLevel(s)}${s.st ? '-' + s.st : ''}`;
/** after a match: with "grows with me" she gets stronger when you win, and gentler when you lose */
export function mkAfter(won, lost) { const s = mkSet(); if (s.auto === 'grow') s.grow = Math.max(LOW, Math.min(HIGH, (s.grow || state.elo || 400) + (won ? 40 : lost ? -40 : 0))); }
/** how strong is that? in words */
export const inWords = l => (l < 400 ? 'Just started' : l < 800 ? 'Beginner' : l < 1200 ? 'Knows a few tricks' : l < 1600 ? 'Strong' : l < 2000 ? 'Very strong' : l < 2400 ? 'As good as a master' : l < 2800 ? 'As good as a grandmaster' : l < 3200 ? 'Better than the world champion' : 'Better than any human');
