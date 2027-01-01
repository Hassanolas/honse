// The Path: one road of chess squares through thirteen lands. Honse stands on the square that comes now, like a piece. Done squares turn to gold, and at the end of a land somebody guards the gate.
// The lands are pictures (lands.js), and here is only what lies on them. In the chests are letters (tale.js).
import { $, $$, el, esc, icon, clicks, wait, calm, clamp, pick, pull, sheet } from './ui.js';
import { doneAt, chapters, where, step, nextStep, news, isDone, TOPICS, credit } from './road.js';
import { LANDS, landOf, GEO, places, paint, unpaint, warm, chip, STYLES, styleNow } from './lands.js';
import { pic, stage } from './cast.js';
import { play as snd, babble } from './sound.js';
import { confetti, burst, mid as midOf } from './fx.js';
import { you } from './you.js';
import { music } from './music.js';
import * as TALE from './tale.js';
import { live, state, save } from './store.js';
import { BOTS, botById } from './bots.js';

const CROW = '<svg viewBox="0 0 64 56"><g stroke="#f3f1ec" stroke-width="2.200" stroke-linejoin="round" fill="#0e0e11"><g class="wg b"><path d="M30 24C22 12 12 6 4 6c4 10 12 20 24 25z"/></g><path d="M8 36c10-4 14-16 26-18 4-7 14-7 17 0l8 3-8 3c-1 12-12 18-24 17-7 0-10-2-19-5z"/><g class="wg"><path d="M34 27C28 14 20 6 10 2c2 14 10 25 22 30z"/></g><path d="M29 41l-2 9M36 40l0 10" fill="none"/></g><circle cx="46" cy="19" r="2" fill="#f3f1ec"/></svg>', FISH = '<svg viewBox="0 0 64 56"><g stroke="#f3f1ec" stroke-width="2.200" stroke-linejoin="round" fill="#0e2e3a"><path d="M6 20l12 8-12 9c-1-6-1-11 0-17z"/><path d="M16 28c8-12 30-14 42 0-12 14-34 12-42 0z"/><g class="wg"><path d="M34 30c-4 4-5 8-4 12 5-1 9-5 11-9z"/></g></g><circle cx="49" cy="26" r="2.200" fill="#f3f1ec"/></svg>';
const N = LANDS.length, /** after how many steps of a land its two chests can be opened */ CHEST = [2, 6], YES = ['Okay, okay. You may pass!', 'Wow. The gate is yours!', 'That was fair. Go on!'], NO = ['Hehe! But rules are rules: you may pass.', 'I won! Go through anyway, you earned it.', 'Not today! But the gate opens for you.'];
/** a soft line through points, as a list of short pieces. the same sum as in the pictures */
function smooth(P, per = 14) { const o = []; for (let i = 0; i < P.length - 1; i++) { const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2; for (let k = 0; k < per; k++) { const t = k / per, a = t * t, b = a * t, f = j => .5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * a + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * b); o.push([f(0), f(1)]); } } o.push(P[P.length - 1]); return o; }
/** which square of the picture belongs to which step: the two chests stand on the road too, as long as there is a square left for them */
function slots(n) { const free = Math.max(0, GEO.N - n), a = free > 0 ? 1 : 0, b = free > 1 ? 1 : 0, S = Array.from({ length: n }, (_, i) => Math.min(GEO.N - 1, i + (i >= CHEST[0] ? a : 0) + (i >= CHEST[1] ? b : 0))); return { S, C: [a ? CHEST[0] : -1, b ? CHEST[1] + a : -1] }; }

