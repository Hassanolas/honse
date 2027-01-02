// "Play Miku": how strong she is, how she plays, and off you go.
import { ARMS, rv, rvOn } from './rival.js';
import { $, $$, esc, icon, seg, segs, segVal, pick, hearts } from './ui.js';
import { state, save } from './store.js';
import { STYLES, LOW, HIGH, mkSet, mkLevel, mkId, inWords } from './mikubot.js';
import { coachImg, lead } from './cast.js';
import { has } from './lock.js';
import { src } from './board.js';
import { play as snd } from './sound.js';

const PN = () => (has('k') ? 'Miku' : 'The Rook');
const AUTO = [['me', 'My level'], ['plus', 'A bit stronger'], ['grow', 'Grows with me'], ['', 'I choose']], FACE = { '': 'happy', me: 'wow', against: 'sus', attack: 'angry', solid: 'neutral', knights: 'hype', scholar: 'point', trade: 'think', rnd: 'happy' };
export function partner(host, o, nav) {
  const s = mkSet(), L = (state.last = state.last || {});
  host.innerHTML = `<div class="page slim pmp"><header class="pt"><span class="sy" style="background:var(--teal)">${icon('swords')}</span><div><h1>Play ${PN()}</h1><p class="sub">As strong as you like.</p></div></header>
    <section class="pmh"><div class="pmf"></div><div class="pml"><output class="pmn"></output><b class="pmw"></b></div></section>
    <section class="sec"><h2>How strong?</h2>${seg('ma', AUTO, s.auto)}<label class="pmr"><span>${LOW}</span><input type="range" min="${LOW}" max="${HIGH}" step="50" aria-label="Level of ${PN()}"><span>${HIGH}</span></label></section>
    <section class="sec"><h2>${has('k') ? 'How does she play?' : 'How does he play?'}</h2><div class="pms">${Object.entries(STYLES).map(([k, [t, n, i]]) => `<button data-st="${k}">${icon(i)}<b>${t}</b><small>${n}</small></button>`).join('')}</div></section>
    <section class="sec"><div class="lab">Your pieces ${seg('mc', [['w', `<img src="${src('K')}" alt="">White`], ['r', `${icon('refresh-cw')}Surprise`], ['b', `<img src="${src('k')}" alt="">Black`]], L.col || 'r')}</div><div class="lab">Clock ${seg('mt', [['0', 'No clock'], ['180+2', '3 min'], ['300+3', '5 min'], ['600+0', '10 min'], ['900+10', '15 min']], ['0', '180+2', '300+3', '600+0', '900+10'].includes(L.clk) ? L.clk : '0')}</div></section>
    <button class="b p big wide pmg">${icon('swords')}<span>Play</span></button></div>`;
  const R = $('.pmr input', host); let shown = '';
  const draw = () => { const l = mkLevel(s); $('.pmn', host).textContent = l; $('.pmw', host).textContent = inWords(l); R.value = l; R.style.setProperty('--p', (100 * (l - LOW) / (HIGH - LOW)).toFixed(1) + '%'); $$('[data-st]', host).forEach(b => b.setAttribute('aria-pressed', b.dataset.st === s.st)); const f = l >= 3200 ? 'mind' : FACE[s.st] || 'happy'; if (f !== shown) { shown = f; $('.pmf', host).innerHTML = coachImg(lead(), f); } $('.pmg span', host).textContent = `Play ${PN()}, level ${l}`; };
  const page = $('.pmp', host); segs(page, (id, v) => { if (id === 'ma') { if (!v) s.lv = mkLevel(s); s.auto = v; if (v === 'grow' && !s.grow) s.grow = state.elo || 400; } if (id === 'mc') L.col = v; if (id === 'mt') L.clk = v; save(); draw(); });
  R.oninput = () => { s.auto = ''; s.lv = +R.value; $$('#ma [data-x]', host).forEach(b => { for (const k of ['aria-pressed', 'aria-checked', 'aria-selected']) if (b.hasAttribute(k)) b.setAttribute(k, b.dataset.x === ''); b.classList.toggle('on', b.dataset.x === '' && b.classList.length > 0 && b.parentNode.querySelector('.on') !== null); }); draw(); }; R.onchange = () => { save(); snd('select'); };
  page.addEventListener('click', e => { const b = e.target.closest('[data-st]'); if (b) { s.st = b.dataset.st; save(); snd('select'); draw(); } }); draw();
  $('.pmg', host).onclick = () => { const c = segVal($('#mt', host)), k = segVal($('#mc', host)); save(); nav('game', { bot: mkId(s), me: k === 'r' ? pick(['w', 'b']) : k, clock: c === '0' ? null : { base: +c.split('+')[0], inc: +c.split('+')[1] }, coach: true }); };
  return { destroy() {} };
}
/** the way in, for other pages */
export const mkCard = () => { const s = mkSet(); return `<button class="pmb" data-do="mk"><span class="pmbf">${coachImg(lead(), 'happy')}</span><span><b>Play ${PN()}</b><small>Any level from ${LOW} to ${HIGH}${s.st && STYLES[s.st] ? `. Last time: ${esc(STYLES[s.st][0].toLowerCase())}` : ''}</small></span>${icon('chevron-right')}</button>`; };
/** and the way to the one in the mirror */
export const rvCard = () => { if (!rvOn()) return ''; const r = rv(); return `<button class="pmb rvb5" data-do="rvl"><span class="pmbf"><img src="img/bots/rv_neutral.webp" alt=""></span><span><b>${r.met ? 'Esnoh' : 'Who is that?'}</b><small>${r.met ? `Your rival. He goes for ${esc(ARMS[r.a].p)}` : 'Your rival. Always a little stronger than you'}</small></span>${r.met ? `<span class="hrt5">${hearts(r.hp, 3)}</span>` : icon('chevron-right')}</button>`; };
