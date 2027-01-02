// Everything you see about chess.com: the status card and the "get my games" sheet.
import { $, esc, icon, sheet, toast, plural } from './ui.js';
import { live as net, busy, allow, check, parse, take, pgnLink, fresh, me, named, QUIET } from './chesscom.js';
import { FRIENDS, SITE } from './build.js';
import { state } from './store.js';

const hm = t => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
/** a card that says what is going on. '' where the page can do nothing about it (phone, browser) */
export function netCard(always = false) {
  const c = (i, t, s, b = '') => `<div class="net">${i}<div class="t"><b>${t}</b><small>${s}</small></div>${b}</div>`, B = (t, p = 'p') => `<button class="b s ${p}" data-do="net">${t}</button>`;
  if (busy) return c('<span class="spin"></span>', 'Miku looks at your new chess.com game', `<span class="prog"><i style="width:${Math.max(4, Math.round(100 * busy.i / Math.max(1, busy.n)))}%"></i></span>`);
  switch (net.state) {
    case 'noname': return c(icon('radar'), 'Do you play on chess.com?', 'Tell Miku your name there, and your finished matches get looked at.', B('Connect'));
    case 'file': return c(icon('radar'), `You are ${esc(me())} on chess.com`, 'After a match, get your games here, and Miku goes through them with you.', B('Get my games'));
    case 'available': return c(icon('monitor-down'), 'Put Honse on this laptop', 'As its own app it can watch for finished chess.com matches and call you right after.', B('Install'));
    case 'installed': return c(icon('monitor-check'), 'Honse is installed on this laptop', net.hand ? `${/Mac/.test(navigator.userAgent) ? 'Open it like any other app: press Command and the space bar, type <b>Honse</b>, press Enter.' : 'Open it like any other app: press the Windows key, type <b>Honse</b>, press Enter.'} Leave it open while you play on chess.com, and it calls you after the match.` : 'Open the app and leave it open while you play on chess.com. It calls you after the match.', net.hand ? '' : B('Open the app'));
    case 'ask': return c(icon('radar'), 'Watch chess.com for finished matches', 'Your laptop asks for permission first, and it sounds scary: "run programs". It runs exactly one small program (curl) to read your public list of finished games.', B('Switch it on'));
    case 'denied': return c(icon('radar'), 'Watching chess.com is switched off', 'You said no to the permission. That is fine, you can change it here.', B('Change', ''));
    case 'on': return net.err ? c(icon('radar'), 'chess.com does not answer right now', SITE ? 'It tries again by itself. You can also get your games as a file.' : `It tries again every minute. (${esc(net.err)})`, B('Try now', '')) : c('<span class="dotx"></span>', SITE ? `Watching ${esc(me())} on chess.com` : 'Watching chess.com', `${net.at ? `Last look ${hm(net.at)}. ` : ''}${SITE ? 'Play your match, then open Honse.' : 'Play your match. You get a call when it is over.'}`, B('Look now', ''));
    default: return always ? c(icon('radar'), 'chess.com', 'Open this page in the Claude app on your laptop to install Honse there. Then finished matches show up by themselves, here too. Without it: My games, "Get my chess.com games".') : '';
  }
}
/** friends: who are you over there? */
export function askName(then, file) {
  const d = sheet(`<h2 class="h">Your name on chess.com</h2><p class="sub">Miku only reads your finished games. They are public, no password needed.</p><form class="ccn"><input type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="30" placeholder="Your name there" aria-label="Your name on chess.com" value="${esc(me())}"><button class="b p">That's me</button></form><p class="note" role="status"></p><button class="b s" id="asf" hidden>${icon('download')}Get them as a file</button>`), f = $('form', d.root), out = $('.note', d.root), b = $('button', f), F = $('#asf', d.root);
  F.onclick = async () => { if (await named($('input', f).value, true)) return; d.close(); file(); };
  f.onsubmit = async e => { e.preventDefault(); b.disabled = true; out.textContent = 'One moment…'; const w = await named($('input', f).value); b.disabled = false; F.hidden = !(file && w === QUIET); if (w) { out.textContent = w; return; } d.close(); toast(SITE ? 'Miku looks at your last matches now' : 'Got it!'); if (then) then(); }; setTimeout(() => $('input', f).focus(), 250);
}
export async function netTap(b, nav, paste) { if (net.state === 'noname') return askName(SITE ? null : () => getGames(nav, paste), () => getGames(nav, paste)); if (net.state === 'file') return getGames(nav, paste); if (net.state === 'on') { b.disabled = true; await check(); if (SITE && net.err) { b.disabled = false; return getGames(nav, paste); } if (!fresh().length && !net.err) toast('Nothing new since the last look'); b.disabled = false; return; } b.disabled = true; const r = await allow(); b.disabled = false; if (r === 'opened') toast('Honse is open in its own window'); if (r === 'hand') toast('I can\'t open it from here. Look at the card, it tells you how.'); if (r === 'failed') toast(net.err || 'That did not work'); }

/** phone and browser: one file with all finished games of the month */
export function getGames(nav, paste = () => nav('games')) {
  if (FRIENDS && !me()) return askName(() => (SITE ? nav('games') : getGames(nav, paste)));
  const d = sheet(`<h2 class="h">Get my chess.com games</h2><p class="sub">Three taps. Only finished games are in that file.</p><div class="steps"><div><span>chess.com gives you one small file with this month's games.<br><a class="b s p" href="${pgnLink()}" target="_blank" rel="noopener">${icon('download')}Download the file</a></span></div><div><span>Come back here and pick it. It is in your downloads.<br><label class="b s" tabindex="0">${icon('upload')}Pick the file<input type="file" id="pgnf" hidden></label></span></div></div><p class="note" id="gg" role="status"></p><button class="b g s" id="pst">${icon('copy')}Or paste a single game</button>${FRIENDS ? '' : `<p class="note">${icon('info')} When Honse runs on your laptop, new games arrive here without any of this.</p>`}`), out = $('#gg', d.root);
  $('#pst', d.root).onclick = () => { d.close(); paste(); };
  $('#pgnf', d.root).onchange = async e => {
    const f = e.target.files[0]; if (!f) return; let L; try { L = parse(await f.text()); } catch (x) { L = []; } if (!L.length) { out.textContent = 'I can\'t find any of your finished games in that file.'; return; } out.textContent = `${plural(L.length, 'game')} in there. Looking for new ones…`;
    const G = await take(L, { onStep: b => { out.textContent = `Miku looks at your new game${b.of > 1 ? `s (${b.k} of ${b.of})` : ''}… ${Math.round(100 * b.i / Math.max(1, b.n))}%`; } }); if (!d.root.isConnected) return; if (!G.length) { const n = Math.max(...L.map(g => g.end)); out.textContent = `Nothing new. The last game in the file ended on ${new Date(n * 1000).toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}, and I know that one.`; return; } d.close(); nav('puzzle', { mode: 'after', game: G[G.length - 1] });
  };
}
