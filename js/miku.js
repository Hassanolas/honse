// Miku, the coach: her camera, her words with pictures, and her patience. Nothing goes on before she is done.
import { el, $, $$, wait, pick, calm, icon } from './ui.js';
import { blip, play } from './sound.js';
import { pokes } from './talk.js';
import { quip1, moodHi } from './persona.js';
import { fresh } from './said.js';
import { MORE_Q, MORE_HUNG } from './lines.js';
import { more, MIKU2 } from './quips2.js';
import { RQ, RHUNG, chat as rookOn, say as rookChat } from './rooktalk.js';
import { fxOn } from './fx.js';
import { CLASS } from './coach.js';
import { CAST, pic, moodOf, honseLine, stage, co, coName, face, flaps, paint, warmFaces, coachImg, sheetOf, hello } from './cast.js';
import { rich, words, squares } from './say.js';
import { speak, hush, onTalk, on as voiceOn, canSpeak, wake, load, warm } from './voice.js';
import { state, save } from './store.js';
import { aliveOn, go, swayOn } from './alive.js';

const MOODS = ['wait', 'watch', 'hope', 'neutral', 'happy', 'talk', 'point', 'think', 'shock', 'scream', 'facepalm', 'sad', 'cry', 'sus', 'angry', 'hype', 'mind', 'thumb', 'oops', 'wow', 'snap', 'hint', 'phew'], BG = { snap: 'dark', shock: 'pink', scream: 'pink', oops: 'pink', angry: 'pink', sad: 'blue', cry: 'blue', hype: 'gold', mind: 'gold', wow: 'gold' };
export const HON = { mood: 'neutral' };
/** a figure for cards and heroes */
export const figure = (m, c = '', who = 'miku') => `<div class="bod ${c}">${who === 'miku' ? coachImg(co(), m, 'fim') : `<img class="fim${who === 'honse' ? ' hav' : ''}" src="${pic(who, m)}" alt="" draggable="false">`}</div>`;
/** her two pictures with all faces, before they are needed */
export const preload = () => { warmFaces(co()); };

/** how long one word takes to appear, in milliseconds */
export const PACE = { slow: 190, normal: 125, fast: 70 }; const pace = () => PACE[state.set.pace] || PACE.normal;
/** the same setting for everything that moves by itself: beat(1500) waits longer for somebody who likes it slow */
export const tempo = () => ({ slow: 1.4, fast: .65 })[state.set.pace] || 1; export const beat = ms => wait(ms * tempo());

