// Home: Honse on his stage, in the land he has reached. One big button with what to play now and why, two smaller choices, and one door to all the rest.
import { newsLine, whatsNew } from './whatsnew.js';
import { due, askedToday } from './again.js';
import { lessonById } from './learn.js';
import { fixIt } from './ownles.js';
import { $, esc, icon, clicks, toast, calm } from './ui.js';
import { state, save, streak, getGame, coachNotes, fetchGame, day } from './store.js';
import { stage, growth, known, STAGES } from './cast.js';
import { fresh, live as net, busy } from './chesscom.js';
import { netTap } from './net.js';
import { profile, YOU } from './you.js';
import { forYou, videoCard } from './gotham.js';
import { nextStep, where, landNow, start } from './road.js';
import { big, gamePick, funPick, another } from './guide.js';
import { side } from './lands.js';
import { musicOn, musicSwitch } from './music.js';
import { FRIENDS, SITE } from './build.js';
import { whoAreYou } from './account.js';
import { waits } from './resume.js';
import { PIC } from './basepics.js';
import { nextLevel, worldOf } from './pzdata.js';
import { daysOn } from './days.js';
import { yearCard, countIn } from './year.js';

/** a smaller one. the last one can be changed for another */
const small = (p, i) => `<div class="pkw"><button class="pkd" style="--c:${p.col}" data-do="pk" data-x="${i}">${p.img ? `<img src="${p.img}" alt="">` : p.pic ? `<img class="cv" src="img/fun/${p.pic}.webp" alt="">` : ''}<span class="pki">${icon(p.ic)}</span><b>${esc(p.t)}</b><small>${esc(p.k || p.s)}</small></button>${p.turn ? `<button class="pkr" data-do="turn" aria-label="Something else">${icon('refresh-cw')}</button>` : ''}</div>`;

