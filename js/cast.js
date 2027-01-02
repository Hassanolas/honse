// The cast. Miku coaches (and has a secret), Honse is you, King Kevin worries.
import { FRIENDS } from './build.js';
import { state } from './store.js';
import { has } from './lock.js';
import { FACES, md, hi1 } from './persona.js';

export const CAST = { get miku() { return has('k') ? { name: 'Miku', col: '#1a9c92' } : { name: 'The Rook', col: '#c2562a' }; }, honse: { name: 'Honse', col: '#2b5f86' }, kevin: { name: 'King Kevin', col: '#8a2433' }, rv: { name: 'Esnoh', col: '#5c0d18' } };
// every feeling the app knows, and the picture each of them has for it
const AS = {
  miku: { neutral: 'neutral', happy: 'happy', talk: 'neutral', point: 'point', think: 'think', shock: 'shock', scream: 'shock', facepalm: 'angry', sad: 'sad', cry: 'sad', sus: 'think', angry: 'angry', hype: 'hype', mind: 'hype', thumb: 'proud', oops: 'shock', wow: 'hype', snap: 'snap' },
  honse: { neutral: 'cool', happy: 'happy', talk: 'cool', point: 'think', think: 'think', shock: 'shock', scream: 'scream', facepalm: 'sad', sad: 'sad', cry: 'sad', sus: 'think', angry: 'angry', hype: 'hype', mind: 'hype', thumb: 'happy', oops: 'shock', wow: 'hype', snap: 'shock', sleep: 'sleep', mad: 'angry', calm: 'cool', drama: 'sad' },
  kevin: { neutral: 'neutral', happy: 'happy', talk: 'neutral', point: 'neutral', think: 'neutral', shock: 'panic', scream: 'panic', facepalm: 'sad', sad: 'sad', cry: 'sad', sus: 'neutral', angry: 'panic', hype: 'happy', mind: 'happy', thumb: 'happy', oops: 'panic', wow: 'happy', snap: 'sad' },
};
/** on the top floor she looks different */
const BOSS = { happy: 'b_happy', hype: 'b_happy', proud: 'b_neutral', point: 'b_happy', shock: 'b_sad', sad: 'b_sad', angry: 'b_sad' };
const boss = () => typeof document !== 'undefined' && !!document.body.dataset.boss;
export const moodOf = (who, m) => { const k = (AS[who] && AS[who][m]) || m; return who === 'miku' && boss() && !/^b_/.test(k) ? BOSS[k] || 'b_neutral' : k; };
/** who can be the coach */
export const COACHES = {
  '': { name: 'Miku', about: 'Cheerful, and explains everything' }, lumi: { name: 'Lumi', about: 'A jellyfish. Gentle and musical' }, rook: { name: 'The Rook', about: 'A streamer. Loud, and loves rooks' },
  nobody: { name: 'Nobody', about: 'An empty cloak. Dry and never impressed' }, sarge: { name: 'The Sergeant', about: 'An old pawn. Strict and loud' }, wisp: { name: 'Wisp', about: 'A shy ghost. Very polite' }, plush: { name: 'Plushie', about: 'Miku as a plushie. Soft and calm' },
};
/** who stands in for Miku as long as she is behind her lock */
export const lead = () => (has('k') ? '' : 'rook');
export const coachList = () => Object.entries(COACHES).filter(([k]) => has('k') || (k && k !== 'plush'));
export const co = () => (COACHES[state.set.co] ? state.set.co : '');
/** how the coach says hello */
export const hello = () => hi1() || { '': 'Hi hi! I am Miku, and I am your coach now!', lumi: 'Hi hi! I am Lumi, and I am your coach now!', rook: 'Hello hello hello! I am The Rook, and we are live!' }[co()] || 'Hi hi!';
/** texts that name the coach name the one who is there. opponents, songs and the settings keep their names */
export function rename(root) { const n = coName(); if (n === 'Miku' || !root || !root.querySelectorAll) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: t => (t.nodeValue.includes('Miku') && !t.parentElement.closest('.kn9') && (!has('k') || !t.parentElement.closest('.setp,.tw,[data-x=miku],.scene,.keepn')) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) }), L = []; while (w.nextNode()) L.push(w.currentNode); for (const t of L) t.nodeValue = t.nodeValue.replace(/\bMiku\b/g, n); root.querySelectorAll('[placeholder*=Miku],[aria-label*=Miku],[alt*=Miku],[title*=Miku]').forEach(e => { if (e.closest('.kn9')) return; for (const a of ['placeholder', 'aria-label', 'alt', 'title']) if (e.hasAttribute(a)) e.setAttribute(a, e.getAttribute(a).replace(/\bMiku\b/g, n)); }); } export const coName = () => COACHES[co()].name;
/** all faces in the order of the sheets: five in a row. and those with another mouth: four in a row, the last one is a blink */
export const LU = ['neutral', 'happy', 'laugh', 'wink', 'think', 'point', 'shock', 'scream', 'angry', 'snap', 'sad', 'cry', 'hype', 'love', 'dizzy', 'sleep', 'cool', 'oops', 'sing', 'proud', 'sus', 'wow', 'wave', 'evil', 'grump', 'palm', 'shrug', 'pop', 'clap', 'hide', 'clock', 'book', 'phone', 'pray', 'tired', 'lookl', 'looku', 'giggle', 'gasp', 'yawn', 'sly', 'shy', 'teach', 'whisper', 'relief'], LT = ['neutral', 'happy', 'wink', 'think', 'point', 'angry', 'snap', 'sad', 'hype', 'cool', 'proud', 'sus', 'wow', 'evil', 'grump', 'blink', 'teach', 'giggle', 'sly', 'whisper'];
/** more than one face for most feelings, so nobody looks the same twice in a row */
/** Lumi has the first 25 faces. what comes closest to the others */
const CLOSE = { palm: 'cry', shrug: 'oops', pop: 'wow', clap: 'laugh', hide: 'cry', clock: 'sus', book: 'think', phone: 'cool', pray: 'sad', tired: 'sleep', lookl: 'sus', looku: 'think', giggle: 'laugh', gasp: 'shock', yawn: 'sleep', sly: 'wink', shy: 'love', teach: 'point', whisper: 'think', relief: 'proud' }, rowsOf = (c, t) => (t ? (c === 'lumi' ? 4 : 5) : c === 'lumi' ? 5 : 9), own = (c, k) => (c === 'lumi' && CLOSE[k]) || k;
const GM = { neutral: ['neutral', 'neutral', 'wave'], happy: ['happy', 'wink', 'proud', 'laugh', 'cool', 'giggle', 'relief'], talk: ['neutral'], point: ['point', 'teach'], think: ['think', 'sus', 'book', 'looku'], shock: ['shock', 'hide', 'gasp'], scream: ['scream'], facepalm: ['palm', 'palm', 'cry', 'dizzy'], sad: ['sad', 'tired'], cry: ['cry'], sus: ['sus'], angry: ['angry'], hype: ['hype', 'love', 'sing', 'clap'], mind: ['wow', 'love'], thumb: ['cool', 'wink', 'clap', 'sly'], oops: ['oops', 'dizzy', 'shrug', 'shy'], watch: ['pop'], wait: ['clock', 'phone', 'book', 'tired', 'yawn'], hope: ['pray', 'hide', 'shy'], wow: ['wow', 'pop', 'gasp'], snap: ['snap'], hint: ['whisper', 'sly'], phew: ['relief'] };
/** what some of them do differently */
const OWN = { rook: { facepalm: ['palm', 'cry', 'angry'], snap: ['angry', 'snap'], thumb: ['cool'] }, sarge: { neutral: ['neutral'], point: ['teach', 'point'], happy: ['happy', 'proud', 'laugh'], facepalm: ['palm', 'angry', 'scream'], sad: ['sad', 'grump'], snap: ['angry', 'snap'], hype: ['hype', 'proud'], thumb: ['cool', 'proud'], oops: ['angry', 'oops'] }, nobody: { neutral: ['neutral'], happy: ['happy', 'wink', 'proud', 'sly'], hype: ['hype', 'laugh'], facepalm: ['palm', 'sus'], thumb: ['cool'] }, wisp: { neutral: ['neutral'], happy: ['happy', 'love', 'wink', 'shy', 'relief'], thumb: ['happy', 'cool', 'shy'], scream: ['scream', 'shock', 'gasp'], facepalm: ['hide', 'cry', 'dizzy'], angry: ['grump', 'angry'], snap: ['snap', 'sus'] }, plush: { neutral: ['neutral', 'neutral', 'happy'], happy: ['happy', 'laugh', 'wink', 'love', 'clap', 'giggle', 'relief'], hype: ['hype', 'love', 'clap'], thumb: ['cool', 'happy', 'clap'], facepalm: ['palm', 'hide', 'cry'], angry: ['angry', 'grump'] } }; let last = '';
/** the face for a feeling, in the mood of the day. c: which coach. '=happy': exactly this face */
export function face(c, m) { if (m[0] === '=') return m.slice(1); if (/^b_/.test(m)) return m; if (!c && boss()) return moodOf('miku', m); const l0 = (FACES[md()] || {})[m] || (OWN[c] || {})[m] || GM[m]; if (!l0) return LU.includes(m) ? m : 'neutral'; const l = l0.length > 1 ? l0.filter(x => x !== last) : l0, a = l.length ? l : l0; return (last = a[Math.floor(Math.random() * a.length)]); }
const TALKS = ['b_neutral', 'b_happy'];
/** can this face talk? */
export const flaps = (c, k) => TALKS.includes(k) || (LT.includes(k) && k !== 'blink');
/** what they wear: Miku and Lumi each have a wardrobe of their own */
const EVERY = ['', 'honse', 'win', 'neon', 'sea', 'witch', 'space', 'sakura', 'stream', 'moth', 'rain', 'lab', 'dark', 'sleep', 'gry'], ALLF = () => EVERY.filter(k => k !== 'gry' || has('m'));
/** what she wears. 'day': something else every day, the same on the phone and on the laptop */
export const wears = c => { const f = (c === 'lumi' ? state.set.fit : c === '' ? state.set.mfit : '') || ''; if (f !== 'day') return f; const d = new Date(); const t = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), s = state.set; return s.mrd === t && EVERY.includes(s.mrnd) ? s.mrnd : ALLF()[(t * 7 + 3) % ALLF().length]; };
/** throws the dice: something else than what she wears right now */
export function surprise() { const d = new Date(), now = wears(''), L = ALLF().filter(k => k !== now); state.set.mrnd = L[Math.floor(Math.random() * L.length)]; state.set.mrd = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); return state.set.mrnd; }
export const sheetOf = (c, t, f = wears(c)) => (c === 'lumi' ? `img/lumi/${f || 'n'}` : `img/co/${c || 'miku'}${f ? '_' + f : ''}`) + (t ? '_t' : '') + '.webp';
const BL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
/** [picture, style] of a face. t: with an open mouth, f: other clothes than now */
export function look(c, k, t, f) { if (/^b_/.test(k)) return [`img/cast/miku_${k}${t ? '_t' : ''}.webp`, '']; k = own(c, k); const L = t ? LT : LU, n = t ? 4 : 5, m = rowsOf(c, t), i = Math.max(0, L.indexOf(k)); return [BL, `background:url(${sheetOf(c, t, f)}) ${(i % n) * 100 / (n - 1)}% ${Math.floor(i / n) * 100 / (m - 1)}%/${n * 100}% ${m * 100}% no-repeat`]; }
/** puts a face on an <img> */
// The live coach is painted: every face is cut out of the big sheet once and kept small. A phone would throw the big sheet away and load it again for every movement of her mouth, and that flickers.
const BIG = new Map(), CELL = new Map(), SRC = `const B = new Map(); let t = 0; const big = u => { let p = B.get(u); if (!p) { p = fetch(u).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => createImageBitmap(b)); B.set(u, p); } return p; }, gone = () => { for (const p of B.values()) p.then(i => i.close && i.close(), () => 0); B.clear(); };
onmessage = async e => { const [id, u, i, n, m] = e.data; clearTimeout(t); try { const im = await big(u), w = im.width / n, h = im.height / m, c = await createImageBitmap(im, (i % n) * w, Math.floor(i / n) * h, w, h); postMessage([id, c], [c]); } catch (x) { B.delete(u); postMessage([id, null]); } clearTimeout(t); t = setTimeout(gone, 9000); };`; let CUT = null, cid = 0; const asks = new Map();
/** a worker that cuts out faces: a sheet has five million points, and the page would stand still while it gets unpacked */
function cutter() { if (CUT !== null) return CUT; try { if (!globalThis.Worker || !globalThis.createImageBitmap) throw 0; CUT = new Worker(URL.createObjectURL(new Blob([SRC], { type: 'text/javascript' }))); CUT.onmessage = e => { const f = asks.get(e.data[0]); asks.delete(e.data[0]); if (f) f(e.data[1]); }; CUT.onerror = () => { CUT = false; for (const f of asks.values()) f(null); asks.clear(); }; } catch (e) { CUT = false; } return CUT; }
const away = (u, i, n, m) => { const w = cutter(); return w ? new Promise(r => { const id = ++cid; asks.set(id, r); w.postMessage([id, new URL(u, document.baseURI).href, i, n, m]); }) : Promise.resolve(null); };
/** the big sheet, unpacked once and in the background, so nothing else has to wait for it */
const whole = u => { let p = BIG.get(u); if (!p) { p = (async () => { if (globalThis.createImageBitmap) try { const r = await fetch(u); if (r.ok) return await createImageBitmap(await r.blob()); } catch (e) { /* then the old way */ } return new Promise(r => { const i = new Image(); i.decoding = 'async'; i.onload = () => r(i); i.onerror = () => { BIG.delete(u); r(null); }; i.src = u; }); })(); BIG.set(u, p); if (BIG.size > 2) BIG.delete(BIG.keys().next().value); } return p; };
/** one face, ready to paint. id: sheet#number, n: how many stand in a row */
function cell(u, i, n, m = n) {
  const id = `${u}#${i}`; let p = CELL.get(id); if (p) return p;
  p = away(u, i, n, m).then(async done => { if (done) return done; const im = await whole(u); if (!im) { CELL.delete(id); return null; } const w = (im.naturalWidth || im.width) / n, h = (im.naturalHeight || im.height) / m, x = (i % n) * w, y = Math.floor(i / n) * h; if (globalThis.createImageBitmap) try { return await createImageBitmap(im, x, y, w, h); } catch (e) { /* older browsers cut it out by hand */ } const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); return c; });
  CELL.set(id, p); if (CELL.size > 40) CELL.delete(CELL.keys().next().value); return p;
}
/** one picture out of a sheet. i: its number, n in a row, m rows */
export const cut = (u, i, n, m) => cell(u, i, n, m);
/** gets the faces of a coach ready before anybody needs them */
export const warmFaces = c => Promise.all([cell(sheetOf(c), 0, 5, rowsOf(c)), cell(sheetOf(c, 1), 0, 4, rowsOf(c, 1)), ...(c === 'lumi' ? [] : [35, 36].map(i => cell(sheetOf(c), i, 5, 9)))]);
/** a face in an <img>: cut out once, then it is a small picture of its own. nobody has to unpack the whole sheet to show one of them */
const SHOT = new Map(); function shot(u, i, n, m) { const id = `${u}#${i}`; let p = SHOT.get(id); if (!p) { p = cell(u, i, n, m).then(b => new Promise(r => { if (!b) return r(''); const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; c.getContext('2d').drawImage(b, 0, 0); c.toBlob(x => r(x ? URL.createObjectURL(x) : ''), 'image/webp', .92); })); SHOT.set(id, p); } return p; }
const dressUp = i => { const [c, k, f] = i.dataset.cf.split('|'); i.removeAttribute('data-cf'); shot(sheetOf(c, 0, f), Math.max(0, LU.indexOf(k)), 5, rowsOf(c)).then(u => { if (u) i.src = u; else i.style.cssText += ';' + look(c, k, 0, f)[1]; }); };
if (typeof document !== 'undefined' && globalThis.MutationObserver) new MutationObserver(L => { for (const m of L) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.dataset && n.dataset.cf) dressUp(n); else if (n.firstElementChild) for (const i of n.querySelectorAll('img[data-cf]')) dressUp(i); } }).observe(document.documentElement, { childList: true, subtree: true });
/** paints a face of coach c onto a canvas. the old face stays until the new one is there. resolves true when it is */
export function paint(cv, c, k, t) {
  k = own(c, k);  const b = /^b_/.test(k), u = b ? `img/cast/miku_${k}${t ? '_t' : ''}.webp` : sheetOf(c, t), n = b ? 1 : t ? 4 : 5, m = b ? 1 : rowsOf(c, t), i = b ? 0 : Math.max(0, (t ? LT : LU).indexOf(k)), id = `${u}#${i}`; if (cv._f === id) return cv._p; cv._f = id; cv._ok = false;
  return cv._p = cell(u, i, n, m).then(p => { if (!p || cv._f !== id) { if (!p && cv._f === id) cv._f = ''; return false; } if (cv.width !== p.width || cv.height !== p.height) { cv.width = p.width; cv.height = p.height; } const g = cv.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(p, 0, 0); return cv._ok = true; });
}
/** small pictures for lists: everybody in every outfit on one sheet, six in a row, so no list has to load the big ones */
const SMALL = ['lumi', 'lumi_win', 'lumi_dark', 'lumi_space', 'lumi_stream', 'lumi_gry', 'miku', 'miku_win', 'miku_dark', 'miku_space', 'miku_stream', 'miku_gry', 'miku_sea', 'rook', 'nobody', 'sarge', 'wisp', 'miku_honse', 'miku_sakura', 'miku_witch', 'miku_neon', 'miku_lab', 'miku_moth', 'miku_rain', 'miku_sleep', 'plush'];
export const coachSmall = (c, f = wears(c)) => { const i = Math.max(0, SMALL.indexOf((c || 'miku') + (f ? '_' + f : ''))); return `<i class="cim lsm" role="img" aria-label="${COACHES[c].name}" style="background:url(img/co/small.webp) ${(i % 6) * 20}% ${Math.floor(i / 6) * 25}%/600% 500%"></i>`; };
export const coachImg = (c, m, cls = '', f = wears(c)) => { const k = face(c, m); if (!/^b_/.test(k)) return `<img class="${cls} cim" src="${BL}" data-cf="${c}|${own(c, k)}|${f || ''}" alt="" draggable="false">`; const [u, s] = look(c, k, 0, f); return `<img class="${cls} cim" src="${u}" style="${s}" alt="" draggable="false" decoding="sync">`; };

