// Home: Honse on his stage, in the land he has reached. One big button with what comes next, doors to everything else, and GothamChess.
import { $, esc, icon, clicks, toast } from './ui.js';
import { state, save, streak, getGame, coachNotes, fetchGame } from './store.js';
import { stage, growth, known, STAGES } from './cast.js';
import { fresh, live as net, busy } from './chesscom.js';
import { netTap } from './net.js';
import { profile, YOU } from './you.js';
import { forYou, videoCard } from './gotham.js';
import { nextStep, where, landNow } from './road.js';
import { side } from './lands.js';
import { musicOn, musicSwitch } from './music.js';
import { FRIENDS, SITE } from './build.js';
import { whoAreYou } from './account.js';
import { waits } from './resume.js';
import { covers } from './fun.js';
import { PIC } from './basepics.js';
import { daysOn } from './days.js';
import { yearCard, countIn } from './year.js';

const DOORS = [['play', 'swords', 'Play', '#ffc94d'], ['learn', 'graduation-cap', 'Learn', '#5fb7e8'], ['puzzles', 'puzzle', 'Puzzles', '#8fca57'], ['mistakes', 'rotate-ccw', 'My mistakes', '#ff8ac0'], ['gotham', 'play', 'GothamChess', '#f0ead9'], ['openings', 'book-open', 'Openings', '#ff9d6b']];

