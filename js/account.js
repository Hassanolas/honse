// Logging in, so phone and laptop have the same Honse. It only shows where an online storage exists (cloudcfg.js).
import { $, esc, icon, sheet, toast, seg, segs, segVal } from './ui.js';
import { can, user, now, join, leave, erase } from './cloud.js';
import { link, unlink, syncNow, kept, bringBack } from './store.js';
import { moveSheet } from './move.js';

const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };
/** the card in the settings */
export function accountCard() {
  if (!can()) return ''; const u = user(); if (!u) return `<div class="net">${icon('users')}<div class="t"><b>Same Honse on every device</b><small>A name and a password. Then your phone and laptop always match.</small></div><button class="b s p" data-do="acc">Log in</button></div>`;
  const s = now.state === 'busy' ? 'Saving…' : now.state === 'ok' ? `Saved online ${ago(now.at)}` : now.state === 'err' || now.state === 'out' ? esc(now.err) : 'Connecting…';
  return `<div class="net"><span class="dotx${now.state === 'err' || now.state === 'out' ? ' bad' : ''}"></span><div class="t"><b>${esc(u.name)}</b><small>${s}</small></div><button class="b s" data-do="${now.state === 'out' ? 'acc' : 'accs'}">${now.state === 'out' ? 'Log in' : 'Sync now'}</button></div><div class="row wrap"><button class="b s" data-do="acco">${icon('log-out')}Log out</button><button class="b s" data-do="accb" hidden>${icon('rotate-ccw')}Back to before the sync</button><button class="b s" data-do="accd">${icon('trash-2')}Delete my online data</button></div>`;
}
/** name and password. then(): what comes after it worked */
export function logIn(then, first = 'new') {
  const d = sheet(`<h2 class="h">Same Honse everywhere</h2><p class="sub">Then your phone and laptop always have the same level, games and Path.</p>${seg('lgm', [['new', 'I\'m new'], ['in', 'I have a login']], first)}<form class="lgf"><label>Your name<input type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="16"></label><label>Password<span class="pwd"><input type="password" name="password" maxlength="60"><button type="button" class="eye" aria-label="Show the password">${icon('eye')}</button></span></label><p class="note bad" role="alert"></p><button class="b p big wide">Go</button></form><p class="note tip"></p>`);
  const f = $('form', d.root), [n, p] = [$('[name=username]', f), $('[name=password]', f)], out = $('.note.bad', f), b = $('.b.big', f), tip = $('.tip', d.root); let isNew = first === 'new';
  const mode = v => { isNew = v === 'new'; p.autocomplete = isNew ? 'new-password' : 'current-password'; b.textContent = isNew ? 'Make my login' : 'Log in'; tip.innerHTML = isNew ? `${icon('info')} No email needed. That also means nobody can reset it, so remember your password. Your progress is then stored online at Google, and only you can open it.` : `${icon('info')} What you played on this device is kept. Both get put together.`; out.textContent = ''; };
  segs(d.root, (id, v) => mode(v)); mode(first); $('.eye', f).onclick = () => { p.type = p.type === 'password' ? 'text' : 'password'; $('.eye', f).innerHTML = icon(p.type === 'password' ? 'eye' : 'eye-off'); };
  f.onsubmit = async e => { e.preventDefault(); b.disabled = true; const t = b.textContent; b.textContent = 'One moment…'; out.textContent = ''; const w = await join(n.value, p.value, isNew); if (w) { b.disabled = false; b.textContent = t; out.textContent = w; if (/Then log in/.test(w)) { const x = $('[data-x="in"]', d.root); if (x) x.click(); out.textContent = w; } return; } b.textContent = 'Getting your Honse…'; const ok = await link(); d.close(); toast(ok ? (isNew ? `Hi hi, ${user().name}! Now log in on your other device.` : `Welcome back, ${user().name}!`) : 'You are logged in. The rest follows when the internet is back.'); if (then) then(); };
  setTimeout(() => n.focus(), 260);
}
/** a new person on this device: log in, or bring the progress as a text */
export function whoAreYou(then) {
  if (!can()) return moveSheet(then); const d = sheet(`<h2 class="h">Played Honse before?</h2><p class="sub">Then bring your level, your games and the Path over.</p><div class="pick2"><button class="b p big wide" data-w="in">${icon('users')}I have a login</button><button class="b big wide" data-w="tx">${icon('copy')}I copied it as a text</button></div>`);
  d.root.addEventListener('click', e => { const x = e.target.closest('[data-w]'); if (!x) return; d.close(); if (x.dataset.w === 'in') logIn(then, 'in'); else moveSheet(then); });
}
export const actions = (again, nav) => ({
  acc: () => logIn(() => nav('home'), user() ? 'in' : 'new'), accs: async (_, b) => { b.disabled = true; const ok = await syncNow(); toast(ok ? 'Everything is the same everywhere' : now.err || 'That did not work'); again(); },
  acco: () => { const d = sheet('<h2 class="h">Log out?</h2><p class="sub">Your progress stays on this device and online. They just stop talking to each other.</p><div class="row"><button class="b p">Log out</button><button class="b" data-close>Stay</button></div>'); $('.b.p', d.root).onclick = () => { unlink(); leave(); d.close(); again(); }; $('[data-close]', d.root).onclick = () => d.close(); },
  accb: () => { const d = sheet('<h2 class="h">Back to before the sync?</h2><p class="sub">This device gets the progress back that it had before you logged in for the first time. You are logged out then.</p><div class="row"><button class="b p">Yes, bring it back</button><button class="b" data-close>No</button></div>'); $('.b.p', d.root).onclick = async () => { unlink(); leave(); const ok = await bringBack(); d.close(); toast(ok ? 'It is all back' : 'There is no copy on this device'); nav('home'); }; $('[data-close]', d.root).onclick = () => d.close(); },
  accd: () => { const d = sheet('<h2 class="h">Delete your online data?</h2><p class="sub">Your login and everything stored online is gone for good. The progress on this device stays.</p><form class="lgf"><label>Your password<input type="password" autocomplete="current-password"></label><p class="note bad" role="alert"></p><button class="b wide" style="background:#d3271d;color:#fff">Delete it</button></form>'), f = $('form', d.root); f.onsubmit = async e => { e.preventDefault(); const b = $('button', f); b.disabled = true; const w = await erase($('input', f).value); b.disabled = false; if (w) { $('.note', f).textContent = w; return; } unlink(); d.close(); toast('Deleted. This device keeps playing.'); again(); }; },
});
/** the button for the copy only shows when there is one */
export const showKept = root => kept().then(y => { const b = $('[data-do=accb]', root); if (b) b.hidden = !y; });
