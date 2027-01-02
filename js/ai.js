// A real AI for typed questions in the app that one installs. Everybody brings a key of their own: a free one from Google, or one from Claude.
// The key stays on this device. It is not part of the progress, so it is never synced, never in a backup, and only ever sent to the AI it belongs to.
import { SITE } from './build.js';
import { $, icon, seg, segs, sheet, toast } from './ui.js';

const K = 'honse-ai', G = 'https://generativelanguage.googleapis.com/v1beta/';
const get = () => { try { return JSON.parse(localStorage.getItem(K)) || null; } catch (e) { return null; } }, put = v => { try { if (v) localStorage.setItem(K, JSON.stringify(v)); else localStorage.removeItem(K); } catch (e) { /* no room: it works until the app is closed */ } mem = v; };
let mem = SITE ? get() : null;
export const ai = () => (SITE ? mem : null);
const err = (code, text) => Object.assign(new Error(text || code), { code });
/** what went wrong, in words for the coach */
export const said = e => ({ rate_limited: 'Too many questions for now. Try again later.', bad_key: 'The AI does not accept your key any more. Put in a new one in Settings, Coach.', no_money: 'There is no money left on your Claude key.', offline: 'I can\'t reach the AI. Are you online?' })[e && e.code] || '';

/* ---------- Google ---------- */
async function google(path, key, body, signal) {
  let r; try { r = await fetch(G + path, { method: body ? 'POST' : 'GET', headers: { 'x-goog-api-key': key, ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body), signal }); } catch (e) { if (signal && signal.aborted) throw e; throw err('offline'); }
  const d = await r.json().catch(() => ({})); if (r.ok) return d; const t = (d.error && d.error.message) || ''; throw err(r.status === 429 ? 'rate_limited' : r.status === 401 || r.status === 403 || /api key/i.test(t) ? 'bad_key' : r.status === 404 ? 'gone' : 'server', t);
}
/** the newest quick models this key may use: first the clever one, then the light one with many more free questions */
async function gModels(key) {
  const d = await google('models?pageSize=200', key), L = (d.models || []).filter(m => (m.supportedGenerationMethods || []).includes('generateContent')).map(m => m.name.replace('models/', '')), ver = n => parseFloat((/gemini-(\d+(?:\.\d+)?)/.exec(n) || [0, 0])[1]), pick = (alias, re) => (L.includes(alias) ? alias : L.filter(n => re.test(n)).sort((a, b) => ver(b) - ver(a))[0]);
  const o = [pick('gemini-flash-latest', /^gemini-[\d.]+-flash$/), pick('gemini-flash-lite-latest', /^gemini-[\d.]+-flash-lite$/)].filter(Boolean); if (!o.length) throw err('server', 'no model'); return o;
}
async function askGoogle(msgs, { signal, tools = [] }, k) {
  const turns = msgs.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] })); let last = null;
  for (const model of k.models) {
    const C = [...turns]; try {
      for (let i = 0; i < 6; i++) {
        const d = await google(`models/${model}:generateContent`, k.key, { contents: C, generationConfig: { maxOutputTokens: 4000 }, ...(tools.length ? { tools: [{ functionDeclarations: tools.map(t => ({ name: t.name, description: t.description, parameters: t.inputSchema })) }] } : {}) }, signal);
        const c = d.candidates && d.candidates[0] && d.candidates[0].content, P = (c && c.parts) || [], F = P.filter(p => p.functionCall); if (!F.length) { const text = P.filter(p => p.text && !p.thought).map(p => p.text).join('').trim(); if (!text) throw err('server', 'empty'); return { text }; }
        C.push(c); const R = []; for (const { functionCall: f } of F) { const t = tools.find(x => x.name === f.name); let out; try { out = t ? await t.execute(f.args || {}) : 'No such tool.'; } catch (e) { out = 'That did not work.'; } if (signal && signal.aborted) throw err('stopped'); R.push({ functionResponse: { name: f.name, ...(f.id ? { id: f.id } : {}), response: { result: String(out) } } }); } C.push({ role: 'user', parts: R });
      } throw err('server', 'too long');
    } catch (e) { last = e; if (!['rate_limited', 'gone', 'server'].includes(e.code) || (signal && signal.aborted)) throw e; }
  } throw last || err('server');
}

