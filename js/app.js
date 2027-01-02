// Start of the app: views, navigation, settings that affect the whole page.
import { onLock } from './lock.js';
import { glide, motionOn, onSheet } from './motion.js';
import { paper9, draws } from './special.js';
import { greySoon } from './grey.js';
import { partner } from './partner.js';
import { book } from './brain.js';
import { $, $$, icon, toast, sheet, esc, forget, untoast, grabs } from './ui.js';
import { state, connect, save, refresh, link } from './store.js';
import { user } from './cloud.js';
import { setPieces } from './board.js';
import { setSound, wake, play } from './sound.js';
import { setFx } from './fx.js';
import { preload, drain, sweep } from './miku.js';
import * as voice from './voice.js';
import { Game } from './play.js';
import { home } from './home.js';
import { path } from './path.js';
import { album } from './album.js';
import { boardFor, setBoard } from './boards.js';
import { dress, migrate } from './design.js';
import { packOf } from './setfx.js';
import { SITE } from './build.js';
import { music, duck } from './music.js';
import { neigh } from './neigh.js';
import { line } from './line.js';
import { speed } from './speed.js';
import { wheel } from './wheel.js';
import { maker } from './maker.js';
import { park } from './park.js';
import { cup } from './cup.js';
import { simul } from './simul.js';
import { masters } from './masters.js';
import { gte } from './gte.js';
import { airOn } from './air.js';
import { heist } from './heist.js';
import { trap } from './trap.js';
import { thread } from './thread.js';
import { graves } from './graves.js';
import { larp } from './larp.js';
import { td, night } from './td.js';
import { findOn, been } from './find.js';
import { whowin, rewin } from './extra.js';
import { wall } from './scars.js';
import { landOf } from './lands.js';
import { landNow } from './road.js';
import { trail } from './trail.js';
import { tower, rooms, openNow } from './tower.js';
import { learn, lesson } from './learn.js';
import { opening, openings } from './openings.js';
import { gotham } from './gotham.js';
import { puzzles, puzzle, levels } from './puzzles.js';
import { drill } from './drills.js';
import { crit } from './crit.js';
import { games, mistakes, review } from './mygames.js';
import { settings, quick } from './settings.js';
import { Stage } from './stage.js';
import { solo } from './solo.js';
import { ride } from './ride.js';
import { games as funPage } from './fun.js';
import { pass } from './pass.js';
import { free } from './free.js';
import { duel } from './duel.js';
import { online, bell, show } from './online.js';
import { awardsOn, awardPage, awardCount } from './awards.js';
import { dock, open as still } from './dock.js';
import { stage, growth, known, STAGES } from './cast.js';
import { you } from './you.js';
import { year, newYear } from './year.js';
import { intro } from './intro.js';
import { evolve, me } from './honse.js';
import { setup, badge } from './chesscom.js';
import { pic, rename } from './cast.js';
import { mirror } from './mirror.js';
import './strip.js';
import { clock } from './clock.js';
import { easeOn, lastPage, quiet8 } from './ease.js';
import { openToday } from './home.js';
import { fresh as unread, whatsNew } from './whatsnew.js';

