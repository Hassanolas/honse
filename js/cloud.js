// Progress online, only in the app of its own: a name and a password, and every device has the same Honse.
// It talks to Firebase (sign in + Realtime Database) with plain requests, no library. Without the internet everything goes on as always and is sent later.
import { CLOUD } from './cloudcfg.js';

const UK = 'honse-user', read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, write = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no room */ } };
const AUTH = (CLOUD && CLOUD.auth) || 'https://identitytoolkit.googleapis.com/v1', SEC = (CLOUD && CLOUD.sec) || 'https://securetoken.googleapis.com/v1', NS = CLOUD && CLOUD.ns ? `ns=${CLOUD.ns}&` : '';
export const can = () => !!CLOUD;
let me = read(UK), tok = null, till = 0, busy = null; // me: {name, uid, rt}
export const user = () => (CLOUD ? me : null);
/** what the settings show: off, busy, ok or err, and since when */
export const now = { state: 'off', at: 0, err: '' }; const tell = o => { Object.assign(now, o); dispatchEvent(new CustomEvent('cloud', { detail: now })); };

const SAY = { EMAIL_EXISTS: 'Somebody already has that name. Is it you? Then log in.', INVALID_LOGIN_CREDENTIALS: 'That name and password don\'t fit together.', INVALID_PASSWORD: 'That name and password don\'t fit together.', EMAIL_NOT_FOUND: 'That name and password don\'t fit together.', WEAK_PASSWORD: 'The password needs at least six characters.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries. Wait a few minutes.', USER_DISABLED: 'This login was switched off.', TOKEN_EXPIRED: 'Please log in again.', INVALID_REFRESH_TOKEN: 'Please log in again.', USER_NOT_FOUND: 'Please log in again.', OPERATION_NOT_ALLOWED: 'The login is not switched on yet.' };
const nice = c => SAY[String(c || '').split(/[ :]/)[0]] || (c === 'offline' ? 'No internet right now.' : 'That did not work. Try again in a moment.');
export const clean = n => String(n || '').trim().replace(/\s+/g, '_');
export const wrongName = n => (/^[\p{L}\p{N}_-]{3,16}$/u.test(n) ? '' : 'Three to sixteen letters or numbers, please.');
/** names in any alphabet become an address the sign in accepts */
const mail = n => [...new TextEncoder().encode(n.toLowerCase())].map(b => (b < 128 ? String.fromCharCode(b) : `.${b.toString(16)}`)).join('').replace(/_/g, '.u') + '@honse.example.com', id = n => mail(n).split('@')[0].replace(/\./g, '~');

