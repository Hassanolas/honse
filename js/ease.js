// Small comforts for the whole app: the screen stays awake, keys for the laptop, only the board, a look at a move in the list, kept puzzles and matches, notes, and a match as text.
import { musicSwitch } from './music.js';
import { $, $$, el, esc, icon, sheet, toast, copy } from './ui.js';
import { state, save, spot, live, day } from './store.js';
import { Stage } from './stage.js';
import { mini } from './board.js';
import { play as snd } from './sound.js';

const wide = () => innerWidth > 860, fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches, view9 = () => (globalThis.rookie || {}).view, LONG = ['game', 'puzzle', 'lesson', 'opening', 'review', 'ride', 'basement', 'solo', 'free', 'pass', 'online', 'duel', 'td', 'line', 'drill', 'clock'];

// ---------- the screen doesn't go dark while somebody thinks
let lock = null, asked = false; async function awake() { const on = state.set.awk !== 0 && LONG.includes(document.body.dataset.view) && !document.hidden; if (!on) { if (lock) { const l = lock; lock = null; l.release().catch(() => {}); } return; } if (lock || asked || !navigator.wakeLock) return; asked = true; try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null; }); } catch (e) { lock = null; } asked = false; }

// ---------- nothing is gone at once: for a few seconds it can come back
/** x: something that waits (resume.js) */
export function putAway(x, back) { const old = x.key === 'game' ? live.get() : spot.get(x.key); x.drop(); $$('.und9').forEach(q => q.remove()); const t = el(`<div class="und9" role="status"><span>Put away</span><button>${icon('undo-2')}Undo</button></div>`); document.body.append(t); const off = setTimeout(() => t.remove(), 6000); $('button', t).onclick = () => { clearTimeout(off); t.remove(); if (!old) return; if (x.key === 'game') live.set(old); else spot.set(x.key, old); snd('undo'); back && back(); }; }

// ---------- kept matches, kept puzzles, notes
/** z: a packed puzzle (packZ), key: what makes it this one and no other */
export const keptPz = () => Object.values(state.keep || {}).filter(x => x && x.z).sort((a, b) => b.t - a.t), isKept = k => !!((state.keep || {})[k] || {}).z; export function keepPz(k, z) { const B = bag('keep'), on = !isKept(k); B[k] = on ? { z, t: Date.now() } : { t: Date.now() }; const L = Object.entries(B).sort((a, b) => b[1].t - a[1].t); for (const [x] of L.slice(60)) delete B[x]; save(); snd(on ? 'star' : 'tab'); toast(on ? 'Kept. You find it on the Puzzles page' : 'Not kept any more'); return on; }
const bag = k => (state[k] = state[k] || {});
export const starred = id => !!bag('star')[id], star = id => { const s = bag('star'); if (s[id]) delete s[id]; else s[id] = 1; save(); snd(s[id] ? 'star' : 'tab'); return !!s[id]; };
export const noteOf = (id, ply) => ((state.note || {})[id] || {})[ply] || '', notes = id => Object.keys((state.note || {})[id] || {}).map(Number);
export function noteSheet(id, ply, done) { const d = sheet(`<h2 class="h">Your note</h2><p class="sub">Only for you. You see it again whenever you come back to this move.</p><textarea class="nta9" maxlength="240" rows="3" placeholder="What do you want to remember?">${esc(noteOf(id, ply))}</textarea><div class="row"><button class="b p" data-ok="1">${icon('check')}Keep it</button>${noteOf(id, ply) ? `<button class="b" data-ok="0">${icon('trash-2')}Delete</button>` : ''}</div>`), T = $('textarea', d.root); setTimeout(() => T.focus(), 60); d.root.addEventListener('click', e => { const b = e.target.closest('[data-ok]'); if (!b) return; const N = bag('note'), v = b.dataset.ok === '1' ? T.value.trim() : ''; if (v) (N[id] = N[id] || {})[ply] = v; else if (N[id]) { delete N[id][ply]; if (!Object.keys(N[id]).length) delete N[id]; } save(); d.close(); snd(v ? 'star' : 'tab'); done && done(); }); }

