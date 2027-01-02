// Two locks, opened with a pass word in the settings. k: everything with Miku, m: everything with MARETU.
// What somebody wore before is kept and comes back with the pass word. The Path and the rooms of the other games are not behind a lock.
import { state, onChange, onTake } from './store.js';

const WORDS = { 39: 'k', 5641090: 'm' };
/** is it open? */
export const has = k => !!(state.lk && state.lk[k] && state.lk[k].v);
/** which lock does this word open? */
export const lockOf = s => WORDS[String(s).trim().replace(/[\s'-]/g, '')] || '';
/** boards that belong to the grey looks */
export const GREYB = ['concrete', 'tally', 'string', 'hall', 'noise'];
/** opponents behind a lock */
export const SHUT = { miku: 'k', mare: 'm' };
export const shown = id => !SHUT[id] || has(SHUT[id]);

const K = /miku|hatsune|vocaloid|twintail|\bleeks?\b|\bteto\b|thirty-nine|\b39\b|plushie|初音/i, M = /maretu|toutetsu|coin.?locker|\blocker\b|brain revolution|angel|umitagari|mind.?brand|white.?happy|magical doctor|5641090/i;
/** may this text be shown? */
export const fine = t => (has('k') || !K.test(t)) && (has('m') || !M.test(t));
/** a list of lines without the ones that belong behind a lock */
export function clean(L) { if ((has('k') && has('m')) || !Array.isArray(L)) return L; const o = L.filter(x => (typeof x === 'string' ? fine(x) : Array.isArray(x) ? x.every(y => typeof y !== 'string' || fine(y)) : true)); return o.length ? o : L; }

const subs = []; export const onLock = f => { subs.push(f); };
let was = '';
/** puts something else in the place of what is locked, and brings it back once it is open */
export function settle() {
  const s = state.set, L = (state.lk = state.lk || {}), v = (L.sv = L.sv || {});
  const swap = (k, f, bad, alt) => { const now = s[f] || ''; if (!has(k)) { if (bad(now)) { v[f] = now; s[f] = alt; } } else if (f in v) { if (now === alt) s[f] = v[f]; delete v[f]; } };
  swap('k', 'co', x => !x || x === 'plush', 'rook'); swap('m', 'look', x => /^(gry|gryw|gryr|tou)$/.test(x), 'emo'); swap('m', 'pieces', x => x === 'gry' || x === 'pix', 'p3');
  for (const f of ['fit', 'mfit']) swap('m', f, x => x === 'gry', ''); swap('m', 'one', x => GREYB.includes(x), 'mono'); swap('m', 'song', x => x === 'maretu', '');
  if (!has('m')) { if (s.mrnd === 'gry') delete s.mrnd; for (const p in s.bp || {}) if (GREYB.includes(s.bp[p])) { (v.bp = v.bp || {})[p] = s.bp[p]; delete s.bp[p]; } } else if (v.bp) { s.bp = { ...v.bp, ...(s.bp || {}) }; delete v.bp; }
  const n = `${has('k')}${has('m')}`; if (n !== was) { const first = !was; was = n; if (!first) subs.forEach(f => f()); }
}
/** is there a switch for it? the pass word brings it, and the pass word takes it away again */
export const known = k => has(k) || !!(state.lk && state.lk[k] && state.lk[k].s);
/** opens or closes one of them. s: the switch in the settings stays, so it can be opened again without the pass word */
export function turn(k, on, s = on) { state.lk = state.lk || {}; state.lk[k] = { v: on ? 1 : 0, s: s ? 1 : 0, t: Date.now() }; if (k === 'm' && on) (state.secret = state.secret || {}).tou = 1; settle(); }
settle(); onTake(settle); onChange(settle);
