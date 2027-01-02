// The cellar, the road, the bedroom and the chain are in the same house. What happens in one of them leaves something behind in another.
// Nobody is told. Every trace is used once, one per visit, and it never makes anything harder.
import { state, save } from './store.js';

/** id: [what happened, where it can be felt, what one reads or hears there] */
export const TRACES = {
  parcel: ['ride', 'base', 'There is a parcel on the stairs. It has a tyre mark on it.'],
  rest: ['sleep', 'base', 'It is quiet upstairs. For once, you slept well yourself.'],
  keys: ['chain', 'base', 'You still have a ring of keys in your pocket. Somebody down here will pay for it.'],
  walker: ['cellar', 'ride', 'Somebody small stands at the side of the road and lifts a hand.'],
  windows: ['woke', 'ride', 'Every window along the road is lit tonight.'],
  links: ['chain', 'ride', 'Something rattles under the car, like a chain. It holds everything together.'],
  lamp: ['cellar', 'td', '…somebody turned off the light in the cellar…'],
  car: ['ride', 'td', '…a car… at this hour…'],
  lock: ['chain', 'td', '…who put a chain on the door…'],
  beam: ['ride', 'solo', 'A car goes by outside. For a second you see everything.'],
  hush: ['sleep', 'solo', 'Somebody sleeps next door. Take your time.'],
  steps: ['cellar', 'solo', 'Under the floor, something small goes down the stairs.'],
};
const W = () => { const w = (state.wrl = state.wrl || {}); w.p = w.p || {}; w.s = w.s || {}; return w; };
/** something happened: cellar, ride, sleep, woke or chain */
export function happened(what) { const w = W(); for (const k in TRACES) if (TRACES[k][0] === what) w.p[k] = 1; save(); }
/** somebody comes in: is there a trace for this place? gives back [id, text] and forgets it, or null */
export function trace(where) { if (state.set.refs === 'off') return null; const w = W(), L = Object.keys(w.p).filter(k => TRACES[k] && TRACES[k][1] === where); if (!L.length) return null; const fresh = L.filter(k => !w.s[k]), P = fresh.length ? fresh : L, k = P[Math.floor(Math.random() * P.length)]; delete w.p[k]; w.s[k] = (w.s[k] || 0) + 1; save(); return [k, TRACES[k][2]]; }
export const traces = () => Object.keys((state.wrl && state.wrl.s) || {}).length;
