// One Chain: one horse, a few others, and you have to take them all in one single go. 120 levels, every one can be solved.
import { $, $$, el, icon, clicks, wait, calm } from './ui.js';
import { moves, at, KIND } from './base.js';
import { Floor, fun } from './basement.js';
import { CH } from './chains.js';
import { save, spot, xp } from './store.js';
import { play as snd } from './sound.js';
import { burst, ring, shake, confetti, fxOn } from './fx.js';
import { music } from './music.js';
import { roadDone } from './road.js';

export const N = CH.length, NAMES = ['The first jumps', 'Straight and diagonal', 'The small king', 'Pawns only go up', 'Every way', 'Spiders', 'Around the corner', 'Everybody at once', 'Very long ones', 'The longest ones'];
const G = { things: [] }, S = () => { const f = fun(); f.solo = f.solo || {}; f.solo.st = f.solo.st || {}; return f.solo; };
export const soloDone = () => Object.keys(S().st).length;
/** a level as a room */
export function level(n) { const [a, h = ''] = CH[n].split('#'), w = +a[0], R = { w, h: +a[1], me: { x: +a[2], y: +a[3] }, as: '', holes: (h.match(/../g) || []).map(p => +p[1] * w + +p[0]), foes: a.slice(4).match(/.../g).map((p, i) => ({ id: i + 1, t: p[0], x: +p[1], y: +p[2], zz: 0 })) }; return R; }
const caps = R => moves(G, R).filter(m => m[2]), take = (R, x, y) => { const f = at(R, x, y); return { ...R, me: { x, y }, as: f.t, foes: R.foes.filter(z => z !== f) }; };
/** a way to take all of them from here, or null */
function way(R) { let t = 0; const go = (R, p) => { if (!R.foes.length) return p; if (++t > 60000) return null; for (const [x, y] of caps(R)) { const r = go(take(R, x, y), [...p, [x, y]]); if (r) return r; } return null; }; return go(R, []); }

