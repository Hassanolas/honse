// The puzzle page: what waits for you, 120 levels, and every other way to do puzzles.
import { $, icon, clicks, sheet, toast, seg, segVal, segs } from './ui.js';
import { state, save, day } from './store.js';
import { waits, waitRow, waitClicks } from './resume.js';
import { pic } from './cast.js';
import { TH, WORLDS, LEVELS, stars, nextLevel, worldOf, puzzleData } from './pzdata.js';
export { puzzleData, take, mine, whichGame, TH } from './pzdata.js';
export { puzzle } from './puzzle.js';

export function puzzles(host, o, nav) {
  const d = state.puz.best || {}, dd = state.puz.daily === day(), best = k => (d[k] ? `<em>Your best: ${d[k]}</em>` : ''), W = waits('pz'), n = nextLevel(), w = worldOf(n), all = Object.values(state.puz.lv || {}).reduce((a, b) => a + b, 0);
  host.innerHTML = `<div class="page"><header class="pt"><span class="sy" style="background:var(--grn)">${icon('puzzle')}</span><div><h1>Puzzles</h1><p class="sub">Find the best move. They get harder as you get better.</p></div></header>
    ${waitRow(W)}
    <button class="lvn" data-do="lv" data-x="${n}" style="--c:${w.col}"><span class="lvi">${icon(w.ic)}</span><span class="t"><small>Level ${n} of ${LEVELS}</small><h2>${w.t}</h2><em>${w.s}</em></span><span class="go">${icon('play')}Go</span></button>
    <button class="b wide" data-do="lvs">${icon('layers')}All levels<span class="cnt">${icon('star')}${all}</span></button>
    <div class="doors four six">
    <button class="door" style="--c:#8fca57" data-do="lvl">${icon('puzzle')}<h2>At my level</h2><p>As many as you like.</p><img src="img/bots/nettie_happy.webp" alt=""></button>
    <button class="door" style="--c:#ff8ac0" data-do="mine">${icon('rotate-ccw')}<h2>My mistakes</h2><p>From your own games.</p><img class="flp" src="${pic('honse', 'angry')}" alt=""></button>
    <button class="door" style="--c:#5fb7e8" data-do="daily">${icon(dd ? 'check' : 'calendar')}<h2>Puzzle of the day</h2><p>${dd ? 'Done! A new one comes tomorrow.' : 'One for today.'}</p><img src="img/bots/dot_happy.webp" alt=""></button>
    <button class="door" style="--c:#ffc94d" data-do="rush">${icon('timer')}<h2>Rush</h2><p>Three minutes, three lives. ${best('rush')}</p><img src="img/bots/pip_happy.webp" alt=""></button>
    <button class="door" style="--c:#ff7d8c" data-do="surv">${icon('heart')}<h2>Survival</h2><p>No clock, three lives. ${best('surv')}</p><img src="img/bots/vera_happy.webp" alt=""></button>
    <button class="door" style="--c:#b79cf2" data-do="mix">${icon('sliders-horizontal')}<h2>My own mix</h2><p>You choose what and how hard.</p><img src="img/bots/nova_happy.webp" alt=""></button></div>
    <section class="sec"><h2>One minute games</h2><div class="gr four">${[['safe', 'shield', 'Safe or not?', 'An arrow shows a move. Does the piece survive?'], ['free', 'gem', 'Free stuff', 'One of their pieces is unprotected. Tap it!'], ['threat', 'triangle-alert', 'Under attack', 'Which of your pieces is in danger?'], ['knight', 'map', 'Knight run', 'Get the knight to the star without being caught.']].map(([k, i, t, s]) => `<button class="cd" data-do="dr" data-x="${k}">${icon(i)}<b>${t}</b><span>${s} ${best(k)}</span></button>`).join('')}</div></section>
    <section class="sec"><h2>Practise one trick</h2><div class="th">${Object.entries(TH).map(([k, [t, i]]) => `<button data-do="th" data-x="${k}">${icon(i)}${t}</button>`).join('')}</div></section></div>`;
  waitClicks(host, W, nav); clicks(host, { lv: x => nav('puzzle', { mode: 'lvl', lvl: +x }), lvs: () => nav('levels'), lvl: () => nav('puzzle', { mode: 'rated' }), mine: () => nav('puzzle', { mode: 'mine', n: 5 }), rush: () => nav('puzzle', { mode: 'rush' }), surv: () => nav('puzzle', { mode: 'surv' }), daily: () => calendar(nav), mix: () => mixer(nav), th: x => nav('puzzle', { mode: 'theme', theme: x }), dr: x => nav('drill', { d: x }) }); puzzleData();
}