const view = $('#view'), NAV = { fun: 'gamepad-2', home: 'house', path: 'map', play: 'swords', learn: 'graduation-cap', puzzles: 'puzzle', gotham: 'play', games: 'chart-no-axes-column-increasing', settings: 'settings' };
$$('nav [data-go]').forEach(b => { const v = b.dataset.go; b.title = b.ariaLabel = b.textContent.trim(); b.innerHTML = `${v === 'path' ? '<i class="hcn"><img alt=""></i>' : ''}${icon(NAV[v])}<span>${b.textContent}</span>`; b.addEventListener('click', () => { if (name === v) return view.scrollTo({ top: 0, behavior: 'smooth' }); play('tab'); nav(v); }); });
/** what is new: a small newspaper next to the gear, with a dot as long as he has not read it */
{ const g = $('nav [data-go=settings]'), b = document.createElement('button'); b.className = 'n sp nwb nvw' + (unread() ? ' unr' : ''); b.type = 'button'; b.title = 'What is new'; b.innerHTML = `${icon('newspaper')}<span>What's new</span>`; b.addEventListener('click', () => { play('tab'); whatsNew(nav); }); if (g) g.before(b); }
/** who you are, at the bottom of the side bar: the way to your page and your numbers. and a button for the achievements */
{ const g = $('nav .nvw'), a = document.createElement('button'), m = document.createElement('button'); a.className = 'n sp awn1'; a.type = 'button'; a.dataset.go = 'awards'; a.title = 'Achievements'; a.innerHTML = `${icon('trophy')}<span>Achievements</span><em></em>`; a.addEventListener('click', () => { if (name === 'awards') return view.scrollTo({ top: 0, behavior: 'smooth' }); play('tab'); nav('awards'); }); g.before(a); g.classList.remove('sp'); m.className = 'mec'; m.type = 'button'; m.dataset.go = 'me'; m.title = 'You and your numbers'; m.innerHTML = '<i><img alt=""></i><span><b></b><small></small><u><s></s></u></span>'; m.addEventListener('click', () => { play('tab'); nav('me'); }); a.before(m); }
function chip() { const m = $('nav .mec'); if (!m) return; const { nx, pc } = growth(); $('img', m).src = pic('honse', 'cool'); $('b', m).textContent = STAGES[stage()].name; $('small', m).textContent = known() ? `Level ${state.elo}` : 'New here'; $('s', m).style.width = `${nx ? pc : 100}%`; const [h, n] = awardCount(); $('.awn1 em').textContent = h; $('.awn1').title = `Achievements: ${h} of ${n}`; }
/** the way back on a phone, for pages that are not in the bar at the bottom */
const PAR = { wheel: 'fun', maker: 'fun', cup: 'fun', park: 'fun', simul: 'fun', masters: 'fun', awards: 'home', partner: 'play', rival: 'play', pass: 'fun', online: 'fun', duel: 'fun', fun: 'home', levels: 'puzzles', album: 'games', gotham: 'learn', games: 'home', settings: 'home', me: 'home', mistakes: 'home', openings: 'learn', wall: 'games' }; view.addEventListener('click', e => { const p = document.body.dataset.par; if (p && e.target.closest('.pt>.sy') && innerWidth <= 860) { play('tab'); nav(p); } });
grabs();
/** scrolled away from the top: then the clock of the phone gets a ground of its own */
view.addEventListener('scroll', () => document.body.classList.toggle('scd', view.scrollTop > 210), { passive: true });
/** big games are only loaded when somebody opens them */
const later = (load, k) => (h, o, n) => { let c = null, on = true; const w = { destroy() { on = false; if (c) c.destroy(); } }, go = () => load().then(m => { if (!on) return; c = m[k](h, o, n); const d = Object.getOwnPropertyDescriptors(c); delete d.destroy; Object.defineProperties(w, d); }).catch(e => { console.error(e); if (!on) return; h.innerHTML = '<div class="page"><h1>Not there yet</h1><p class="sub">This game could not be loaded. Check your internet and try again.</p><button class="b p">Try again</button></div>'; $('.b', h).onclick = () => { h.innerHTML = ''; go(); }; }); go(); return w; }, basement = later(() => import('./basement.js'), 'basement');
const V = { awards: awardPage, rival: mirror, partner, home, path, album, play: tower, game: (h, o, n) => new Game(h, o, n), learn, lesson, openings, opening, puzzles, puzzle, levels, drill, clock, gotham, games, mistakes, crit, me, review, settings, neigh, line, speed, wheel, maker, park, cup, simul, masters, gte, heist, trap, thread, graves, td, night, whowin, rewin, wall, larp, basement, solo, ride, fun: funPage, pass, free, duel, online, year }, TAB = { year: 'home', larp: 'learn', neigh: 'fun', line: 'fun', speed: 'fun', gte: 'fun', heist: 'fun', trap: 'fun', thread: 'fun', td: 'fun', night: 'fun', whowin: 'fun', rewin: 'games', wall: 'games', ride: 'fun', basement: 'fun', solo: 'fun', pass: 'fun', free: 'fun', game: 'play', lesson: 'learn', opening: 'openings', puzzle: 'puzzles', drill: 'puzzles', review: 'games', crit: 'games', graves: 'games' }, UP = { wheel: 'fun', maker: 'fun', cup: 'fun', park: 'fun', simul: 'fun', masters: 'fun', online: 'fun', duel: 'fun', levels: 'puzzles', openings: 'learn', mistakes: 'games', me: 'home', album: 'games', awards: 'home' }, BACK = { opening: 'openings', crit: 'mistakes' }, FULL = ['year', 'speed', 'gte', 'neigh', 'line', 'heist', 'trap', 'thread', 'pass', 'free', 'ride', 'basement', 'solo', 'game', 'lesson', 'opening', 'puzzle', 'drill', 'review', 'crit', 'night', 'whowin'];
/** pages that need the whole screen. some of them only when a table is taken */
const lockd = (v, o) => FULL.includes(v) || (v === 'clock' && o && o.m) || (v === 'park' && o && o.who) || (v === 'simul' && o && o.on) || (v === 'masters' && o && o.i);
let cur = null, name = '', from = '', tab9 = '', lvl9 = 0; const way = trail(view, TAB, (v, o) => nav(v, o, true));
/** everything a page shows. times don't count: when only those are new, nothing is drawn again */
const sig9 = () => JSON.stringify(state, (k, v) => (['at', 'pulled', 'last', 'zero'].includes(k) && typeof v !== 'string' ? undefined : v)); let drawn9 = '';
export function nav(v, o = {}, quiet = false) {
  if (!V[v]) v = 'home'; been(v, o); untoast(300); way.leave(); if (cur && cur.destroy) cur.destroy(); $$(v === name ? '.scrim,.fin' : '.scrim,.fin,.scene').forEach(s => s.remove()); /* a story scene belongs to the page it began on */ name = v; forget(view); drain(view); view.innerHTML = ''; sweep(); view.scrollTop = 0; document.body.classList.remove('scd'); view.className = lockd(v, o) ? 'lock' : ''; voice.hush(); const t0 = TAB[v] || v, t = v === 'me' || v === 'awards' ? v : UP[t0] || t0; from = o.road ? 'path' : o.mode === 'lvl' ? 'levels' : o.mode === 'mine' ? 'mistakes' : o.mode === 'after' ? 'games' : ''; setBoard(boardFor(v, o)); document.body.dataset.par = (v === 'learn' && o.at) || (v === 'openings' && o.rep) ? v : PAR[v] || ''; document.body.dataset.view = v; music(landOf(o.road ? o.road.c : landNow()).id, lockd(v, o) ? 'quiet' : v === 'home' || v === 'path' ? 'full' : 'menu'); $('nav .hcn img').src = pic('honse', 'cool'); chip(v); dock($('nav'), nav, FULL.includes(v) || v === 'clock' || v === 'online' || (v === 'home' && still()[0] && Date.now() - still()[0].t < 18 * 36e5)); $$('nav [data-go]').forEach(b => { const on = b.dataset.go === t; if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); b.classList.toggle('up1', !on && PAR[t] === b.dataset.go); });
  try { cur = V[v](view, o, nav) || null; } catch (e) { console.error(e); view.innerHTML = `<div class="page"><h1>Something broke</h1><p class="sub">${esc(e.message)}</p><button class="b p" onclick="location.reload()">Reload</button></div>`; }
  way.enter(v, o, quiet); { const d9 = TAB[v] ? 1 : 0; glide($('nav')); tab9 = t; lvl9 = d9; if (v === 'review' && !o.keep) draws(view.querySelector('.rw-g')); }
  drawn9 = sig9();
}
motionOn(view); onSheet.push(paper9); addEventListener('resize', () => glide($('nav')));
Stage.extra = () => quick(nav); awardsOn(); newYear(); easeOn(nav, openToday); Stage.quiet = quiet8; airOn(); findOn(nav);
view.addEventListener('leave', () => { const v = name === 'year' && way.prev === 'games' ? 'games' : TAB[name] === 'fun' && way.prev === 'home' ? 'home' : from || BACK[name] || TAB[name] || 'home'; /* the games also have a door on Home */ nav(v, way.before(v)); });
onLock(() => { voice.newCoach(); apply(); });
export function apply() {
  migrate(); dress(); const s = state.set; document.body.classList.toggle('flk', !!s.flk); document.body.classList.toggle('bb8', !!s.bb8); setPieces(s.pieces, s.psty, s.pcol); setSound(s.sound, s.blips, s.vsnd ?? 1, !s.pack || s.pack === 'auto' ? packOf() : s.pack); setFx(s.fx);
}
// somebody else may be the coach: her name goes away with her
new MutationObserver(l => { if (!state.set.co) return; for (const m of l) for (const n of m.addedNodes) if (n.nodeType === 1) rename(n); else if (n.nodeType === 3 && n.parentElement && n.nodeValue.includes('Miku')) rename(n.parentElement); }).observe(document.body, { childList: true, subtree: true });
voice.onTalk(duck); apply(); you(); preload(); setTimeout(book, 2600); setTimeout(() => import('./ophelp.js').then(m => m.warmTree()).catch(() => {}), 5200); if (SITE) import('./site.js'); window.rookie = { nav, state, get view() { return cur; }, get way() { return way.list; } }; // handy for testing
// phones only count a finished tap
const up = () => { wake(); voice.wake(); }; for (const e of ['pointerdown', 'touchend', 'click', 'keydown']) addEventListener(e, up, { capture: true, passive: true });
voice.load();
addEventListener('hashchange', () => { const h = location.hash.slice(1); if (history.state && history.state.i !== undefined) return; if (/^duel=/.test(h)) return nav('duel', { code: h.slice(5) }); if (/^chain=/.test(h)) return nav('solo', { code: h.slice(6) }); if (/^room=/.test(h) && user()) return nav('online', { room: h.slice(5) }); if (V[h] && !TAB[h] && h !== name) nav(h, {}, true); });