/** the black and white looks have no meadow behind the house */
const dim = () => /^gry/.test(state.set.look || '');
export function home(host, o, nav) {
  let alive = true, line = '', gfy = ''; const site = () => (SITE && globalThis.honseSite ? globalThis.honseSite.can() : ''), wt = waits().filter(x => x.game || Date.now() - x.t < 18 * 36e5)[0], fr = fresh()[0], s = streak(), g = stage(), { nx, pc } = growth();
  host.innerHTML = `<div class="page home h2o${FRIENDS ? ' fr' : ''}"><section class="hsc"><div class="hbk"></div><button class="hbig" data-do="me" aria-label="Honse, that is you"><img src="img/hero/${dim() ? 'g-' : ''}${g ? `cool${g}` : 'cool'}.webp" alt=""></button>
      <div class="hwho"><h1>${esc(STAGES[g].name)}</h1><p>${known() ? `Level ${state.elo}` : 'New here'}</p>${nx ? `<span class="gb"><i style="width:${pc}%"></i></span><small>${known() ? `Grows at level ${nx.at}` : 'Level: not known yet'}</small>` : '<small>Nobody laughs at his name any more</small>'}</div>
      <div class="hop">${s ? `<span class="stk" title="Days in a row">${icon('flame')}${s === 1 ? 'Day one!' : `${s} days`}</span>` : ''}<button class="gear mus" data-do="mus" aria-label="${musicOn() ? 'Music off' : 'Music on'}">${icon(musicOn() ? 'music' : 'music-off')}</button><button class="gear" data-do="set" aria-label="Settings">${icon('settings')}</button></div><div class="cont"></div></section>
    <div class="nline"></div><div class="six" role="navigation" aria-label="Where to?">${DOORS.map(([v, i, t, c]) => `<button style="--c:${c}" data-do="go" data-x="${v}">${icon(i)}<b>${t}</b></button>`).join('')}</div>
    <div class="yrs">${yearCard(state.yrn || 0)}</div><button class="lstg" data-do="go" data-x="games">${icon('chart-no-axes-column-increasing')}<span><b>My games</b><small>Go through every match with Miku</small></span>${icon('chevron-right')}</button>
    <section class="sec"><h2 class="hrow">Something different<button class="lnk" data-do="go" data-x="fun">All games${icon('chevron-right')}</button></h2>${covers()}</section>${coachNotes && coachNotes.text ? `<section class="cnote"><img src="img/cast/miku_happy.webp" alt=""><div><h2>${esc(coachNotes.title || 'New from Miku')}</h2><p>${esc(coachNotes.text)}</p></div></section>` : ''}<section class="sec"><h2>GothamChess for you</h2><div class="yts gfy">${gfy = forYou(4).map(v => videoCard(v)).join('')}</div></section></div>`;
  const was = {}, put = (k, h) => { if (was[k] !== h) { was[k] = h; $(k, host).innerHTML = h; } }; let now = null; const bar = () => {
    const first = !state.check && !state.games.length, st = first ? null : nextStep();
    now = wt && !(fr && fr.at > wt.t) ? { ic: wt.i.ic, col: wt.i.col, t: wt.game ? wt.i.t.replace(/^Your game/, 'Go on') : wt.i.t, s: wt.game ? 'Your game is still waiting for you' : `Go on where you stopped. ${wt.i.s}`, f: () => wt.go(nav) } : fr ? { ic: 'rotate-ccw', col: '#ff8ac0', t: 'Your new chess.com game', s: 'See what you missed, and do it better', f: after } : first ? { ic: 'dumbbell', col: '#5fb7e8', t: 'Show Miku what you can do', s: 'Twelve puzzles, so she knows where to start', f: () => nav('puzzle', { mode: 'check' }) } : st ? { ic: st.ic, col: st.k === 'gate' ? '#ffc94d' : st.col, t: st.t, s: 'Next on your Path', f: () => nav('path') } : { ic: 'trophy', col: 'var(--gold)', t: 'You walked the whole Path!', s: 'Play a game just for fun?', f: () => nav('play') };
    put('.hbk', dim() ? PIC.hall : side(first ? 0 : where().c)); put('.cont', `<button class="contb big" style="--c:${now.col}" data-do="now"><span class="sy">${icon(now.ic)}</span><span><b>${esc(now.t)}</b><small>${esc(now.s)}</small></span><i class="b big">${icon('play')}Go</i></button>`);
    const due = $('[data-x="openings"]', host); if (due) due.classList.toggle('new', Object.values(state.book).some(b => b.due <= Date.now()));
    const W = { noname: ['Do you play on chess.com?', 'Tell Miku your name there, and she looks at your matches.', 'Connect'], available: ['Get your chess.com games by themselves', 'Put Honse on this laptop, and Miku looks at every match right after it.', 'Set up'], ask: ['Get your chess.com games by themselves', 'Your laptop asks for permission once. Then it runs in the background.', 'Switch on'] , move: ['Played Honse before?', 'Bring your level and your games over from the other one.', 'Bring my progress'], install: [matchMedia('(pointer:fine)').matches ? 'Install Honse on this computer' : 'Put Honse on your home screen', 'Then he opens like any other app.', site() === 'ask' ? 'Install' : 'Show me how'] }[(line = site() && !state.set.noinst ? 'install' : SITE && first && !state.set.nomv ? 'move' : FRIENDS && first ? '' : net.state)]; const own = line === 'install' || line === 'move'; $('.nline', host).classList.toggle('in', own && !busy); const nl = $('.nline', host), html = busy ? `<span class="spin"></span><span><b>Miku looks at your new chess.com game</b></span>` : W && (own || !state.set.nonet) ? `${own ? '<img class="icn" src="icon/icon-192.png" alt="">' : icon(FRIENDS ? 'radar' : 'monitor-down')}<span><b>${W[0]}</b><small>${W[1]}</small></span><button class="b s p" data-do="net">${W[2]}</button><button class="xx" data-do="nonet" aria-label="Not now">${icon('x')}</button>` : ''; if (was.nl !== html) { was.nl = html; const h = nl.offsetHeight, past = host.scrollTop > nl.offsetTop + h; nl.innerHTML = html; if (past && !CSS.supports('overflow-anchor', 'auto')) host.scrollTop += nl.offsetHeight - h; } // Safari does not hold the page still by itself
  }, after = async () => { const G = await fetchGame(fr.id); if (G) nav('puzzle', { mode: 'after', game: G }); else toast('That game is not on this device yet. Try again in a moment.'); };
  clicks(host, { net: (_, b) => (line === 'install' ? globalThis.honseSite.install() : line === 'move' ? whoAreYou(() => nav('home')) : netTap(b, nav)), nonet: () => { state.set[{ install: 'noinst', move: 'nomv' }[line] || 'nonet'] = 1; save(); bar(); }, now: () => now.f(), go: x => nav(x), me: () => nav('me'), set: () => nav('settings'), mus: (_, b) => { musicSwitch(!musicOn()); b.innerHTML = icon(musicOn() ? 'music' : 'music-off'); b.setAttribute('aria-label', musicOn() ? 'Music off' : 'Music on'); } });
  // the land and the next step are there at once when they are known. only the very first time she has to look at the games first
  if ((!state.check && !state.games.length) || (state.road && state.road.ch && state.road.ch.length)) bar(); else { put('.hbk', dim() ? PIC.hall : side(landNow())); put('.cont', '<div class="contb big wtg"></div>'); }
  profile(getGame).then(({ ins, base }) => { if (!alive) return; bar(); const yn = countIn(base); if (yn !== state.yrn) { state.yrn = yn; save(); const q = $('.yrs', host), t = yearCard(yn); if (q && q.innerHTML !== t) q.innerHTML = t; } if (ins) { const g = $('.gfy', host), n = forYou(4).map(v => videoCard(v)).join(''); if (g && n !== gfy) { gfy = n; g.innerHTML = n; } } });
  daysOn(host); const onNet = () => alive && now && bar(); addEventListener('cc', onNet); return { destroy() { alive = false; removeEventListener('cc', onNet); } };
}
