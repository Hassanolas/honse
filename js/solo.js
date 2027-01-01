// One Chain: one horse, a room full of others, and everybody has to go in one single go. 40 levels, each with its own idea. The rules are in chain.js, the rooms are the ones of the Basement.
import { $, el, icon, clicks, calm } from './ui.js';
import { KIND } from './base.js';
import { load3, can3 } from './basement.js';
import { cfgOf } from './basebook.js';
import { fun } from './basefloor.js';
import { level, takes, take, way, left, done, all, today } from './chain.js';
import LV from './chainlv.js';
import { save, spot, xp, day } from './store.js';
import { snd3 } from './basesnd.js';
import { music, heat } from './music.js';
import { roadDone } from './road.js';

export const N = LV.length;
export const CHAPS = [['First steps', 0, 'footprints'], ['Walls', 6, 'brick-wall'], ['Strange ones', 12, 'ghost'], ['The floor', 18, 'waves'], ['Rules', 24, 'key'], ['Two of you', 30, 'users'], ['A lot of them', 35, 'swords']];
const SAY = [['Take all of them.', 'You jump like a knight. After every one you go again.'], ['Take a rook, move like a rook.', 'Straight, as far as you want.'], ['Take a bishop, move like a bishop.', 'Always diagonal.'], ['A king only goes one step.', 'He is not in a hurry.'], ['A pawn only takes upwards.', 'On the top row he becomes a queen.'], ['One of each.', 'You are always the one you just took.'],
  ['There is a wall.', 'Only the horse jumps over it.'], ['Holes stop everybody.', 'Except the horse.'], ['Bishops never change their colour.', 'Somebody has to help them.'], ['Nine horses.', 'Nobody goes straight.'], ['She wants to be the last one.', 'Take everybody else first.'], ['The king falls last.', 'Like it should be.'],
  ['Spiders go up to two steps.', 'In every direction.'], ['Moths jump two squares.', 'Straight or diagonal, over everybody.'], ['Ghosts go through everybody.', 'Up to three steps.'], ['The jack gets everybody close to him.', 'Two squares around, even behind a wall.'], ['Take one twin, and you can reach the other.', 'No matter where she stands.'], ['Mannequins go up to three steps.', 'They practise at night.'],
  ['Somebody stands on a mirror.', 'Take them, and you come out of the other one.'], ['There is no way over there.', 'Not on foot.'], ['Some boards are loose.', 'They fall when you leave them, and nobody slides over a hole.'], ['Every board falls.', 'Where you stood, there is nothing any more.'], ['You don\'t have to take the crates.', 'But you can. Then you move one step.'], ['The small pawns are on your side.', 'They just stand in the way.'],
  ['Never two of the same in a row.', 'That would be boring.'], ['One, two, three.', 'The ones with a number go in order.'], ['And then out.', 'When everybody is gone, go through the door.'], ['A candle takes everybody next to it along.', 'After that you jump like a horse again.'], ['Two candles.', 'Think about who you still need.'], ['Ten.', 'No trick. Just ten.'],
  ['There are two of you now.', 'Tap somebody. Whoever can get there goes.'], ['One works, one waits.', ''], ['Take turns.', ''], ['Both of you could do it.', 'Only one of you should.'], ['The last one on this stage.', 'Twelve of them.'], ['Twelve.', 'Look for the one that is hard to reach.'], ['Fourteen.', ''], ['One of each.', 'Everybody you have met.'], ['Sixteen.', ''], ['The whole army.', 'And one horse.']];