// ---------- Honse grows with the best level you ever had
const need = i => (state.base || 364) + [0, 56, 186, 336, 536][i];
/** is the level known? somebody new has none yet */
export const known = () => !FRIENDS || !!state.base;
export const STAGES = [
  { at: 0, name: 'Young Honse', line: 'Fast, proud and a little reckless.' },
  { get at() { return need(1); }, name: 'Wild Honse', line: 'The mane is long now. People turn around.' },
  { get at() { return need(2); }, name: 'War Honse', line: 'Black steel on his chest. He means it.' },
  { get at() { return need(3); }, name: 'Storm Honse', line: 'Full armour, and the lines light up when it gets serious.' },
  { get at() { return need(4); }, name: 'Legendary Honse', line: 'Nobody laughs at his name any more.' },
];
export const peak = () => Math.max(state.peak || 0, state.elo);
/** how full the bar to the next Honse is, in percent, and the next one */
export const growth = () => { const g = stage(), nx = STAGES[g + 1], from = g || !FRIENDS ? STAGES[g].at : state.from0 ? 0 : state.base || state.elo; return { nx, pc: nx ? Math.round(Math.max(5, Math.min(100, 100 * (peak() - from) / (nx.at - from)))) : 100 }; };
export const stage = () => { const p = peak(); let i = 0; STAGES.forEach((s, k) => { if (p >= s.at) i = k; }); return i; };