/** a month of puzzles. every day can be done later too */
function calendar(nav) {
  const now = new Date(); let y = now.getFullYear(), m = now.getMonth(); const C = state.puz.cal || {}, key = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, D = sheet('<div class="calb"></div>'), box = $('.calb', D.root);
  const draw = () => { const first = new Date(y, m, 1), off = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), t = day(); box.innerHTML = `<div class="calh"><button class="b s" data-m="-1" aria-label="Month before">${icon('chevron-left')}</button><h2 class="h">${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2><button class="b s" data-m="1" aria-label="Month after"${y === now.getFullYear() && m === now.getMonth() ? ' disabled' : ''}>${icon('chevron-right')}</button></div><div class="cal">${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map(x => `<small>${x}</small>`).join('')}${'<i></i>'.repeat(off)}${Array.from({ length: n }, (_, i) => { const d = new Date(y, m, i + 1), k = key(d), r = C[k] || (k === t && state.puz.daily === t ? 'ok' : ''); return `<button data-d="${k}" class="${k === t ? 'td ' : ''}${r}"${d > now ? ' disabled' : ''}>${r ? icon(r === 'ok' ? 'star' : 'check') : i + 1}</button>`; }).join('')}</div><button class="b p wide big" data-d="${t}">${icon('calendar')}${state.puz.daily === t ? 'Today again' : 'Puzzle of today'}</button>`; };
  D.root.addEventListener('click', e => { const a = e.target.closest('[data-m]'), b = e.target.closest('[data-d]'); if (a) { m += +a.dataset.m; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } draw(); } else if (b) { D.close(); nav('puzzle', { mode: 'daily', day: b.dataset.d }); } }); draw();
}

/** your own mix: which tricks, how hard, how many */
function mixer(nav) {
  const c = state.puz.mix || { th: ['fork', 'hangingPiece', 'mateIn1'], lv: 'mine', n: 10 }, on = new Set(c.th), d = sheet(`<h2 class="h">My own mix</h2><p class="sub">Tap everything you want in it.</p><div class="th mx">${Object.entries(TH).map(([k, [t, i]]) => `<button data-t="${k}" aria-pressed="${on.has(k)}">${icon(i)}${t}</button>`).join('')}</div><h3 class="h3">How hard?</h3>${seg('mxl', [['450', 'Easy'], ['mine', 'My level'], ['1000', 'Hard'], ['1450', 'Very hard']], c.lv)}<h3 class="h3">How many?</h3>${seg('mxn', [['5', '5'], ['10', '10'], ['20', '20'], ['0', 'Endless']], String(c.n))}<button class="b p wide big" data-start>${icon("play")}Start</button>`, { cls: 'wide' }); segs(d.root, () => 0);
  d.root.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { const k = b.dataset.t; on.has(k) ? on.delete(k) : on.add(k); b.setAttribute('aria-pressed', on.has(k)); return; } if (!e.target.closest("[data-start]")) return; if (!on.size) return toast('Tap at least one trick'); state.puz.mix = { th: [...on], lv: segVal($('#mxl', d.root)), n: +segVal($('#mxn', d.root)) }; save(); d.close(); nav('puzzle', { mode: 'mix', ...state.puz.mix, fresh: 1 }); });
}

/** 120 levels in twelve worlds. all of them are open, the next one glows */
export function levels(host, o, nav) {
  const nx = nextLevel(), all = Object.values(state.puz.lv || {}).reduce((a, b) => a + b, 0); host.innerHTML = `<div class="page lvp"><header class="pt"><span class="sy" style="background:var(--gold)">${icon('layers')}</span><div><h1>Levels</h1><p class="sub">Go wherever you like. Three stars for every puzzle solved without help.</p></div><span class="cnt big">${icon('star')}${all}<small>/${LEVELS * 3}</small></span></header>${WORLDS.map((w, i) => { const a = i * 10 + 1, s = Array.from({ length: 10 }, (_, k) => stars(a + k)), sum = s.reduce((x, y) => x + y, 0); return `<section class="wld" style="--c:${w.col}"><header>${icon(w.ic)}<div><h2>${w.t}</h2><p>${w.s}</p></div><span class="cnt">${icon('star')}${sum}/30</span></header><div class="lvg">${s.map((x, k) => `<button data-do="lv" data-x="${a + k}" class="${k === 9 ? 'boss ' : ''}${x ? 'dn ' : ''}${a + k === nx ? 'nx' : ''}" aria-label="Level ${a + k}, ${x} of 3 stars"><b>${k === 9 ? icon('crown') : a + k}</b><i>${[1, 2, 3].map(z => `<u class="${z <= x ? 'on' : ''}"></u>`).join('')}</i></button>`).join('')}</div></section>`; }).join('')}</div>`; clicks(host, { lv: x => nav('puzzle', { mode: 'lvl', lvl: +x }) });
  const n = $('.nx', host); if (n && nx > 10) requestAnimationFrame(() => n.closest('.wld').scrollIntoView({ block: 'center' }));
}
