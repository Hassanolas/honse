// Passing as a real player. How long nobody noticed, what to say about a game, and the words that go with it. Every number and every sentence about a game is true.
import { answer9 } from './special.js';
import { $, $$, el, esc, icon, clicks, toast, calm } from './ui.js';
import { state, save, getGame, xp } from './store.js';
import { profile } from './you.js';
import { play as snd } from './sound.js';
import { confetti } from './fx.js';
import { WORDS, GROUPS } from '../data/words.js';
import { mini } from './board.js';
import { dio } from './dio.js';
import { sq } from './chess.js';
import { coachImg, co } from './cast.js';

const OFF = ['blunder', 'mistake', 'miss'], mineOf = g => (g.steps || []).filter(s => s.turn === g.me && !s.lim), name = g => { const o = Array.isArray(g.opening) ? g.opening[1] : g.opening || g.op; return o ? String(o).split(/[:,]/)[0].replace(/ \(.*/, '') : ''; };
/** how many moves went by before the first one that gives you away. clean: there was none */
export function noticed(g) { const M = mineOf(g), i = M.findIndex(s => OFF.includes(s.c)); return { n: i < 0 ? M.length : i, all: M.length, clean: i < 0 }; }
const DRAWN = ['draw', 'agreed', 'repetition', 'stalemate', 'insufficient', '50move', 'timevsinsufficient'];
const real = g => g && g.steps && !g.fen && !g.fun && !g.duo && mineOf(g).length >= 8;
/** all games that count, the oldest first: [{ t, v, clean }] */
export const history = base => [...((base && base.games) || []).map(g => ({ ...g, at: g.at || (g.date || 0) * 1000 })), ...state.games.map(g => getGame(g.id)).filter(Boolean)].filter(real).sort((a, b) => a.at - b.at).map(g => { const x = noticed(g); return { t: g.at, v: x.n, clean: x.clean, id: g.id }; });
const mid = L => { const s = [...L].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };

// ---------- what to say about a game
const ME = { safety: 'I left a piece hanging', threats: 'I missed a threat', free: 'I missed a free piece', mates: 'I missed a mate', defence: 'I missed the mating threat', tacticsD: 'I ran into a tactic', trades: 'I misjudged a trade', count: 'I miscounted', forks: 'I missed a fork', pins: 'I missed a pin', skewers: 'I missed a skewer', discovered: 'I missed a discovered attack', trapping: 'I missed a chance to trap a piece', removing: 'I missed a tactic', kingsafety: 'my king got too open', endgames: 'I misplayed the endgame', pawnends: 'I misplayed the pawn endgame', promotion: 'I was too slow with the pawn', stalemate: 'I let it slip', time: 'I rushed it', opening: 'I lost time in the opening', plans: 'I lost the thread', combos: 'I missed a tactic', attack: 'I missed the attack' };
const an = w => (/^[aeiou]/i.test(w) ? 'an' : 'a'), cap = s => s[0].toUpperCase() + s.slice(1);
/** two or three sentences, the way people talk about their games at a club */
export function sayIt(g) {
  const M = mineOf(g), T = (g.steps || []).filter(s => s.turn !== g.me), won = g.res === 'win', lost = !won && !DRAWN.includes(g.res), op = name(g), o = [], big = L => L.map((s, i) => ({ s, i })).filter(x => (x.s.loss || 0) >= .1 && OFF.includes(x.s.c)).sort((a, b) => b.s.loss - a.s.loss)[0], w10 = M.length > 9 && M[9].wa !== undefined ? M[9].wa : null, mine = big(M), theirs = big(T), low = Math.min(...M.map(s => s.wa ?? 1)), lowAt = M.findIndex(s => s.wa === low), back = big(T.map((s, i) => (i >= lowAt ? s : { ...s, c: '' }))), top = Math.max(...M.map(s => s.wa ?? 0)), part = f => M.filter(s => s.wa !== undefined && f(s.wa)).length / (M.length || 1), end = M.length && M[M.length - 1].phase === 'endgame', at = x => `on move ${x.i + 1}`;
  const a = op ? `It was ${an(op)} ${op.replace(/ (Game|Opening)$/, '')}` : '', b = w10 === null ? '' : w10 > .64 ? 'I was clearly better out of the opening' : w10 > .55 ? 'I had a small edge after the opening' : w10 > .45 ? 'it was about equal after the opening' : w10 > .34 ? 'I was slightly worse after the opening' : 'I came out of the opening worse'; if (a && b) o.push(`${a}, and ${b}.`); else if (a || b) o.push(`${cap(a || b)}.`);
  if (lost) o.push(mine ? `Then ${ME[mine.s.why && mine.s.why.skill] || 'I blundered'} ${at(mine)}${(mine.s.wb || 0) > .74 && mine.i > 8 ? ', from a winning position' : ''}.` : 'There was no single mistake. I just got outplayed.'); else if (won) o.push(low < .22 && lowAt > 8 && back ? `I was lost at some point, but they let me back in ${at(back)}.` : theirs ? `They went wrong ${at(theirs)}, and ${end ? 'I converted the endgame' : 'after that it was technique'}.` : 'They never really went wrong. I just kept the pressure.'); else o.push(top > .75 ? 'I had winning chances, but I let it slip.' : part(w => w < .4) > .5 ? 'I was worse for a long time, and held it.' : part(w => w > .35 && w < .65) > .6 ? 'It was balanced almost the whole time.' : 'It went back and forth.');
  const W = won ? g.why || g.ores || '' : g.why || g.res; if (/time|clock/i.test(W)) o.push(won ? 'In the end it was the clock.' : 'And then the clock.'); else if (lost && M.length > 29 && (M[24].wa || 0) > .42) o.push('It was close for a long time.'); return o.join(' ');
}
/** both of it as a card. paper: for the newspaper of a lost game */
export function larpCard(g, { paper = false } = {}) {
  if (!real(g)) return ''; const x = noticed(g), R = (state.larp = state.larp || { best: 0 }), rec = x.n > (R.best || 0); if (rec) { R.best = x.n; save(); } const say = sayIt(g), head = x.clean ? 'Nobody noticed.' : x.n ? `Nobody noticed until move ${x.n + 1}.` : 'They noticed at once.', sub = rec && x.n > 4 ? 'Your longest so far!' : R.best > x.n ? `Your longest: ${R.best} moves` : '';
  return paper ? `<div class="x2 lrpx"><b>${head}</b><p>Until then, everybody thought this was a real player.${sub ? ` ${sub}${/[.!]$/.test(sub) ? '' : '.'}` : ''}</p><p class="lrq">“${esc(say)}”</p><button class="lrcp" data-copy="${esc(say)}">${icon('copy')}Say this</button></div>` : `<div class="lrp"><b>${head}</b>${sub ? `<small>${sub}</small>` : ''}<p>“${esc(say)}”</p><button class="lrcp" data-copy="${esc(say)}">${icon('copy')}Say this</button></div>`;
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-copy]'); if (!b) return; e.stopPropagation(); const t = b.dataset.copy; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { toast('Copied. Say it like you mean it.'); snd('tab'); }, () => toast(t)); }, true);

// ---------- the words
const K = () => { const L = (state.larp = state.larp || { best: 0 }); return (L.k = L.k || {}); };
/** the bars alone, for the numbers page */
export function larpBars(base) { const H = history(base).slice(-24); if (H.length < 3) return ''; const M = Math.max(12, ...H.map(x => x.v)), m = mid(H.slice(-10).map(x => x.v)); return `<button class="lrm9"><span class="lrb9">${H.map(x => `<i class="${x.clean ? 'ok' : ''}" style="height:${Math.max(4, 100 * x.v / M)}%"></i>`).join('')}</span><span>Around <b>move ${m + 1}</b> in your last games${icon('chevron-right')}</span></button>`; }
const knew = i => K()[i] > 0, gDone = g => GROUPS[g][2].every(knew), gOpen = g => state.set.lok === 0 || gDone(g) || GROUPS.slice(0, g).every((_, i) => gDone(i)), gNext = () => GROUPS.findIndex((_, i) => !gDone(i));
const bd = (w, cls = '') => (w[4] ? `<div class="wdb ${cls}">${dio(w[4], { arrow: w[5] ? [sq(w[5].slice(0, 2)), sq(w[5].slice(2))] : null, view: 'lesson', tilt: .5 })}</div>` : cls ? '' : `<div class="wdb wdf">${coachImg(co() || 'miku', ['talk', 'think', 'point', 'thumb', 'happy'][w[0].length % 5])}</div>`);
/** a group of words as one row */
const gRow = g => { const [t, ic, L] = GROUPS[g], n = L.filter(knew).length, op = gOpen(g); return `<button class="${op ? '' : 'lkr'}" style="--c:#c9a66b" data-do="${op ? 'wrd' : 'wlk'}" data-x="${g}"><i class="nn9">${icon(!op ? 'lock' : n === L.length ? 'check' : ic)}</i><span><b>${t}</b><small>${op ? L.map(i => WORDS[i][0]).join(', ') : `${L.length} words`}</small></span>${op ? `<em>${n} of ${L.length}</em>${icon('chevron-right')}` : ''}</button>`; };
/** for the Learn page: the next words, and the way to the rest */
export function wordRows() { const g = gNext(), k = WORDS.filter((_, i) => knew(i)).length; return `<section class="sec"><h2 class="hrow">Talk like a player<small>${k} of ${WORDS.length} words</small></h2><div class="lsx">${g < 0 ? '' : gRow(g)}<button style="--c:#c9a66b" data-do="lrp">${icon('venetian-mask')}<span><b>Pass as a player</b><small>All words, and how long nobody notices</small></span>${icon('chevron-right')}</button></div></section>`; }
const wlk = () => { const g = gNext(); toast(g < 0 ? 'Locked.' : `Locked. First: ${GROUPS[g][0]}`); };
/** the page */
export function larp(host, o, nav) {
  let alive = true, base = null; const draw = () => {
    const H = history(base), last = H.slice(-10).map(x => x.v), was = H.slice(-20, -10).map(x => x.v), best = Math.max((state.larp || {}).best || 0, ...H.map(x => x.v), 0), now = mid(last), d = was.length > 4 ? now - mid(was) : 0, clean = H.filter(x => x.clean).length, known = WORDS.filter((_, i) => knew(i)).length, M = Math.max(12, ...H.slice(-24).map(x => x.v));
    host.innerHTML = `<div class="page lrpg"><button class="b g s bck" data-do="up">${icon('arrow-left')}Learn</button><header class="pt"><span class="sy" style="background:#c9a66b">${icon('venetian-mask')}</span><div><h1>Pass as a player</h1><p class="sub">How long until somebody notices?</p></div></header>${H.length ? `<section class="lrt"><div><small>Right now they notice around</small><b>move ${now + 1}</b>${d ? `<em class="${d > 0 ? 'up' : ''}">${d > 0 ? `${d} moves later than before` : `${-d} moves earlier than before`}</em>` : ''}</div><div class="lrb9" aria-label="Your last games">${H.slice(-24).map(x => `<i class="${x.clean ? 'ok' : ''}" style="height:${Math.max(4, 100 * x.v / M)}%" title="${x.clean ? 'Nobody noticed' : `Until move ${x.v + 1}`}"></i>`).join('')}</div><p class="note">Every bar is a game: how many moves before the first real mistake. Gold: nobody noticed at all. Your longest: ${best}. Clean games: ${clean}.</p></section>` : '<p class="note">Play a game, and here you see how long you passed.</p>'}
    ${known > 7 ? `<button class="b p big wide lrgo" data-do="test">${icon('play')}Would they believe you?</button>` : ''}<section class="sec"><h2 class="hrow">Words that real players use<small>${known} of ${WORDS.length}</small></h2><div class="lsx">${GROUPS.map((_, g) => gRow(g)).join('')}</div></section></div>`;
  };
  const open1 = g => (gOpen(g) ? group(host, g, () => alive && (host.scrollTop = 0, draw()), () => alive && (gNext() >= 0 ? open1(gNext()) : draw())) : wlk());
  if (o && o.g !== undefined && GROUPS[o.g] && gOpen(o.g)) open1(o.g); else draw(); profile(getGame).then(x => { if (alive) { base = x.base; if ($('.lrpg', host)) draw(); } }); clicks(host, { up: () => nav('learn'), wrd: x => open1(+x), wlk, test: () => test(host, () => alive && draw()) }); return { destroy() { alive = false; } };
}
const sayQ = s => `“${esc(s)}”`;
/** four words, one after the other, then the question: what do you say? what went wrong comes again */
function group(host, g, back, next) {
  const L = GROUPS[g][2]; let i = 0; host.scrollTop = 0; const show = () => {
    const w = WORDS[L[i]]; host.innerHTML = `<div class="page slim wd1"><header class="wdh"><button class="b g s" data-e="x">${icon('arrow-left')}${esc(GROUPS[g][0])}</button><span class="dts">${L.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</span></header>${bd(w)}<div class="wdt"><h1>${esc(w[0])}</h1><p>${esc(w[1])}</p><q>${esc(w[2])}</q><small>${esc(w[3])}</small></div><div class="act4 two"><button class="b big" data-e="b" ${i ? '' : 'disabled'}>${icon('arrow-left')}Back</button><button class="b p big" data-e="n">${i === L.length - 1 ? 'Now you' : 'Next'}${icon('arrow-right')}</button></div></div>`;
    const t = $('.wd1', host); if (!calm()) for (const [k, x] of [...t.querySelectorAll('.wdb,.wdt')].entries()) x.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: k * 70, fill: 'backwards', easing: 'ease-out' });
    t.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (!b) return; snd('tab'); if (b.dataset.e === 'x') return back(); i += b.dataset.e === 'b' ? -1 : 1; if (i >= L.length) quiz(host, [...L], { t: GROUPS[g][0], all: true, done: n => end(n) }, back); else show(); });
  }, end = n => { const nx = gNext(); xp(n, 'larp'); confetti(80); snd('win'); host.innerHTML = `<div class="page slim lrq1 end"><strong>${icon('check')}</strong><h1>${['Say it often. Nobody asks.', 'You sound dangerous.', 'Four words richer.', 'Somebody will nod at you.'][g % 4]}</h1><p class="sub">${L.map(j => esc(WORDS[j][0])).join(', ')}</p><div class="act4 two"><button class="b big" data-e="b">${icon('arrow-left')}All words</button>${nx >= 0 ? `<button class="b p big" data-e="a">Next: ${esc(GROUPS[nx][0])}</button>` : ''}</div></div>`; host.firstChild.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) (b.dataset.e === 'a' ? next() : back()); }); };
  show();
}
/** eight situations out of everything that was learned */
function test(host, back) {
  const k = K(), Q = WORDS.map((_, i) => i).filter(knew).sort((a, b) => (k[a] || 0) - (k[b] || 0) + (Math.random() - .5) * 1.4).slice(0, 8);
  quiz(host, Q, { t: 'What do you say?', done: n => { xp(n, 'larp'); if (n >= 7) { confetti(80); snd('win'); } else snd('star'); host.innerHTML = `<div class="page slim lrq1 end"><strong>${n} of ${Q.length}</strong><h1>${n === Q.length ? 'They would hand you the microphone.' : n >= 6 ? 'They believe you.' : n >= 4 ? 'They look at each other.' : 'Just nod, and say nothing.'}</h1><div class="act4 two"><button class="b big" data-e="b">${icon('arrow-left')}Back</button><button class="b p big" data-e="a">${icon('rotate-ccw')}Again</button></div></div>`; host.firstChild.addEventListener('click', e => { const b = e.target.closest('[data-e]'); if (b) (b.dataset.e === 'a' ? test(host, back) : back()); }); } }, back);
}
/** a situation, three lines. which one fits? all: until every one was right once */
function quiz(host, Q, o, back) {
  const k = K(), n0 = Q.length; let i = 0, good = 0; const mix2 = L => L.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]); if (o.all) Q = mix2(Q); const ask = () => {
    if (i >= Q.length) return o.done(good); const q = Q[i], pool = WORDS.map((_, j) => j).filter(j => j !== q && (n0 > 4 || o.all ? knew(j) || Q.includes(j) : true)), L = mix2([q, ...mix2(pool).slice(0, 2)]); host.scrollTop = 0;
    host.innerHTML = `<div class="page slim lrq1"><header class="wdh"><button class="b g s" data-e="x">${icon('x')}Stop</button><span class="dts">${Q.map((_, j) => `<i class="${j < i ? 'on' : ''}"></i>`).join('')}</span></header><h1>What do you say?</h1>${bd(WORDS[q], 'sm')}<p class="lrsi">${esc(WORDS[q][3])}</p><div class="lra">${L.map(j => `<button data-j="${j}">${sayQ(WORDS[j][2])}</button>`).join('')}</div><div class="lre"></div></div>`; $('[data-e=x]', host).addEventListener('click', back);
    let done = false; $('.lra', host).addEventListener('click', e => { const b = e.target.closest('[data-j]'); if (!b || done) return; done = true; const ok = +b.dataset.j === q; answer9(b, ok); if (ok) good++; else if (o.all) Q.push(q); k[q] = Math.max(o.all ? 0 : -1, Math.min(3, (k[q] || 0) + (ok ? 1 : -1))); save(); snd(ok ? 'good' : 'bad'); $$('[data-j]', host).forEach(x => x.classList.add(+x.dataset.j === q ? 'ok' : x === b ? 'no' : 'off')); const n = el(`<div><p><b>${esc(WORDS[q][0])}.</b> ${esc(WORDS[q][1])}${ok ? '' : `<br>${sayQ(WORDS[+b.dataset.j][2])} is for something else: ${esc(WORDS[+b.dataset.j][1][0].toLowerCase() + WORDS[+b.dataset.j][1].slice(1))}`}</p><button class="b p big wide">Next${icon('arrow-right')}</button></div>`); $('.lre', host).append(n); $('button', n).addEventListener('click', () => { i++; ask(); }); if (!calm()) n.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 180 }); $('button', n).scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); });
  }; ask();
}