/** path of a picture. who: one of CAST, m: a feeling, st: Honse's age */
const RK = { happy: 'happy', hype: 'happy', proud: 'happy', b_happy: 'happy', sad: 'sad', angry: 'sad', snap: 'sad', shock: 'sad', b_sad: 'sad' };
export const pic = (who, m, st) => (who === 'miku' && !has('k') ? `img/bots/rook_${RK[moodOf('miku', m)] || 'neutral'}.webp` : who === 'rv' ? `img/bots/rv_${m}.webp` : who === 'honse' ? `img/honse/${st ?? stage()}_${moodOf('honse', m)}.webp` : `img/cast/${who}_${moodOf(who, m)}.webp`);

/** a line King Kevin shouts in after her words */
export const shout = (who, mood, text) => (text ? `<span class="aside kv"><img src="${pic(who, mood)}" alt=""><span>${text}</span></span>` : '');

// ---------- what Honse says in his own little bubble
const H = {
  start: ['Let\'s ride.', 'I was born for this.', 'Finally.', 'Stay close.'],
  good: ['Good. Keep going.', 'I like where this is going.', 'Smooth.', 'Clean.', 'Again. Just like that.'],
  top: ['Now THAT was a move.', 'They will write songs about this.', 'Did you see that?', 'Yes. YES.'],
  bad: ['Hm. That hurt a little.', 'We have been through worse.', 'Breathe. Look again.', 'Nobody saw that. I saw that.'],
  blunder: ['That one hurt.', 'I am still standing.', 'Not our best moment.', 'Remember this one.'],
  meLost: ['That was ME.', 'Not the horse!', 'I felt that.'],
  meMove: ['My turn. Watch this.', 'Over the wall.', 'Nobody jumps like me.'],
  gift: ['There. Did you see it?', 'They blinked.', 'Take it.'], snap: ['She is not smiling.', 'Uh oh.', 'I would listen to her.'],
  win: ['Told you.', 'We earned this one.', 'Next.'], lose: ['We get up again.', 'Next time.', 'I am not done.'], draw: ['Nobody fell. Fine.'],
  poke: ['Yes?', 'Careful with the mane.', 'Neigh.', 'We could be playing right now.'],
};
let used = [];
export const honseLine = k => { const l = H[k] || []; if (!l.length) return ''; const o = l.filter(x => !used.includes(x)), x = (o.length ? o : l)[Math.floor(Math.random() * (o.length || l.length))]; used.push(x); if (used.length > 16) used.shift(); return x; };

