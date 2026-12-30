// Two people, one Honse each: what the friend did today. Empty as long as nobody is logged in.
import { esc } from './ui.js';
export let FR = {}; // name -> {ride, base, ...} filled by the friends page when somebody is online
export const scoreRow = (kind, mine) => { const L = Object.entries(FR).filter(([, v]) => v && v[kind]); return L.length ? `<div class="scr">${[['You', mine || 0], ...L.map(([n, v]) => [n, v[kind]])].sort((a, b) => b[1] - a[1]).map(([n, p]) => `<span><b>${p}</b>${esc(n)}</span>`).join('')}</div>` : ''; };