// ---------- a match as text, the way every chess program reads it
/** P: positions, M: moves, r: 1-0, 0-1 or 1/2-1/2 */
export function asText(P, M, { white = 'White', black = 'Black', res = '*', date = '', fen = '' } = {}) { const tag = (k, v) => `[${k} "${String(v).replace(/"/g, "'")}"]`; let s = '', n = P[0].full || 1; M.forEach((m, i) => { const w = P[i].turn === 'w'; if (w || !i) s += `${n}${w ? '.' : '...'} `; s += P[i].san(m) + ' '; if (!w) n++; }); return [tag('Event', 'Honse'), tag('Date', date || '????.??.??'), tag('White', white), tag('Black', black), tag('Result', res), ...(fen ? [tag('SetUp', 1), tag('FEN', fen)] : [])].join('\n') + '\n\n' + (s + res).trim(); }
export const copyGame = (P, M, o) => copy(asText(P, M, o), 'Copied. You can paste it into any chess program');

// ---------- where the time went. L: [{ply, s: seconds, n: which move}]
export function timeSheet(L, go) { const mx = Math.max(1, ...L.map(x => x.s)), all = L.reduce((a, x) => a + x.s, 0), top = [...L].sort((a, b) => b.s - a.s)[0], f = s => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`); const d = sheet(`<h2 class="h">Where your time went</h2><p class="sub">${f(all)} for ${L.length} moves. Your longest thought: ${f(top.s)}.</p><div class="tm9" data-grab>${L.map(x => `<button data-p="${x.ply}" class="${x === top ? 'mx' : ''}${x.bad ? ' bd' : ''}" title="Move ${x.n}: ${f(x.s)}"><i style="height:${Math.max(3, 100 * x.s / mx).toFixed(0)}%"></i><small>${x.n}</small></button>`).join('')}</div><p class="note">Red is a mistake. Tap a bar to see the move.</p>`); d.root.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (b) { d.close(); go(+b.dataset.p); } }); }

// ---------- only the board
export function only(on = !document.body.classList.contains('obd9')) { if (on && !$('.stage')) return; document.body.classList.toggle('obd9', on); $$('.obx9').forEach(x => x.remove()); if (on) { const b = el(`<button class="obx9" aria-label="Show everything again" title="Show everything again (Esc)">${icon('minimize-2')}</button>`); b.onclick = () => only(false); document.body.append(b); } snd('tab'); dispatchEvent(new Event('resize')); }

// ---------- everything silent with one tap, and back to how it was
export function quiet8() { const s = state.set; if (s.q8) { Object.assign(s, s.q8); delete s.q8; } else { s.q8 = { sound: s.sound ?? true, vo: s.vo ?? 1, music: s.music ?? 1, ambi: s.ambi ?? '' }; s.sound = false; s.vo = 0; s.music = 0; } save(); dispatchEvent(new Event('look9')); musicSwitch(s.music !== 0); toast(s.q8 ? 'Everything is quiet' : 'Sound is back'); return !!s.q8; }
// ---------- keys on a laptop
const KEYS = [['← →', 'One move back or forward'], ['Space', 'Next'], ['1 to 6', 'In What if: take this way'], ['Enter', 'After a match: the first button'], ['H', 'Hint'], ['U', 'Undo'], ['R', 'Redo'], ['F', 'Turn the board around'], ['B', 'Only the board'], ['M', 'Sound on or off'], ['/', 'Find anything'], ['Q', 'Quiet, and back again'], ['Esc', 'Close, or leave'], ['?', 'This list']];
export const keySheet = () => sheet(`<h2 class="h">Keys</h2><dl class="ky9">${KEYS.map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl>`);
const press = (...S) => { for (const s of S) { const b = $$(s).find(x => !x.disabled && x.offsetParent); if (b) { b.click(); return true; } } return false; };
function key(e) {
  if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.repeat || !e.target.closest || e.target.closest('input,textarea,select,[contenteditable]')) return; const k = e.key; if (k === 'Escape' && document.body.classList.contains('obd9')) return only(false); if ($('.scrim,.scene,.intro,.evo')) return; const st = $('.stage');
  if (k === '?') return void keySheet(); if (k.toLowerCase() === 'q') return void quiet8(); if (k.toLowerCase() === 'm') { const s = state.set; s.sound = !s.sound; save(); dispatchEvent(new Event('look9')); return toast(s.sound ? 'Sound on' : 'Sound off'); } if (!st || !$('.hd', st)) return; const v = view9(); if (v && v.xpl && v.xpl.R && /^[1-6]$/.test(k)) { const r = v.xpl.R.find(x => x.n === +k); if (r) v.xpl.pick(r); return; } const b = v && (v.b || (v.st && v.st.board) || v.board);
  if (k.toLowerCase() === 'f' && b && b.turn) { b.turn(!b.flip); const q = v.st || (v.x && v.x.st); if (q && q.turned) q.turned(); else if (v.strips && v.pos && v.pos[v.i]) v.strips(v.pos[v.i]); snd('tab'); } else if (k.toLowerCase() === 'h') press('.stage [data-do=hint]'); else if (k.toLowerCase() === 'u') press('.stage [data-do=back]', '.stage [data-do=undo]'); else if (k.toLowerCase() === 'r') press('.stage [data-do=fwd]', '.stage [data-do=redo]'); else if (k.toLowerCase() === 'b') only(); else if (k === ' ' && e.target === document.body) { if (press('.stage [data-do=next]', '.stage [data-do=go]', '.stage .b.p')) e.preventDefault(); }
}

// ---------- every board: the wheel goes through the moves, a move in the list shows itself, and their name plays their last move again
Stage.onNew = st => {
  let w = 0; $('.fit', st.root).addEventListener('wheel', e => { if (!fine() || e.ctrlKey) return; const n = performance.now(); if (Math.abs(e.deltaY) < 12 || n - w < 90) return; w = n; document.dispatchEvent(new KeyboardEvent('keydown', { key: e.deltaY > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true })); }, { passive: true });
  let P = null; const off = () => { if (P) { P.remove(); P = null; } }; st.mvs.addEventListener('pointerover', e => { const b = e.target.closest('button[data-x]'); off(); if (!b || !fine() || !st.fenAt) return; const f = st.fenAt(+b.dataset.x); if (!f) return; const r = b.getBoundingClientRect(); P = el(`<div class="pvw9">${mini(f, { flip: st.board.flip })}</div>`); document.body.append(P); P.style.left = `${Math.max(8, Math.min(innerWidth - 178, r.left + r.width / 2 - 85))}px`; P.style.top = `${r.top > 200 ? r.top - 180 : r.bottom + 8}px`; }); st.mvs.addEventListener('pointerleave', off); st.mvs.addEventListener('pointerdown', off);
  for (const q of ['top', 'bot']) $('.strip.' + q, st.root).addEventListener('click', e => { if (!e.target.closest('button') && st.onStrip) st.onStrip(q); });
};

Stage.only = only; Stage.keys = keySheet;

// ---------- at the start
export function easeOn(nav, left) {
  new MutationObserver(() => { awake(); if (!LONG.includes(document.body.dataset.view) && document.body.classList.contains('obd9')) only(false); $$('.pvw9').forEach(q => q.remove()); }).observe(document.body, { attributes: true, attributeFilter: ['data-view'] }); document.addEventListener('visibilitychange', () => { awake(); badge(left); }); document.addEventListener('keydown', key); addEventListener('offline', () => toast('No internet. Everything still works')); void nav; badge(left);
  /** where he was, in case the phone throws the app away for a moment */
  const note = () => { try { localStorage.setItem('rookie-page', JSON.stringify({ v: document.body.dataset.view, t: Date.now() })); } catch (e) { /* full */ } }; document.addEventListener('visibilitychange', () => document.hidden && note()); addEventListener('pagehide', note);
}
/** the page he was on, when that was only a few minutes ago */
export function lastPage(min = 15) { if (state.set.lp9 === 0) return ''; try { const x = JSON.parse(localStorage.getItem('rookie-page') || 'null'); return x && Date.now() - x.t < min * 6e4 ? x.v : ''; } catch (e) { return ''; } }
/** how much of today is still open, as a number on the app's symbol */
function badge(left) { if (!navigator.setAppBadge || state.set.bdg9 === 0) return; try { const n = document.hidden && state.days && state.days[day()] ? left() : 0; if (n) navigator.setAppBadge(n).catch(() => {}); else navigator.clearAppBadge().catch(() => {}); } catch (e) { /* not here */ } }
export { wide };
