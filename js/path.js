// The Path: one road through six lands. Honse stands at the next step, and a card says what it is. When it is done he runs on, and at the end of a land somebody guards the gate.
// Lands that are still closed are short and lie in the fog. In the chests next to the road are letters (tale.js).
import { $, $$, el, esc, icon, clicks, wait, calm, clamp, pick, pull, sheet } from './ui.js';
import { chapters, where, step, nextStep, news, points, isDone, TOPICS, credit, elsewhere } from './road.js';
import { LANDS, landOf, scenery, weather } from './lands.js';
import { pic } from './cast.js';
import { figure } from './miku.js';
import { play as snd, babble } from './sound.js';
import { confetti, burst, mid as midOf, ring } from './fx.js';
import { you } from './you.js';
import { music } from './music.js';
import * as TALE from './tale.js';
import { shot } from './gotham.js';
import { live } from './store.js';
import { ROOM } from './tower.js';
import { BOTS } from './bots.js';
import { botById } from './bots.js';

const N = 6, GATE = 250, /** after how many steps of a land its two chests can be opened */ CHEST = [2, 6], YES = ['Okay, okay. You may pass!', 'Wow. The gate is yours!', 'That was fair. Go on!'], NO = ['Hehe! But rules are rules: you may pass.', 'I won! Go through anyway, you earned it.', 'Not today! But the gate opens for you.'];
/** a soft line through points, as a list of short pieces */
function smooth(P, per = 14) { const o = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2; for (let k = 0; k < per; k++) { const t = k / per, a = t * t, b = a * t, f = j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * a + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * b); o.push([f(0), f(1)]); } } o.push(P[P.length - 1]); return o; }

export function path(host, o, nav) { return new Path(host, o, nav); }
class Path {
  constructor(host, o, nav) {
    this.nav = nav; this.on = true; this.host = host; host.innerHTML = `<div class="pth"><button class="pbn" data-do="acts" aria-label="All acts"></button><div class="pscr" tabindex="-1" data-grab><div class="world"></div></div><div class="wth" aria-hidden="true"></div><nav class="acr" aria-label="Acts"></nav><button class="toh" data-do="toh" aria-label="Back to Honse" hidden><i></i><img src="${pic('honse', 'cool')}" alt=""><span>${icon('arrow-down')}</span></button><aside class="pcard" aria-live="polite"></aside></div>`; this.wth = $('.wth', host); this.scr = $('.pscr', host); this.world = $('.world', host); this.card = $('.pcard', host); this.bn = $('.pbn', host);
    clicks(host, { node: x => this.pick(...x.split('-').map(Number)), go: () => this.go(), back: () => { this.sel = null; this.show(); this.look(this.spot(this.w.c, this.w.i).y, true); }, resume: () => { const g = live.get(); nav('game', { ...g.cfg, resume: g }); }, land: c => { snd('select'); this.hand = true; const H = this.H[+c]; this.look(+c === this.w.c ? this.spot(this.w.c, this.w.i).y : H.top + H.h - Math.min(H.h / 2, this.scr.clientHeight * .5), true); }, toh: () => { snd('select'); this.sel = null; this.show(); this.look(this.spot(this.w.c, this.w.i).y, true); }, acts: () => this.acts(), chest: (x, b) => this.chest(x, b), ltr: () => TALE.album($('.pth', host), chapters().map(c => c.g)), why: () => this.card.classList.toggle('wide'), ppl: (id, b) => { if (b.dataset.on) return; b.dataset.on = 1; const B = botById(id), s = el('<span class="says"></span>'); b.append(s); babble(s, this.w.c && Math.random() < .5 ? pick(TALE.ODD) : pick(B.say[pick(['hi', 'take', 'lost', 'check'])] || B.say.hi), id); setTimeout(() => { s.remove(); delete b.dataset.on; }, 3200); } });
    pull(this.card, this.scr); pull(this.bn, this.scr); for (const e of ['touchstart', 'wheel', 'grab']) this.host.firstElementChild.addEventListener(e, () => { this.hand = true; }, { passive: true }); // somebody scrolls: the camera lets go of Honse
    this.scr.addEventListener('scroll', () => { this.banner(); this.away(); }, { passive: true }); this.rs = new ResizeObserver(() => { const w = this.scr.clientWidth; if (w && w !== this.W && this.ready) { this.draw(); this.look(this.spot(this.w.c, this.w.i).y); } }); this.rs.observe(this.scr);
    you().then(() => { if (!this.on) return; this.ready = true; this.start(); });
  }
  destroy() { this.on = false; clearInterval(this.sht); this.rs.disconnect(); this.eye && this.eye.disconnect(); this.far && this.far.disconnect(); cancelAnimationFrame(this.raf); }
  phone() { return innerWidth <= 860; }

