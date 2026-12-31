// So that it sticks: some days after a lesson its fight comes back, short and a bit harder. Every time it goes well, the pause gets longer.
import { state, save } from './store.js';
import { lessonById } from './learn.js';

const DAY = 864e5, GAP = [3, 8, 21, 55];
const R = () => (state.rev = state.rev || {});
/** a lesson was won: ask for it again in three days. somebody who does it again on purpose starts the pause again */
export function later(id) { const r = R()[id] || { n: 0 }; R()[id] = { n: r.n, at: Date.now() + GAP[Math.min(r.n, GAP.length - 1)] * DAY }; save(); }
/** how a short round went. gives back the days until the next one */
export function back(id, won) { const r = R()[id] || { n: 0 }, n = won ? Math.min(r.n + 1, GAP.length) : 0, d = won ? GAP[Math.min(n, GAP.length - 1)] : 1; R()[id] = { n, at: Date.now() + d * DAY, last: Date.now() }; save(); return d; }
/** what wants to be asked today, the oldest first. never more than one a day by itself */
export const due = () => Object.entries(state.rev || {}).filter(([id, r]) => r.at <= Date.now() && lessonById(id)).sort((a, b) => a[1].at - b[1].at).map(x => x[0]);
export const askedToday = () => Object.values(state.rev || {}).some(r => r.last && new Date(r.last).toDateString() === new Date().toDateString());
