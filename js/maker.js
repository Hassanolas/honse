// Make your own opponent: a doll out of ink. Head, eyes, mouth, hair, something extra, one colour. Then a name, a level, a way of playing and what it says.
import { $, $$, el, esc, icon, clicks, toast, pick, sheet } from './ui.js';
import { state, save } from './store.js';
import { play as snd, wake, babble } from './sound.js';
import { power, STYLES } from './mikubot.js';
import { botById } from './bots.js';

const K = '#0e0e12', W = '#f3f0e8', st = (w = 5) => `stroke="${W}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
/** the shape of the head: [path, how wide the face is, where its middle is] */
const HEAD = {
  ball: ['M100 34C132 34 152 57 152 86C152 116 130 136 100 136C70 136 48 116 48 86C48 57 68 34 100 34Z', 1, 90],
  egg: ['M100 24C128 24 143 54 143 86C143 116 126 138 100 138C74 138 57 116 57 86C57 54 72 24 100 24Z', .88, 90],
  box: ['M60 42L140 38Q149 38 149 47L151 126Q151 135 142 135L58 136Q49 136 49 127L51 50Q51 42 60 42Z', 1, 88],
  tower: ['M52 62L50 36L68 36L69 48L88 48L88 35L112 35L112 48L131 48L132 36L150 36L148 62L144 134L56 134Z', .94, 94],
  drop: ['M100 20C108 38 148 62 148 96C148 122 127 138 100 138C73 138 52 122 52 96C52 62 92 38 100 20Z', .94, 99],
  sheet: ['M100 26C132 26 148 52 149 84L154 138L138 128L126 142L112 130L100 143L88 130L74 142L62 128L46 138L51 84C52 52 68 26 100 26Z', .96, 84],
};
const E = {
  dots: c => `<circle cx="-22" cy="0" r="7.5" fill="${W}"/><circle cx="22" cy="0" r="7.5" fill="${W}"/>`,
  rings: c => `<g fill="none" ${st(4.5)}><circle cx="-22" cy="0" r="13"/><circle cx="22" cy="0" r="13"/></g><circle cx="-20" cy="2" r="4.5" fill="${c}"/><circle cx="24" cy="2" r="4.5" fill="${c}"/>`,
  sewn: c => `<g ${st(5)}><path d="M-31 -8L-14 8M-14 -8L-31 8M14 -8L31 8M31 -8L14 8"/></g>`,
  button: c => `<circle cx="-22" cy="0" r="13" fill="${c}" ${st(3.5)}/><circle cx="22" cy="0" r="8" fill="${W}"/><g fill="${K}"><circle cx="-26" cy="-4" r="2.3"/><circle cx="-18" cy="-4" r="2.3"/><circle cx="-26" cy="4" r="2.3"/><circle cx="-18" cy="4" r="2.3"/></g>`,
  tired: c => `<path d="M-35 -2A13 13 0 0 0 -9 -2ZM9 -2A13 13 0 0 0 35 -2Z" fill="${W}"/><circle cx="-21" cy="3" r="4.5" fill="${K}"/><circle cx="23" cy="3" r="4.5" fill="${K}"/><path d="M-37 -3L-7 -3M7 -3L37 -3" ${st(5)}/>`,
  one: c => `<circle cx="0" cy="0" r="21" fill="${W}"/><circle cx="2" cy="2" r="10" fill="${c}"/><circle cx="2" cy="2" r="4.5" fill="${K}"/>`,
  slits: c => `<path d="M-34 -6L-12 3M34 -6L12 3" ${st(7)}/><path d="M-27 6L-16 8M27 6L16 8" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`,
  big: c => `<ellipse cx="-22" cy="2" rx="14" ry="18" fill="${W}"/><ellipse cx="22" cy="2" rx="14" ry="18" fill="${W}"/><ellipse cx="-20" cy="6" rx="7" ry="10" fill="${K}"/><ellipse cx="24" cy="6" rx="7" ry="10" fill="${K}"/><circle cx="-23" cy="1" r="3" fill="${c}"/><circle cx="21" cy="1" r="3" fill="${c}"/>`,
};
/** happy and sad bend it */
const M = {
  line: (c, b) => `<path d="M-16 0Q0 ${b * 15} 16 0" fill="none" ${st(5)}/>`,
  sewn: (c, b) => `<path d="M-24 0Q0 ${b * 18} 24 0" fill="none" ${st(4)}/><g ${st(3.5)}>${[-16, -5.5, 5.5, 16].map(x => { const y = b * 9 * (1 - (x / 24) ** 2); return `<path d="M${x} ${(y - 6).toFixed(1)}V${(y + 6).toFixed(1)}"/>`; }).join('')}</g>`,
  teeth: (c, b) => `<path d="M-25 ${-4 - b * 3}Q0 ${b * 12} 25 ${-4 - b * 3}Q22 ${15 + b * 4} 0 ${16 + b * 5}Q-22 ${15 + b * 4} -25 ${-4 - b * 3}Z" fill="${W}"/><path d="M-20 ${5 + b * 2}L-13 ${9 + b * 3}L-7 ${3 + b * 4}L0 ${10 + b * 4}L7 ${3 + b * 4}L13 ${9 + b * 3}L20 ${5 + b * 2}" fill="none" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>`,
  small: (c, b) => (b > .5 ? `<path d="M-7 -2Q0 9 7 -2Z" fill="${W}"/>` : b < -.5 ? `<ellipse cx="0" cy="2" rx="5" ry="7" fill="${W}"/>` : `<path d="M-5 0H5" ${st(5)}/>`),
  tongue: (c, b) => `<path d="M-19 -3Q0 ${5 + b * 9} 19 -3" fill="none" ${st(5)}/><path d="M1 ${3 + b * 4}Q3 19 10 18Q17 15 13 ${1 + b * 2}Z" fill="${c}" ${st(3)}/>`,
  none: (c, b) => (b > .5 ? `<path d="M-9 0Q0 8 9 0" fill="none" ${st(4)}/>` : b < -.5 ? `<path d="M-9 5Q0 -3 9 5" fill="none" ${st(4)}/>` : ''),
};
/** behind the head, and in front of it */
const H = {
  none: () => ['', ''],
  bob: c => [`<path d="M46 122C34 82 46 24 100 22C154 24 166 82 154 122L140 126L142 80L58 80L60 126Z" fill="${K}" ${st()}/>`, `<path d="M52 74C60 46 80 34 100 34C122 34 142 48 148 74C128 62 112 58 100 74C90 58 70 60 52 74Z" fill="${K}" ${st()}/>`],
  spikes: c => ['', `<path d="M48 78L30 56L54 52L44 24L74 38L82 8L102 32L124 8L130 38L158 26L148 54L170 60L152 78C140 58 122 50 100 50C78 50 60 58 48 78Z" fill="${K}" ${st()}/>`],
  tails: c => [`<path d="M56 50C22 36 10 70 18 104C20 128 10 142 4 150C30 148 42 126 42 100C42 78 50 66 58 62ZM144 50C178 36 190 70 182 104C180 128 190 142 196 150C170 148 158 126 158 100C158 78 150 66 142 62Z" fill="${K}" ${st()}/>`, `<path d="M52 72C58 44 78 32 100 32C122 32 142 44 148 72L128 58L116 72L100 56L84 72L72 58Z" fill="${K}" ${st()}/><circle cx="52" cy="54" r="8" fill="${c}" ${st(3.5)}/><circle cx="148" cy="54" r="8" fill="${c}" ${st(3.5)}/>`],
  fringe: c => ['', `<path d="M50 78C50 44 76 26 104 26C134 26 154 48 152 84C140 62 126 54 118 50C112 76 84 100 50 104C56 96 56 88 50 78Z" fill="${K}" ${st()}/><path d="M86 42C78 58 70 70 62 80" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`],
  hood: c => [`<path d="M100 10C148 12 170 56 166 104C164 132 156 152 148 164L52 164C44 152 36 132 34 104C30 56 52 12 100 10Z" fill="${K}" ${st()}/>`, `<path d="M100 28C70 30 54 58 54 92C54 114 62 132 74 142M100 28C130 30 146 58 146 92C146 114 138 132 126 142" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`],
  bun: c => [`<circle cx="100" cy="20" r="17" fill="${K}" ${st()}/>`, `<path d="M50 80C50 46 72 32 100 32C128 32 150 46 150 80C136 62 120 54 100 54C80 54 64 62 50 80Z" fill="${K}" ${st()}/><path d="M86 33L114 33" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`],
};
const X = {
  none: () => '',
  phones: c => `<path d="M46 84C42 42 70 20 100 20C130 20 158 42 154 84" fill="none" ${st(8)}/><rect x="34" y="74" width="20" height="36" rx="9" fill="${c}" ${st(4)}/><rect x="146" y="74" width="20" height="36" rx="9" fill="${c}" ${st(4)}/>`,
  plaster: c => `<g transform="rotate(-24 130 62)"><rect x="110" y="54" width="40" height="15" rx="7" fill="${W}"/><path d="M126 56V67M133 56V67" stroke="${c}" stroke-width="3"/></g>`,
  bow: c => `<path d="M100 32C84 10 62 12 64 30C64 46 84 46 100 32C116 10 138 12 136 30C136 46 116 46 100 32Z" fill="${c}" ${st(4)}/><circle cx="100" cy="32" r="6.5" fill="${K}" ${st(3.5)}/>`,
  glasses: c => `<g fill="none" ${st(5)}><rect x="58" y="74" width="36" height="28" rx="9"/><rect x="106" y="74" width="36" height="28" rx="9"/><path d="M94 86H106"/></g><path d="M64 96L74 80M112 96L122 80" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`,
  horns: c => `<path d="M64 46C48 40 42 22 50 8C56 24 68 30 80 34ZM136 46C152 40 158 22 150 8C144 24 132 30 120 34Z" fill="${c}" ${st(4)}/>`,
  crown: c => `<path d="M64 42L58 10L80 24L100 4L120 24L142 10L136 42Z" fill="${c}" ${st(4.5)}/>`,
  tear: c => `<path d="M74 104C80 114 82 120 82 125A8 8 0 0 1 66 125C66 120 68 114 74 104Z" fill="${c}"/>`,
  thread: c => `<path d="M58 148C80 160 120 160 142 148M84 156C80 176 92 186 84 200M84 156L100 162" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
};
const C = ['#c3122d', '#39c5bb', '#ff8ac0', '#ffc94d', '#8f7bff', '#5fa8e8', '#8fca57', '#f3f0e8'], PART = [['head', HEAD, 'Head'], ['eyes', E, 'Eyes'], ['mouth', M, 'Mouth'], ['hair', H, 'Hair'], ['more', X, 'And']];
/** the whole doll. mood: neutral, happy or sad */
export function doll(d, mood = 'neutral', bg = true) {
  const c = C[d.c] || C[0], [path, w, y] = HEAD[d.head] || HEAD.ball, [back, front] = (H[d.hair] || H.none)(c), b = mood === 'happy' ? 1 : mood === 'sad' ? -1 : 0, brow = mood === 'sad' && d.eyes !== 'one' ? `<path d="M-33 -19L-15 -25M33 -19L15 -25" ${st(4)}/>` : '', low = d.hair === 'hood';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="512" height="512">${bg ? '' : ''}${low ? back : ''}<path d="M58 200C60 172 74 158 78 142L122 142C126 158 140 172 142 200Z" fill="${K}" ${st()}/><ellipse cx="100" cy="146" rx="31" ry="9" fill="${K}" ${st()}/>${low ? '' : back}<path d="${path}" fill="${K}" ${st()}/><g transform="translate(100 ${y}) scale(${w} 1)">${E[d.eyes] ? E[d.eyes](c) : ''}${brow}<g transform="translate(0 28)">${M[d.mouth] ? M[d.mouth](c, b) : ''}</g></g>${front}${d.more === 'glasses' || d.more === 'tear' ? `<g transform="translate(0 ${y - 88})">${X[d.more](c)}</g>` : (X[d.more] || X.none)(c)}</svg>`;
}
// ---------- the pictures: everywhere in the app they are files called img/bots/own-3_happy.webp. these ones don't exist, so they get drawn
const PIC = new Map(), OWN = /img\/bots\/(own-\d+)_(\w+)\.webp/, L = () => (state.own9 = state.own9 || []), one9 = id => L().find(x => x.id === id) || (state.bs9 && state.bs9.id === id ? state.bs9 : undefined);
/** somebody for one fight only. nobody made them, and they are on no list */
export function stage9(d) { state.bs9 = d; save(); }
export function dollPic(u) { const m = OWN.exec(u); if (!m) return null; const d = one9(m[1]); if (!d) return null; const k = `${m[2]}|${JSON.stringify(d.f)}`; if (!PIC.has(k)) PIC.set(k, 'data:image/svg+xml,' + encodeURIComponent(doll(d.f, m[2]))); return PIC.get(k); }
const swap = i => { const u = i.getAttribute('src'), p = u && OWN.test(u) && dollPic(u); if (p) i.src = p; };
if (typeof document !== 'undefined' && globalThis.MutationObserver) { addEventListener('error', e => { if (e.target && e.target.tagName === 'IMG') swap(e.target); }, true); new MutationObserver(Q => { for (const m of Q) { if (m.type === 'attributes') { swap(m.target); continue; } for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.tagName === 'IMG') swap(n); else if (n.firstElementChild) n.querySelectorAll('img[src*="img/bots/own-"]').forEach(swap); } } }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] }); }

// ---------- as an opponent
const SAY = { hi: ['Hello. I am new here.', 'Somebody made me. Was it you?'], take: ['Mine now.', 'Thank you.'], lost: ['Ow.', 'I needed that.'], check: ['Check.'], win: ['I won. Did you make me too strong?'], lose: ['You made me. You can beat me.'] }, made = new Map();
export function ownBot(id) { const d = one9(id); if (!d) return undefined; const k = JSON.stringify(d); if (made.get(id) && made.get(id).k9 === k) return made.get(id); const s = { ...SAY, ...(d.w ? { win: [d.w] } : {}), ...(d.l ? { lose: [d.l] } : {}), ...(d.h ? { hi: [d.h] } : {}) }, b = { id, name: d.n, lvl: d.lv, col: C[d.f.c] || C[0], job: 'Made by you', about: 'You made this one. So it is your fault.', train: 'Whatever you like', say: s, own9: 1, k9: k, ...power(d.lv) }; if (d.st) b.style = d.st; made.set(id, b); return b; }
export const owns = () => L().map(d => d.id);
const any = () => ({ ...Object.fromEntries(PART.map(([k, T]) => [k, pick(Object.keys(T))])), c: Math.floor(Math.random() * C.length) }), NAMES = ['Mono', 'Ash', 'Needle', 'Button', 'Moth', 'Static', 'Ink', 'Patch', 'Hollow', 'Velvet', 'Crumb', 'Wick', 'Soot', 'Echo', 'Pin'];
export function maker(host, o, nav) {
  let d = null; const levels = n => (n < 400 ? 'Very easy' : n < 800 ? 'Easy' : n < 1200 ? 'Medium' : n < 1700 ? 'Hard' : n < 2300 ? 'Very hard' : 'Cruel');
  const list = () => { d = null; const A = L(); host.innerHTML = `<div class="page mkp9"><header class="pt"><span class="sy" style="background:var(--acc)">${icon('scissors')}</span><div><h1>Create an opponent</h1><p class="sub">Build your own opponent and play against them.</p></div></header><div class="mkl9">${A.map(x => `<div class="mkc9"><button data-do="play" data-x="${x.id}"><img src="img/bots/${x.id}_neutral.webp" alt=""><b>${esc(x.n)}</b><small>Level ${x.lv}${x.won ? `, beaten ${x.won === 1 ? 'once' : `${x.won} times`}` : ''}</small></button><button class="mke9" data-do="edit" data-x="${x.id}" aria-label="Change ${esc(x.n)}">${icon('pencil')}</button></div>`).join('')}${A.length < 8 ? `<div class="mkc9 nw9"><button data-do="new">${icon('plus')}<b>New opponent</b></button></div>` : ''}</div></div>`; };
  const edit = x => {
    d = x ? JSON.parse(JSON.stringify(x)) : { id: '', n: pick(NAMES), lv: Math.max(200, Math.round((state.elo || 400) / 50) * 50), st: '', f: any() }; host.innerHTML = `<div class="page mkp9"><div class="mkw9"><div class="mkv9"><div class="mkd9"></div><div class="row"><button class="b" data-do="dice">${icon('dices')}Surprise me</button><button class="b" data-do="mood" aria-label="Another mood">${icon('smile')}</button></div></div><div class="mko9">${PART.map(([k, T, t]) => `<div class="mkr9"><b>${t}</b><div>${Object.keys(T).map(v => `<button data-do="set" data-x="${k}:${v}" aria-label="${t}: ${v}"></button>`).join('')}</div></div>`).join('')}<div class="mkr9 clr9"><b>Colour</b><div>${C.map((c, i) => `<button data-do="set" data-x="c:${i}" style="background:${c}" aria-label="Colour ${i + 1}"></button>`).join('')}</div></div>
      <label class="mkf9"><b>Name</b><input type="text" maxlength="14" data-f="n" value="${esc(d.n)}"></label><label class="mkf9"><b>Level <em></em></b><input type="range" min="200" max="2800" step="50" data-f="lv" value="${d.lv}"></label><div class="mkr9 sy9"><b>How it plays</b><div>${Object.entries(STYLES).filter(([k]) => !['me', 'against', 'rnd'].includes(k)).map(([k, [t, , i]]) => `<button data-do="sty" data-x="${k}">${icon(i)}${t}</button>`).join('')}</div></div><label class="mkf9"><b>Says hello</b><input type="text" maxlength="60" data-f="h" placeholder="${esc(SAY.hi[0])}" value="${esc(d.h || '')}"></label><label class="mkf9"><b>Says when it wins</b><input type="text" maxlength="60" data-f="w" placeholder="${esc(SAY.win[0])}" value="${esc(d.w || '')}"></label><label class="mkf9"><b>Says when it loses</b><input type="text" maxlength="60" data-f="l" placeholder="${esc(SAY.lose[0])}" value="${esc(d.l || '')}"></label>
      <div class="row wrap"><button class="b p big" data-do="ok">${icon('check')}Done</button><button class="b big" data-do="back">Back</button>${d.id ? `<button class="b big" data-do="del" aria-label="Delete">${icon('trash-2')}</button>` : ''}</div></div></div></div>`; let mood = 0; const MO = ['neutral', 'happy', 'sad'];
    const draw = () => { $('.mkd9', host).innerHTML = doll(d.f, MO[mood]); $$('[data-do=set]', host).forEach(b => { const [k, v] = b.dataset.x.split(':'), on = String(d.f[k]) === v; b.setAttribute('aria-pressed', on); if (k !== 'c') { const f = { ...d.f, [k]: v }, s = JSON.stringify(f); if (b.dataset.s !== s) { b.dataset.s = s; b.innerHTML = doll(f); } } }); $$('[data-do=sty]', host).forEach(b => b.setAttribute('aria-pressed', b.dataset.x === (d.st || ''))); $('.mkf9 em', host).textContent = `${d.lv}, ${levels(d.lv).toLowerCase()}`; };
    edit.draw = draw; edit.mood = () => { mood = (mood + 1) % 3; draw(); }; $$('[data-f]', host).forEach(i => { i.oninput = () => { d[i.dataset.f] = i.type === 'range' ? +i.value : i.value; if (i.type === 'range') draw(); }; }); draw(); host.scrollTop = 0;
  };
  clicks(host, { new: () => { snd('tab'); edit(null); }, edit: id => { snd('tab'); edit(L().find(x => x.id === id)); }, set: x => { const [k, v] = x.split(':'); d.f[k] = k === 'c' ? +v : v; snd('pop'); edit.draw(); }, sty: k => { d.st = k; snd('tab'); edit.draw(); }, dice: () => { d.f = any(); snd('select'); edit.draw(); }, mood: () => edit.mood(), back: () => list(), del: () => { const s = sheet(`<h2 class="h">Take ${esc(d.n)} apart?</h2><div class="row"><button class="b p" data-do="x">Keep</button><button class="b" id="dl9">${icon('scissors')}Take apart</button></div>`); $('#dl9', s.root).onclick = () => { state.own9 = L().filter(x => x.id !== d.id); save(); s.close(); snd('slash'); list(); }; },
    ok: () => { const nm = (d.n || '').trim(); d.n = (d.n || '').trim() || pick(NAMES); if (!d.id) { d.id = `own-${(state.own8 = (state.own8 || 0) + 1)}`; L().push(d); } else state.own9 = L().map(x => (x.id === d.id ? d : x)); save(); snd('star'); wake(); list(); toast(`${nm || 'Somebody'} is here`); },
    play: id => { const b = botById(id); nav('game', { bot: b.id, me: Math.random() < .5 ? 'w' : 'b', clock: null, coach: true, fun: 'free' }); } });
  void babble; void el; list(); return {};
}
/** it lost against its maker */
export function ownWon(id) { const x = L().find(q => q.id === id); if (x) { x.won = (x.won || 0) + 1; save(); } }