/** Honse as the camera of the Path sees him: from above, with his own shadow. four of him in one picture. in the land of little squares he is made of them too */
const HM = {}; async function horse(st) {
  const u = `img/map/${st}.webp`, k = styleNow() + st; if (styleNow() !== 'px') return u; if (HM[k]) return HM[k]; try { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"), n = 140; c.width = c.height = n; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, n, n); const I = x.getImageData(0, 0, n, n), d = I.data; for (let i = 0; i < d.length; i += 4) { const lum = d[i] + d[i + 1] + d[i + 2]; d[i + 3] = d[i + 3] > 128 && lum > 40 ? 255 : d[i + 3] > 60 ? 110 : 0; for (let q = 0; q < 3; q++) d[i + q] = Math.min(255, Math.round(d[i + q] / 28) * 28); } x.putImageData(I, 0, 0); return (HM[k] = c.toDataURL()); } catch (e) { return u; }
}
const doneOn = (c, i) => { const t = doneAt(c, i); return t ? `Done on ${new Date(t).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}` : 'Done'; };
export function path(host, o, nav) { return new Path(host, o, nav); }
class Path {
  constructor(host, o, nav) {
    this.nav = nav; this.on = true; this.host = host;
    host.innerHTML = `<div class="pth"><div class="pscr" tabindex="-1" data-grab><div class="world"></div></div><div class="air9" aria-hidden="true"><i></i><i></i></div><button class="pbn" data-do="acts" aria-label="All acts"></button><button class="toh" data-do="toh" aria-label="Back to Honse" hidden><img src="${pic('honse', 'cool')}" alt=""><span>${icon('arrow-down')}</span></button><aside class="pcard" aria-live="polite"></aside></div>`;
    this.scr = $('.pscr', host); this.world = $('.world', host); this.card = $('.pcard', host); this.bn = $('.pbn', host);
    clicks(host, {
      node: x => this.pick(...x.split('-').map(Number)), go: () => this.go(), back: () => this.home(), toh: () => this.home(), land: c => { snd('select'); this.fly(+c); }, acts: () => this.acts(), chest: (x, b) => this.chest(x, b), ltr: () => TALE.album($('.pth', host), chapters().map(c => c.g)), why: () => this.card.classList.toggle('wide'),
      crw: (x, b) => this.shoo(b),
      ppl: (id, b) => { if (b.dataset.on) return; b.dataset.on = 1; const B = botById(id), s = el('<span class="says"></span>'); b.append(s); babble(s, this.w.c && Math.random() < .5 ? pick(TALE.ODD) : pick(B.say[pick(['hi', 'take', 'lost', 'check'])] || B.say.hi), id); setTimeout(() => { s.remove(); delete b.dataset.on; }, 3200); },
    });
    pull(this.card, this.scr); pull(this.bn, this.scr); for (const e of ['touchstart', 'wheel', 'grab']) this.host.firstElementChild.addEventListener(e, () => { this.hand = true; }, { passive: true }); // somebody scrolls: the camera lets go of Honse
    this.scr.addEventListener('scroll', () => { this.banner(); this.away(); this.near(); }, { passive: true }); this.rs = new ResizeObserver(() => { const w = this.scr.clientWidth; if (w && w !== this.W && this.ready) { this.draw(); this.look(this.spot(this.w.c, this.w.i).y); } }); this.rs.observe(this.scr);
    you().then(() => { if (!this.on) return; this.ready = true; this.start(); });
  }
  destroy() { this.on = false; clearInterval(this.sht); this.rs.disconnect(); this.far && this.far.disconnect(); cancelAnimationFrame(this.raf); }
  phone() { return innerWidth <= 860; }
  home() { snd('select'); this.sel = null; this.show(); this.look(this.spot(this.w.c, this.w.i).y, true); }
  fly(c) { this.hand = true; this.look(c === this.w.c ? this.spot(this.w.c, this.w.i).y : this.B[c] - this.u * GEO.H * .34, !(Math.abs(c - this.w.c) > 2)); }

  /** places of everything. land c counts from the bottom, so the world is built upside down */
  spot(c, i) { return this.at[c][Math.min(i, this.at[c].length - 1)]; }
  measure() {
    const W = this.W = this.scr.clientWidth, ph = this.phone(), u = this.u = ph ? W / 10 : Math.max(W / 20.4, 54), one = (GEO.H - GEO.FADE) * u, base = this.base = ph ? 96 : 30, all = this.all = Math.round(N * one + GEO.FADE * u + base), P = [[W / 2, all + u]]; this.at = []; this.B = []; this.slot = [];
    for (let c = 0; c < N; c++) {
      const C = chapters()[c], n = C ? C.s.length : 9, B = all - base - c * one, L = places(c).map(([x, y]) => ({ x: W / 2 + x * u, y: B - y * u })), Q = slots(n); this.B.push(B); this.slot.push({ L, ...Q }); this.at.push([...Q.S.map((s, i) => ({ x: L[s].x, y: L[s].y - .2 * u, s, i })), { ...L[GEO.N], gate: true }]); L.forEach(q => P.push([q.x, q.y - .2 * u]));
    }
    P.push([W / 2, 0]); this.line = smooth(P); let s = 0; this.len = this.line.map((p, i) => (i ? (s += Math.hypot(p[0] - this.line[i - 1][0], p[1] - this.line[i - 1][1])) : 0));
  }
  roadX(y) { const L = this.line; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m][1] > y) a = m; else b = m; } return L[a][0]; }
  /** how far along the road is this spot */
  along(p) { let best = 0, d = 1e9; this.line.forEach((q, i) => { const e = Math.hypot(q[0] - p.x, q[1] - p.y); if (e < d) { d = e; best = i; } }); return this.len[best]; }
  point(s) { const L = this.len; let a = 0, b = L.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (L[m] < s) a = m; else b = m; } const t = (s - L[a]) / Math.max(1e-6, L[b] - L[a]), p = this.line[a], q = this.line[b]; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }

  draw() {
    this.measure(); const { u, W, w } = this, C = chapters(), H = GEO.H * u; this.world.style.height = `${this.all}px`; this.world.style.setProperty('--u', `${u}px`); let pics = '', on = '';
    for (let c = 0; c < N; c++) {
      const L = landOf(c), top = this.B[c] - H - GEO.OVER * u, known = !!C[c]; pics += `<div class="lp3 ${styleNow()}" data-c="${c}" style="top:${top.toFixed(1)}px;height:${(H + GEO.OVER * u).toFixed(1)}px;width:${(GEO.W * u).toFixed(1)}px;z-index:${N - c};--bg:${L.bg}"></div>`;
      if (known) on += `<div class="on3 ${L.id}" style="--lt:${L.lt};--dk:${L.dk}">${this.at[c].map((q, i) => this.node(c, i, q)).join('')}${this.chests(c)}${this.phone() ? '' : this.folk(c)}${this.hoofs(c)}${this.crows(c)}</div>`; if (c < N - 1) on += this.sign(c, known);
    }
    const K = C.length - 1; if (K < N - 1) on += `<div class="dim3" style="height:${(this.at[K][this.at[K].length - 1].y - 1.2 * u).toFixed(0)}px"></div>`; /* what is still closed lies in the dark, and the dark begins softly behind the gate */
    this.world.innerHTML = `${pics}${this.base > 10 ? `<div class="lp3 und ${styleNow()}" data-c="0" style="top:${this.B[0]}px;height:${this.base + 40}px;width:${GEO.W * u}px;--bg:${landOf(0).bg}"></div>` : ''}<div class="lay3">${on}<div class="fg9" aria-hidden="true">${this.fore()}</div><div class="hns" role="img" aria-label="Honse, that is you"><i class="hmp"></i></div></div>`; this.hn = $('.hns', this.world); horse(stage()).then(u => this.world.style.setProperty('--hm', `url("${new URL(u, document.baseURI).href}")`)); this.stand(); this.shadow(); this.fgb = $('.fg9', this.world); this.fgs = new Map(); this.near();
    this.far && this.far.disconnect(); this.far = new IntersectionObserver(E => E.forEach(e => (e.isIntersecting ? paint : unpaint)(e.target, +e.target.dataset.c)), { root: this.scr, rootMargin: '900px' }); $$('.lp3', this.world).forEach(l => this.far.observe(l)); // what is far away is not even loaded
  }
  /** things right in front of the camera, dark and out of focus. they pass by faster than the ground */
  fore() { const u = this.u, ph = this.phone(), z = (ph ? 6 : 8.4) * u; this.fgy = []; let h = ''; for (let c = 0; c < N; c++) { const n = landOf(c).n; for (const [k, t] of [.1, .28, .46, .64, .82].entries()) { const y = this.B[c] - t * GEO.H * u, s = (k + c) % 2, q = n * 2 + s; this.fgy.push([y, `width:${z.toFixed(0)}px;height:${z.toFixed(0)}px;${s ? 'right' : 'left'}:${(ph ? -1.25 * u : 0).toFixed(0)}px;top:${(y - z / 2).toFixed(0)}px;background-position:${(q % 6) * 20}% ${Math.floor(q / 6) * 25}%`]); } } return h; }
  near() { if (!this.fgs || this.nt) return; this.nt = requestAnimationFrame(() => { this.nt = 0; if (!this.on) return; const m = this.scr.scrollTop + this.scr.clientHeight / 2, far = this.scr.clientHeight; this.fgy.forEach(([y, css], i) => { const d = y - m; let e = this.fgs.get(i); if (Math.abs(d) < far * .95) { if (!e) { e = document.createElement('i'); e.style.cssText = css; this.fgb.append(e); this.fgs.set(i, e); } e.style.transform = `translate3d(0,${(d * .55).toFixed(1)}px,0)`; } else if (e) { e.remove(); this.fgs.delete(i); } }); /* only the few that can be seen exist at all: all 75 of them at once were too much for a phone */ this.air(); }); }
  /** the far end of the picture lies in the colour of the sky over there */
  air() { const y = this.scr.scrollTop; let c = 0; while (c < N - 1 && y < this.B[c] - (GEO.H - GEO.FADE) * this.u) c++; if (this.ac === c) return; this.ac = c; const A = $$('.air9 i', this.host), k = this.an = this.an ? 0 : 1, [a, b] = landOf(c).sky.split(',').map(x => x.split(' ')[0]); A[k].style.background = `linear-gradient(color-mix(in srgb,${a} 88%,#0000),color-mix(in srgb,${b} 34%,#0000) 46%,#0000)`; A[k].classList.add('on'); A[1 - k].classList.remove('on'); }
  /** the prints of his hoofs, as far as he has walked */
  hoofs(c) { const w = this.w, u = this.u; if (c > w.c || c < w.c - 1) return ''; const i1 = c < w.c ? this.at[c].length - 1 : w.i, a = c ? this.along(this.at[c - 1][this.at[c - 1].length - 1]) : this.along(this.at[0][0]), b = this.along(this.at[c][Math.min(i1, this.at[c].length - 1)]); let d = '', k = 0; for (let s = a + .5 * u; s < b - .35 * u; s += .36 * u, k++) { const [x, y] = this.point(s), [x2, y2] = this.point(s + 2), L = Math.hypot(x2 - x, y2 - y) || 1, tx = (x2 - x) / L, ty = (y2 - y) / L, o = (k % 2 ? 1 : -1) * .13 * u, px = x - ty * o, py = y + tx * o * .8, e = .068 * u, A = [px + (-ty * e - tx * e * .9), py + (tx * e - ty * e * .9) * .8], Z = [px + (ty * e - tx * e * .9), py + (-tx * e - ty * e * .9) * .8]; d += `M${A.map(v => v.toFixed(1))}C${(A[0] + tx * e * 2.7).toFixed(1)},${(A[1] + ty * e * 2.2).toFixed(1)} ${(Z[0] + tx * e * 2.7).toFixed(1)},${(Z[1] + ty * e * 2.2).toFixed(1)} ${Z.map(v => v.toFixed(1))}`; } return d ? `<svg class="hof9" aria-hidden="true"><path d="${d}" stroke-width="${(.042 * u).toFixed(1)}"/></svg>` : ''; }
  /** somebody sits on the road ahead. in the sea it is a fish */
  crows(c) { const C = chapters()[c], w = this.w, u = this.u; if (!C || c !== w.c || w.end) return ''; const fish = landOf(c).id === 'sea', day1 = new Date().getDate(); return [1, 2, 4].map((n, k) => { const a = this.at[c][w.i + n], P = this.slot[c].L, b = a && !a.gate && P[a.s + 1]; if (!b || (day1 + k + w.i) % 4 === 0) return ''; const s0 = this.along(a), [x, y] = this.point(s0 + (this.along({ x: b.x, y: b.y - .2 * u }) - s0) * (.44 + .06 * k)); return `<button class="cro9${k % 2 ? ' l' : ''}" data-do="crw" data-y="${y.toFixed(0)}" style="left:${(x + (k - 1) * .14 * u).toFixed(0)}px;top:${y.toFixed(0)}px" aria-label="${fish ? 'A fish' : 'A crow'}" tabindex="-1">${fish ? FISH : CROW}</button>`; }).join(''); }
  shoo(b) { if (!b || b.dataset.f) return; b.dataset.f = 1; snd('whoosh'); const u = this.u, d = b.classList.contains('l') ? -1 : 1; if (calm()) { b.hidden = true; return; } b.classList.add('fly'); const go = (x, y, z) => `translate(calc(-50% + ${(d * x * u).toFixed(0)}px),${(y * u).toFixed(0)}px) scale(${z})`; b.animate([{ transform: 'translate(-50%,-82%)' }, { transform: go(.8, -1.5, 1), offset: .3, easing: 'ease-in' }, { transform: go(7, -6.5, 1.25), opacity: 1, offset: .92 }, { transform: go(8, -7.2, 1.3), opacity: 0 }], { duration: 1500, easing: 'ease-out', fill: 'forwards' }).finished.then(() => { b.hidden = true; }).catch(() => {}); }
  /** over every gate hangs the name of the land behind it */
  sign(c, known) { const L = landOf(c + 1), q = this.at[c][this.at[c].length - 1], ok = known && isDone(c, this.at[c].length - 1); return `<div class="gsg${ok ? ' ok' : ''}" style="--c:${L.col};left:${q.x.toFixed(1)}px;top:${q.y.toFixed(1)}px"><span><small>Act ${c + 2}</small><b>${esc(L.t)}</b>${ok ? '' : icon('lock')}</span></div>`; }
  /** the chests of a land: they open when enough of it is done, and inside is a letter */
  chests(c) {
    const C = chapters()[c], d = Object.keys(C.d).length, { L, C: K } = this.slot[c], u = this.u; return CHEST.map((n, k) => {
      if (C.s.length < n) return ''; const id = c * 2 + k, got = TALE.hasLetter(id), can = d >= n; let x, y; if (K[k] >= 0) { x = L[K[k]].x; y = L[K[k]].y - .2 * u; } else { const q = this.at[c][Math.min(n, C.s.length - 1)], r = this.at[c][Math.min(n, C.s.length - 1) - 1] || q; y = (q.y + r.y) / 2; const rx = this.roadX(y); x = rx + (rx > this.W / 2 ? -1 : 1) * 1.35 * u; }
      return `<button class="cst${got ? ' got' : can ? ' can' : ''}" data-do="chest" data-x="${id}" style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px" aria-label="${got ? 'An open chest' : can ? 'A chest. Open it' : 'A closed chest'}"><i></i></button>`;
    }).join('');
  }
  chest(x, b) {
    const k = +x, c = Math.floor(k / 2), n = CHEST[k % 2], d = Object.keys(chapters()[c].d).length; if (d < n && !TALE.hasLetter(k)) { snd('bad'); const s = el(`<span class="says">${n - d === 1 ? 'One more step, then it opens.' : `${n - d} more steps, then it opens.`}</span>`); if (!$('.says', b)) { b.append(s); setTimeout(() => s.remove(), 2200); } return; }
    const first = !TALE.hasLetter(k); if (first) { const [x1, y1] = midOf(b); burst(x1, y1, ['#ffd34f', '#fff', '#ffb347'], 30, { kind: 'star', v: 7, z: 12, g: .05 }); b.classList.remove('can'); b.classList.add('got'); } TALE.open(k, b, async () => { if (!this.on) return; if (first && k % 2) await TALE.middle($('.pth', this.host), c, chapters()[c].g); if (this.on) this.banner(null, 1); });
  }
  /** now and then somebody stands at a place where Honse was before. whoever comes close sees nobody */
  shadow() {
    clearInterval(this.sht); const w = this.w, i = w.i - 3; if (!w.c || i < 0 || w.end || calm() || Math.random() > .45) return; const q = this.at[w.c][i], s = el(`<div class="shd1" aria-hidden="true" style="left:${q.x}px;top:${q.y}px"><i class="hmp l"></i></div>`); $('.lay3', this.world).append(s);
    this.sht = setInterval(() => { if (!this.on || !s.isConnected) return clearInterval(this.sht); const y = q.y - this.scr.scrollTop, h = this.scr.clientHeight; if (y > h * .2 && y < h * .8) { clearInterval(this.sht); setTimeout(() => { s.classList.add('off'); setTimeout(() => s.remove(), 900); }, 700); } }, 300);
  }
  /** is Honse still on the screen? if not, a round button leads back to him, and its arrow shows where he is */
  away() { if (!this.on || !this.w || !this.at) return; const b = $('.toh', this.host), y = this.spot(this.w.c, this.w.i).y - this.scr.scrollTop, h = this.scr.clientHeight, off = y < 70 ? -1 : y > h - (this.phone() ? 110 : 10) ? 1 : 0; b.hidden = !off; if (off) b.classList.toggle('up', off < 0); }
  /** the acts next to the road, where there is room for them */
  rail(c) { if (!$('.acr', this.host)) return; $('.acr', this.host).innerHTML = LANDS.map((l, k) => { const q = chapters()[k], p = q ? Object.keys(q.d).length / (q.s.length + 1) : 0; return `<button data-do="land" data-x="${k}" class="${k === c ? 'on' : ''}${q ? '' : ' no'}${p === 1 ? ' ok' : ''}" style="--c:${l.col}" aria-label="Act ${k + 1}: ${esc(l.t)}"><s>${p === 1 ? icon('check') : k + 1}</s><span>${esc(l.t)}</span></button>`; }).reverse().join(''); }
  acts() {
    const d = sheet(`<h2 class="h">The road</h2><div class="sty3 seg" role="group" aria-label="How the lands look">${Object.entries(STYLES).map(([k, [t, i]]) => `<button data-do="sty" data-x="${k}" aria-pressed="${styleNow() === k}">${icon(i)}${t}</button>`).join('')}</div><div class="act6">${LANDS.map((l, k) => { const q = chapters()[k], n = q ? Object.keys(q.d).length : 0, all = q ? q.s.length + 1 : 0; return `<button data-do="l" data-x="${k}" class="${q ? '' : 'no'}${k === this.w.c ? ' on' : ''}" style="--c:${l.col}">${chip(k)}<span><small>Act ${k + 1}</small><b>${esc(l.t)}</b><em>${q ? `${n} of ${all}` : 'Have a look'}</em></span>${q && n === all ? icon('check') : ''}</button>`; }).join('')}</div><button class="lstg" data-do="ltr">${icon('mail-open')}<span><b>The letters</b><small>${TALE.letters()} of ${TALE.LETTERS.length} found</small></span>${icon('chevron-right')}</button>`, { cls: 'wide' });
    clicks(d.root, { l: k => { d.close(); this.fly(+k); }, ltr: () => { d.close(); TALE.album($('.pth', this.host), chapters().map(c => c.g)); }, sty: (k, b) => { state.set.lnd = k; save(); snd('select'); $$('[data-do="sty"]', d.root).forEach(x => x.setAttribute('aria-pressed', x === b)); const y = this.scr.scrollTop; this.draw(); this.scr.scrollTop = y; } });
  }
  /** somebody from the tower stands beside the road and watches. tap them, and they say something */
  folk(c) {
    const L = BOTS.filter(b => !b.secret && b.id !== 'fish'), n = chapters()[c].s.length, u = this.u; return [3, 8].filter(i => i < n).map((i, k) => { const a = this.at[c][i], b = this.at[c][i - 1], y = (a.y + b.y) / 2, x0 = this.roadX(y), s = x0 > this.W / 2 ? -1 : 1, t = botById(L[((c * 3 + k + 1) * 5) % L.length].id); return `<button class="flk1" data-do="ppl" data-x="${t.id}" style="left:${(x0 + s * 1.75 * u).toFixed(0)}px;top:${(y + .5 * u).toFixed(0)}px;--f:${s < 0 || t.id === 'neigh' ? 1 : -1}" aria-label="${esc(t.name)} stands beside the road"><img src="img/bots/${t.id}_neutral.webp" alt="" loading="lazy"></button>`; }).join('');
  }
  node(c, i, q) {
    const w = this.w, ok = isDone(c, i), now = c === w.c && i === w.i && !w.end, S = step(c, i), at = `left:${q.x.toFixed(1)}px;top:${q.y.toFixed(1)}px`;
    if (q.gate) return `<div class="gate${ok ? ' op' : ''}${now ? ' nw' : ''}" style="${at}"><button data-do="node" data-x="${c}-${i}" aria-label="${esc(S.t)}"><img src="img/bots/${S.bot.id}_${ok ? 'happy' : 'neutral'}.webp" alt=""></button><b class="lb">${esc(S.bot.name)}${ok ? '' : ' guards the gate'}</b></div>`;
    return `<button class="nd ${q.s % 2 ? 'sqL' : 'sqD'}${ok ? ' ok' : now ? ' nw' : ''}" data-do="node" data-x="${c}-${i}" style="${at}" aria-label="${esc(S.t)}${ok ? ', done' : now ? ', next' : ''}"><s></s><i>${icon(S.ic)}</i><b class="lb">${esc(S.t)}</b></button>`;
  }
  /** where Honse stands: in the middle of the square, or on the road in front of the gate */
  place(c, i) { const q = this.spot(c, i), n = q.gate ? this.slot[c].L[GEO.N - 1] : this.spot(c, i + 1); return q.gate ? { x: this.W / 2, y: q.y + 1.15 * this.u, f: 1 } : { x: q.x, y: q.y + .2 * this.u, f: n.x < q.x ? -1 : 1 }; }
  stand(p = this.place(this.w.c, this.w.i)) { this.hn.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; this.face(p.f); }
  face(f) { this.hn.firstChild.classList.toggle('l', f < 0); }
  /** where on the screen the current step should be */
  eyeY() { const v = this.scr.clientHeight; return this.phone() && !this.card.classList.contains('off') ? (70 + v - Math.max(90, this.card.offsetHeight)) / 2 + 40 : v * .62; }
  look(y, soft) { const v = this.scr.clientHeight, want = clamp(y - this.eyeY(), 0, this.all - v); if (soft && !calm()) this.scr.scrollTo({ top: want, behavior: 'smooth' }); else this.scr.scrollTop = want; }

  start() {
    credit(); const n = news(); this.w = where(); warm(this.w.c); if (n && n.n) return this.walked(n).then(() => this.scene1()); if (!n) { setTimeout(() => this.scene1(), 700); this.draw(); this.look(this.spot(this.w.c, this.w.i).y); this.show(); this.banner(); this.away(); return; }
    const w = this.w; this.w = { ...w, c: n.c, i: n.i }; this.draw(); const old = $(`[data-x="${n.c}-${n.i}"]`, this.world); this.look(this.spot(n.c, n.i).y); this.banner(n.c); this.card.classList.add('off'); this.after(n, w, old);
  }
  /** the story at the start of this land, once. and whatever somebody left in the middle */
  async scene1() { if (!this.on || document.querySelector('.scrim,.scene,.sc9')) return; const c = this.w.c, C = chapters()[c], root = $('.pth', this.host), p = TALE.left(), P = p && chapters()[p[1]]; if (P && p[0] === 'i' && p[1] !== c) await TALE.arrive(root, p[1], P.g); if (P && p[0] === 'm') await TALE.middle(root, p[1], P.g); if (P && p[0] === 'o') await TALE.passed(root, p[1], P.g); if (C && this.on) await TALE.arrive(root, c, C.g); }
  /** something was done in the other tabs: he walks on, and it says what it was for */
  async walked(n) {
    const w = this.w, [c, i] = n.from; this.w = { ...w, c, i, end: false }; this.draw(); const S0 = this.spot(c, i); this.stand(this.place(c, i)); this.look(S0.y); this.banner(c); this.card.classList.add('off'); await wait(600); if (!this.on) return;
    const t = el(`<div class="wkd1" role="status"><span>${icon('footprints')}</span><div><b>${n.n === 1 ? 'One step further!' : `${n.n} steps further!`}</b><small>For ${n.did.length > 1 ? `${n.did.slice(0, -1).join(', ')} and ${n.did[n.did.length - 1]}` : n.did[0]}.</small></div></div>`); $('.pth', this.host).append(t); snd('star');
    const p0 = this.place(c, i), from = this.along(S0), sc = this.scr.scrollTop; this.w = w; this.draw(); this.scr.scrollTop = sc; this.stand(p0); if (w.end) { this.show(); this.card.classList.remove('off'); } else { await this.run(from, this.along(this.spot(w.c, w.i)), p0); if (!this.on) return; } confetti(40 + n.n * 8); this.card.classList.remove('off'); this.show(); this.banner(); if (!this.hand) this.look(this.spot(w.c, w.i).y, true); setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 500); }, 5200);
  }
  /** back from a step: its square turns to gold, ten points, and Honse runs on */
  async after(n, w, old) {
    const q = this.spot(n.c, n.i), gate = q.gate; await wait(500); if (!this.on) return; const [x, y] = midOf(old); snd('star'); burst(x, y, ['#ffd34f', '#fff', '#ffb347'], 26, { kind: 'star', v: 7, z: 13, g: .04 }); const f = el('<b class="plus">+10</b>'); f.style.left = `${q.x}px`; f.style.top = `${q.y - 40}px`; $('.lay3', this.world).append(f); setTimeout(() => f.remove(), 1500); old.classList.add('pop');
    if (gate) { const g = old.closest('.gate'), b = botById(chapters()[n.c].g); g.classList.remove('nw'); const s = el('<span class="says"></span>'); g.append(s); babble(s, pick(n.res === 'win' ? YES : NO), b.id); await wait(1500); if (!this.on) return; snd('rise'); g.classList.add('op'); await wait(900); if (!this.on) return; confetti(120); snd('win'); await wait(700); if (!this.on || !b) return; s.remove(); await TALE.passed($('.pth', this.host), n.c, b.id); if (!this.on) return; }
    else await wait(500); if (!this.on) return; const from = this.along(q); this.w = w; if (w.end) { this.draw(); this.card.classList.remove('off'); this.show(); this.banner(); this.away(); return; } const p0 = this.place(n.c, n.i), sc = this.scr.scrollTop; if (w.c !== n.c) warm(w.c); this.draw(); this.scr.scrollTop = sc; this.stand(p0); await this.run(from, this.along(this.spot(w.c, w.i)), p0); if (!this.on) return;
    if (w.c !== n.c) { const L = landOf(w.c), t = el(`<div class="hello"><small>Act ${w.c + 1}</small><b>${esc(L.t)}</b><span>${esc(TOPICS[chapters()[w.c].t].t)}</span></div>`); $('.pth', this.host).append(t); snd('stage'); await wait(2200); t.classList.add('out'); setTimeout(() => t.remove(), 500); await this.scene1(); if (!this.on) return; } this.card.classList.remove('off'); this.show(); this.banner(); if (!this.hand) this.look(this.spot(w.c, w.i).y, true);
  }
  /** he gallops along the road, and the screen follows him */
  run(a, b, p0) {
    return new Promise(done => {
      const end = this.place(this.w.c, this.w.i); if (calm() || document.hidden) { this.stand(end); this.look(this.spot(this.w.c, this.w.i).y); return done(); } const D = b - a, T = clamp(D / .36, 1100, 3600), t0 = performance.now(), im = $('.hmp', this.hn), v = this.scr.clientHeight, k = .6; this.crs = null; im.classList.add('hy'); this.hn.classList.add('gal'); snd('gallop'); let last = 0, px = p0.x, dust = 0; const beat = setInterval(() => snd('gallop'), 620), lay = $('.lay3', this.world);
      const f = t => {
        if (!this.on) { clearInterval(beat); return done(); } const q1 = clamp((t - t0) / T, 0, 1), e = q1 < .5 ? 2 * q1 * q1 : 1 - (-2 * q1 + 2) ** 2 / 2; let [x, y] = this.point(a + D * e); y += .2 * this.u; const q = clamp(q1 / .14, 0, 1), z = clamp((q1 - .84) / .16, 0, 1); x = p0.x + (x - p0.x) * q; y = p0.y + (y - p0.y) * q; x += (end.x - x) * z; y += (end.y - y) * z;
        const hop = Math.abs(Math.sin(t / 105)) * .3 * this.u * Math.min(1, 4 * (1 - q1)), dx = x - px; if (Math.abs(dx) > .4) last = dx > 0 ? 1 : -1; px = x; this.hn.style.transform = `translate(${x.toFixed(1)}px,${(y - hop).toFixed(1)}px)`; this.face(z > .9 ? end.f : last || end.f); this.hn.style.setProperty('--r', `${(Math.sin(t / 105) * 8 * (1 - z)).toFixed(1)}deg`);
        for (const b of this.crs || (this.crs = $$('.cro9', this.world))) if (!b.dataset.f && Math.abs(+b.dataset.y - y) < 1.5 * this.u) this.shoo(b); if (t - dust > 85 && q1 < .93) { dust = t; const d = el('<i class="dst"></i>'); d.style.left = `${x + (Math.random() - .5) * 26}px`; d.style.top = `${y + (Math.random() - .3) * 12}px`; lay.append(d); setTimeout(() => d.remove(), 700); }
        if (!this.hand) this.scr.scrollTop += (clamp(y - v * k, 0, this.all - v) - this.scr.scrollTop) * .16; if (q1 < 1) this.raf = requestAnimationFrame(f); else { clearInterval(beat); this.hn.classList.remove('gal'); this.hn.style.setProperty('--r', '0deg'); this.stand(end); im.classList.remove('hy'); snd('neigh'); if (!this.hand) this.look(this.spot(this.w.c, this.w.i).y, true); done(); }
      }; this.raf = requestAnimationFrame(f);
    });
  }
  /** which land is on the screen? its name and how far it is */
  banner(c0, force) {
    if (!this.B || !this.on) return; const y = this.scr.scrollTop + this.scr.clientHeight * .55; let c = c0; if (c === undefined || c === null) { c = 0; while (c < N - 1 && y < this.B[c] - (GEO.H - GEO.FADE) * this.u) c++; } const L = landOf(c), C = chapters()[c], n = C ? C.s.length + 1 : 10, d = C ? Object.keys(C.d).length : 0, key = `${c}.${d}.${TALE.letters()}`; if (this.key === key && !force) return; this.key = key; if (this.wl !== c) { this.wl = c; clearTimeout(this.mt); this.mt = setTimeout(() => this.on && music(L.sg, 'full'), 450); }
    this.rail(c); this.bn.innerHTML = `<span class="tx"><small>Act ${c + 1}</small><b>${esc(L.t)}</b></span><span class="nr">${C ? `${d} of ${n}` : icon('lock')}</span><span class="br"><i style="width:${(100 * d / n).toFixed(0)}%"></i></span>`;
  }
  pick(c, i) { if (this.card.classList.contains('off')) return; snd('select'); this.sel = c === this.w.c && i === this.w.i ? null : { c, i }; this.show(); if (this.phone()) this.look(this.spot(c, i).y, true); }
  cur() { return this.sel || this.w; }
  /** the card: what comes next, or what was tapped. one thing, and one button */
  show() {
    const { c, i } = this.cur(), w = this.w, now = !this.sel, K = this.card; $$('.nd.sel,.gate.sel', this.world).forEach(x => x.classList.remove('sel')); if (this.sel) { const b = $(`[data-x="${c}-${i}"]`, this.world); if (b) (b.closest('.gate') || b).classList.add('sel'); } K.classList.remove('wide');
    if (w.end && now) { K.innerHTML = `<div class="pc1"><span class="pcx"><i class="ci1" style="--c:#ffd34f">${icon('trophy')}</i><span><b>You walked the whole Path!</b><small>Every square is gold</small></span></span><button class="b p big" data-do="tower">${icon('castle')}Tower</button></div>`; $('[data-do="tower"]', K).onclick = () => this.nav('play'); return; }
    const S = step(c, i), ok = isDone(c, i), left = S.k === 'gate' && !ok ? chapters()[c].s.length - Object.keys(chapters()[c].d).length : 0, face = S.k === 'gate' || S.face, why = now && S.y && S.k !== 'gate' && S.k !== 'mine' ? `<p class="wyl">${icon('target')}<span>${esc(S.y)}</span></p>` : '', go = ok ? 'Again' : S.k === 'gate' ? 'Play' : 'Start';
    K.innerHTML = `<div class="pc1"><button class="pcx" data-do="why" aria-label="More about it"><i class="${face ? 'bt1' : 'ci1'}" style="--c:${S.col}">${face ? `<img src="img/bots/${S.face || S.bot.id}_neutral.webp" alt="">` : icon(S.ic)}</i><span><b>${esc(S.t)}</b><small>${ok ? doneOn(c, i) : now ? `Next, ${S.min} min` : `Later, ${S.min} min`}</small></span></button>${now ? '' : `<button class="b ic1" data-do="back" aria-label="Back to Honse">${icon('undo-2')}</button>`}<button class="b p big" data-do="go">${icon('play')}${go}</button></div><div class="pc2"><p>${esc(S.s)}${left > 0 ? ` ${left === 1 ? 'One step is' : `${left} steps are`} still open.` : ''}</p>${why}</div>`;
  }
  go() { const { c, i } = this.cur(), S = step(c, i), g = typeof S.go === 'function' ? S.go() : S.go; this.nav(...g); }
}
export { nextStep };
