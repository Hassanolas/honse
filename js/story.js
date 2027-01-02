// "Who took the queen?" The course is one story: a small scene before every lesson, another one after the fight is won, and a clue that stays.
import { el, $, icon, esc, wait, calm, sheet, packed } from './ui.js';
import { SEASON as ALL, FIRST, ACTS, WENT, TWICE } from '../data/season.js';
import { ROOM } from './tower.js';
import { swayOn } from './alive.js';
import { botById } from './bots.js';
import { coachImg, co, COACHES, pic, STAGES, stage } from './cast.js';
import { state, save } from './store.js';
import { babble, play as snd } from './sound.js';
import { speak, sayAs, hush } from './voice.js';
import { src } from './board.js';
import { burst, ring, fxOn } from './fx.js';

export { ALL, FIRST, ACTS, WENT, TWICE };
/** the plan: sixteen lessons, or all twenty (Settings). always the same list, filled again when the setting changes */
export const SEASON = [];
export const plan = () => { SEASON.splice(0, 99, ...(state.set.crs === 'all' ? ALL : ALL.filter(e => !TWICE[e.id]))); };
plan();
export const ep = id => ALL.find(e => e.id === id);
export const num = id => SEASON.findIndex(e => e.id === id) + 1;
/** was the story of this episode already told to the end? */
export const told = id => !!(state.ep && state.ep[id]);
export const nextEp = () => SEASON.find(e => !told(e.id) && !state.done[e.id]) || SEASON.find(e => !told(e.id)) || null;
export const clues = () => SEASON.filter(e => told(e.id)).length;
/** the scenes can be switched off in Settings. then a lesson is only a lesson */
export const storyOn = () => state.set.sty !== 0;

