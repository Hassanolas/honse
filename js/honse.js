// Honse, that is you: how he grows up, and his own page.
import { goalCard, changeGoal } from './goal.js';
import { el, $, esc, icon, wait, calm, clicks } from './ui.js';
import { STAGES, stage, growth, known, pic, honseLine } from './cast.js';
import { play as snd } from './sound.js';
import { confetti, burst, ring, mid } from './fx.js';
import { state, save, streak } from './store.js';
import { stats } from './stats.js';
import { awardCount, look } from './awards.js';
import { yearCard } from './year.js';
import { side } from './lands.js';
import { landNow } from './road.js';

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
  // all five of him in a row: the one he is stands in the light, the others wait in the dark
  const row = STAGES.map((x, i) => [x, i]).filter(([, i]) => i !== s).map(([x, i], k) => `<img class="stg5 ${i < s ? 'was' : 'no'}" style="--k:${k};--n:${STAGES.length - 1}" src="${pic('honse', 'neutral', i)}" alt="${i > s ? 'Still a secret' : esc(x.name)}">`).join(''), [ag, aa] = awardCount();
  host.innerHTML = `<div class="page mhp mep"><section class="mh me9"><div class="mhb">${side(landNow())}</div><div class="mhf">${row}<img class="who" src="${s ? `img/hero/cool${s}.webp` : 'img/hero/cool.webp'}" alt=""></div><div class="mht"><h1>You</h1></div><div class="mhx"><small>${known() ? `Level ${state.elo}` : 'New here'}</small><b>${esc(STAGES[s].name)}</b><p>${esc(STAGES[s].line)}</p>${nx ? `<div class="prog"><i style="width:${pc}%"></i></div><small class="nx9">${known() ? `At level ${nx.at} he grows` : 'Show Miku what you can do, then he has a level'}</small>` : '<small class="nx9">He is fully grown</small>'}</div></section>
    <div class="num9"><div><b>${d}</b><span>${d === 1 ? 'day' : 'days'} in a row</span></div><div><b>${won}</b><span>${won === 1 ? 'floor' : 'floors'} beaten</span></div><div><b>${lessons}</b><span>${lessons === 1 ? 'lesson' : 'lessons'} done</span></div><button data-do="aw"><b>${ag}<small>/${aa}</small></b><span>achievements${icon('chevron-right')}</span></button></div>
    <div class="glh">${goalCard()}</div><div class="yrs">${yearCard(state.yrn || 0, 1)}</div><div class="stt"></div></div>`; stats($('.stt', host), nav, o.to === 'stats'); look(); const again = () => { $('.glh', host).innerHTML = goalCard(); }; clicks(host, { newgoal: () => changeGoal(again), aw: () => nav('awards'), go: x => nav(x) });
}