const LIVE = new Set();
/** a painting that is not needed any more gives its memory back at once. phones have very little for them, and when it is full, pictures flicker or stay empty */
export const drain = r => { for (const c of r.querySelectorAll('canvas')) c.width = c.height = 0; };
/** boxes that left the page let go of everything */
export const sweep = () => { for (const r of LIVE) { if (r.root.isConnected) r.was = 1; else if (r.was || Date.now() - r.t0 > 5000) { LIVE.delete(r); r.gone(); } } };
addEventListener('coach', () => { sweep(); for (const r of LIVE) r.again(); });
/** her box. say({mood, badge, head, text, big, loud, line, hon, extra, instant}) resolves when everybody could read it (true) or when something else came (false) */
export class Miku {
  constructor(host) {
    this.root = el(`<section class="coach" aria-label="${coName()}, your coach"><div class="cam"><div class="rays"></div><b class="tag">${coName()}</b><button class="mute" hidden></button><div class="bod lead"><div class="fw"><canvas class="fim" width="380" height="380"></canvas><canvas class="fim fm2" width="380" height="380"></canvas></div></div><b class="jd" hidden></b></div><div class="say" aria-live="polite"><div class="txs"><h2></h2><p></p></div><div class="ftr"><button class="pgb" hidden aria-label="Next page"></button><div class="xt"></div><div class="slot"></div></div><button class="prv" hidden aria-label="What did she say before?" title="What did she say before?">${icon('rotate-ccw')}</button></div></section>`);
    host.append(this.root); const $1 = s => $(s, this.root); this.cam = $1('.cam'); this.bod = $1('.bod'); this.img = $1('.fim'); this.im2 = $1('.fm2'); paint(this.img, co(), this.key = face(co(), 'neutral')); this.lips(); this.box = $1('.say'); this.sc = $1('.txs'); this.slot = $1('.slot'); this.pb = $1('.pgb'); this.tops = [0]; this.pg = 0; this.h = $1('h2'); this.p = $1('.say p'); this.xt = $1('.xt'); this.mt = $1('.mute'); this.jd = $1('.jd'); this.pv = $1('.prv'); this.n = 0; this.pv.addEventListener('click', e => { e.stopPropagation(); this.before(); }); this.cur = Promise.resolve(true); preload(); new MutationObserver(() => this.tight()).observe(this.pb.parentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] }); /* a button that comes later has to fit, too */ this.sound(); rookOn(this.root); load().then(() => { this.sound(); warm(QUIPS); });
    this.cam.addEventListener('click', e => { if (!e.target.closest('.mute')) this.poke(); }); this.mt.addEventListener('click', () => { wake(); state.set.vo = state.set.vo === 0 ? 1 : 0; save(); if (!state.set.vo) hush(); else if (this.last) speak(this.last); this.sound(); });
    this.box.addEventListener('click', e => { const w = e.target.closest('.pw'); if (w && w.dataset.sq) return void this.ping([w.dataset.sq]); if (e.target.closest('button,a,.ftr')) return; if (this.tops.length > 1) return this.flip(); if (!this.over) this.skip(); }); this.pb.addEventListener('click', e => { e.stopPropagation(); this.flip(); });
    const F = $1('.ftr'); (this.mo = new MutationObserver(() => { cancelAnimationFrame(this.tr); this.tr = requestAnimationFrame(() => this.tight()); })).observe(F, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
    // more buttons under her box, a turned phone, another window size: fit again
    if (window.ResizeObserver) { const ro = this.ro = new ResizeObserver(() => { cancelAnimationFrame(this.fr); this.fr = requestAnimationFrame(() => { if (this.root.isConnected) this.fit(); else ro.disconnect(); }); }); ro.observe(this.sc); ro.observe(host); }
    this.blink(); this.t0 = Date.now(); this.off = onTalk(t => { if (!this.root.isConnected) return; this.cam.classList.toggle('talking', t); if (t) this.back9(); this.flap(t); this.sound(); }); sweep(); LIVE.add(this);
  }
  /** somebody else is the coach now, or in another mood */
  again() { this.now = ''; this.mood('happy'); const t = moodHi() || hello(); if (this.over !== false) this.say({ mood: 'happy', head: t, loud: true, instant: true, hon: false }); }
  /** the box is not on the page any more: nothing may hold on to it */
  gone() { this.off(); clearTimeout(this.bkT); clearTimeout(this.bt); clearInterval(this.fl); cancelAnimationFrame(this.tr); cancelAnimationFrame(this.fr); if (this.ro) this.ro.disconnect(); if (this.mo) this.mo.disconnect(); drain(this.root); }
  sound() { this.mt.hidden = !canSpeak(); const v = voiceOn(); this.mt.innerHTML = icon(v ? 'volume-2' : 'volume-x'); this.mt.setAttribute('aria-label', v ? 'Turn her voice off' : 'Turn her voice on'); this.mt.classList.toggle('off', !v); }
  /** the same face with an open mouth, painted before it is needed. it lies on top all the time and is only shown or hidden */
  lips() { const c = co(), k = this.key; this.im2.style.opacity = 0; if (flaps(c, k)) paint(this.im2, c, k, 1); }
  open(t) { this.im2.style.opacity = t && this.im2._ok ? 1 : 0; }
  /** her mouth while the sound plays */
  flap(on) { clearInterval(this.fl); const c = co(), k = this.key || face(c, this.now || 'neutral'); this.open(false); if (!on || !flaps(c, k)) return; paint(this.im2, c, k, 1); let t = false; this.fl = setInterval(() => this.open(t = !t), 130); }
  /** her eyes close for a moment now and then, while nothing else happens */
  blink() { clearTimeout(this.bkT); this.bkT = setTimeout(async () => { if (!this.root.isConnected) return; const k = this.key, idle = () => this.key === k && !this.cam.classList.contains('talking'); if (!calm() && k === 'neutral' && Date.now() - (this.since || 0) < 24e3 && !document.hidden && !document.body.dataset.boss && idle()) { const n9 = (this.bn9 = (this.bn9 || 0) + 1); if (n9 % 4 === 0) { await this.glance(1300); return this.blink(); } const ok = !this.gl && await paint(this.im2, co(), 'blink', 1); if (ok && idle() && !this.gl) { this.open(true); await wait(135); } if (idle()) this.lips(); } else if (!calm() && !document.hidden && !document.body.dataset.boss && this.over !== false && idle()) { /* nothing happens for a long time: she finds something to do */ const t = Date.now() - (this.since || Date.now()); if (t > (this.now === 'wait' ? 5e4 : 24e3)) { if (this.now === 'wait') this.now = ''; this.mood('wait'); } } this.blink(); }, 2300 + Math.random() * 3800); }
  /** she looks over to the board for a moment: a piece moved, or somebody takes one in the hand. only while she has nothing else to do */
  async glance(ms = 1100) {
    if (this.gl || !aliveOn() || calm() || document.hidden || document.body.dataset.boss || !this.root.isConnected || this.cam.classList.contains('talking') || this.key !== 'neutral' || !this.key) return; const S = this.root.closest('.stage'), B = S && S.querySelector('.board'); if (!B) return;
    const a = B.getBoundingClientRect(), b = this.cam.getBoundingClientRect(); if (!b.width || !a.width) return; const up = b.top > a.bottom - 20, id = this.gl = {}; this.open(false); const ok = await paint(this.img, co(), up ? 'looku' : 'lookl'); if (this.gl !== id) return; if (!ok) return this.back9(); this.glT = setTimeout(() => this.back9(), ms);
  }
  /** and back to you */
  back9() { if (!this.gl) return; clearTimeout(this.glT); this.gl = null; paint(this.img, co(), this.key); }
  mood(m, big = false) {
    if (!MOODS.includes(m)) m = 'neutral'; if (this.now !== m) { clearTimeout(this.glT); this.gl = null; this.now = m; this.since = Date.now(); clearInterval(this.fl); this.key = face(co(), m); paint(this.img, co(), this.key); this.lips(); if (swayOn() || m === 'wait' && !calm()) this.act(m, this.key); this.cam.dataset.bg = BG[m] || ''; }
    this.cam.classList.toggle('big', !!big && fxOn() && swayOn()); clearTimeout(this.bt); if (big) this.bt = setTimeout(() => this.cam.classList.remove('big'), 1700);
  }
  /** what the body does with a feeling. slow and small: everything quicker looks like flicker */
  act(m, k) {
    if (document.body.dataset.boss) return; const T = 'translateX(-50%) ', up = y => `translateY(${y}%)`, OWN = aliveOn() && { giggle: [['', 0], [up(-1.6), .2], ['', .4], [up(-1.6), .6], ['', .8], ['', 1]], laugh: [['', 0], [up(-2.2), .2], ['', .4], [up(-2.2), .6], ['', .8], ['', 1]], clap: [['', 0], [up(-1.8), .25], ['', .5], [up(-1.8), .75], ['', 1]], yawn: [['', 0], ['translateY(-2%) scale(1.02,1.035)', .4], ['translateY(1%) scale(1.01,.985)', .8], ['', 1]], sly: [['', 0], ['translateX(-3%) rotate(-2deg)', .4], ['', 1]], whisper: [['', 0], ['translateX(-3.5%) rotate(-2deg) scale(1.02)', .45], ['', 1]], shy: [['', 0], ['translateY(2%) scale(.975)', .45], ['', 1]], teach: [['', 0], ['translateY(-2%) rotate(1.5deg)', .4], ['', 1]], relief: [['', 0], ['translateY(-1.6%) scale(1.012)', .35], ['translateY(1.4%) scale(.99)', .75], ['', 1]], gasp: [['', 0], ['translateY(-1.5%) scale(1.035)', .28], ['', 1]], palm: [['', 0], ['translateY(3%) rotate(2deg)', .45], ['', 1]], shrug: [['', 0], [up(-2.5), .35], ['', 1]], wave: [['', 0], ['rotate(2.2deg)', .25], ['rotate(-1.4deg)', .55], ['rotate(1deg)', .8], ['', 1]], pray: [['', 0], [up(2), .5], ['', 1]], hide: [['', 0], ['translateY(3%) scale(.97)', .5], ['', 1]], proud: [['', 0], ['translateY(-1.5%) rotate(-1.5deg)', .45], ['', 1]], love: [['', 0], ['rotate(-2deg)', .3], ['rotate(2deg)', .7], ['', 1]], sing: [['', 0], ['rotate(-2deg)', .25], ['rotate(2deg)', .5], ['rotate(-1.5deg)', .75], ['', 1]], tired: [['', 0], [up(3), .6], ['', 1]] }[k], A = OWN || { happy: [['', 0], ['translateY(-2.5%)', .45], ['', 1]], hype: [['', 0], ['translateY(-4%) scale(1.02)', .45], ['', 1]], shock: [['', 0], ['scale(1.03)', .4], ['', 1]], scream: [['', 0], ['scale(1.07)', .4], ['', 1]], sad: [['', 0], ['translateY(2.5%) rotate(-1.5deg)', .5], ['', 1]], think: [['', 0], ['rotate(-2.5deg)', .5], ['', 1]], snap: [['', 0], ['scale(1.06)', .4], ['', 1]] }[{ wow: 'hype', mind: 'hype', thumb: 'happy', cry: 'sad', facepalm: 'sad', oops: 'shock', angry: 'snap', sus: 'think' }[m] || m]; if (!A || Date.now() - (this.acted || 0) < 2600) return; this.acted = Date.now();
    this.bod.animate(A.map(([t, o]) => ({ transform: T + t, offset: o, easing: 'ease-in-out' })), { duration: k === 'yawn' || k === 'sing' || k === 'tired' ? 2300 : 1300 });
  }
  /** Honse, wherever his face stands in this view */
  hon(m, line) {
    const S = this.root.closest('.stage'); if (!S) return; HON.mood = m; $$('.hav', S).forEach(i => { if (aliveOn() && !i.parentElement.querySelector('.wh') && i.closest('.strip') && !i.src.endsWith(pic('honse', m))) go(i, ['hype', 'happy', 'mind', 'wow', 'thumb'].includes(m) ? 'happy' : ['sad', 'cry', 'facepalm'].includes(m) ? 'sad' : ['shock', 'scream', 'oops'].includes(m) ? 'shock' : ''); i.src = pic('honse', m); }); if (!line) return;
    $$('.hbb', S).forEach(b => { b.textContent = line; b.classList.add('on'); }); clearTimeout(this.hT); const ms = 2300 + line.length * 55; this.hT = setTimeout(() => $$('.hbb', S).forEach(b => b.classList.remove('on')), ms); this.hx = [line, Date.now() + ms];
  }
  poke() { wake(); if (document.body.dataset.boss) return; this.pk = (this.pk || 0) + 1; clearTimeout(this.pkT); this.pkT = setTimeout(() => { this.pk = 0; }, 9000); play('miku'); if (!this.over) return this.skip(); const PK = pokes(), p = PK[Math.min(this.pk, PK.length) - 1]; this.mood(p[0]); this.pkS = this.pkS || [this.h.innerHTML, this.p.innerHTML, this.h.hidden, this.p.hidden]; this.h.hidden = false; this.h.textContent = p[1]; this.p.hidden = !p[2]; this.p.textContent = p[2] || ''; this.pg = 0; this.fit(); clearTimeout(this.pkB); const n = this.n; this.pkB = setTimeout(() => { if (n !== this.n || !this.pkS) return; [this.h.innerHTML, this.p.innerHTML, this.h.hidden, this.p.hidden] = this.pkS; this.pkS = null; this.fit(); this.mood('neutral'); }, 3200); }
  /** her comment from before, for everybody who was not done reading. press again to come back */
  before() { if (!this.old) return; const now = [this.h.innerHTML, this.p.innerHTML, this.h.hidden, this.p.hidden, this.jd.outerHTML]; [this.h.innerHTML, this.p.innerHTML, this.h.hidden, this.p.hidden] = this.old; const j = el(this.old[4]); this.jd.replaceWith(j); this.jd = j; this.old = now; this.isOld = !this.isOld; this.box.classList.toggle('was', this.isOld); $$('.w', this.p).forEach(w => w.classList.add('in')); this.pg = 0; this.fit(); }
  long() { return this.sc.scrollHeight > this.sc.clientHeight + 2; }
  /** her whole text, without moving anything around it: a little smaller when it is long, and in pages when it is very long. the box itself always stays the same */
  fit() {
    const B = this.box, s = this.sc; if (!B.isConnected || !s.clientHeight) return; const at = this.pg; this.p.style.paddingBottom = ''; this.pb.hidden = true; $$('.pbr', this.p).forEach(x => x.remove()); B.classList.remove('s1', 's2');
    if (this.long()) { B.classList.add('s1'); if (this.long()) { B.classList.add('s2'); if (this.long()) { B.classList.remove('s2'); this.pb.hidden = false; } } }
    // a page shows whole lines only, and ends with a whole sentence whenever one ends late enough on it
    const T = [0], H = s.clientHeight, W = $$('.w', s), top = i => Math.min(...W.slice(i, i + 14).filter(w => Math.abs(w.offsetTop - W[i].offsetTop) < 10).map(w => w.offsetTop)) - 1, end = w => /[.!?…]["”')]*$/.test(w.textContent.trim());
    if (this.long()) {
      for (let y = 0; T.length < 14;) { let i = W.findIndex(w => w.offsetTop + w.offsetHeight > y + H), k = i; if (i < 0) break; while (k > 0 && !end(W[k - 1])) k--; if (k && k < i && W[k].offsetTop > y + H * .4) { i = k; if (Math.abs(W[k].offsetTop - W[k - 1].offsetTop) < 10) W[k].before(el('<br class="pbr">')); } const t = top(i); if (t <= y) break; T.push(y = t); }
      const need = T[T.length - 1] + H - s.scrollHeight; if (need > 0) this.p.style.paddingBottom = Math.ceil(need) + 'px';
    }
    this.tops = T; this.pb.hidden = T.length < 2; this.turn(Math.min(at, T.length - 1), true); this.tight();
  }
  /** the buttons in her box never push into each other: small words go first */
  tight() { const F = this.pb.parentElement; if (!F || !F.clientWidth) return; F.classList.remove('t1', 't2', 't3', 't4'); for (const c of ['t1', 't2', 't3', 't4']) { if (F.scrollWidth <= F.clientWidth) return; F.classList.add(c); } }
  /** page i of her text */
  turn(i, now) { const n = this.tops.length, l = i >= n - 1; this.pg = i; this.sc.style.clipPath = l ? '' : `inset(0 0 ${Math.max(0, this.sc.clientHeight - this.tops[i + 1] + this.tops[i])}px 0)`; this.sc.scrollTo({ top: this.tops[i], behavior: now || calm() ? 'auto' : 'smooth' }); if (n > 1) { this.pb.innerHTML = `<span>${i + 1}/${n}</span>${icon(l ? 'chevron-up' : 'chevron-down')}`; this.pb.setAttribute('aria-label', l ? 'Back to the first page' : 'Next page'); this.pb.classList.toggle('lst', l); } this.box.classList.toggle('far', i > 0); }
  /** somebody reads on by hand: then all words are there, and nothing turns the page any more */
  flip() { const n = this.tops.length; if (n < 2) return; this.hand = true; $$('.w', this.p).forEach(w => w.classList.add('in')); this.turn((this.pg + 1) % n); }
  /** everything that stands in her box, and putting it back later */
  keep() { return [this.h.innerHTML, this.p.innerHTML, this.xt.innerHTML, this.h.hidden, this.p.hidden, this.jd.hidden, this.jd.innerHTML, this.jd.style.getPropertyValue('--j'), this.now, this.old]; }
  put(k) { [this.h.innerHTML, this.p.innerHTML, this.xt.innerHTML, this.h.hidden, this.p.hidden, this.jd.hidden, this.jd.innerHTML] = k; this.jd.style.setProperty('--j', k[7]); this.mood(k[8] || 'neutral'); this.old = k[9]; $$('.w', this.p).forEach(w => w.classList.add('in')); this.xt.classList.remove('wt'); this.pv.hidden = !this.old; this.over = true; this.go = null; this.pg = 0; this.fit(); }
  /** light up the pieces she is talking about */
  ping(sqs) { this.root.dispatchEvent(new CustomEvent('ping', { bubbles: true, detail: sqs })); }
  /** the player taps: everything at once, and on we go */
  skip() { if (this.go) this.go(); }
  say(o) { return (this.cur = this.tell(o)); }
  async tell(o) {
    const id = ++this.n, same = () => id === this.n; hush(); clearTimeout(this.pkB); this.pkS = null; this.over = false; let skipped = false, wake2 = null; const nap = ms => (skipped ? null : new Promise(r => { const t = setTimeout(r, ms); wake2 = () => { clearTimeout(t); r(); }; })); this.go = () => { skipped = true; hush(); if (wake2) wake2(); };
    if (this.isOld) this.before(); if (!o.demo && this.h.textContent && !(o.instant && !o.text)) this.old = [this.h.innerHTML, this.p.innerHTML, this.h.hidden, this.p.hidden, this.jd.outerHTML]; this.pv.hidden = true;
    this.box.classList.remove('was'); this.pg = 0; this.hand = false; this.mood(o.mood || 'talk', o.big); if (o.hon !== false) this.hon(o.hon || o.mood || 'talk', o.line); const c = o.badge && CLASS[o.badge], head = o.head || '', text = o.text || '';
    if (!c && !this.jd.hidden && !calm()) { const a = this.jd.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, fill: 'forwards' }); this.jda = a; a.onfinish = () => { if (this.jda === a) this.jd.hidden = true; a.cancel(); }; } else { this.jda = null; this.jd.hidden = !c; } if (c) { const was = this.jd.textContent; this.jd.style.setProperty('--j', c.col); this.jd.innerHTML = `<i>${c.mark}</i>${c.name.length > 9 ? `<small>${c.name}</small>` : c.name}`; if (!calm() && was !== this.jd.textContent) this.jd.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 380, easing: 'ease-out' }); } this.h.innerHTML = `<span>${rich(head)}</span>`; this.h.hidden = !head; if (!o.demo) { this.xt.innerHTML = o.extra || ''; this.xt.classList.toggle('wt', !o.instant && !!o.extra); } this.p.hidden = !text;
    const plain = o.aloud || words(`${head}${head && !/[.!?…:]$/.test(head.trim()) ? '.' : ''} ${text}`); this.last = plain; const loud = o.loud ? state.set.vm !== 'tap' : state.set.vm === 'all' && !o.mute; const finish = v => { if (same()) { this.over = true; this.go = null; this.xt.classList.remove('wt'); this.pv.hidden = !this.old || !!o.demo; } return v; };
    const spell = /<(button|div)/.test(text) ? rich(text) : rich(text).replace(/<span class="pw"[\s\S]*?<\/span>|(<[^>]+>)|([^\s<]+)/g, (all, tag, w) => (tag ? tag : w ? `<span class="w">${w}</span>` : all.replace('class="pw"', 'class="pw w"')));
    if (o.instant || document.hidden) { this.p.innerHTML = spell; $$('.w', this.p).forEach(w => w.classList.add('in')); this.fit(); const s = loud ? await speak(plain) : null; if (!same()) return false; if (s) await Promise.race([s.done, new Promise(r => { wake2 = r; })]); if (!same()) return false; return finish(true); }
    // word by word, but the whole text is there for the layout from the start. a piece with its picture is one word
    this.p.innerHTML = spell; this.fit();
    const s = loud ? await speak(plain) : null; if (!same()) return false; const W = $$('.w', this.p), step = s && s.all && !o.aloud ? Math.max(40, (s.ms - words(head).split(' ').length * 260) / Math.max(1, W.length)) : pace() * (o.brief ? .72 : 1); let i = 0;
    if (s) await nap(Math.min(1600, words(head).split(' ').length * 240)); else if (head && W.length) await nap(Math.min(700, 200 + head.length * 14)); if (!same()) return false;
    for (const w of W) { w.classList.add('in'); if (w.classList.contains('pw') && w.dataset.sq && !skipped) this.ping([w.dataset.sq]); if (this.tops.length > 1 && !this.hand && this.pg < this.tops.length - 1 && w.offsetTop + 2 > this.tops[this.pg + 1]) this.turn(this.pg + 1); if (!skipped) { if (!s && i % 2 === 0) blip(i, 'miku'); await nap(step * (/[.!?:]$/.test(w.textContent) ? 2 : 1)); if (!same()) return false; } i++; }
    this.xt.classList.remove('wt'); if (s && !skipped) await Promise.race([s.done, new Promise(r => { wake2 = r; })]); if (!same()) return false; // then a moment to read it in peace
    if (!skipped) await nap(s ? 350 : o.brief ? Math.min(1500, 300 + plain.split(' ').length * 65) : Math.min(3400, 450 + plain.split(' ').length * 120)); return same() ? finish(true) : false;
  }
}