// keep the place when a new version of the page arrives
/** a link from a friend: the duel in it opens by itself */
const gift = (location.hash.match(/^#duel=([A-Z0-9-]{5,12})$/i) || [])[1], room = (location.hash.match(/^#room=([a-z0-9]{8,24})$/) || [])[1];
const rm8 = (location.hash.match(/^#chain=([\w-]{6,90})$/) || [])[1], start = d => (rm8 ? nav('solo', { code: rm8 }) : gift ? nav('duel', { code: gift }) : room && user() ? nav('online', { room }) : nav(d && d.v && !FULL.includes(d.v) ? d.v : V[lastPage()] && !TAB[lastPage()] && !FULL.includes(lastPage()) ? lastPage() : V[location.hash.slice(1)] && !TAB[location.hash.slice(1)] ? location.hash.slice(1) : 'home', {}, true));
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ v: name })); if (hot && hot.ready) hot.ready(start); else start((hot && hot.data) || {});
// the cast says hello once, and Honse grows if he grew on the other device
/** the title screen goes when everything on the first page is there: letters, Honse and his land. never longer than a moment */
const there = () => Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, new Promise(r => { const f = () => (document.querySelector('.wtg') ? setTimeout(f, 80) : r()); f(); }), ...$$('.hsc img').map(i => (i.complete ? 0 : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); })))]), new Promise(r => setTimeout(r, 2800))]);
const unveil = async () => { const b = document.getElementById('boot'); if (!b || b.dataset.go) return; b.dataset.go = 1; await there(); b.classList.add('off'); setTimeout(() => b.remove(), 400); };
// pictures of the places people go next, one after the other, when nothing else is going on
setTimeout(() => { if (navigator.connection && navigator.connection.saveData) return; const L = [...rooms(), ...['play', 'puzzle', 'lessons', 'mistakes', 'openings', 'review'].map(k => `img/board/${k}.webp`)]; let k = 0; const nx = () => { const u = L[k++]; if (!u) return; const i = new Image(); i.onload = i.onerror = () => setTimeout(nx, 30); i.src = u; }; nx(); }, 6500); setTimeout(() => greySoon([...['cool', 'happy', 'hype', 'sad', 'shock'].map(m => pic('honse', m)), ...rooms()]), 900);
let greeted = false; const greet = async () => { if (greeted || name !== 'home') return; greeted = true; if ((state.hello || 0) < 3) { await intro(); state.hello = 3; save(); if (name === 'home') nav('home', {}, true); } unveil(); if (state.grown === undefined) { state.grown = stage(); save(); } else if (stage() > state.grown) { await evolve(state.grown, stage()); if (name === 'home') nav('home', {}, true); } };
const news = () => { apply(); const g9 = sig9(); if (g9 === drawn9) return; drawn9 = g9; if (['home', 'play', 'learn', 'puzzles', 'openings', 'games', 'mistakes', 'me'].includes(name) && !document.querySelector('.scrim,.scene,.evo')) { const y = view.scrollTop; nav(name, { keep: y, ...(name === 'play' ? { bot: openNow() } : {}) }, true); view.scrollTop = y; } }, con = connect(news); if (SITE && user()) link(news); else if (SITE) link(news).catch(() => {});
if (/nohello/.test(location.search)) unveil(); else Promise.race([con, new Promise(ok => setTimeout(ok, 5000))]).then(() => { if (name === 'home') greet(); else unveil(); }); setTimeout(unveil, 7000);
// chess.com: a new finished game changes the home screen. never while something is being played in here
addEventListener('cc', e => { const d = e.detail || {}; if (d.done && !document.querySelector('.scrim')) toast(d.done === 1 ? 'Miku looked at your new chess.com game' : 'Miku looked at your new chess.com games'); if (d.done && ['home', 'games'].includes(name) && !document.querySelector('.scrim,.scene,.evo')) { const y = view.scrollTop; nav(name, { keep: y }, true); view.scrollTop = y; } });
setup().then(() => badge(pic('honse', 'neutral')));
// a friend can call at any time
let unbell = null, who = ''; const ears = () => { const u = user(), n = u ? u.uid : ''; if (n === who) return; who = n; if (unbell) unbell(); unbell = n ? bell(nav) : null; if (n) show(); }; addEventListener('cloud', ears); setTimeout(ears, 2500);
// nobody is looking: stop every animation, so the page costs nothing while you play somewhere else
const rest = on => document.body.classList.toggle('rest', on); document.addEventListener('visibilitychange', () => { rest(document.hidden); if (!document.hidden) refresh().then(y => { if (y && ['home', 'games'].includes(name)) nav(name, {}, true); }); });
