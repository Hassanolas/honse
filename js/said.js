// What the coach said lately, also in the games before this one. Nobody likes to hear the same joke twice.
import { state } from './store.js';
import { clean } from './lock.js';

const hash = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); }, KEEP = 420;
/** one of these lines, if possible one that was never said, otherwise one from long ago. strict: nothing at all rather than one of the last ones */
export function fresh(L, strict = false) {
  if (!L || !L.length) return null; L = clean(L); const S = (state.said = Array.isArray(state.said) ? state.said : []), at = t => S.lastIndexOf(hash(t)), never = L.filter(t => at(t) < 0); let t;
  if (never.length) t = never[Math.floor(Math.random() * never.length)]; else { const old = [...L].sort((a, b) => at(a) - at(b)); if (strict && S.length - at(old[0]) < 110) return null; t = old[Math.floor(Math.random() * Math.max(1, Math.floor(old.length / 4)))]; }
  S.push(hash(t)); if (S.length > KEEP) S.splice(0, S.length - KEEP); return t;
}
/** how often she says something about an ordinary move. she looks at it in any case, and the sign is on the board */
export const HOW = { lots: .08, some: .55, rare: .88 };
export function quiet(g) { const p = HOW[state.set.hsh] ?? HOW.some, q = Math.random() < (g.spoke && p > .2 ? Math.min(.95, p + .22) : p); g.spoke = !q; return q; }