// ---------- Miku's first hint. Sounds like a guess, comes straight from the engine. Every line must stay true for its kind of move.
const IDEA = {
  mate: 'Their king looks SO stuck! I think you can end the game!', mateN: 'Their king is getting tired! Look at every check you can give!',
  free: 'One of their pieces is all alone! Nobody protects it. You could just take it!', pinnedDef: 'One of theirs has a bodyguard, but the bodyguard can\'t move! Hehe. Bad bodyguard!',
  up: 'You can swap a small one for a BIG one! That is how shopping should work!', count: 'I counted on my fingers! On one square there are more of yours than of theirs!',
  fork: 'One of your pieces can attack TWO things at the same time!', skewer: 'Two of theirs stand in one line, like dango on a stick!', pin: 'You can glue one of theirs to the spot!',
  disc: 'If somebody steps aside, the one behind can see EVERYTHING!', removeDef: 'One of theirs is only safe because of its friend. What if the friend was gone?', trap: 'One of theirs has nowhere to go! Poor thing. Anyway, get it!',
  stopMate: 'Your king is about to get checkmated! Stop that first, please!', stopTactic: 'They are planning something sneaky! Stop it before it happens!',
  saveMove: 'Somebody of yours is getting bullied! Can they walk away?', saveGuard: 'Somebody of yours is getting bullied! They need a friend next to them!', saveTake: 'Somebody of yours is getting bullied! You can take the bully!', saveBlock: 'Somebody of yours is getting bullied! Stand in the way!',
  castle: 'Your king wants to go to his little house! With the walls!', develop: 'Somebody is still asleep in the back row! Wake up, sleepyhead!', centre: 'The middle is the best place! That is where the stage is!', recapture: 'They took one of yours! Take it back! Fair is fair!',
  promo: 'The little one is almost there! Go go go!', passed: 'One of your pawns has a free road! Maybe it wants to go for a walk?', mateThreat: 'You can make a really scary face at their king!', openfile: 'Rooks love long hallways! There is one right there!',
  kingact: 'Not many pieces left! Your king can come out and play now!', opposition: 'The kings are having a staring contest! Think about where yours should stand!',
};
export const mikuIdea = k => IDEA[k] || 'Somebody in your team is bored! Give the laziest one a job!';

