// Small charts that are used in more than one place: a board that glows, the signs of all moves, and the months of a year. No library, and every number can be read.
import { icon } from './ui.js';
import { CLASS } from './coach.js';
import { badge } from './stage.js';

const MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** a board seen from the side of the player, the brighter the more. S: 64 numbers, 0 is the corner at the bottom left. bad: in red */
export function heat(S, bad = false) {
  const top = Math.max(1, ...S), best = S.indexOf(top); return `<div class="htb${bad ? ' bad' : ''}" role="img" aria-label="${bad ? 'Where your pieces were taken' : 'Where you moved to'}, the most on one square: ${top}">${Array.from({ length: 64 }, (_, k) => { const i = (7 - (k >> 3)) * 8 + (k & 7), n = S[i]; return `<i class="${((k >> 3) + k) % 2 ? 'd' : ''}${i === best ? ' mx' : ''}" style="--v:${(n / top).toFixed(3)};--k:${(k >> 3) + (k & 7)}" title="${n === 1 ? 'once' : `${n} times`}">${i === best ? `<b>${n}</b>` : ''}</i>`; }).join('')}<span>your side</span></div>`;
}
const ORDER = ['brilliant', 'great', 'tricky', 'best', 'excellent', 'good', 'book', 'forced', 'inaccuracy', 'miss', 'mistake', 'blunder'];
/** how many moves of every sign. a sign that never came up has its line too: otherwise one looks for it and doesn't find it */
export function signs(M) {
  const L = ORDER.filter(k => CLASS[k]), N = Object.fromEntries(L.map(k => [k, M[k] || 0])), all = L.reduce((n, k) => n + N[k], 0) || 1, top = Math.max(1, ...L.map(k => N[k])); return `<div class="sgb">${L.map((k, i) => `<div class="${N[k] ? '' : 'nix'}" style="--i:${i}">${badge(k)}<span>${CLASS[k].name}</span><i><u class="g-${k}" style="width:${Math.max(1.5, 100 * N[k] / top).toFixed(1)}%"></u></i><b>${N[k]}</b><small>${!N[k] ? '' : `${N[k] / all < .01 ? 'under 1' : Math.round(100 * N[k] / all)}%`}</small></div>`).join('')}</div>`;
}
/** one match: every sign, yours on the left and theirs on the right. g: a reviewed game, them: their name */
export function duelSigns(g, them) {
  const n = (k, mine) => g.steps.filter(s => s.c === k && (s.turn === g.me) === mine).length; return `<div class="dsg9"><header><b>You</b><i></i><b>${them}</b></header>${ORDER.filter(k => CLASS[k]).map(k => { const a = n(k, true), b = n(k, false); return `<div><b class="${a ? '' : 'nix'}">${a}</b><span>${badge(k)}${CLASS[k].name}</span><b class="${b ? '' : 'nix'}">${b}</b></div>`; }).join('')}</div>`;
}
/** twelve bars, won on top of lost. M: twelve times [won, drawn, lost] */
export function months(M) {
  const top = Math.max(1, ...M.map(m => m[0] + m[1] + m[2])); return `<div class="mob" role="img" aria-label="Your games in every month">${M.map((m, i) => { const n = m[0] + m[1] + m[2]; return `<div style="--i:${i}" title="${MO[i]}: ${n} ${n === 1 ? 'game' : 'games'}, ${m[0]} won"><em>${n || ''}</em><span style="height:${(100 * n / top).toFixed(1)}%">${['w', 'd', 'l'].map((k, j) => (m[j] ? `<i class="${k}" style="flex:${m[j]}"></i>` : '')).join('')}</span><small>${MO[i]}</small></div>`; }).join('')}</div><div class="mol"><span><i class="w"></i>won</span>${M.some(m => m[1]) ? '<span><i class="d"></i>drawn</span>' : ''}<span><i class="l"></i>lost</span></div>`;
}
void icon;