/* ---------- Claude, with its own library ---------- */
export const CLAUDE = { smart: ['claude-opus-5-6', 'Smartest'], light: ['claude-haiku-5-5', 'Cheapest'] };
let lib = null; const claude = async key => { lib = lib || (await import('./claude9.js')); return new lib.Anthropic({ apiKey: key, dangerouslyAllowBrowser: true, maxRetries: 1 }); };
function why(e) { const A = lib && lib.Anthropic; if (!A || !e || e.code) return e; if (e instanceof A.APIUserAbortError) return e; if (e instanceof A.AuthenticationError || e instanceof A.PermissionDeniedError) return err('bad_key'); if (e instanceof A.RateLimitError) return err('rate_limited'); if (e instanceof A.APIConnectionError) return err('offline'); if (e instanceof A.BadRequestError && /credit|balance|billing/i.test(e.message)) return err('no_money'); return err('server', e.message); }
async function askClaude(msgs, { signal, tools = [] }, k) {
  try {
    const c = await claude(k.key), big = k.m !== 'light', r = await c.beta.messages.toolRunner({ model: CLAUDE[big ? 'smart' : 'light'][0], max_tokens: 8000, output_config: { effort: 'low' }, max_iterations: 6, thread: false, messages: msgs, tools: tools.map(t => lib.betaTool({ name: t.name, description: t.description, inputSchema: t.inputSchema, run: async i => String(await t.execute(i)) })), ...(big ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' } : {}) }, { signal });
    if (r.stop_reason === 'refusal') throw err('server', 'refused'); const text = r.content.filter(b => b.type === 'text').map(b => b.text).join('').trim(); if (!text) throw err('server', 'empty'); return { text };
  } catch (e) { throw why(e); }
}
/** ask the AI of this device. same way of calling as in the page inside Claude */
export const aiAsk = (msgs, o) => { const k = ai(); return k.kind === 'claude' ? askClaude(msgs, o, k) : askGoogle(msgs, o, k); };

/** is the key good? then it is kept */
async function tryKey(key) {
  key = key.replace(/\s+/g, ''); if (/^sk-ant-admin/.test(key)) throw err('admin'); if (/^sk-ant-/.test(key)) { try { await (await claude(key)).models.list({ limit: 1 }); } catch (e) { throw why(e); } put({ kind: 'claude', key, m: 'smart' }); return; } if (/^sk-|^gsk_/.test(key) || key.length < 20) throw err('other'); put({ kind: 'google', key, models: await gModels(key) });
}
export const aiName = () => { const k = ai(); return !k ? '' : k.kind === 'claude' ? 'Claude' : 'Google Gemini'; };
/** the window where one connects an AI */
export function aiSheet(then) {
  const k = ai(), step = (n, t) => `<li><i>${n}</i><span>${t}</span></li>`, a = (u, t) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`;
  const on = () => `<p class="sub">Your coach answers typed questions with ${aiName()}.</p>${k.kind === 'claude' ? `${seg('aim', Object.entries(CLAUDE).map(([x, [, t]]) => [x, t]), k.m || 'smart')}<p class="note">Smartest costs a few cents per question. Cheapest less than one cent.</p>` : ''}<div class="row wrap"><button class="b p" data-close>Done</button><button class="b" data-off>${icon('trash-2')}Remove the key</button></div>`;
  const off = `<p class="sub">Then you can ask your coach anything, not only about the board.</p>${seg('aik', [['g', 'Google, free'], ['c', 'Claude, paid']], 'g')}<ol class="aist"></ol><form class="lgf"><label>Your key<input type="password" name="aikey" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="300" placeholder="Paste it here"></label><p class="note bad" role="alert"></p><button class="b p big wide">Connect</button></form><p class="note tip"></p>`;
  const d = sheet(`<h2 class="h">A real AI for your coach</h2>${k ? on() : off}`, { cls: 'ais', onClose: then }), L = $('.aist', d.root);
  if (k) { segs(d.root, (id, v) => put({ ...ai(), m: v })); $('[data-close]', d.root).onclick = () => d.close(); $('[data-off]', d.root).onclick = () => { put(null); d.close(); toast('The key is gone from this device.'); }; return; }
  const way = v => { L.innerHTML = v === 'g' ? step(1, `Open ${a('https://aistudio.google.com/apikey', 'Google AI Studio')} and log in.`) + step(2, 'Tap "Create API key" and copy it.') + step(3, 'Paste it here.') : step(1, `Open the ${a('https://platform.claude.com/settings/keys', 'Claude Console')}. It is not the same account as the Claude app.`) + step(2, 'Put a little money on it, make a key and copy it.') + step(3, 'Paste it here.'); $('.tip', d.root).innerHTML = `${icon('info')} ${v === 'g' ? 'Free, no card, 18 or older. In the EU, UK and Switzerland, Google asks for a paid key. Google may read free questions.' : 'A question costs a few cents or less. What you ask is stored for up to 30 days.'} The key stays on this device.`; };
  segs(d.root, (id, v) => way(v)); way('g'); const f = $('form', d.root), I = $('input', f), b = $('.b.big', f), out = $('.note.bad', f);
  f.onsubmit = async e => { e.preventDefault(); if (!I.value.trim()) return I.focus(); b.disabled = true; b.textContent = 'Trying it…'; out.textContent = ''; try { await tryKey(I.value); d.close(); toast('Connected! Ask your coach anything.'); } catch (x) { b.disabled = false; b.textContent = 'Connect'; out.textContent = { bad_key: 'This key does not work. Copy it again, all of it.', admin: 'That is a key for admins. Make a normal one.', other: 'That is not a key from Google or Claude.', offline: 'No connection. Are you online?', rate_limited: 'Too many tries. Wait a minute.' }[x && x.code] || 'That did not work. Try again in a moment.'; } };
}