// ---------- her short reactions. {p}: a piece. short enough to say out loud
export const Q = {
  brilliant: ['You gave that up on purpose! And it works!', 'I had to look twice! Brilliant!', 'That is a real sacrifice! Wow!'], tricky: ['Ooh, sneaky! Now they have to think!', 'That one is a little trap! I like it!', 'Hehe. Good luck answering that!'], great: ['The only good move! You found it!', 'Not easy to see! And you saw it!', 'Ooh! Great find!'],
  best: ['Yesss! The best move!', 'That\'s the one!', 'Exactly!', 'Perfect!', 'Hehe! Clean!'], right: ['That\'s the one!', 'Exactly!', 'Perfect!', 'Hehe! Clean!'], excellent: ['Strong move!', 'Ooh, nice!', 'Really good!'], good: ['Nice!', 'That works!', 'Good!'], book: ['A classic opening move!', 'By the book!'], forced: ['The only move you had!'],
  inaccuracy: ['Okay, but not the best one!', 'Hmm, a little loose!'], mistake: ['Uh oh!', 'Careful!', 'Oh no, not that one!'], miss: ['Wait! There was a gift!', 'You walked right past it!', 'Aww, so close!'], blunder: ['Oh no!', 'Nooo!', 'Eek!'],
};
const HUNG = { queen: ['Not the queen!', 'The queen! Nooo!'], rook: ['Your rook!', 'Nooo, the rook!'], bishop: ['Poor bishop!'], knight: ['The poor horse!'], pawn: ['There goes a pawn!'] };
const LQ = { brilliant: ['Sparkle sparkle! What a move!', 'My lights went on all by themselves!'], tricky: ['Blub! Sneaky like an eel!', 'That one shines, but it bites!'], great: ['Ooh! I felt that in my ribbons!', 'Splash! Great find!'], best: ['Blub! The best one!', 'That was smooth like water!', 'La la la! Perfect!'], good: ['Floats nicely!', 'Blub blub! Good!'], mistake: ['Ouch! That one stings!', 'Oh no, a cold current!'], blunder: ['My lights went out!', 'Blub? BLUB?!'], miss: ['It swam right past you!'] };
more(Q, MIKU2); for (const k of Object.keys(MORE_Q)) Q[k] = [...(Q[k] || []), ...MORE_Q[k]]; for (const k of Object.keys(MORE_HUNG)) HUNG[k] = [...(HUNG[k] || []), ...MORE_HUNG[k]];
export const quip = (c, piece) => { const rk = co() === 'rook', H = rk ? RHUNG : HUNG, q = rk ? RQ : Q; if (rk) rookChat(c); const x = quip1(c, piece); if (x) return x; if (piece && H[piece] && (c === 'blunder' || c === 'mistake')) return fresh(H[piece]); if (co() === 'lumi' && LQ[c] && Math.random() < .4) { const l = fresh(LQ[c], true); if (l) return l; } return fresh(q[c] || q.good); };
export const QUIPS = [...Object.values(Q).flat(), ...Object.values(HUNG).flat()], LUMI = Object.values(LQ).flat();
export const MOOD = { brilliant: 'mind', great: 'hype', tricky: 'sus', best: 'happy', excellent: 'happy', good: 'neutral', book: 'neutral', forced: 'neutral', inaccuracy: 'think', mistake: 'oops', miss: 'shock', blunder: 'scream' };
export const moodFor = (c, piece) => (c === 'blunder' && piece === 'queen' ? 'facepalm' : c === 'blunder' && piece === 'rook' ? 'cry' : MOOD[c] || 'neutral');

/** a question that makes you find the problem yourself, without giving it away */
const NUDGE = { hangMoved: 'Look at the square your piece lands on. Can anything take it there?', ignored: 'Something of yours is under attack right now. Does this move help it?', leftGuard: 'That piece had a job. What was it protecting?', openLine: 'What was standing behind that piece? You just opened the door!', hang: 'Check your pieces. Are they all still safe?', allowMate: 'Look at your king! What happens if they give check next?', allowMateN: 'Your king is in trouble after this. What checks do they have?', allow_mateN: 'Your king is in trouble after this. What checks do they have?', allow_fork: 'Where can their knight or queen jump next? Look for two targets!', missMate: 'Stop! You have something huge here. Look at every check you can give!', missed: 'You have something better here! Look at every check and every capture.', stalemate: 'Careful! Would they have any legal move left?' };
export const nudge = w => NUDGE[w ? w.k : ''] || 'Take one more look. What can they do after this?'; export const NUDGES = [...Object.values(NUDGE), 'Take one more look. What can they do after this?'];
export { honseLine, CAST };
