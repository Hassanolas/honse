// The page of Esnoh, the rival: how it stands, what he is after right now, and what he gave up on already.
import { $, icon, seg, segs, segVal, clicks, pick, hearts } from './ui.js';
import { state, save, live } from './store.js';
import { ARMS, rv, rival, rvGame } from './rival.js';
import { pair } from './pair.js';
import { scene } from './scene.js';
import { src } from './board.js';
import { play as snd, babble } from './sound.js';
import { sayAs } from './voice.js';
import { now } from './learn.js';
import { practice } from './starts.js';

/** the first time */
const MIRROR = [
  { who: 'honse', m: 'think', t: 'An old mirror, right here in the hallway. Was that always here?', alone: true },
  { who: 'rv', m: 'neutral', t: 'Goodbye.', fx: 'boss', dark: true },
  { who: 'honse', m: 'shock', t: 'It TALKS? And I did not even open my mouth!' },
  { who: 'rv', m: 'happy', t: 'I am not your rival. And I do not know a single one of your mistakes.' },
  { who: 'miku', m: 'think', at: 'l', t: 'He says everything the wrong way round! So he IS your rival. And he knows ALL of your mistakes!' },
  { who: 'rv', m: 'neutral', t: 'I really hope you win.' },
];
export function mirror(host, o, nav) {
  let alive = true; const r = rv(), L = (state.last = state.last || {}), draw = () => {
    const A = ARMS[r.a], b = rival(), t = state.tower.rv || {}, lg = live.get(), on = lg && lg.cfg.bot === 'rv', off = r.off || {};
    host.innerHTML = `<div class="page slim pmp mir5"><header class="pt"><span class="sy" style="background:#e8344a">${icon('swords')}</span><div><h1>Esnoh</h1><p class="sub">Your rival. He says the opposite of what he means.</p></div></header>${pair({ a: 'You', b: `Level ${b.lvl}`, img: `img/bots/rv_${(t.w || 0) > (t.l || 0) ? 'sad' : 'happy'}.webp`, mid: t.w || t.l ? `<em>${t.w || 0}:${t.l || 0}</em>` : 'VS', cls: 'es5' })}<p class="esq5"></p>
      <section class="sec"><h2>What he is after</h2><div class="esa5"><span class="sy">${icon(A.ic)}</span><div><b>${A.t}</b><p>${A.s}</p><p class="tip5">${A.do}</p></div><span class="hrt5" aria-label="${r.hp} hearts left">${hearts(r.hp, 3)}</span></div><div class="row two5"><button class="b" data-do="les">${icon('graduation-cap')}Lesson</button><button class="b" data-do="prac">${icon('timer')}${A.go[0]}</button></div><p class="note">${icon('info')} Don't fall for it, and he loses a heart. Win, and he loses two. Without hearts he gives up on it and finds something new.</p></section>
      <section class="sec"><h2>What he gave up on</h2><div class="esg5">${Object.entries(ARMS).map(([k, x]) => `<span class="${off[k] ? 'on' : k === r.a ? 'nw' : ''}">${icon(off[k] || k === r.a ? x.ic : 'lock')}<small>${off[k] || k === r.a ? x.t : '???'}</small></span>`).join('')}</div></section>
      <section class="sec"><div class="lab">Your pieces ${seg('vc', [['w', `<img src="${src('K')}" alt="">White`], ['r', `${icon('refresh-cw')}Surprise`], ['b', `<img src="${src('k')}" alt="">Black`]], L.col || 'r')}</div><div class="lab">Clock ${seg('vt', [['0', 'No clock'], ['180+2', '3 min'], ['300+3', '5 min'], ['600+0', '10 min'], ['900+10', '15 min']], ['0', '180+2', '300+3', '600+0', '900+10'].includes(L.clk) ? L.clk : '0')}</div></section>
      <button class="b p big wide pmg" data-do="${on ? 'cont' : 'fight'}">${icon('swords')}<span>${on ? 'Go on with your game' : 'Play Esnoh'}</span></button></div>`;
    segs(host, (id, v) => { if (id === 'vc') L.col = v; if (id === 'vt') L.clk = v; save(); }); const q = $('.esq5', host), x = pick(b.say.hi); if (r.met) babble(q, x, 'rv', 34, sayAs('rv', x));
    clicks(host, { fight: () => { const c = segVal($('#vt', host)), k = segVal($('#vc', host)); save(); snd('start'); nav('game', rvGame(k === 'r' ? '' : k, c === '0' ? null : { base: +c.split('+')[0], inc: +c.split('+')[1] })); }, cont: () => nav('game', { ...lg.cfg, resume: lg }), les: () => nav('lesson', { id: now(A.les) }), prac: () => (A.go[1] === 'practice' ? nav('game', practice(A.go[2])) : nav(A.go[1], A.go[2])) });
  };
  draw(); if (!r.met) scene(MIRROR).then(() => { r.met = 1; save(); if (alive) draw(); }); return { destroy() { alive = false; } };
}