  /** places of everything. land c counts from the bottom, so the world is built upside down */
  spot(c, i) { return this.at[c][i]; }
  measure() {
    const W = this.W = this.scr.clientWidth, ph = this.phone(), gap = this.gap = ph ? 138 : 158, n = c => (chapters()[c] ? chapters()[c].s.length : 0), cx = W / 2, A = ph ? Math.min(96, W * .24) : Math.min(190, W * .22); this.H = []; this.at = []; let y0 = 0; const base = c => (c ? 0 : ph ? 190 : 40), hs = Array.from({ length: N }, (_, c) => n(c) * gap + 150 + GATE + base(c)), all = hs.reduce((a, b) => a + b, 0) + 120; let P = [];
    for (let c = 0; c < N; c++) { const H = hs[c], bottom = all - y0, L = []; for (let i = 0; i < n(c); i++) L.push({ x: cx + A * Math.sin(i * 1.12 + 1.1 + c * 2.1) * (i === n(c) - 1 ? .72 : 1), y: bottom - base(c) - 118 - i * gap }); L.push({ x: cx, y: bottom - base(c) - 118 - n(c) * gap - 66, gate: true }); this.at.push(L); this.H.push({ top: bottom - H, h: H }); if (!c) P.push([cx, all + 40]); P.push([cx, bottom + 4]); L.forEach(q => P.push([q.x, q.y])); y0 += H; }
    P.push([cx, 60]); this.all = all; this.line = smooth(P); let s = 0; this.len = this.line.map((p, i) => (i ? (s += Math.hypot(p[0] - this.line[i - 1][0], p[1] - this.line[i - 1][1])) : 0));
  }
  roadX(y) { const L = this.line; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m][1] > y) a = m; else b = m; } return L[a][0]; }
  /** how far along the road is this spot */
  along(p) { let best = 0, d = 1e9; this.line.forEach((q, i) => { const e = Math.hypot(q[0] - p.x, q[1] - p.y); if (e < d) { d = e; best = i; } }); return this.len[best]; }
  point(s) { const L = this.len; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] < s) a = m; else b = m; } const t = (s - L[a]) / Math.max(1e-6, L[b] - L[a]), p = this.line[a], q = this.line[b]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }

  draw() {
    this.measure(); const W = this.W, ph = this.phone(), w = this.w, rw = ph ? 50 : 66, C = chapters(); this.world.style.height = this.all + 'px'; this.world.style.background = w.end || w.c === N - 1 ? '#ffcb7d' : '#0c1418'; let h = '';
    for (let c = N - 1; c >= 0; c--) {
      const { top, h: H } = this.H[c], L = landOf(c), seg = this.line.filter(p => p[1] >= top - 30 && p[1] <= top + H + 30), d = 'M' + seg.map(p => `${p[0].toFixed(1)} ${(p[1] - top).toFixed(1)}`).join('L'), lab = i => { const q = this.at[c][i]; return q.x >= W / 2 ? 'l' : 'r'; };
      const free = (y, side) => { const Y = y + top; let x = this.roadX(Y); let room = (side ? W - x : x) - rw / 2 - 12; this.at[c].forEach((q, i) => { if (q.gate) { if (Math.abs(q.y - 60 - Y) < 150) room = Math.min(room, W / 2 - (ph ? 128 : 170)); return; } if (Math.abs(q.y - Y) < 62) { const e = (side ? W - q.x : q.x) - 52; room = Math.min(room, lab(i) === (side ? 'r' : 'l') ? e - (ph ? 112 : 190) : e - (i === w.i && c === w.c ? 96 : 0)); } }); return room; };
      const TV = '', tvAt = this.at[c][3] || this.at[c][0], side = tvAt.x >= W / 2 ? 'l' : 'r';
      h += `<section class="land near ${L.id}${c > w.c ? ' lk' : ''}" data-c="${c}" style="top:${top}px;height:${H}px"><div class="lscn">${C[c] ? scenery(c, W, H, free, ph ? { step: 210, scale: .92 } : { step: 150 }) : ''}</div><svg class="rd" width="${W}" height="${H}" aria-hidden="true">${/city|concert/.test(L.id) ? `<path class="gl" d="${d}" stroke-width="${rw + 36}"/><path class="gl" d="${d}" stroke-width="${rw + 24}"/>` : ''}<path class="e" d="${d}" stroke-width="${rw + 12}"/><path class="r" d="${d}" stroke-width="${rw}"/><path class="ds" d="${d}" stroke-width="${ph ? 4 : 5}"/></svg>${this.at[c].map((q, i) => this.node(c, i, q, top, lab(i))).join('')}${C[c] && !ph ? this.folk(c, H, (y, s) => (TV && !ph && s === (side === 'l' ? 0 : 1) && Math.abs(y - (tvAt.y - top - 110)) < 190 ? 0 : free(y, s)), top) : ''}${C[c] ? this.chests(c, top, W) : `<div class="fog1"><b>Act ${c + 1}</b><h2>${esc(L.t)}</h2><span>${icon('lock')}Opens behind the gate of act ${c}</span></div>`}${TV && !ph ? `<a class="tv ${side}" style="top:${tvAt.y - top - 200}px" href="https://www.youtube.com/watch?v=${TV}" target="_blank" rel="noopener" title="GothamChess explains it"><img ${shot(TV)} alt="" loading="lazy"><b>GothamChess explains it</b></a>` : ''}</section>`;
    }
    this.world.innerHTML = h + `<div class="hns"><img src="${pic('honse', 'cool')}" alt="Honse, that is you"></div>`; this.hn = $('.hns', this.world); this.stand(); this.shadow(); this.eye && this.eye.disconnect(); this.eye = new IntersectionObserver(E => E.forEach(e => e.target.classList.toggle('vis', e.isIntersecting)), { root: this.scr, rootMargin: '80px' }); $$('.land', this.world).forEach(l => this.eye.observe(l));
    this.far && this.far.disconnect(); this.far = new IntersectionObserver(E => E.forEach(e => e.target.classList.toggle('near', e.isIntersecting)), { root: this.scr, rootMargin: '1100px' }); $$('.land', this.world).forEach(l => this.far.observe(l)); // what is far away is not drawn
  }
  /** the chests of a land: they open when enough of it is done, and inside is a letter */
  chests(c, top, W) {
    const C = chapters()[c], d = Object.keys(C.d).length; return CHEST.map((n, k) => { const q = this.at[c][Math.min(n, this.at[c].length - 2)]; if (!q || C.s.length < n) return ''; const id = c * 2 + k, got = TALE.hasLetter(id), can = d >= n, mid = this.at[c][Math.min(n, this.at[c].length - 2) - 1] || q, y = (q.y + mid.y) / 2 - top + (this.phone() && c === this.w.c && this.w.i === n ? 30 : 0), rx = this.roadX(y + top), side = rx > W / 2 ? -1 : 1, near = this.phone() && c === this.w.c && this.w.i === n, x = rx + side * (this.phone() ? (near ? 118 : 92) : 150); return `<button class="cst${got ? ' got' : can ? ' can' : ''}" data-do="chest" data-x="${id}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px" aria-label="${got ? 'An open chest' : can ? 'A chest. Open it' : 'A closed chest'}"><i></i>${can && !got ? `<em>${icon('mail')}</em>` : ''}</button>`; }).join('');
  }
  /** now and then somebody stands at a place where Honse was before. whoever comes close sees nobody */
  shadow() {
    clearInterval(this.sht); const w = this.w, i = w.i - 3; if (!w.c || i < 0 || w.end || calm() || Math.random() > .45) return; const q = this.at[w.c][i], s = el(`<div class="shd1" aria-hidden="true" style="left:${q.x - (q.x >= this.W / 2 ? -96 : 96)}px;top:${q.y + 34}px"><img src="${pic('honse', 'neutral')}" alt=""></div>`); this.world.append(s);
    this.sht = setInterval(() => { if (!this.on || !s.isConnected) return clearInterval(this.sht); const y = q.y - this.scr.scrollTop, h = this.scr.clientHeight; if (y > h * .2 && y < h * .8) { clearInterval(this.sht); setTimeout(() => { s.classList.add('off'); setTimeout(() => s.remove(), 900); }, 700); } }, 300);
  }
  chest(x, b) {
    const k = +x, c = Math.floor(k / 2), n = CHEST[k % 2], d = Object.keys(chapters()[c].d).length; if (d < n && !TALE.hasLetter(k)) { snd('bad'); const s = el(`<span class="says">${n - d === 1 ? 'One more step, then it opens.' : `${n - d} more steps, then it opens.`}</span>`); if (!$('.says', b)) { b.append(s); setTimeout(() => s.remove(), 2200); } return; }
    const first = !TALE.hasLetter(k); if (first) { const [x1, y1] = midOf(b); burst(x1, y1, ['#ffd34f', '#fff', '#ffb347'], 30, { kind: 'star', v: 7, z: 12, g: .05 }); b.classList.remove('can'); b.classList.add('got'); const e = $('em', b); if (e) e.remove(); } TALE.open(k, b, async () => { if (!this.on) return; if (first && k % 2) await TALE.middle($('.pth', this.host), c, chapters()[c].g); if (this.on) this.show(); });
  }
  /** is Honse still on the screen? if not, a round button leads back to him, and its arrow shows where he is */
  away() { if (!this.on || !this.w || !this.at) return; const b = $('.toh', this.host), y = this.spot(this.w.c, this.w.i).y - this.scr.scrollTop, h = this.scr.clientHeight, off = y < 70 ? -1 : y > h - (this.phone() ? 120 : 30) ? 1 : 0; b.hidden = !off; if (off) b.classList.toggle('up', off < 0); }
  /** the acts next to the road, or as a list on a phone */
  rail(c) { const w = this.w; $('.acr', this.host).innerHTML = LANDS.map((l, k) => { const q = chapters()[k], p = q ? Object.keys(q.d).length / (q.s.length + 1) : 0; return `<button data-do="land" data-x="${k}" class="${k === c ? 'on' : ''}${q ? '' : ' no'}" style="--c:${l.col};--p:${p.toFixed(2)}" title="Act ${k + 1}: ${esc(l.t)}" aria-label="Act ${k + 1}: ${esc(l.t)}"><s>${q ? (p === 1 ? icon('check') : k + 1) : icon('lock')}</s><span>${esc(l.t)}</span></button>`; }).reverse().join(''); void w; }
  acts() {
    const d = sheet(`<h2 class="h">The road</h2><div class="act6">${LANDS.map((l, k) => { const q = chapters()[k], n = q ? Object.keys(q.d).length : 0, all = q ? q.s.length + 1 : 0; return `<button data-do="l" data-x="${k}" class="${q ? '' : 'no'}${k === this.w.c ? ' on' : ''}" style="--c:${l.col}"><i><img src="img/land/g_${l.id}.webp" alt=""></i><span><small>Act ${k + 1}</small><b>${esc(l.t)}</b><em>${q ? `${esc(TOPICS[q.t].t)}. ${n} of ${all}` : 'Still closed'}</em></span>${q ? n === all ? icon('check') : icon('chevron-right') : icon('lock')}</button>`; }).join('')}</div><button class="lstg" data-do="ltr">${icon('mail-open')}<span><b>The letters</b><small>${TALE.letters()} of ${TALE.LETTERS.length} found</small></span>${icon('chevron-right')}</button>`); clicks(d.root, { l: k => { d.close(); this.hand = true; const H = this.H[+k]; this.look(+k === this.w.c ? this.spot(this.w.c, this.w.i).y : H.top + H.h - Math.min(H.h / 2, this.scr.clientHeight * .5), true); }, ltr: () => { d.close(); TALE.album($('.pth', this.host), chapters().map(c => c.g)); } });
  }
  /** somebody from the tower stands beside the road and watches. tap them, and they say something */
  folk(c, H, free, top) {
    const L = BOTS.filter(b => !b.secret && b.id !== 'fish'), ph = this.phone(), need = ph ? 78 : 128, out = []; let k = c * 3 + 1; for (const f of [.3, .66]) { let hit = null; for (let d = 0; d < 300 && !hit; d += 24) for (const s of [d, -d]) { const y = H * f + s; if (y < 260 || y > H - 120) continue; for (const side of k % 2 ? [0, 1] : [1, 0]) if (!hit && free(y, side) > need) hit = [y, side]; } if (!hit) { k++; continue; } const b = L[(k++ * 5) % L.length], t = botById(b.id); out.push(`<button class="flk1${hit[1] ? ' r' : ''}" data-do="ppl" data-x="${b.id}" style="top:${hit[0].toFixed(0)}px" aria-label="${esc(t.name)} stands beside the road"><img src="img/bots/${b.id}_neutral.webp" alt="" loading="lazy"></button>`); } return out.join('');
  }
  node(c, i, q, top, lab) {
    const w = this.w, C = chapters()[c], known = !!C, ok = known && isDone(c, i), now = c === w.c && i === w.i && !w.end, x = q.x.toFixed(0), y = (q.y - top).toFixed(0);
    if (q.gate) { const S = known ? step(c, i) : null; return `<div class="gate${ok ? ' op' : ''}${now ? ' nw' : ''}" style="left:${x}px;top:${y}px"><img class="ar" src="img/land/g_${landOf(c).id}.webp" alt=""><span class="bw"><img class="bs" src="img/land/bars.webp" alt=""></span>${known ? `<button data-do="node" data-x="${c}-${i}" aria-label="${esc(S.t)}"><img src="img/bots/${S.bot.id}_${ok ? 'happy' : 'neutral'}.webp" alt=""></button>${ok || now ? '' : `<b class="lb">${esc(S.bot.name)} guards the gate</b>`}` : `<span class="qm">${icon('lock')}</span>`}</div>`; }
    if (!known) return `<div class="nd q" style="left:${x}px;top:${y}px"><i>?</i></div>`; const S = step(c, i);
    return `<button class="nd${ok ? ' ok' : now ? ' nw' : ''}" data-do="node" data-x="${c}-${i}" style="left:${x}px;top:${y}px;--c:${S.col}" aria-label="${esc(S.t)}${ok ? ', done' : now ? ', next' : ''}"><i${S.face ? ' class="fcn1"' : ''}>${S.face ? `<img src="img/bots/${S.face}_${S.won ? 'sad' : 'happy'}.webp" alt="">` : icon(S.ic)}</i>${ok ? `<em>${icon('check')}</em>` : ''}<b class="lb ${lab}">${esc(S.t)}</b></button>`;
  }
  /** Honse next to the step that comes now */
  place(c, i) { const q = this.spot(c, i), s = q.gate ? -1 : (q.x >= this.W / 2 ? 1 : -1) * (this.phone() ? -1 : 1), d = q.gate ? (this.phone() ? 104 : 132) : this.phone() ? 78 : 100; return { x: q.x + s * d, y: q.y + (q.gate ? 64 : 30), f: s > 0 ? -1 : 1 }; }
  stand(p = this.place(this.w.c, this.w.i)) { this.hn.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; this.hn.style.setProperty('--f', p.f); }
  /** where on the screen the current step should be: the middle between the line on top and her card */
  eyeY() { const v = this.scr.clientHeight; return this.phone() && !this.card.classList.contains('off') ? (84 + v - Math.max(200, this.card.offsetHeight)) / 2 + 18 : v * .55; }
  look(y, soft) { const v = this.scr.clientHeight, want = clamp(y - this.eyeY(), 0, this.all - v); if (soft && !calm()) this.scr.scrollTo({ top: want, behavior: 'smooth' }); else this.scr.scrollTop = want; }

  start() {
    credit(); const n = news(); this.w = where(); if (n && n.n) return this.walked(n).then(() => this.scene1()); if (!n) { setTimeout(() => this.scene1(), 700); this.draw(); this.look(this.spot(this.w.c, this.w.i).y + (calm() ? 0 : 150)); this.show(); requestAnimationFrame(() => this.on && this.look(this.spot(this.w.c, this.w.i).y, true)); this.banner(); this.away(); return; }
    const w = this.w; this.w = { ...w, c: n.c, i: n.i }; this.draw(); const old = $(`[data-x="${n.c}-${n.i}"]`, this.world); this.look(this.spot(n.c, n.i).y); this.banner(n.c); this.card.classList.add('off'); this.after(n, w, old);
  }
  /** the story at the start of this land, once */
  async scene1() { if (!this.on || document.querySelector('.scrim,.scene,.sc9')) return; const c = this.w.c, C = chapters()[c], root = $('.pth', this.host), p = TALE.left(), P = p && chapters()[p[1]]; if (P && p[0] === 'm') await TALE.middle(root, p[1], P.g); if (P && p[0] === 'o') await TALE.passed(root, p[1], P.g); if (C && this.on) await TALE.arrive(root, c, C.g); }
  /** something was done in the other tabs: he walks on, and it says what it was for */
  async walked(n) {
    const w = this.w, [c, i] = n.from; this.w = { ...w, c, i, end: false }; this.draw(); const S0 = this.spot(c, i); this.stand(this.place(c, i)); this.look(S0.y); this.banner(c); this.card.classList.add('off'); await wait(600); if (!this.on) return;
    const t = el(`<div class="wkd1" role="status"><span>${icon('footprints')}</span><div><b>${n.n === 1 ? 'One step further!' : `${n.n} steps further!`}</b><small>What you did in the other tabs counts here too: ${n.did.length > 1 ? `${n.did.slice(0, -1).join(', ')} and ${n.did[n.did.length - 1]}` : n.did[0]}.</small></div></div>`); $('.pth', this.host).append(t); snd('star');
    const p0 = this.place(c, i), from = this.along(S0), sc = this.scr.scrollTop; this.w = w; this.draw(); this.scr.scrollTop = sc; this.stand(p0); if (w.end) { this.show(); this.card.classList.remove('off'); } else { await this.run(from, this.along(this.spot(w.c, w.i)), p0); if (!this.on) return; } confetti(40 + n.n * 8); this.card.classList.remove('off'); this.show(); this.banner(); if (!this.hand) this.look(this.spot(w.c, w.i).y, true); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 500); }, 5200);
  }
  /** back from a step: the check mark, ten points, and Honse runs on */
  async after(n, w, old) {
    const gate = this.spot(n.c, n.i).gate; await wait(500); if (!this.on) return; const [x, y] = midOf(old); snd('star'); ring(x, y, '#ffd34f', 150, 8, .7); burst(x, y, ['#ffd34f', '#fff', '#39c5bb'], 26, { kind: 'star', v: 7, z: 13, g: .04 }); const f = el('<b class="plus">+10</b>'); f.style.left = `${this.spot(n.c, n.i).x}px`; f.style.top = `${this.spot(n.c, n.i).y - 40}px`; this.world.append(f); setTimeout(() => f.remove(), 1500); old.classList.add('pop');
    if (gate) { const g = old.closest('.gate'), b = botById(chapters()[n.c].g); g.classList.remove('nw'); const gb = $('.gob', g); if (gb) gb.remove(); const s = el('<span class="says"></span>'); g.append(s); babble(s, pick(n.res === 'win' ? YES : NO), b.id); await wait(1500); if (!this.on) return; snd('rise'); g.classList.add('op', 'mv'); if (!calm()) this.scr.animate([{ translate: '0 0' }, { translate: '0 3px' }, { translate: '0 -3px' }, { translate: '0 0' }], { duration: 110, iterations: 9 }); await wait(1300); if (!this.on) return; confetti(120); snd('win'); await wait(700); if (!this.on || !b) return; s.remove(); await TALE.passed($('.pth', this.host), n.c, b.id); if (!this.on) return; }
    else await wait(500); if (!this.on) return; const from = this.along(this.spot(n.c, n.i)); this.w = w; if (w.end) { this.draw(); this.card.classList.remove('off'); this.show(); this.banner(); this.away(); return; } const p0 = this.place(n.c, n.i), sc = this.scr.scrollTop; this.draw(); this.scr.scrollTop = sc; this.stand(p0); await this.run(from, this.along(this.spot(w.c, w.i)), p0); if (!this.on) return;
    if (w.c !== n.c) { const L = landOf(w.c), t = el(`<div class="hello"><small>Act ${w.c + 1}</small><b>${esc(L.t)}</b><span>${esc(TOPICS[chapters()[w.c].t].t)}</span></div>`); $('.pth', this.host).append(t); snd('stage'); await wait(2200); t.classList.add('out'); setTimeout(() => t.remove(), 500); await this.scene1(); if (!this.on) return; } this.card.classList.remove('off'); this.show(); this.banner(); if (!this.hand) this.look(this.spot(w.c, w.i).y, true);
  }
  /** he gallops along the road, and the screen follows him */
  run(a, b, p0) {
    return new Promise(done => {
      const end = this.place(this.w.c, this.w.i); if (calm() || document.hidden) { this.stand(end); this.look(this.spot(this.w.c, this.w.i).y); return done(); } const D = b - a, T = clamp(D / .36, 1100, 3600), t0 = performance.now(), im = $('img', this.hn), v = this.scr.clientHeight, k = .55; im.src = pic('honse', 'hype'); this.hn.classList.add('gal'); snd('gallop'); let last = 0, px = p0.x, dust = 0; const beat = setInterval(() => snd('gallop'), 620);
      const f = t => {
        if (!this.on) { clearInterval(beat); return done(); } const u = clamp((t - t0) / T, 0, 1), e = u < .5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; let [x, y] = this.point(a + D * e); y += 24; const q = clamp(u / .14, 0, 1), z = clamp((u - .84) / .16, 0, 1); x = p0.x + (x - p0.x) * q; y = p0.y + (y - p0.y) * q; x += (end.x - x) * z; y += (end.y - y) * z;
        const hop = Math.abs(Math.sin(t / 105)) * 17 * Math.min(1, 4 * (1 - u)), dx = x - px; if (Math.abs(dx) > .4) last = dx > 0 ? 1 : -1; px = x; this.hn.style.transform = `translate(${x.toFixed(1)}px,${(y - hop).toFixed(1)}px)`; this.hn.style.setProperty('--f', z > .9 ? end.f : last || end.f); this.hn.style.setProperty('--r', `${(Math.sin(t / 105) * 8 * (1 - z)).toFixed(1)}deg`);
        if (t - dust > 85 && u < .93) { dust = t; const d = el('<i class="dst"></i>'); d.style.left = `${x + (Math.random() - .5) * 26}px`; d.style.top = `${y + (Math.random() - .3) * 12}px`; this.world.append(d); setTimeout(() => d.remove(), 700); }
        if (!this.hand) this.scr.scrollTop += (clamp(y - 24 - v * k, 0, this.all - v) - this.scr.scrollTop) * .16; if (u < 1) this.raf = requestAnimationFrame(f); else { clearInterval(beat); this.hn.classList.remove('gal'); this.hn.style.setProperty('--r', '0deg'); this.stand(end); im.src = pic('honse', 'cool'); snd('neigh'); if (!this.hand) this.look(this.spot(this.w.c, this.w.i).y, true); done(); }
      }; this.raf = requestAnimationFrame(f);
    });
  }
  /** which land is on the screen? its name and how far it is */
  banner(c0) {
    if (!this.H || !this.on) return; const y = this.scr.scrollTop + this.scr.clientHeight * .5, c = c0 !== undefined ? c0 : Math.max(0, this.H.findIndex(h => y >= h.top)), L = landOf(c), C = chapters()[c], n = C ? C.s.length + 1 : 9, d = C ? Object.keys(C.d).length : 0, key = `${c}.${d}.${C ? 1 : 0}`; if (this.key === key) return; this.key = key; const T = C ? TOPICS[C.t] : null; this.bn.style.setProperty('--c', L.col); if (this.wl !== c) { this.wl = c; this.wth.innerHTML = weather(c); clearTimeout(this.mt); this.mt = setTimeout(() => this.on && music(L.id, 'full'), 450); }
    this.rail(c); this.bn.innerHTML = `<span class="tx"><b>Act ${c + 1}. ${esc(L.t)}</b><small>${T ? esc(T.t) : 'Still closed'}</small></span><span class="nr">${C ? `${d} of ${n}` : icon('lock')}</span>${icon('chevron-down')}<span class="br"><i style="width:${(100 * d / n).toFixed(0)}%"></i></span>`;
  }
  pick(c, i) { if (this.card.classList.contains('off')) return; snd('select'); this.sel = c === this.w.c && i === this.w.i ? null : { c, i }; this.show(); this.look(this.spot(c, i).y, true); }
  cur() { return this.sel || this.w; }
  /** the rest of the panel, only where there is room: every step of this land, and all lands */
  more(c, i) {
    if (this.phone()) return ''; const C = chapters()[c], w = this.w, L = Array.from({ length: C.s.length + 1 }, (_, k) => { const S = step(c, k), ok = isDone(c, k), nw = c === w.c && k === w.i && !w.end; return `<button class="${ok ? 'ok' : nw ? 'nw' : ''}${k === i ? ' on' : ''}" data-do="node" data-x="${c}-${k}"><i style="--c:${S.col}">${icon(ok ? 'check' : S.ic)}</i><b>${esc(S.t)}</b><small>${nw ? 'Now' : ok ? (elsewhere(c, k) ? 'elsewhere' : '') : `${S.min} min`}</small></button>`; }).join('');
    return `<div class="pls"><h3>${esc(landOf(c).t)}<small>${Object.keys(C.d).length} of ${C.s.length + 1}</small></h3><div>${L}</div></div><button class="lstg ltb" data-do="ltr">${icon('mail-open')}<span><b>Letters</b><small>${TALE.letters()} of ${TALE.LETTERS.length} found</small></span>${icon('chevron-right')}</button>`;
  }
  show() {
    const { c, i } = this.cur(), w = this.w, now = !this.sel; this.world.classList.toggle('else', !now); $$('.nd.sel,.gate.sel', this.world).forEach(x => x.classList.remove('sel')); if (this.sel) { const b = $(`[data-x="${c}-${i}"]`, this.world); if (b) (b.closest('.gate') || b).classList.add('sel'); }
    if (w.end && now) { this.card.innerHTML = `<div class="pmk">${figure('hype')}</div><div class="in"><h2>You walked the whole Path!</h2><p>Six lands, six gates. Tap any step to do it again, or climb the tower.</p><div class="bts"><button class="b p big wide" data-do="tower">${icon('castle')}To the tower</button></div></div>`; $('[data-do="tower"]', this.card).onclick = () => this.nav('play'); return; }
    const S = step(c, i), ok = isDone(c, i), left = S.k === 'gate' && !ok ? chapters()[c].s.length - Object.keys(chapters()[c].d).length : 0, mood = S.k === 'gate' ? 'shock' : S.k === 'mine' ? 'think' : now ? 'point' : 'happy';
    const why = now && S.y && S.k !== 'gate' && S.k !== 'mine' ? `<p class="wyl">${icon('target')}<span>${esc(S.y)}</span></p>` : '', more = `${esc(S.s)}${left > 0 ? ` ${left === 1 ? 'One step is' : `${left} steps are`} still open, but you can play ${esc(S.bot.name)} right now if you like.` : ''}`, go = ok ? 'Again' : S.k === 'gate' ? 'Play' : 'Start';
    this.card.innerHTML = this.phone() ? `<div class="pc1"><button class="pcx" data-do="why" aria-label="More about it"><i class="${S.k === 'gate' || S.face ? 'bt1' : 'ci1'}" style="--c:${S.col}">${S.k === 'gate' || S.face ? `<img src="img/bots/${S.face || S.bot.id}_neutral.webp" alt="">` : icon(S.ic)}</i><span><b>${esc(S.t)}</b><small>${ok ? 'Done' : `${S.min} min`}${now || ok ? '' : ', later'}${icon('chevron-up')}</small></span></button>${now ? '' : `<button class="b ic1" data-do="back" aria-label="Back to Honse">${icon('undo-2')}</button>`}<button class="b p big" data-do="go">${icon('play')}${go}</button></div><div class="pc2"><p>${more}</p>${why}</div>` : `<div class="pmk">${figure(mood)}<b class="tag">Miku</b></div><div class="in"><h2>${now ? 'Next: ' : ''}${esc(now ? S.t.charAt(0).toLowerCase() + S.t.slice(1) : S.t)}</h2><p>${more}</p>${why}<div class="inf"><span>${icon('clock')}${S.min === 1 ? 'One minute' : `${S.min} minutes`}</span>${ok ? `<span class="dn">${icon('check')}Done</span>` : `<span>${icon('star')}+10</span>`}</div><div class="bts">${now ? '' : `<button class="b" data-do="back" aria-label="Back to Honse">${icon('undo-2')}</button>`}<button class="b p big wide" data-do="go">${icon('play')}${ok ? 'Do it again' : S.btn || 'Start'}</button></div></div>${this.more(c, i)}`; const nowB = $('.pls .on', this.card); if (nowB) { const q = nowB.parentElement; q.scrollTop = nowB.offsetTop - q.clientHeight / 2; }
    this.card.classList.toggle('lft', S.k !== 'gate' && this.spot(c, i).x > this.W / 2); const h = $('h2', this.card); if (h) h.innerHTML = h.innerHTML.replace(/^Next: (pip|sam|dot|gus|nettie|boris|vera|otto|sable|mort|king)/i, (_, n) => `Next: ${n[0].toUpperCase()}${n.slice(1)}`);
  }
  go() { const { c, i } = this.cur(), S = step(c, i), g = typeof S.go === 'function' ? S.go() : S.go; this.nav(...g); }
}
export { nextStep };