async function ask(url, body, form) {
  let r; try { r = await fetch(`${url}?key=${CLOUD.key}`, { method: 'POST', headers: { 'content-type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? new URLSearchParams(body) : JSON.stringify(body) }); } catch (e) { throw new Error('offline'); }
  const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error((d.error && d.error.message) || 'HTTP ' + r.status); return d;
}
const keep = (d, name) => { tok = d.idToken || d.id_token; till = Date.now() + (+(d.expiresIn || d.expires_in) - 240) * 1000; me = { name: name || me.name, uid: d.localId || d.user_id || me.uid, rt: d.refreshToken || d.refresh_token }; write(UK, me); };
async function token() {
  if (tok && Date.now() < till) return tok; if (!me) throw new Error('nobody');
  if (!busy) busy = ask(`${SEC}/token`, { grant_type: 'refresh_token', refresh_token: me.rt }, true).then(d => keep(d)).catch(e => { if (/TOKEN|USER/.test(e.message)) { tell({ state: 'out', err: 'Please log in again.' }); } throw e; }).finally(() => { busy = null; }); await busy; return tok;
}
/** one request to the database */
export async function db(method, path, body, extra = '', last = false) {
  const t = await token(); let r; try { r = await fetch(`${CLOUD.db}/${path}.json?${NS}${extra}auth=${t}`, ((body) => ({ method, body, keepalive: last && (!body || body.length < 60000) }))(body === undefined ? undefined : JSON.stringify(body))); } catch (e) { throw new Error('offline'); }
  if (r.status === 401 && till) { tok = null; throw new Error('denied'); } if (!r.ok) throw new Error('HTTP ' + r.status); return r.status === 204 ? null : r.json();
}
/** opens a live line to one place in the database. gives back a function that closes it */
export function watch(path, on) {
  let es = null, dead = false, tries = 0; const open = async () => { if (dead) return; try { es = new EventSource(`${CLOUD.db}/${path}.json?${NS}auth=${await token()}`); } catch (e) { return again(); } es.addEventListener('put', e => { tries = 0; on(JSON.parse(e.data), 'put'); }); es.addEventListener('patch', e => { tries = 0; on(JSON.parse(e.data), 'patch'); }); es.addEventListener('auth_revoked', () => { tok = null; es.close(); again(); }); es.addEventListener('cancel', () => { es.close(); again(); }); es.onerror = () => { es.close(); again(); }; };
  const again = () => { if (!dead) setTimeout(open, Math.min(60000, 1500 * 2 ** Math.min(5, tries++))); }; open(); return () => { dead = true; if (es) es.close(); };
}

// ---------- in and out
export async function join(name, pass, fresh) {
  name = clean(name); const w = wrongName(name); if (w) return w; if (String(pass).length < 6) return SAY.WEAK_PASSWORD; tell({ state: 'busy', err: '' });
  try { const d = await ask(`${AUTH}/accounts:${fresh ? 'signUp' : 'signInWithPassword'}`, { email: mail(name), password: pass, returnSecureToken: true }); keep(d, name); if (fresh) await db('PUT', `names/${id(name)}`, { u: me.uid, n: name }).catch(() => {}); else { const n = await db('GET', `names/${id(name)}/n`).catch(() => null); if (n && n !== me.name) { me.name = n; write(UK, me); } } return ''; } catch (e) { tell({ state: 'off', err: '' }); return nice(e.message); }
}
export function leave() { me = null; tok = null; till = 0; tag = 0; if (stop) stop(); stop = null; write(UK, null); tell({ state: 'off', at: 0, err: '' }); }
/** takes everything of this person off the internet. the progress on this device stays */
export async function erase(pass) {
  try { const d = await ask(`${AUTH}/accounts:signInWithPassword`, { email: mail(me.name), password: pass, returnSecureToken: true }); keep(d, me.name); for (const p of [`users/${me.uid}`, `pub/${me.uid}`, `friends/${me.uid}`, `inbox/${me.uid}`, `names/${id(me.name)}`]) await db('DELETE', p).catch(() => {}); await ask(`${AUTH}/accounts:delete`, { idToken: tok }); leave(); return ''; } catch (e) { return nice(e.message); }
}
export const find = async n => { n = clean(n); if (wrongName(n)) return null; return db('GET', `names/${id(n)}`).catch(() => null); };

// ---------- the same shape as the database of the page in Claude, so store.js can use either
let tag = 0, stop = null; // tag: the time stamp of the progress we last saw online
const pack = s => JSON.stringify(s), snap = d => ({ exists: !!(d && d.s), data: () => JSON.parse(d.s) });
export function base() {
  const U = () => `users/${me.uid}`, at = p => (p === 'state/main' ? `${U()}/main` : `${U()}/${p}`);
  return {
    cloud: true, doc: p => ({ async get() { const d = await db('GET', at(p)); if (p === 'state/main' && d) tag = d.at || 0; return snap(d); }, async set(v, last) { await db('PUT', at(p), { at: (v && v.t) || Date.now(), s: pack(v) }, 'print=silent&', last); } }),
    /** saves the progress. every save names the one it is built on (p). was another device faster, the storage refuses, and both get merged first */
    async push(get, merged, last) {
      if (!me) return; tell({ state: 'busy', err: '' });
      for (let i = 0; i < 5; i++) {
        const at = Math.max(Date.now(), tag + 1);
        try { await db('PUT', `${U()}/main`, { at, p: tag, s: pack(get()) }, 'print=silent&', last); tag = at; tell({ state: 'ok', at: Date.now(), err: '' }); return true; } catch (e) { if (e.message !== 'denied') { if (now.state !== 'out') tell({ state: 'err', err: nice(e.message) }); throw e; } }
        try { const d = await db('GET', `${U()}/main`); tag = (d && d.at) || 0; if (d && d.s) merged(JSON.parse(d.s)); } catch (e) { if (now.state !== 'out') tell({ state: 'err', err: nice(e.message) }); throw e; }
      }
      tell({ state: 'err', err: nice('') }); throw new Error('busy');
    },
    /** did another device save something since we looked? */
    newer: async () => { const t = await db('GET', `${U()}/main/at`); return !!t && t !== tag; },
    ids: async () => Object.keys((await db('GET', `${U()}/games`, undefined, 'shallow=true&')) || {}),
    /** another device has saved something */
    live(on, run) { if (stop) stop(); let first = true; const a = watch(`${U()}/main/at`, d => { if (d && typeof d.data === 'number' && d.data > tag) on(d.data); }), b = watch(`${U()}/live/at`, d => { if (first) { first = false; return; } if (d && typeof d.data === 'number') run(d.data); }); stop = () => { a(); b(); }; return stop; },
    collection: () => ({ limit: () => ({ get: async () => ({ docs: [] }) }) }),
  };
}