export function solo(host, o, nav) {
  const root = el('<div class="bsm"></div>'); host.append(root); document.body.dataset.dark = 1; let alive = true, F = null, size = () => {}; const off = () => { alive = false; delete document.body.dataset.dark; removeEventListener('resize', size); }; music('cellar', 'menu'); if (o.next) return game(Array.from({ length: N }, (_, i) => i).find(i => !S().st[i]) ?? Math.floor(Math.random() * N)); if (o.n === undefined) return list(); return game(o.n);

  function list() {
    const st = S().st, nx = Array.from({ length: N }, (_, i) => i).find(i => !st[i]) ?? 0; root.className = 'bsm tt solo1'; root.innerHTML = `<div class="bs-in"><div class="slh"><button class="b ic1" data-do="out" aria-label="Back">${icon('arrow-left')}</button><h1>One Chain</h1></div><p>Take everybody in one go. After every one you move like the one you just took.</p><button class="b p big wide" data-do="go" data-x="${nx}">${icon('play')}${soloDone() ? `Go on with level ${nx + 1}` : 'Start'}</button>${NAMES.map((t, c) => `<section><h2>${t}<small>${Array.from({ length: 12 }, (_, i) => st[c * 12 + i] || 0).reduce((a, b) => a + b, 0)} of 36 ${icon('star')}</small></h2><div class="slg">${Array.from({ length: 12 }, (_, i) => { const n = c * 12 + i, s = st[n] || 0; return `<button data-do="go" data-x="${n}" class="${s ? 'ok' : ''}${n === nx ? ' nx' : ''}"><b>${n + 1}</b><span>${[1, 2, 3].map(k => `<i class="${k <= s ? 'on' : ''}"></i>`).join('')}</span></button>`; }).join('')}</div></section>`).join('')}</div>`;
    clicks(root, { out: () => nav('fun'), go: x => nav('solo', { n: +x }) }); const n = $('.nx', root); if (n && nx > 11) requestAnimationFrame(() => n.scrollIntoView({ block: 'center' })); return { destroy: off };
  }
  function game(n) {
    const KEY = 'solo:' + n, was = spot.get(KEY), left = o.road ? o.left || 3 : 0; // on the Path three levels are one step
    let log = [level(n)], i = 0, hints = (was && was.h) || 0, busy = false, won = false; if (was) for (const [x, y] of was.p || []) { const R = log[log.length - 1]; if (!caps(R).some(m => m[0] === x && m[1] === y)) break; log.push(take(R, x, y)); i++; } const path = () => log.slice(1, i + 1).map(R => [R.me.x, R.me.y]);
    root.className = 'bsm rmm'; root.innerHTML = `<header class="bs-hd"><button class="b ic1" data-do="out" aria-label="All levels">${icon('arrow-left')}</button><span class="rm1"><b>Level ${n + 1}</b><small>${left ? `${4 - left} of 3 on your Path` : NAMES[Math.floor(n / 12)]}</small></span><button class="b ic1" data-do="hint" aria-label="Hint">${icon('lightbulb')}</button></header><div class="bs-mid"></div><div class="bs-say" role="status"><b></b><p></p></div><div class="bs-act sl4"></div>`;
    F = new Floor($('.bs-mid', root), { tap }); size = () => { const m = $('.bs-mid', root); if (!m) return; const a = Math.floor(Math.min((m.clientWidth - 4) / F.w, (m.clientHeight - 4) / F.h, 84)); F.root.style.width = a * F.w + 'px'; F.root.style.height = a * F.h + 'px'; }; F.load(log[i]); size(); addEventListener('resize', size);
    const say = (h, p = '') => { $('.bs-say b', root).textContent = h; $('.bs-say p', root).textContent = p; };
    const keep = () => (i && !won ? spot.set(KEY, { p: path(), h: hints, o: left ? { n, road: o.road, left } : { n }, info: { t: `One Chain, level ${n + 1}`, s: `${i} taken, ${log[i].foes.length} left`, pic: 'hall', ic: 'link', col: '#d9d6cd' } }) : spot.drop(KEY));
    setTimeout(() => alive && size(), 0);
    function draw() {
      const R = log[i], C = caps(R); F.paint({ go: C }); $('.bs-act', root).innerHTML = `<button class="b" data-do="back" ${i ? '' : 'disabled'}>${icon('undo-2')}Undo</button><button class="b" data-do="fwd" ${i < log.length - 1 ? '' : 'disabled'}>${icon('redo-2')}Redo</button><button class="b" data-do="zero" ${i ? '' : 'disabled'}>${icon('rotate-ccw')}Start over</button>${won && left === 1 ? `<button class="b p" data-do="road">${icon('map')}The road</button>` : won || S().st[n] ? `<button class="b p" data-do="next">Next${icon('arrow-right')}</button>` : `<button class="b" data-do="next">Skip${icon('arrow-right')}</button>`}`; if (won) return;
      if (!i) say(n < 3 ? 'Jump like a knight, and take one.' : `${R.foes.length} of them, one go.`, n < 3 ? 'Then you go on, moving like that one.' : ''); else if (!C.length) say('Nobody to take from here.', `${R.foes.length} left. Go a step back and try another way.`); else say(`You move ${KIND[R.as][2]}.`, `${R.foes.length} left.`);
    }
    async function tap(x, y) {
      if (busy || won) return; const R = log[i], f = at(R, x, y); if (!caps(R).some(m => m[0] === x && m[1] === y)) { if (f) { snd('bad'); const e = F.map.get(f.id); if (e && !calm()) e.animate([0, 5, -5, 3, 0].map(d => ({ transform: `translateX(${d}%)` })), { duration: 220 }); } return; } busy = true; log = [...log.slice(0, i + 1), take(R, x, y)]; i++; F.paint({}); snd(R.as && !'nkdp'.includes(R.as) ? 'whoosh' : 'move'); await F.jump([R.me.x, R.me.y], [x, y], R.as, true); if (!alive) return; const [a, b, w] = F.mid(x, y); snd('capture'); snd('combo', Math.min(12, i)); shake(F.root, .2 + i * .06); burst(a, b, ['#f3f1ec', '#8b8b92', '#fff'], 12 + i * 2, { v: w / 13, z: w / 9, kind: 'tri' }); F.crack(f); F.pop(x, y, i, i > 5 ? 'hot' : ''); busy = false; if (!log[i].foes.length) return done(); keep(); draw();
    }
    async function done() { won = true; const z = S(), s = hints ? (hints > 2 ? 1 : 2) : 3, first = !z.st[n]; z.st[n] = Math.max(z.st[n] || 0, s); if (first) xp(5, 'solo'); if (left === 1) roadDone(o.road, s); save(); spot.drop(KEY); const [a, b, w] = F.mid(log[i].me.x, log[i].me.y); ring(a, b, '#d3202a', w * 5, 12, .9); if (fxOn()) confetti(i > 8 ? 90 : 40); snd('win'); draw(); say(i > 9 ? `${i} in one go!` : 'All of them.', s === 3 ? 'Three stars.' : 'Without a hint you get three stars.'); }
    const jumpTo = k => { i = k; won = false; F.load(log[i]); snd('undo'); keep(); draw(); };
    clicks(root, { out: () => { keep(); nav(left ? 'path' : 'solo'); }, back: () => i && jumpTo(i - 1), fwd: () => i < log.length - 1 && jumpTo(i + 1), zero: () => jumpTo(0), road: () => nav('path'), next: () => { keep(); nav('solo', left ? { n: (n + 1) % N, road: o.road, left: won ? left - 1 : left } : { n: (n + 1) % N }); }, hint: async () => { if (won || busy) return; const w = way(log[i]); if (!w) { say('From here it doesn\'t work any more.', 'Go a step back.'); const b = $('[data-do=back]', root); if (b) b.animate([{ transform: 'scale(1.12)' }, { transform: 'none' }], { duration: 400, iterations: 2 }); return; } hints++; const [x, y] = w[0], c = F.cell(x, y); snd('hint'); c.classList.add('q-e'); say('This one next.', hints > 1 ? '' : 'With a hint it is two stars.'); await wait(1300); c.classList.remove('q-e'); } });
    draw(); return { tap, get R() { return log[i]; }, destroy() { keep(); off(); } };
  }
}
