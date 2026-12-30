// Takes the progress from one Honse to another: as a text that is copied here and pasted there. Nothing is sent anywhere.
import { $, icon, sheet, toast } from './ui.js';
import { state, getGame, takeOver } from './store.js';
import { FRIENDS } from './build.js';
import { you, YOU } from './you.js';
import { me, setup } from './chesscom.js';

const zip = async (t, S) => new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(S)).arrayBuffer());
const to64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); }, from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

/** everything the player has, as one line of text */
export async function pack() {
  await you(); const s = JSON.parse(JSON.stringify(state)), G = state.games.slice(-15).map(g => getGame(g.id)).filter(Boolean); delete s.pulled;
  if (!FRIENDS) { // the chess.com games that came with the page itself
    s.from0 = 1; s.cc = { ...(s.cc || {}), name: me(), cal: 1 }; const have = new Set(G.map(g => g.date)); for (const g of ((YOU && YOU.games) || []).slice(-12)) if (!have.has(g.date)) { const x = { ...g, id: 'cc' + g.date, at: g.date * 1000, bot: 'chesscom', name: 'chess.com' }; G.push(x); if (!s.games.some(y => y.id === x.id)) s.games.push({ id: x.id, at: x.at, bot: x.bot, me: x.me, res: x.res, why: x.why, acc: x.acc ? Math.round(x.acc[x.me] || 0) : null, op: x.opening ? x.opening[1] : null, n: x.steps.length, name: x.name, opp: x.opp }); } s.games.sort((a, b) => a.at - b.at); s.cc.done = { ...(s.cc.done || {}), ...Object.fromEntries(s.games.filter(g => g.bot === 'chesscom').map(g => [g.id, 1])) }; s.cc.last = Math.max(s.cc.last || 0, ...G.map(g => g.date || 0));
  }
  const t = JSON.stringify({ s, G }); return typeof CompressionStream === 'undefined' ? 'HONSE0' + to64(new TextEncoder().encode(t)) : 'HONSE1' + to64(await zip(t, new CompressionStream('deflate-raw')));
}
/** the other way round. gives back '' or what is wrong */
export async function unpack(text) {
  const t = String(text).replace(/\s+/g, ''), m = t.match(/^HONSE([01])([A-Za-z0-9+/=]+)$/); if (!m) return 'That is not a Honse text. Copy the whole line and try again.';
  try { const u = from64(m[2]), d = JSON.parse(new TextDecoder().decode(m[1] === '1' ? await zip(u, new DecompressionStream('deflate-raw')) : u)); if (!d.s || !Array.isArray(d.G)) throw new Error('empty'); takeOver(d.s, d.G); await setup(); return ''; } catch (e) { return 'Something is missing in that text. Copy it once more, all of it.'; }
}
export function moveSheet(then) {
  const d = sheet(`<h2 class="h">Move my progress</h2><p class="sub">From one Honse to another: your level, the Path, your games and your best moves.</p>
    <div class="steps"><div><span><b>In the old Honse</b><br>Copy your progress. It is one long text.<br><button class="b s p" data-do="cp" disabled>${icon('copy')}Copy my progress</button></span></div><div><span><b>In the new Honse</b><br>Come to this same place and paste it here.<br><textarea rows="3" spellcheck="false" autocomplete="off" aria-label="The text from the other Honse" placeholder="HONSE1…"></textarea><button class="b s" data-do="in">${icon('download')}Bring it here</button></span></div></div><p class="note" role="status"></p>`), out = $('.note', d.root), cp = $('[data-do=cp]', d.root), box = $('textarea', d.root); let code = '';
  pack().then(c => { code = c; cp.disabled = false; }).catch(() => { out.textContent = 'Copying does not work in this browser.'; });
  cp.onclick = () => navigator.clipboard.writeText(code).then(() => { out.textContent = 'Copied! Now open the new Honse, go to Settings, Move my progress, and paste it there.'; }).catch(() => { box.value = code; box.focus(); box.select(); out.textContent = 'Copy the marked text by hand, please.'; });
  $('[data-do=in]', d.root).onclick = async e => { e.target.disabled = true; out.textContent = 'One moment…'; const w = await unpack(box.value); e.target.disabled = false; if (w) { out.textContent = w; return; } d.close(); toast('Everything is here now!'); if (then) then(); };
}
