// The puzzle page: what waits for you, the next level, four other ways, and puzzles without an end.
import { $, icon, clicks, sheet, toast, seg, segVal, segs } from './ui.js';
import { state, save, day } from './store.js';
import { waits, waitRow, waitClicks } from './resume.js';
import { pic } from './cast.js';
import { MINUTE, big, bestMinute } from './guide.js';
import { YOU } from './you.js';
import { TH, worlds, levels as count, lvDone, oldLv, stars, nextLevel, worldOf, puzzleData } from './pzdata.js';
export { puzzleData, take, mine, whichGame, TH } from './pzdata.js';
export { puzzle } from './puzzle.js';

export function puzzles(host, o, nav) {
  const d = state.puz.best || {}, dd = state.puz.daily === day(), best = k => (d[k] ? `<em>Your best: ${d[k]}</em>` : ''), W = waits('pz'), n = nextLevel(), w = worldOf(n), all = Object.values(lvDone()).reduce((a, b) => a + b, 0), m0 = YOU && YOU.ins ? bestMinute() : '';
  host.innerHTML = `<div class="page"><header class="pt"><span class="sy" style="background:var(--grn)">${icon('puzzle')}</span><div><h1>Puzzles</h1><p class="sub">Find the best move. They get harder as you get better.</p></div></header>
    ${waitRow(W)}
    ${big({ k: `Level ${n} of ${count()}`, ki: 'layers', ic: w.ic, col: w.col, t: w.t, s: w.s, min: 3 }, 'lv', n)}
    <button class="b wide" data-do="lvs">${icon('layers')}All levels<span class="cnt">${icon('star')}${all}</span></button>
    <div class="doors four">
    <button class="door" style="--c:#ff8ac0" data-do="mis">${icon('rotate-ccw')}<h2>My mistakes</h2><p>From your own games.</p><img class="flp" src="${pic('honse', 'angry')}" alt=""></button>
    <button class="door" style="--c:#5fb7e8" data-do="daily">${icon(dd ? 'check' : 'calendar')}<h2>Puzzle of the day</h2><p>${dd ? 'Done! A new one comes tomorrow.' : 'One for today.'}</p><img src="img/bots/dot_happy.webp" alt=""></button>
    <button class="door" style="--c:#ffc94d" data-do="rush">${icon('timer')}<h2>Rush</h2><p>Three lives. How many do you get? ${best('rush')}</p><img src="img/bots/pip_happy.webp" alt=""></button>
    <button class="door" style="--c:#8fca57" data-do="mins">${icon('hourglass')}<h2>One minute</h2><p>${m0 ? `Good for you: ${MINUTE[m0][0].toLowerCase().replace(/[?!.]$/, '')}.` : 'Four small games.'}</p><img src="img/bots/nettie_happy.webp" alt=""></button></div>
    <button class="lstg" data-do="mix"><span class="sy" style="background:#b79cf2">${icon('sliders-horizontal')}</span><span><b>Endless</b><small>Always as hard as you can take, or pick your own tricks</small></span>${icon('chevron-right')}</button></div>`;
  waitClicks(host, W, nav); clicks(host, { lv: x => nav('puzzle', { mode: 'lvl', lvl: +x }), lvs: () => nav('levels'), lvl: () => nav('puzzle', { mode: 'rated' }), mis: () => nav('mistakes'), rush: () => rushes(nav), daily: () => calendar(nav), mix: () => endless(nav), mins: () => minutes(nav, m0) }); puzzleData();
}

