// Two horses in one picture: next to each other against the coach, or face to face. For everything that two people do together.
import { $, esc } from './ui.js';
import { pic, coachImg, coName } from './cast.js';

/** team: next to each other. mid: what stands between them */
export const pair = ({ team = false, a = '', b = '', c = '', mid = 'VS', cls = '', img = '' } = {}) => `<section class="pr5 ${cls}" data-t="${team ? 1 : 0}"><i class="gl5"></i><span class="h5 a5"><img src="${pic('honse', team ? 'happy' : 'cool')}" alt="" draggable="false"></span><span class="h5 b5"><img src="${img || pic('honse', team ? 'hype' : 'cool')}" alt="" draggable="false"></span><span class="k5">${coachImg('', 'point')}</span><b class="v5">${mid}</b><span class="n5 na5">${esc(a)}</span><span class="n5 nb5">${esc(b)}</span><span class="n5 nc5">${esc(c || coName())}</span></section>`;
/** the second one walks over to the other side */
export const side = (host, team) => { const p = $('.pr5', host); if (p) p.dataset.t = team ? 1 : 0; };
/** the names under them */
export const named = (host, a, b, c) => { for (const [k, v] of [['a', a], ['b', b], ['c', c]]) { const e = $(`.n${k}5`, host); if (e && v !== undefined) e.textContent = v; } };
