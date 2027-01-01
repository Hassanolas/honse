// GothamChess's own page: his real videos, sorted by topic. Every link goes to his channel on YouTube (checked: title, channel, still online).
// He is not a character in this app and nothing here is written in his name.
import { $, esc, icon, clicks } from './ui.js';
import { YOU } from './you.js';
import { state } from './store.js';
import { SKILLS } from './insights.js';

// id: [title, minutes, what it is good for, skills it fits]
export const VID = {
  dEGogMh9Tzs: ['NEW SERIES: Chess Steps!', 57, 'The first part of his step by step series'], amrehhj6WDg: ['30 SIMPLE Chess Concepts To Crush Everyone', 18, 'Thirty small ideas you can use at once', ['plans']], mjZKRoNuAvY: ['Want to be 1000 in chess?', 34, 'What players need on the way up'], 'FB-vLSg4ixo': ['The Idiot\'s Guide To 1000 Chess Elo', 39, 'He plays slowly and explains everything'],
  sdDPtk_Uz_A: ['The Secret Trick to STOP LOSING in Chess', 23, 'For when your pieces keep disappearing', ['safety', 'count']], SXrKRA_KZ5k: ['7 MOST COMMON Chess Mistakes', 37, 'The mistakes everybody makes at the start', ['trades', 'threats']], hF7JCxBRPxY: ['Chess Tips: How To Defend', 7, 'Something of yours is attacked. What now?', ['defence', 'threats']], d5n_RuvnmCo: ['FREE PIECES GALORE!', 42, 'How to take what they leave lying around', ['free']],
  iBZLU1FXhcI: ['6 Checkmate Patterns YOU MUST KNOW', 22, 'Learn these pictures and you see them everywhere', ['mates']], fotEfEXL60o: ['10 Chess Traps to Win FAST!!', 39, 'Traps to set, and to avoid', ['tacticsD', 'trapping']], '9Ga9dP3bvN8': ['How To Calculate In Chess', 32, 'How to think a few moves ahead', ['combos', 'forks', 'pins', 'skewers', 'discovered', 'removing']], fvNxQBrx86I: ['Chess Tips: Attacking The King, Rule of +2', 7, 'When an attack on the king works', ['attack', 'kingsafety']], hLFSufXxtuI: ['WIN IN 8 MOVES | The Fried Liver Attack', 21, 'The most fun attack for beginners'],
  '8IlJ3v8I4Z8': ['Basic Chess Openings Explained', 9, 'Start here if openings confuse you', ['opening']], JVxENCPcCjU: ['The Vienna Gambit', 26, 'The White opening from your course'], Up9c5bbMJvE: ['CRUSH People with the Scandinavian Defense!', 33, 'What the other side wants from it'], cY9zitJFglc: ['How To PUNISH Early Queen Attacks In Chess', 30, 'Their queen comes out early? Say thank you'], '8BWECAZ-ylc': ['Easy Openings for Black', 29, 'Simple set-ups with the black pieces'], Qdyik5UwBtM: ['10-Minute Chess Openings', 12, 'One opening for White, quickly explained'],
  u8MKyE9Qt8I: ['Chess Tips: How To Make a Plan', 11, 'When you have no idea what to do', ['plans']], 'h58-sBkPQt8': ['How To Use Pawns In Chess Middlegames', 16, 'Your pawns are more than walls', ['promotion']], 'mCsc24k-Q8M': ['EASY CHESS ENDGAMES: King & Pawns', 21, 'The most important endings', ['pawnends', 'endgames', 'promotion']], JMZJ9P2Hnq0: ['EASY CHESS ENDGAMES: Rook & Pawn', 23, 'Rooks and the last pawns', ['endgames']], '2q-TjB6YYRI': ['EASY CHESS ENDGAMES: Queen vs. Pawn', 22, 'One queen against one pawn', ['stalemate']],
  bK6rAfukA44: ['Stuck At Chess? Click here.', 19, 'For the days when nothing works', ['time']], ylpAHvPlafc: ['How To Analyze Your Chess Games', 33, 'Learn more from every game you play'], MjadgkqoWzs: ['FUNNIEST GUESS THE ELO OF ALL TIME', 47, 'Levy watches real games and guesses how good the players are'], '739ZErzO34U': ['HILARIOUS Guess The Elo', 31, 'Levy reacts to games that hurt to watch'], 'N-1xEWHgt38': ['LEGENDARY Guess The Elo', 35, 'Levy reacts: how good are these players?'], d_qr5vTPV2c: ['He only moved his king. He won.', 17, 'A real game, and exactly what it says'],
};
const TOPICS = [
  ['Start here', 'star', '#ffc94d', ['amrehhj6WDg', 'dEGogMh9Tzs', 'mjZKRoNuAvY', 'FB-vLSg4ixo']], ['Stop losing pieces', 'shield', '#ff6b4f', ['sdDPtk_Uz_A', 'SXrKRA_KZ5k', 'hF7JCxBRPxY', 'd5n_RuvnmCo']], ['Levy reacts', 'sparkles', '#5fb7e8', ['MjadgkqoWzs', '739ZErzO34U', 'N-1xEWHgt38', 'd_qr5vTPV2c']], ['Tricks and checkmates', 'swords', '#b5a2e0', ['iBZLU1FXhcI', 'fotEfEXL60o', '9Ga9dP3bvN8', 'fvNxQBrx86I', 'hLFSufXxtuI']],
  ['Openings', 'book-open', '#1fbfb0', ['8IlJ3v8I4Z8', 'JVxENCPcCjU', 'cY9zitJFglc', '8BWECAZ-ylc', 'Up9c5bbMJvE', 'Qdyik5UwBtM']], ['Plans and endgames', 'flag', '#7fb74b', ['u8MKyE9Qt8I', 'h58-sBkPQt8', 'mCsc24k-Q8M', 'JMZJ9P2Hnq0', '2q-TjB6YYRI']], ['Learn from your games', 'rotate-ccw', '#ff8ac0', ['bK6rAfukA44', 'ylpAHvPlafc']],
];
/** the video that fits a weakness, or null */
export const videoFor = skill => Object.keys(VID).find(k => (VID[k][3] || []).includes(skill)) || null;
/** a card with picture. it opens YouTube */
/** the picture of a video */
/** the small pictures of the videos. a page may only have so many files: there they come in one (globalThis.__yt = its address) and are put in when it is there */
let sheet = null; const fill = () => document.querySelectorAll('img[data-yt]').forEach(x => { if (sheet.p[x.dataset.yt]) { x.src = sheet.p[x.dataset.yt]; x.removeAttribute('data-yt'); } });
export const shot = id => { if (!globalThis.__yt) return `src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" referrerpolicy="no-referrer"`; if (!sheet) { sheet = { p: {} }; fetch(globalThis.__yt).then(r => r.json()).then(p => { sheet.p = p; fill(); new MutationObserver(fill).observe(document.body, { childList: true, subtree: true }); }).catch(() => { sheet = null; }); } return sheet.p[id] ? `src="${sheet.p[id]}"` : `src="data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=" data-yt="${id}"`; };
/** a small one that pops up next to an explanation: his real video about exactly this. seldom, and never the same twice in a game */
export function popUp(G, n) {
  if (state.set.gvid === 0 || !n.why || !['mistake', 'miss', 'blunder'].includes(n.c)) return ''; const id = videoFor(n.why.skill), S = (G.gv = G.gv || []); if (!id || S.includes(id) || S.length >= 3 || (G.gvAt && G.nodes.length - G.gvAt < 8)) return ''; S.push(id); G.gvAt = G.nodes.length;
  return gvCard(id, 'GothamChess has a video on this');
}
/** the small card itself: his picture, one line, and the title */
export const gvCard = (id, text) => (VID[id] ? `<a class="gvp" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><img ${shot(id)} alt=""><span><b>${text}</b><small>${esc(VID[id][0])}, ${VID[id][1]} min</small></span></a>` : '');
export const videoCard = (id, cls = '') => { const v = VID[id]; return v ? `<a class="yt ${cls}" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener"><span class="th1"><img ${shot(id)} alt="" loading="lazy"><i>${icon('play')}</i><em>${v[1]} min</em></span><b>${esc(v[2])}</b><small>${esc(v[0])}</small></a>` : ''; };
/** his reaction videos, another one every day */
const FUN = ['MjadgkqoWzs', '739ZErzO34U', 'N-1xEWHgt38']; export const funny = () => FUN[new Date().getDate() % FUN.length];
/** the videos for the home row: what this player needs most, then the good starting points, and one where he reacts */
export function forYou(n = 4) { const f = YOU && YOU.ins ? YOU.ins.focus : [], o = []; for (const k of f) { const v = videoFor(k); if (v && !o.includes(v)) o.push(v); if (o.length >= n - 1) break; } for (const v of ['amrehhj6WDg', 'sdDPtk_Uz_A', 'iBZLU1FXhcI', '8IlJ3v8I4Z8']) if (o.length < Math.max(1, n - 1) && !o.includes(v)) o.push(v); if (o.length < n) o.push(funny()); return o.slice(0, n); }

export function gotham(host, o, nav) {
  const f = YOU && YOU.ins ? YOU.ins.focus.find(k => videoFor(k)) : null, top = f ? videoFor(f) : 'amrehhj6WDg';
  host.innerHTML = `<div class="page"><header class="pt"><span class="sy" style="background:#f0ead9">${icon('play')}</span><div><h1>GothamChess</h1><p class="sub">Levy Rozman's real videos, sorted for you. They open on YouTube.</p></div></header>
    <section class="gtop"><div><h2>${f ? 'Watch this one first' : 'Start with this one'}</h2><p>${f ? `Because in your games: ${esc(SKILLS[f].bad.replace(/^You /, 'you '))}.` : 'Thirty small ideas you can use in your very next game.'}</p></div>${videoCard(top, 'xl')}</section>
    ${TOPICS.map(([t, i, c, L]) => `<section class="sec"><h2 class="tpc"><span class="sy" style="background:${c}">${icon(i)}</span>${t}</h2><div class="yts">${L.map(id => videoCard(id)).join('')}</div></section>`).join('')}
    <p class="note">${icon('info')} These are his own videos on his own channel. He has nothing to do with this app.</p></div>`; clicks(host, {});
}
