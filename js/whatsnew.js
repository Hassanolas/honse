// What is new since the last time: one line on Home until somebody looked, and always in Settings. Newest first.
import { sheet, icon, esc } from './ui.js';
import { state, save } from './store.js';

const NEWS = [
  { id: '2026-12-31', t: 'Who took the queen?', items: [
    ['clapperboard', 'Who took the queen?', 'The lessons are one story now: twenty episodes, twenty clues', ['learn']],
    ['crown', 'The last fight', 'Everybody you beat in the tower wants one more, with a trick of their own', ['play']],
    ['music-4', 'Night Ride', 'Four lands, and somebody very big at the end of each', ['ride']],
    ['door-open', 'The Basement', 'Spikes, candles, chests, and five horses to choose from', ['basement']],
    ['gauge', 'Play Miku', 'Any level from 200 to 3600, and nine ways to play', ['partner']],
    ['users', 'As a team', 'Two people on one screen, together against Miku', ['pass']],
    ['layers', 'Sixty new puzzle levels', 'They start as hard as you need them', ['levels']],
    ['brain', 'So that it sticks', 'Some days after a lesson its fight comes back, a bit harder', ['learn']],
  ] },
];
/** something nobody looked at yet. people who are new here don't need to know what is new */
export const fresh = () => (state.wn !== NEWS[0].id && (state.games.length || Object.keys(state.done).length || state.check) ? NEWS[0] : null);
/** the line on Home */
export const newsLine = () => { const n = fresh(); return n ? `<button class="lstg" data-do="wnew">${icon('sparkles')}<span><b>New in Honse</b><small>${esc(n.items.slice(0, 3).map(x => x[1]).join(', ').replace(/\?,/g, '?'))} and more</small></span>${icon('chevron-right')}</button>` : ''; };
/** the list. every line leads there */
export function whatsNew(nav) {
  state.wn = NEWS[0].id; save(); const L = NEWS.flatMap(n => n.items), d = sheet(`<h2 class="h">New in Honse</h2><div class="mnu">${L.map(([i, t, s], k) => `<button data-n="${k}">${icon(i)}<span><b>${esc(t)}</b><small>${esc(s)}</small></span></button>`).join('')}</div>`);
  d.root.addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { d.close(); nav(...L[+b.dataset.n][3]); } });
}