const WHO = { c: () => COACHES[co()].name, h: () => 'Honse', b: e => botById(e.who).name, q: () => 'The queen', n: () => '' };
/** another face on the same spot: the old one stays until the new one is really there, so nobody is gone for a moment */
function swap(s, html) { const old = [...s.children], n = el(html), t0 = performance.now(); if (!old.length) return void s.append(n); n.style.cssText += ';position:absolute;left:0;bottom:0;visibility:hidden'; s.append(n); const f = () => { if (!n.isConnected) return; if (!(n.complete && n.naturalWidth > 2) && performance.now() - t0 < 1500) return void requestAnimationFrame(f); old.forEach(x => x.remove()); n.style.position = n.style.left = n.style.bottom = n.style.visibility = ''; }; requestAnimationFrame(f); }
/** a scene: who stands there, and what they say. a tap finishes the sentence, the next one goes on. true: seen to the end, false: skipped */
export async function scene(st, e, lines, head = '') {
  const seen = {}, [l, lh, r, rh] = ROOM[e.who], b = botById(e.who), n = el(`<div class="sc9" role="dialog" aria-label="${esc(head || e.t)}"><div class="st9 rm${e.bg ? ' out9' : ''}" data-x="${e.bg ? '' : e.who}">${e.bg ? `<span class="bg9">${e.bg}</span>` : `<span class="rmb"><img class="pl" ${packed('room', l)} alt="" style="--h:${lh}"><img class="pq" ${packed('room', r)} alt="" style="--h:${rh}"></span>`}<span class="a9 h9"></span><span class="a9 c9"></span><span class="a9 b9"></span></div><div class="tx9"><b class="nm9"></b><p></p><i class="go9">${icon('chevron-down')}</i></div><header class="hd9">${head ? `<b>${esc(head)}</b>` : ''}<button class="b s">${icon('skip-forward')}Skip</button></header></div>`);
  if (e.bg && !lines.some(x => x[0] === 'b')) n.classList.add('two9'); st.root.append(n); const box = $('.tx9', n), P = $('p', box), N = $('.nm9', box), at = { h: $('.h9', n), c: $('.c9', n), b: $('.b9', n) }, here = new Set(), face = (w, m) => { const s = at[w]; if (!s || seen[w] === (m || 'neutral')) return; seen[w] = m || 'neutral'; swap(s, w === 'c' ? coachImg(co(), m || 'neutral') : `<img src="${w === 'h' ? pic('honse', m || 'neutral') : `img/bots/${e.who}_${m || 'neutral'}.webp`}" alt="" draggable="false">`); if (!here.has(w)) { here.add(w); s.classList.add('on'); if (!calm()) s.animate([{ transform: `translateX(${w === 'b' ? 90 : -90}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,1.2,.4,1)' }); } };
  n.style.setProperty('--c', b.col); let gone = false, tap = null; const skip = $('.hd9 .b', n), off = () => { gone = true; if (tap) tap(); }; skip.addEventListener('click', x => { x.stopPropagation(); off(); }); const hit = () => { if (tap) tap(); }; n.addEventListener('click', hit); const key = x => { if (['Enter', ' ', 'ArrowRight'].includes(x.key)) { x.preventDefault(); x.stopPropagation(); hit(); } else if (x.key === 'Escape') { x.stopPropagation(); off(); } }; document.addEventListener('keydown', key, true);
  const shy = lines[0][0] === 'n' && e.who !== 'mare'; /* nobody is there yet: they come in when they speak */ if (!shy) { if (lines.some(x => x[0] === 'b') || e.who === 'mare') face('b', 'neutral'); if (lines.some(x => x[0] === 'h')) face('h', 'neutral'); if (lines.some(x => x[0] === 'c')) face('c', 'neutral'); } snd('whoosh'); await Promise.race([wait(calm() ? 60 : 420), new Promise(r => { tap = r; })]);
  let li = 0; for (const [w, m, t] of lines) {
    if (gone || !n.isConnected) break; if (e.on) e.on(li++); if (at[w]) face(w, m); for (const k of ['h', 'c', 'b']) at[k].classList.toggle('dim', w !== 'n' && w !== 'q' && k !== w); N.textContent = WHO[w](e); N.hidden = w === 'n'; box.className = `tx9 w${w}`; if (w === 'q') N.innerHTML = `<img src="${src('Q')}" alt=""> The queen`;
    if (at[w] && swayOn()) at[w].lastElementChild.animate([{ transform: 'none' }, { transform: 'translateY(-7%) scale(1.03,.98)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
    const id = w === 'b' ? b.id : w === 'h' ? 'honse' : w === 'q' ? 'vera' : w === 'n' ? '' : co() || 'miku', v = w === 'c' || w === 'n' ? speak(t).then(x => (x ? x.ms : 0)) : w === 'b' ? sayAs(b.id, t) : null, fin = babble(P, t, id || 'sable', 26, w === 'n' ? Promise.resolve(1) : v); let done = false; const T = setTimeout(() => { done = true; box.classList.add('ok'); }, t.length * 26 + 60);
    for (;;) { await new Promise(r => { tap = r; }); if (gone || done || $('p', box).textContent === t) break; clearTimeout(T); fin(); done = true; box.classList.add('ok'); } clearTimeout(T); clearInterval(P.bbl); snd('tab'); hush();
  }
  document.removeEventListener('keydown', key, true); hush(); n.classList.add('out'); await wait(calm() ? 60 : 280); n.remove(); return !gone;
}
/** a new clue, big, before it goes to the others on the wall */
export async function clue(st, e) {
  (state.ep = state.ep || {})[e.id] = Date.now(); save(); const k = clues(), n = el(`<div class="sc9 cl9" role="dialog" aria-label="A new clue"><div class="cd9"><span>${icon(e.clue[0])}</span><small>Clue ${num(e.id)} of ${SEASON.length}</small><b>${esc(e.clue[1])}</b></div><button class="b p big">${icon('check')}${e.id === 'e20' ? 'Case closed!' : 'Pin it to the wall'}</button></div>`); st.root.append(n);
  snd('unlock'); const c = $('.cd9', n); if (!calm()) c.animate([{ transform: 'translateY(-130%) rotate(-32deg)' }, { transform: 'rotate(-3deg)' }], { duration: 520, easing: 'cubic-bezier(.2,1.2,.4,1)' }); if (fxOn()) setTimeout(() => { if (!n.isConnected) return; const r = c.getBoundingClientRect(); ring(r.left + r.width / 2, r.top + r.height / 2, '#ffd35a', r.width * .8, 10, .6); burst(r.left + r.width / 2, r.top + 20, ['#ffd35a', '#fff', '#ff7ab8'], 30, { kind: 'star', v: 8, z: 11, g: .08 }); }, 380); speak(e.clue[1]).catch(() => {});
  await new Promise(r => { $('button', n).addEventListener('click', r); }); hush(); snd('slam'); if (!calm()) await c.animate([{ transform: 'rotate(-3deg)' }, { transform: 'scale(.2) translateY(-240%) rotate(16deg)', opacity: 0 }], { duration: 300, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).finished.catch(() => 0); n.classList.add('out'); await wait(200); n.remove(); return k;
}
/** the wall with all clues: found ones as little cards on a red thread, the others still empty */
export function wall() {
  const W = innerWidth > 860 ? (SEASON.length % 10 ? 8 : 10) : SEASON.length % 5 ? 4 : 5, H = SEASON.length / W, pt = i => { const y = Math.floor(i / W), x = y % 2 ? W - 1 - i % W : i % W; return [(x + .5) * 100 / W, (y + .34) * 100 / H]; }, F = SEASON.map((e, i) => [e, i]).filter(([e]) => told(e.id)), nx = nextEp();
  return `<button class="wl9" style="--w9:${W}" data-do="wall" aria-label="All clues"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${F.map(([, i]) => pt(i).join(' ')).join(' ')}"/></svg>${SEASON.map((e, i) => { const y = Math.floor(i / W), k = told(e.id); return `<span class="${k ? 'on' : nx && nx.id === e.id ? 'nx' : ''}" style="order:${y * W + (y % 2 ? W - 1 - i % W : i % W)};--r:${[-5, 3, -2, 5, -4, 2, 4, -3][i % 8]}deg">${k ? icon(e.clue[0]) : '?'}</span>`; }).join('')}</button>`;
}
/** everything that is known so far */
export function notes() { const F = SEASON.filter(e => told(e.id)); sheet(`<h2 class="h">Who took the queen?</h2><p class="sub">${F.length ? F.length === SEASON.length ? 'Case closed!' : `${F.length} of ${SEASON.length} clues.` : 'No clues yet. Win the first fight, and the first one is yours.'}</p><ol class="nt9">${F.map(e => `<li>${icon(e.clue[0])}<span>${esc(e.clue[1])}</span></li>`).join('')}</ol>`); }
export { STAGES, stage };