/** the black and white looks have no meadow behind the house */
const dim = () => /^gry/.test(state.set.look || '');
export function home(host, o, nav) {
  let alive = true, line = '', gfy = '', ready = false; const site = () => (SITE && globalThis.honseSite ? globalThis.honseSite.can() : ''), wt = waits().filter(x => x.game || Date.now() - x.t < 18 * 36e5)[0], fr = fresh()[0], s = streak(), g = stage(), { nx, pc } = growth();
  host.innerHTML = `<div class="page home h2o${FRIENDS ? ' fr' : ''}"><section class="hsc"><div class="hbk"></div><button class="hbig" data-do="me" aria-label="Honse, that is you"><img src="img/hero/${dim() ? 'g-' : ''}${g ? `cool${g}` : 'cool'}.webp" alt=""></button>
      <div class="hwho"><h1${STAGES[g].name.length > 12 ? ' class="lg"' : ''}>${esc(STAGES[g].name)}</h1><p>${known() ? `Level ${state.elo}` : 'New here'}</p>${nx ? `<span class="gb"><i style="width:${pc}%"></i></span><small>${known() ? `Grows at level ${nx.at}` : 'Level: not known yet'}</small>` : '<small class="lg">Nobody laughs at his name any more</small>'}</div>
      <div class="hop">${s ? `<span class="stk" title="Days in a row">${icon('flame')}${s === 1 ? 'Day one!' : `${s} days`}</span>` : ''}<button class="gear mus" data-do="mus" aria-label="${musicOn() ? 'Music off' : 'Music on'}">${icon(musicOn() ? 'music' : 'music-off')}</button><button class="gear" data-do="set" aria-label="Settings">${icon('settings')}</button></div><div class="cont"></div></section>
    <div class="nline"></div><div class="hpk"></div><div class="nws">${newsLine()}</div><div class="dr2"><button class="lstg" data-do="go" data-x="fun">${icon('gamepad-2')}<span><b>All games</b><small>And what each one is good for</small></span>${icon('chevron-right')}</button><button class="lstg" data-do="go" data-x="games">${icon('chart-no-axes-column-increasing')}<span><b>My games</b><small>Go through every match with Miku</small></span>${icon('chevron-right')}</button></div>
    <div class="yrs">${yearCard(state.yrn || 0)}</div>${coachNotes && coachNotes.text ? `<section class="cnote"><img src="img/cast/miku_happy.webp" alt=""><div><h2>${esc(coachNotes.title || 'New from Miku')}</h2><p>${esc(coachNotes.text)}</p></div></section>` : ''}<section class="sec"><h2 class="hrow">GothamChess for you<button class="lnk" data-do="go" data-x="gotham">All${icon('chevron-right')}</button></h2><div class="yts gfy">${gfy = forYou(4).map(v => videoCard(v)).join('')}</div></section></div>`;
  /** a lesson from some days ago wants to be asked again. once a day, and only until somebody turns the card */
  const again1 = () => { const id = state.set.rvw === 0 || askedToday() || (state.pick && state.pick.d === day() && state.pick.i) ? null : due()[0], l = id && lessonById(id); return l ? { t: 'Do you still know it?', s: `${l.t}${/[.!?]$/.test(l.t) ? '' : '.'} A short fight`, k: `${l.t}${/[.!?]$/.test(l.t) ? '' : '.'} A short fight`, ic: 'brain', col: '#ffc94d', min: 2, f: () => nav('lesson', { id, back: 1 }) } : null; };
  const was = {}, put = (k, h) => { if (was[k] !== h) { was[k] = h; $(k, host).innerHTML = h; } }; let now = []; const bar = () => {
    const first = !state.check && !state.games.length, st = first ? null : nextStep(), L = [];
    if (wt) L.push({ at: wt.t, k: 'Go on where you stopped', ki: 'play', ic: wt.i.ic, col: wt.i.col, t: wt.i.t, s: wt.game ? 'It is still waiting for your move' : wt.i.s, f: () => wt.go(nav) }); if (fr) L.push({ at: fr.at, k: 'Just played', ki: 'radar', ic: 'graduation-cap', col: '#ff8ac0', t: 'Your new chess.com game', s: 'Miku made a short lesson out of it', min: 4, f: after }); L.sort((a, b) => b.at - a.at);
    if (first) L.push({ k: 'Start here', ki: 'flag', ic: 'dumbbell', col: '#5fb7e8', t: 'Show Miku what you can do', s: 'Twelve puzzles, so she knows where to start', min: 5, f: () => nav('puzzle', { mode: 'check' }) }); else L.push(st ? { k: 'Next on your Path', ki: 'map', of: `${st.at.i + 1} of ${where().all}`, ic: st.ic, col: st.k === 'gate' ? '#ffc94d' : st.col, t: st.t, s: ready ? st.y : '\u00a0', min: st.min, f: () => start(st, nav) } : { k: 'Your Path', ki: 'map', ic: 'trophy', col: 'var(--gold)', t: 'You walked the whole Path!', s: 'Play a game just for fun?', f: () => nav('play') });
    const game = st && !['gate', 'prac'].includes(st.k) || first; if (game) L.push(gamePick(nav)); const lv = nextLevel(), W0 = worldOf(lv), pz = { t: `Puzzle level ${lv}`, s: W0.t, ic: 'puzzle', col: '#8fca57', min: 3, f: () => nav('puzzle', { mode: 'lvl', lvl: lv }) }, fun = first ? { t: 'The pieces', s: 'How everybody moves. Start here if you are new', ic: 'graduation-cap', col: '#5fb7e8', min: 4, f: () => nav('learn', { at: 'basics' }) } : again1() || funPick(nav); if (!game) L.push(pz); now = [L[0], L[1], L.length > 3 ? L[2] : { ...fun, turn: !first }];
    put('.hbk', dim() ? PIC.hall : side(first ? 0 : where().c)); put('.cont', big(now[0])); put('.hpk', small(now[1], 1) + small(now[2], 2));
    const W = { noname: ['Do you play on chess.com?', 'Tell Miku your name there, and she looks at your matches.', 'Connect'], available: ['Get your chess.com games by themselves', 'Put Honse on this laptop, and Miku looks at every match right after it.', 'Set up'], ask: ['Get your chess.com games by themselves', 'Your laptop asks for permission once. Then it runs in the background.', 'Switch on'] , move: ['Played Honse before?', 'Bring your level and your games over from the other one.', 'Bring my progress'], install: [matchMedia('(pointer:fine)').matches ? 'Install Honse on this computer' : 'Put Honse on your home screen', 'Then he opens like any other app.', site() === 'ask' ? 'Install' : 'Show me how'] }[(line = site() && !state.set.noinst ? 'install' : SITE && first && !state.set.nomv ? 'move' : FRIENDS && first ? '' : net.state)]; const own = line === 'install' || line === 'move'; $('.nline', host).classList.toggle('in', own && !busy); const nl = $('.nline', host), html = busy ? `<span class="spin"></span><span><b>Miku looks at your new chess.com game</b></span>` : W && (own || !state.set.nonet) ? `${own ? '<img class="icn" src="icon/icon-192.png" alt="">' : icon(FRIENDS ? 'radar' : 'monitor-down')}<span><b>${W[0]}</b><small>${W[1]}</small></span><button class="b s p" data-do="net">${W[2]}</button><button class="xx" data-do="nonet" aria-label="Not now">${icon('x')}</button>` : ''; if (was.nl !== html) { was.nl = html; const h = nl.offsetHeight, past = host.scrollTop > nl.offsetTop + h; nl.innerHTML = html; if (past && !CSS.supports('overflow-anchor', 'auto')) host.scrollTop += nl.offsetHeight - h; } // Safari does not hold the page still by itself
  }, after = async () => { const G = await fetchGame(fr.id); if (G) nav(...fixIt(G)); else toast('That game is not on this device yet. Try again in a moment.'); };
  clicks(host, { net: (_, b) => (line === 'install' ? globalThis.honseSite.install() : line === 'move' ? whoAreYou(() => nav('home')) : netTap(b, nav)), nonet: () => { state.set[{ install: 'noinst', move: 'nomv' }[line] || 'nonet'] = 1; save(); bar(); }, pk: x => { const p = now[+x]; if (p.turn) another(); p.f(); }, turn: (_, b) => { another(); bar(); const c = $('.pkw:last-child', host); if (c && !calm()) c.animate([{ transform: 'rotateY(80deg)', opacity: .3 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1)' }); }, go: x => nav(x), wnew: () => { whatsNew(nav); $('.nws', host).innerHTML = ''; }, me: () => nav('me'), set: () => nav('settings'), mus: (_, b) => { musicSwitch(!musicOn()); b.innerHTML = icon(musicOn() ? 'music' : 'music-off'); b.setAttribute('aria-label', musicOn() ? 'Music off' : 'Music on'); } });
  // the land and the next step are there at once when they are known. only the very first time she has to look at the games first
  if ((!state.check && !state.games.length) || (state.road && state.road.ch && state.road.ch.length)) bar(); else { put('.hbk', dim() ? PIC.hall : side(landNow())); put('.cont', '<div class="contb nxt wtg"></div>'); put('.hpk', '<div class="pkw"><div class="pkd wtg"></div></div>'.repeat(2)); }
  profile(getGame).then(({ ins, base }) => { if (!alive) return; ready = true; bar(); const yn = countIn(base); if (yn !== state.yrn) { state.yrn = yn; save(); const q = $('.yrs', host), t = yearCard(yn); if (q && q.innerHTML !== t) q.innerHTML = t; } if (ins) { const g = $('.gfy', host), n = forYou(4).map(v => videoCard(v)).join(''); if (g && n !== gfy) { gfy = n; g.innerHTML = n; } } });
  daysOn(host); const onNet = () => alive && now.length && bar(); addEventListener('cc', onNet); return { destroy() { alive = false; removeEventListener('cc', onNet); } };
}
