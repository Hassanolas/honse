// Honse, that is you: how he grows up, and his own page.
import { goalCard, changeGoal } from './goal.js';
import { el, $, esc, icon, wait, calm, clicks } from './ui.js';
import { STAGES, stage, growth, known, pic, honseLine } from './cast.js';
import { play as snd } from './sound.js';
import { confetti, burst, ring, mid } from './fx.js';
import { state, save, streak } from './store.js';
import { figure } from './miku.js';
import { stats } from './stats.js';
import { awardCount, look } from './awards.js';
import { yearCard } from './year.js';

/** the big moment. a: old stage, b: new stage */
export function evolve(a, b) {
  return new Promise(async done => {
    const S = STAGES[b], R = el(`<div class="evo" role="dialog" aria-modal="true" aria-label="Honse is growing" tabindex="-1"><div class="rays"></div><div class="evf"><img class="a" src="${pic('honse', 'neutral', a)}" alt=""><img class="n" src="${pic('honse', 'neutral', b)}" alt=""></div><h2 aria-live="polite">What?</h2><p></p><button class="b p big" hidden>${icon('arrow-right')}Let's go</button></div>`), h = $('h2', R), F = $('.evf', R); document.body.append(R); R.focus(); snd('start'); await wait(60); R.classList.add('on'); await wait(1100);
    h.textContent = 'HONSE is evolving!'; F.classList.add('white'); if (!calm()) { let d = 620; for (let k = 0; k < 17; k++) { F.classList.toggle('now', k % 2 === 1); snd('evo', k); await wait(d); d = Math.max(70, d * .83); } } F.classList.add('now'); R.classList.add('evfl'); snd('brilliant'); await wait(260); F.classList.remove('white'); R.classList.add('ok'); R.classList.remove('evfl');
    $('.n', R).src = pic('honse', 'hype', b); const [x, y] = mid(F); ring(x, y, '#39C5BB', 420, 14, 1); burst(x, y, ['#39C5BB', '#ff7ab8', '#fff', '#ffc94d'], 60, { kind: 'star', v: 11, z: 18, g: .05, d: 1.5 }); confetti(140); snd('win'); h.textContent = S.name; $('p', R).textContent = S.line; const B = $('button', R); B.hidden = false; B.focus({ preventScroll: true }); state.grown = b; save();
    B.onclick = () => { R.classList.remove('on'); setTimeout(() => R.remove(), 300); done(); };
  });
}
/** his page: who you are and what comes next */
export function me(host, o = {}, nav = () => {}) {
  const s = stage(), { nx, pc } = growth(), d = streak(), won = Object.values(state.tower).filter(t => t.w).length, lessons = Object.keys(state.done).length;
  host.innerHTML = `<div class="page"><section class="meh"><div class="rays"></div><div class="mef">${figure('neutral', '', 'honse')}</div><div class="met"><h1>${esc(STAGES[s].name)}</h1><p>${esc(STAGES[s].line)}</p><div class="lvl"><b>${known() ? `Level ${state.elo}` : 'New here'}</b></div>${nx ? `<div class="prog"><i style="width:${pc}%"></i></div><p class="note">${icon('sparkles')}${known() ? `Win games. At level ${nx.at} he grows.` : 'Show Miku what you can do, then he has a level.'}</p>` : '<p class="note">He is fully grown.</p>'}</div></section>
    <div class="stat t3"><div>${icon('flame')}<b>${d === 1 ? 'Day one' : d ? `${d} days` : 'Start today'}</b><span>${d === 1 ? 'Come back tomorrow!' : d ? 'in a row' : 'One lesson is enough'}</span></div><div>${icon('castle')}<b>${won === 1 ? '1 floor' : `${won} floors`}</b><span>of the tower beaten</span></div><div>${icon('graduation-cap')}<b>${lessons === 1 ? '1 lesson' : `${lessons} lessons`}</b><span>done</span></div></div>
    <button class="lstg awg" data-do="aw">${icon('trophy')}<span><b>Achievements</b><small>${awardCount().join(' of ')} so far</small></span>${icon('chevron-right')}</button><div class="yrs">${yearCard(state.yrn || 0, 1)}</div><div class="glh">${goalCard()}</div><div class="stt"></div><section class="sec"><h2>What he can become</h2><div class="hs">${STAGES.map((x, i) => `<div class="${i > s ? 'no' : i === s ? 'now' : ''}"><img src="${pic('honse', i === s ? 'hype' : 'neutral', i)}" alt="${i > s ? 'Still a secret' : esc(x.name)}" loading="lazy"><b>${i > s ? '???' : esc(x.name)}</b></div>`).join('')}</div></section></div>`; stats($('.stt', host), nav, o.to === 'stats'); look(); const again = () => { $('.glh', host).innerHTML = goalCard(); }; clicks(host, { newgoal: () => changeGoal(again), aw: () => nav('awards'), go: x => nav(x) });
}