// ---------- after their move, when nothing is in danger: what could you do now? Taken from the engine's best line, said without the move
const NEXT = {
  develop: ['Idea: bring out a new piece.', 'Idea: wake up a piece that still sleeps at home.'], castle: ['Idea: your king could castle now.', 'Idea: put your king to safety.'], centre: ['Idea: take some space in the middle.'], openfile: ['Idea: a rook loves a road without pawns.'], seventh: ['Idea: send a rook deep into their camp.'],
  kingact: ['Idea: walk with your king. Now he is strong.', 'Idea: your king can help now.'], opposition: ['Idea: look where your king should stand.'], passed: ['Idea: push the pawn that nobody can stop.'], tradeUp: ['Idea: you have more pieces, so trade some.'], luft: ['Idea: give your king some air.'], outpost: ['Idea: find a strong home for your knight.'],
  kingatt: ['Idea: bring more pieces close to their king.'], active: ['Idea: which of your pieces does the least? Move that one.'], attack: ['Idea: attack something, then they have to run.'],
}, LOOK = ['free', 'pinnedDef', 'up', 'count', 'fork', 'skewer', 'disc', 'removeDef', 'trap', 'wins', 'sac', 'promo', 'mate', 'mateN'];
let lastIdea = [];
/** after a slip: what kind of chance it is, without telling where. every coach says these */
const CHANCE = {
  free: ['Something stands there without any protection.', 'One of their pieces has nobody who looks after it.', 'There is something for free. Find it!'], take: ['Look at that square! Can you take back?'], pinned: ['One of their guards cannot really help.'], enp: ['One of their pawns just walked past yours. En passant!'],
  up: ['One of your small pieces can take something bigger.', 'One trade is very good for you now.'], swap: ['You have more than they do. So trade something!'], count: ['Count! How many attack it, and how many protect it?', 'One of their pieces has too few guards.'],
  fork: ['One move, two targets!', 'One of your pieces can attack two of theirs at once.'], line: ['Look along the lines. Something stands behind something.', 'Rows, columns, diagonals. Look all the way to the end!'],
  trap: ['One of their pieces has no way out any more.'], guard: ['One of their pieces protects another one. What if it is gone?'],
  mate1: ['One move, and it is over. Find it!'], mate: ['Look at their king! Every check, one after the other.', 'Their king does not look good. Look at every check!'],
  wins: ['It takes more than one move, but something falls.', 'Start with checks and captures, and think one move further.'], sac: ['Sometimes you have to give something first.'], promo: ['One of your pawns can become a queen.'],
  attack: ['Attack something, and they have to answer.'], save: ['First take care of your own piece that is attacked.'], stop: ['They want something, too. Stop that first!'], calm: ['Your position just got better. Go on with a good, calm move.', 'That helps you. Go on with your plan.'],
}, KIND = { free: 'free', take: 'recapture', pinned: 'pinnedDef', enp: 'enp', up: 'up', swap: 'tradeUp trade', count: 'count', fork: 'fork', line: 'skewer pin disc', trap: 'trap', guard: 'removeDef', mate1: 'mate', mate: 'mateN mateThreat', wins: 'wins', sac: 'sac', promo: 'promo', attack: 'attack check threatens', save: 'saveMove saveGuard saveBlock saveTake', stop: 'stopMate stopTactic' }, KD = Object.fromEntries(Object.entries(KIND).flatMap(([k, v]) => v.split(' ').map(x => [x, k])));
let lastCh = ''; export const chance = k => { const l = CHANCE[KD[k] || 'calm'], o = l.filter(x => x !== lastCh); return (lastCh = (o.length ? o : l)[Math.floor(Math.random() * (o.length || l.length))]); };
const SLIP = ['Ooh! They slipped!', 'Did you see that?', 'Stop! Look closely!', 'That was not good for them!', 'Hehe. A mistake!', 'This is your moment!']; let lastSl = '';
/** the big words after a slip. "This is your moment!" only when there really is something to find */
export const slipped = k => { const c = KD[k] || 'calm', L = (c === 'calm' || c === 'attack' ? [SLIP[0], SLIP[3], SLIP[4]] : c === 'save' || c === 'stop' ? [SLIP[2], SLIP[3], SLIP[4]] : SLIP).filter(x => x !== lastSl); return (lastSl = L[Math.floor(Math.random() * L.length)]); };
export const CHANCES = [...Object.values(CHANCE).flat(), ...SLIP];
export const nextIdea = k => { if (LOOK.includes(k)) return Math.random() < .6 ? `Psst! ${chance(k)}` : ''; const l = NEXT[k]; if (!l || (lastIdea.slice(-2).includes(k) && Math.random() < .7)) return ''; lastIdea.push(k); return l[Math.floor(Math.random() * l.length)]; };
export const IDEAS = [...Object.values(NEXT).flat(), ...CHANCES.map(x => 'Psst! ' + x)];

// ---------- the king
const K = {
  check: ['AAAH! CHECK! Do something!', 'They are looking at me! WHY are they looking at me?!', 'Check! CHECK! I can only move ONE square!', 'Not the crown! NOT THE CROWN!'], castle: ['Oh thank goodness. A wall.', 'Finally. My slippers, please.', 'Nobody disturb me, please.'],
  end: ['Everybody is gone? Then I have to go out myself? With MY knees?', 'The endgame. My time to shine. Slowly.'], mated: ['Well. I was in the middle of a nap.'],
};
export const kevinLine = k => K[k][Math.floor(Math.random() * K[k].length)];