const WON = ['All of them.', 'Quiet.', 'That was everybody.', 'The room is yours.', 'Nobody left.', 'In one go.'], BIG = ['Everybody. In one go.', 'Look at that floor.', 'They will talk about this.'];
/** what was done. s2: stars of every level (the 120 old levels keep theirs in st) */
const S = () => { const f = fun(); f.solo = f.solo || {}; f.solo.s2 = f.solo.s2 || {}; return f.solo; };
export const soloDone = () => Object.keys(S().s2).length, soloStars = () => Object.values(S().s2).reduce((a, b) => a + b, 0);
const nextOne = () => { const st = S().s2; for (let i = 0; i < N; i++) if (!st[i]) return i; return Math.floor(Math.random() * N); };
/** a chapter is open when half of the one before is done */
const openCh = c => { if (!c) return true; const st = S().s2, a = CHAPS[c - 1][1], b = CHAPS[c][1]; let k = 0; for (let i = a; i < b; i++) if (st[i]) k++; return k * 2 >= b - a || Object.keys(st).some(i => +i >= b); };
const starsOf = k => `<span class="ocs">${[1, 2, 3].map(i => `<i class="${i <= k ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>`;
/** a level as a tiny drawing: white squares are the others, the red one is him */
const tiny = L => { const w = L.rows[0].length, h = L.rows.length; let s = ''; L.rows.forEach((l, y) => [...l].forEach((c, x) => { if (c === '#') return; s += `<rect class="${(x + y) % 2 ? 'a' : 'b'}" x="${x}" y="${y}" width="1" height="1"/>`; if (c === 'I') s += `<rect class="w" x="${x}" y="${y}" width="1" height="1"/>`; else if (c === '@' || c === '&') s += `<rect class="m" x="${x + .2}" y="${y + .2}" width=".6" height=".6"/>`; else if (/[a-z]/.test(c)) s += `<rect class="f" x="${x + .25}" y="${y + .25}" width=".5" height=".5"/>`; else if (c === 'D') s += `<rect class="d" x="${x + .2}" y="${y}" width=".6" height=".9"/>`; })); return `<svg class="oct" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`; };

export function solo(host, o, nav) { return o.next ? game(host, { ...o, n: nextOne() }, nav) : o.n === undefined ? shelf(host, nav) : game(host, o, nav); }

// ---------- all levels
function shelf(host, nav) {
  const st = S().s2, nx = nextOne(), full = soloDone() >= N, L = LV[nx], ch = CHAPS.findIndex((c, i) => nx >= c[1] && (!CHAPS[i + 1] || nx < CHAPS[i + 1][1])), td = S().day && S().day.d === day(); document.body.dataset.dark = 1; music('cellar', 'menu');
  const root = el(`<div class="oc9"><header class="och"><button class="hb" data-do="out" aria-label="Back">${icon('arrow-left')}</button><span class="ocn">${icon('star')}${soloStars()} of ${N * 3}</span></header><div class="oc1"><div class="ocb">${tiny(L)}</div><div class="oca"><h1>One Chain</h1><p>Take everybody in one single go.</p><div class="ocg"><button class="b3b p big" data-do="go" data-x="${nx}">${icon('play')}<span>${full ? 'Once more' : soloDone() ? L.n : 'Start'}</span></button><button class="b3b" data-do="day">${icon(td ? 'check' : 'calendar-days')}<span>Today's</span></button></div></div></div>${CHAPS.map(([t, a, ic], c) => { const b = CHAPS[c + 1] ? CHAPS[c + 1][1] : N, op = openCh(c); return `<section class="occ w-${LV[a].w}${op ? '' : ' lk'}"><h2>${icon(op ? ic : 'lock')}${t}${op ? '' : '<small>Half of the ones before</small>'}</h2><div class="ocr">${Array.from({ length: b - a }, (_, k) => { const i = a + k; return `<button data-do="go" data-x="${i}" ${op ? '' : 'disabled'} class="${st[i] ? 'ok' : ''}${i === nx ? ' nx' : ''}">${tiny(LV[i])}<b>${op ? LV[i].n : '???'}</b>${starsOf(st[i] || 0)}</button>`; }).join('')}</div></section>`; }).join('')}</div>`); host.append(root); void ch;
  clicks(root, { out: () => nav('fun'), go: x => nav('solo', { n: +x }), day: () => nav('solo', { n: -1 }) }); const q = $('.nx', root); if (q && nx > 5) requestAnimationFrame(() => q.scrollIntoView({ block: 'center' })); return { destroy() { delete document.body.dataset.dark; } };
}