/** the four small games of a minute, the one that helps most on top */
function minutes(nav, m0) { const B = state.puz.best || {}, K = Object.keys(MINUTE).sort((a, b) => (b === m0) - (a === m0)), d = sheet(`<h2 class="h">One minute</h2><p class="sub">One minute, one habit.</p><div class="mnu">${K.map(k => `<button data-r="${k}">${icon(MINUTE[k][2])}<span><b>${MINUTE[k][0]}${k === m0 ? ' <i class="fyt">Good for you</i>' : ''}</b><small>${MINUTE[k][1]}${B[k] ? ` Your best: ${B[k]}` : ''}</small></span></button>`).join('')}</div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) { d.close(); nav('drill', { d: b.dataset.r }); } }); }
/** puzzles without an end: as they come, or only some tricks */
function endless(nav) { const d = sheet(`<h2 class="h">Endless</h2><div class="mnu"><button data-r="go">${icon('infinity')}<span><b>As they come</b><small>Always as hard as you can take</small></span></button><button data-r="mix">${icon('sliders-horizontal')}<span><b>Pick your tricks</b><small>Forks, pins, checkmates and more, as hard as you like</small></span></button></div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) { d.close(); if (b.dataset.r === 'go') nav('puzzle', { mode: 'rated' }); else mixer(nav); } }); }
/** with a clock or without */
function rushes(nav) { const B = state.puz.best || {}, d = sheet(`<h2 class="h">Rush</h2><p class="sub">Solve as many as you can. Three mistakes, and it is over.</p><div class="mnu">${[['rush', 'timer', 'Three minutes', 'The clock is running'], ['surv', 'heart', 'No clock', 'Take your time, they get harder and harder']].map(([k, i, t, s]) => `<button data-r="${k}">${icon(i)}<span><b>${t}</b><small>${s}${B[k] ? `. Your best: ${B[k]}` : ''}</small></span></button>`).join('')}</div>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) { d.close(); nav('puzzle', { mode: b.dataset.r }); } }); }
/** a month of puzzles. every day can be done later too */
function calendar(nav) {
  const now = new Date(); let y = now.getFullYear(), m = now.getMonth(); const C = state.puz.cal || {}, key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, D = sheet('<div class="calb"></div>'), box = $('.calb', D.root);
  const draw = () => { const first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), t = day(); box.innerHTML = `<div class="calh"><button class="b s" data-m="-1" aria-label="Month before">${icon('chevron-left')}</button><h2 class="h">${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2><button class="b s" data-m="1" aria-label="Month after"${y === now.getFullYear() && m === now.getMonth() ? ' disabled' : ''}>${icon('chevron-right')}</button></div><div class="cal">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(off)}${Array.from({ length: n }, (_, i) => { const d = new Date(y, m, i + 1), k = key(d), r = C[k] || (k === t && state.puz.daily === t ? 'ok' : ''); return `<button data-d="${k}" class="${k === t ? 'td ' : ''}${r}"${d > now ? ' disabled' : ''}>${r ? icon(r === 'ok' ? 'star' : 'check') : i + 1}</button>`; }).join('')}</div><button class="b p wide big" data-d="${t}">${icon('calendar')}${state.puz.daily === t ? 'Today again' : 'Puzzle of today'}</button>`; };
  D.root.addEventListener('click', e => { const a = e.target.closest('[data-m]'), b = e.target.closest('[data-d]'); if (a) { m += +a.dataset.m; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } draw(); } else if (b) { D.close(); nav('puzzle', { mode: 'daily', day: b.dataset.d }); } }); draw();
}

/** your own mix: which tricks, how hard, how many */
function mixer(nav) {
  const c = state.puz.mix || { th: ['fork', 'hangingPiece', 'mateIn1'], lv: 'mine', n: 10 }, on = new Set(c.th), d = sheet(`<h2 class="h">Pick your tricks</h2><p class="sub">One, two or all of them.</p><div class="th mx">${Object.entries(TH).map(([k, [t, i]]) => `<button data-t="${k}" aria-pressed="${on.has(k)}">${icon(i)}${t}</button>`).join('')}</div><h3 class="h3">How hard?</h3>${seg('mxl', [['450', 'Easy'], ['mine', 'My level'], ['1000', 'Hard'], ['1450', 'Very hard']], c.lv)}<h3 class="h3">How many?</h3>${seg('mxn', [['5', '5'], ['10', '10'], ['20', '20'], ['0', 'Endless']], String(c.n))}<button class="b p wide big" data-start>${icon("play")}Start</button>`, { cls: 'wide' }); segs(d.root, () => 0);
  d.root.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { const k = b.dataset.t; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); return; } if (!e.target.closest("[data-start]")) return; if (!on.size) return toast('Tap at least one trick'); state.puz.mix = { th: [...on], lv: segVal($('#mxl', d.root)), n: +segVal($('#mxn', d.root)) }; save(); d.close(); nav('puzzle', { mode: 'mix', ...state.puz.mix, fresh: 1 }); });
}

/** 120 levels in twelve worlds. all of them are open, the next one glows */
export function levels(host, o, nav) {
  const nx = nextLevel(), all = Object.values(lvDone()).reduce((a, b) => a + b, 0); host.innerHTML = `<div class="page lvp"><header class="pt"><span class="sy" style="background:var(--gold)">${icon('layers')}</span><div><h1>Levels</h1><p class="sub">Go wherever you like. Three stars for every puzzle solved without help.</p></div><span class="cnt big">${icon('star')}${all}<small>/${count() * 3}</small></span></header>${worlds().map((w, i) => { const a = i * 10 + 1, s = Array.from({ length: 10 }, (_, k) => stars(a + k)), sum = s.reduce((x, y) => x + y, 0); return `<section class="wld" style="--c:${w.col}"><header>${icon(w.ic)}<div><h2>${w.t}</h2><p>${w.s}</p></div><span class="cnt">${icon('star')}${sum}/30</span></header><div class="lvg">${s.map((x, k) => `<button data-do="lv" data-x="${a + k}" class="${k === 9 ? 'boss ' : ''}${x ? 'dn ' : ''}${a + k === nx ? 'nx' : ''}" aria-label="Level ${a + k}, ${x} of 3 stars"><b>${k === 9 ? icon('crown') : a + k}</b><i>${[1, 2, 3].map(z => `<u class="${z <= x ? 'on' : ''}"></u>`).join('')}</i></button>`).join('')}</div></section>`; }).join('')}<button class="lstg" data-do="olv">${icon('layers')}<span><b>${oldLv() ? 'The six new worlds' : 'The 120 levels from before'}</b><small>${oldLv() ? 'Fewer levels, and as hard as you need them' : 'Smaller and easier. Your stars are still there'}</small></span>${icon('chevron-right')}</button></div>`; clicks(host, { lv: x => nav('puzzle', { mode: 'lvl', lvl: +x }), olv: () => { if (oldLv()) delete state.set.lvo; else state.set.lvo = 1; save(); nav('levels'); } });
  const n = $('.nx', host); if (n && nx > 10) requestAnimationFrame(() => n.closest('.wld').scrollIntoView({ block: 'center' }));
}