// ---------- one level
function game(host, o, nav) {
  const n = o.n, daily = n < 0, L = daily ? today(day()) : LV[n], KEY = 'solo:' + n, was = spot.get(KEY), road = o.road ? o.left || 3 : 0, cfg = cfgOf(fun().base); let alive = true, H = null, busy = true, won = false, i = 0, hints = 0, backs = 0, log = [level(L.rows, L.r)], evs = [], ask = null, hv = '';
  const root = el(`<div class="b3 ocx ld"><div class="b3s"></div><div class="b3v"></div><div class="b3u"></div></div>`); host.append(root); document.body.dataset.dark = 1; const U = $('.b3u', root), q = s => $(s, U), R = () => log[i]; music(L.w === 'cellar' ? 'cellar' : 'cellar_' + L.w, 'menu'); heat(1);
  if (was && was.v === 2 && was.p) { for (const [x, y, h] of was.p) { if (!all(log[i]).some(m => m[0] === x && m[1] === y && m[3] === h)) break; log.push(take(log[i], x, y, h)[0]); evs.push([x, y, h]); i++; } hints = was.h || 0; backs = was.b || 0; }
  const keep = () => (i && !won ? spot.set(KEY, { v: 2, p: evs.slice(0, i), h: hints, b: backs, o: road ? { n, road: o.road, left: road } : { n }, info: { t: `One Chain: ${L.n}`, s: `${i} taken, ${left(R())} left`, pic: 'hall', ic: 'link', col: '#d9d6cd' } }) : spot.drop(KEY));
  const say = (h, p = '') => { const s = q('.b3say'); if (!s) return; $('b', s).textContent = h; $('p', s).textContent = p; }, btn = (d, ic, t, c = '', dis = false) => `<button class="b3b ${c}" data-do="${d}" ${dis ? 'disabled' : ''}>${icon(ic)}<span>${t}</span></button>`;
  U.innerHTML = `<header class="b3h"><button class="hb" data-do="out" aria-label="All levels">${icon('arrow-left')}</button><span class="tt3"><b>${L.n}</b><small>${road ? `${4 - road} of 3 on your Path` : daily ? 'Another one tomorrow' : `${n + 1} of ${N}`}</small></span><span class="cn3" role="img" aria-label="Still there">${icon('swords')}<b></b></span></header><footer class="b3f"><div class="b3say" role="status"><b></b><p></p></div><div class="b3r ocf"></div></footer>`;
  const inset = () => { if (!H) return; const r = root.getBoundingClientRect(), a = q('.b3h'), t = q('.tt3'), b = q('.b3f'); H.ins = { t: Math.max(a.getBoundingClientRect().bottom, t.getBoundingClientRect().bottom) - r.top + 8, b: r.bottom - b.getBoundingClientRect().top + 2, l: 0, r: 0 }; H.fit(); }, ix = (x, y) => y * R().w + x;

  /** who stands for whom: the one who moves is always H.me */
  function two() { const r = R(); H.m2 = null; if (!r.me2) return; const [x, z] = H.xz(r.me2.x, r.me2.y), f = H.prop('h_paper', x, z); H.faceTo(f, 1, -.2); H.m2 = f; }
  const swap = h => { if (!h || !H.m2) return () => 0; const a = H.me, b = H.m2; const go = (x, y) => { H.me = y; H.m2 = x; H.things = H.things.filter(f => f !== y); H.things.push(x); }; go(a, b); return () => go(b, a); };
  function signs() { H.unlabel(); const r = R(); for (const f of r.foes) { const [x, z] = H.xz(f.x, f.y); if (f.num) H.label([x, 1.25, z], `<b>${f.num}</b>`, 'ocl'); else if (r.r.last === f.t && left(r) > 1) H.label([x, 1.35, z], icon('lock'), 'ocl'); } }
  function room() { H.pitch = H.W > H.H ? 1.04 : 1.16; H.shot = null; H.fixed = true; H.build(R(), L.w, { horse: '' }); two(); inset(); H.fit(true); signs(); }
  function paint(extra = {}) { const r = R(), T = won || done(r) ? [] : all(r); H.shown = { take: T.filter(m => m[2]).map(m => ix(m[0], m[1])), exit: r.door ? [ix(...r.door)] : [], go: T.filter(m => !m[2]).map(m => ix(m[0], m[1])), ...extra }; H.paint(H.shown); }
  const like = t => KIND[t][2], name = r => { const t = r.on ? r.as2 : r.as; return t === 'n' ? 'You jump like a knight.' : `You move ${like(t)}.`; };
  function words() {
    const r = R(), l = left(r); q('.cn3 b').textContent = l; if (won) return; if (!i) return say(...(daily ? ['Today\'s room.', `${l} of them. Everybody gets the same one.`] : SAY[n])); if (!all(r).length) return say('You can\'t reach anybody from here.', `${l} left. Go a step back and try another way.`); if (!l && r.door) return say('And now out.', 'Through the door.');
    say(r.me2 ? `${l} left.` : name(r), r.me2 ? 'Either of you can go on.' : r.r.alt ? `${l} left. Not another one of those.` : `${l} left.`);
  }
  function foot() { const stuck = !won && !all(R()).length; q('.ocf').innerHTML = won ? btn('zero', 'rotate-ccw', 'Again') + (road === 1 ? btn('road', 'map', 'Back to the road', 'p big') : daily ? btn('list', 'layout-grid', 'All levels', 'p big') : n === N - 1 ? btn('list', 'layout-grid', 'All levels', 'p big') : btn('next', 'arrow-right', 'Next', 'p big')) : btn('back', 'undo-2', 'Back', stuck ? 'p' : '', !i) + btn('fwd', 'redo-2', 'Forward', '', i >= log.length - 1) + btn('zero', 'rotate-ccw', 'Start over', '', !i) + btn('hint', 'lightbulb', 'Hint'); inset(); }
  const show = () => { paint(); signs(); words(); foot(); };
  async function go(m) {
    const [x, y, f, h] = m, r0 = R(); busy = true; ask = null; H.hover(null); H.unlabel(); H.paint({ exit: H.shown.exit }); const [Q, ev] = take(r0, x, y, h); log = [...log.slice(0, i + 1), Q]; evs = [...evs.slice(0, i), [x, y, h]]; i++; void f; const end = done(Q), un = swap(h); q('.cn3 b').textContent = left(Q); heat(Math.min(3, 1 + Math.floor(i / 3)));
    if (end) ev.push({ k: 'done' }); await H.play(ev, { horse: '', pals: [] }, Q, ui); un(); if (!alive) return; if (end) return win(); H.R = Q; if (Q.door && !left(Q)) snd3('door'); busy = false; keep(); show();
  }
  const ui = { say: () => 0, hp: () => 0, coins: () => 0, pot: () => 0, rage: () => 0, chain: c => { root.dataset.ch = Math.min(9, c); }, boss: () => 0, hurt: () => 0, task: () => 0, power: () => 0 };
  async function win() {
    won = true; const z = S(), s = 3 - (hints ? 1 : 0) - (backs ? 1 : 0), first = daily ? !(z.day && z.day.d === day()) : !z.s2[n], had = daily ? 0 : z.s2[n] || 0; if (daily) z.day = { d: day(), s, n: ((z.day || {}).n || 0) + (first ? 1 : 0) }; else z.s2[n] = Math.max(had, s); if (first) xp(daily ? 8 : 5, 'solo'); if (road === 1) roadDone(o.road, s); save(); spot.drop(KEY); heat(0); snd3('end'); const p = H.me.root.position; H.ring(p.x, p.z, '#ff2440', 2.8, 900); H.paint({}); H.zoomT = 1; q('.cn3 b').textContent = 0;
    const full = !daily && soloDone() === N && first; say(full ? 'That was the last one.' : i > 11 ? BIG[i % BIG.length] : WON[(n + 7) % WON.length], ''); $('.b3say p', U).innerHTML = `${starsOf(s)}<span>${s === 3 ? (i > 9 ? `${i} in one go, without looking back.` : '') : !hints ? 'Without a step back you get the third one.' : backs ? 'Without a hint and without a step back you get all three.' : 'Without a hint you get the third one.'}</span>`; foot(); busy = false;
  }
  function jump(k, sound = 'rewind') { ask = null; if (k < i && !won) backs++; i = k; won = false; busy = true; snd3(sound); room(); busy = false; keep(); show(); }
  const at = h => { const r = R(), f = h && r.foes.find(z => z.id === h.f); return f ? [f.x, f.y] : h && h.sq; };
  function tap(h) {
    if (!alive || won) return; if (busy) { H.speed = 2.4; return; } H.speed = 1; const r = R(), p = at(h); if (!p) return; const M = all(r).filter(m => m[0] === p[0] && m[1] === p[1]), on = (a, b) => a && a.x === b[0] && a.y === b[1]; if (ask) { const k = on(r.me, p) ? 0 : on(r.me2, p) ? 1 : -1, m = ask.find(m => m[3] === k); ask = null; if (m) return go(m); if (!M.length) { show(); return; } }
    if (M.length === 1) return go(M[0]); if (M.length > 1) { ask = M; snd3('look'); H.hover(ix(...p)); H.paint({ ...H.shown, take: [ix(...p)], want: [ix(r.me.x, r.me.y), ix(r.me2.x, r.me2.y)] }); return say('Which one of you?', 'Tap the horse that should go.'); } return about(r.foes.find(f => f.x === p[0] && f.y === p[1]));
  }
  /** who is that, and where could one go from there? */
  function about(f) { if (!f || busy || won) return false; const r = R(), E = takes({ ...r, me: { x: f.x, y: f.y }, me2: null, as: f.t === 'w' ? 'n' : f.t, n: 1, foes: r.foes.filter(z => z !== f), r: {} }, 0); H.paint({ ...H.shown, take: [], want: E.map(m => ix(m[0], m[1])), hover: ix(f.x, f.y) }); snd3('look'); say(KIND[f.t][0] + '.', f.t === 'w' ? 'Takes everybody next to it along.' : `Take it, and you move ${like(f.t)}.`); clearTimeout(LA); LA = setTimeout(() => { if (alive && !busy && !won) { paint(); words(); } }, 2600); return true; } let LA = 0;
  function hover(h) { if (busy || won || ask || !H) return; const p = at(h), m = p && all(R()).find(z => z[0] === p[0] && z[1] === p[1]), k = m ? ix(m[0], m[1]) : ''; if (String(k) === hv) return; hv = String(k); H.hover(m ? k : null); if (m && m[2]) { const [Q] = take(R(), m[0], m[1], m[3]); H.paint({ ...H.shown, hover: k, want: takes(Q, m[3]).map(z => ix(z[0], z[1])) }); } else H.paint(H.shown); }
  function hint() {
    if (busy || won) return; const w = way(R()); if (!w) { snd3('no'); say('From here it doesn\'t work any more.', 'Go a step back.'); const b = q('[data-do=back]'); if (b && !calm()) b.animate([{ transform: 'scale(1.1)' }, { transform: 'none' }], { duration: 420 }); return; }
    hints++; const [x, y, h] = w[0], r = R(), a = h ? r.me2 : r.me; snd3('find'); H.paint({ ...H.shown, take: [ix(x, y)], want: [ix(x, y), ...(r.me2 ? [ix(a.x, a.y)] : [])] }); say('This one next.', hints > 1 ? '' : 'A hint costs one star.');
  }
  const ro = new ResizeObserver(() => inset()), key = e => { if (e.target.closest('input,textarea')) return; if (won && (e.key === 'Enter' || e.key === 'ArrowRight')) { const b = q('.ocf .p'); if (b) { e.preventDefault(); b.click(); } } else if (!busy && !won && (e.key === 'ArrowLeft' || (e.key === 'z' && (e.ctrlKey || e.metaKey))) && i) jump(i - 1); }; ro.observe(root); document.addEventListener('keydown', key);
  const off = () => { alive = false; keep(); ro.disconnect(); clearTimeout(LA); document.removeEventListener('keydown', key); if (H) H.destroy(); H = null; delete document.body.dataset.dark; heat(0); };
  clicks(root, { out: () => nav(road ? 'path' : 'solo'), list: () => nav('solo'), road: () => nav('path'), back: () => !busy && i && jump(i - 1), fwd: () => !busy && i < log.length - 1 && jump(i + 1), zero: () => !busy && jump(0), hint, next: () => nav('solo', road ? { n: (n + 1) % N, road: o.road, left: road - 1 } : { n: n + 1 }), skip: () => { roadDone(o.road, 1); nav('path'); } });
  (async () => {
    if (!can3()) { root.classList.remove('ld'); say('This device can\'t draw the rooms.', 'They need 3D.'); q('.ocf').innerHTML = road ? btn('skip', 'map', 'Skip it', 'p') : btn('out', 'arrow-left', 'Back', 'p'); return; } const { M, K } = await load3(); if (!alive) return; M.INK.on = cfg.look === 'ink'; M.FLAT.on = cfg.dim === '2d'; root.classList.toggle('ink', M.INK.on); root.classList.toggle('flat', M.FLAT.on); H = new M.House($('.b3s', root), K, { tap, hover, hold: h => about(R().foes.find(f => f.id === h.f)) }); root.classList.remove('ld'); room(); words(); foot(); await H.arrive([]); if (!alive) return; two9(); busy = false; show();
  })().catch(() => { if (!alive) return; root.classList.remove('ld'); say('The rooms didn\'t load.', 'Look at your connection and try again.'); });
  /** the second one comes in after the first */
  function two9() { if (H.m2) { H.m2.bump(6); } }
  return { get R() { return R(); }, get H() { return H; }, get busy() { return busy; }, get won() { return won; }, L, go, tap, destroy: off };
}
