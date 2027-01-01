// All sounds are made on the fly, no files.
let ctx = null, out = null, on = true, blips = true, vol = 1, pack = 'wood', mg = null;
export const setSound = (s, b = true, v = 1, p = 'wood') => { on = s; blips = b; vol = v; pack = p; if (mg) mg.gain.value = .8 * vol; };
function ac() { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); out = ctx.createDynamicsCompressor(); const g = mg = ctx.createGain(); g.gain.value = .8 * vol; out.connect(g); g.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
/** everything one hears, as a stream for a video. off: and no longer */
export function tapOut() { try { const c = ac(); if (!c || !on || !c.createMediaStreamDestination) return null; const d = c.createMediaStreamDestination(); mg.connect(d); return { stream: d.stream, off: () => { try { mg.disconnect(d); } catch (e) { /* gone */ } } }; } catch (e) { return null; } }
export const actx = () => { try { return ac(); } catch (e) { return null; } };
/** for games with sounds of their own: the tools, or null when everything is quiet */
export const synth = () => { try { return on && ac() ? { ctx, out } : null; } catch (e) { return null; } };
export const wake = () => { try { ac(); } catch (e) { /* no audio here */ } };
function tone(f, t, d, { type = 'sine', g = .2, to, a = .005 } = {}) { const o = ctx.createOscillator(), v = ctx.createGain(), n = ctx.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); v.gain.setValueAtTime(0, n); v.gain.linearRampToValueAtTime(g, n + a); v.gain.exponentialRampToValueAtTime(.0008, n + d); o.connect(v); v.connect(out); o.start(n); o.stop(n + d + .02); }
let nb; function noise(t, d, { g = .3, f = 1800, q = 1, type = 'bandpass', to } = {}) { if (!nb) { nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const x = nb.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const s = ctx.createBufferSource(), v = ctx.createGain(), b = ctx.createBiquadFilter(), n = ctx.currentTime + t; s.buffer = nb; b.type = type; b.frequency.setValueAtTime(f, n); if (to) b.frequency.exponentialRampToValueAtTime(to, n + d); b.Q.value = q; v.gain.setValueAtTime(g, n); v.gain.exponentialRampToValueAtTime(.0008, n + d); s.connect(b); b.connect(v); v.connect(out); s.start(n, Math.random() * .5); s.stop(n + d + .02); }
const chord = (fs, step, d, o) => fs.forEach((f, i) => tone(f, i * step, d, o));
/** the same move on different grounds. [putting down, taking] */
const PK = {
  soft: [() => { noise(0, .07, { g: .3, f: 700, q: .6, type: 'lowpass' }); tone(170, 0, .08, { g: .2, to: 110 }); }, () => { noise(0, .12, { g: .5, f: 900, type: 'lowpass' }); tone(140, 0, .16, { g: .3, to: 62 }); }],
  retro: [() => { tone(392, 0, .035, { g: .07, type: 'square' }); tone(523, .035, .05, { g: .06, type: 'square' }); }, () => { tone(330, 0, .05, { g: .09, type: 'square' }); tone(220, .05, .06, { g: .09, type: 'square' }); tone(131, .1, .12, { g: .1, type: 'square', to: 65 }); noise(0, .14, { g: .16, f: 2600, q: .5 }); }],
  metal: [() => { [1240, 2110, 3170].forEach((f, i) => tone(f, 0, .16 - i * .03, { g: .055 - i * .012, type: 'triangle' })); noise(0, .025, { g: .3, f: 4200 }); tone(180, 0, .05, { g: .2, to: 120 }); }, () => { [523, 1270, 2140, 3120].forEach((f, i) => tone(f, 0, .55 - i * .09, { g: .085 - i * .014, type: 'triangle' })); noise(0, .06, { g: .5, f: 3000 }); tone(120, 0, .1, { g: .4, to: 60 }); }],
  glass: [() => { [2093, 3136].forEach((f, i) => tone(f, i * .012, .13, { g: .045, type: 'sine' })); noise(0, .02, { g: .16, f: 6000, type: 'highpass' }); tone(240, 0, .04, { g: .12, to: 160 }); }, () => { noise(0, .3, { g: .3, f: 5200, type: 'highpass' }); for (let i = 0; i < 9; i++) tone(1700 + Math.random() * 3600, i * .024, .13, { g: .04 }); tone(160, 0, .08, { g: .3, to: 80 }); }],
  water: [() => { tone(290, 0, .09, { g: .22, to: 640 }); noise(0, .05, { g: .12, f: 1200, q: .5 }); }, () => { [0, .06, .11, .19].forEach((t, i) => tone(230 + i * 70, t, .09, { g: .2 - i * .03, to: 620 + i * 130 })); noise(0, .24, { g: .3, f: 900, to: 2600, q: .6 }); }],
  stone: [() => { noise(0, .08, { g: .7, f: 420, type: 'lowpass' }); noise(.01, .05, { g: .12, f: 2600 }); tone(92, 0, .07, { g: .3, to: 58 }); }, () => { noise(0, .2, { g: .9, f: 520, type: 'lowpass' }); [.05, .1, .17, .22].forEach(t => noise(t, .04, { g: .22, f: 1500 + Math.random() * 1500, q: 2 })); tone(74, 0, .22, { g: .5, to: 36 }); }],
};
const S = {
  move() { noise(0, .05, { g: .5, f: 1500, q: .8 }); tone(210, 0, .07, { g: .32, to: 120, type: 'triangle' }); },
  capture() { noise(0, .09, { g: .8, f: 2300, q: .6 }); tone(150, 0, .12, { g: .45, to: 70, type: 'triangle' }); noise(.03, .07, { g: .4, f: 900 }); },
  castle() { S.move(); setTimeout(() => on && ac() && S.move(), 110); },
  check() { tone(740, 0, .12, { g: .14, type: 'square' }); tone(988, .08, .16, { g: .12, type: 'square' }); S.move(); },
  promote() { chord([523, 659, 784, 1047, 1319], .06, .3, { g: .15, type: 'triangle' }); },
  select() { tone(520, 0, .04, { g: .05 }); },
  tab() { tone(560, 0, .06, { g: .055, to: 760, type: 'sine' }); },
  bad() { tone(196, 0, .16, { g: .2, type: 'triangle', to: 165 }); },
  good() { tone(660, 0, .12, { g: .13, type: 'triangle' }); tone(880, .08, .2, { g: .13, type: 'triangle' }); },
  best() { chord([784, 1047], .07, .22, { g: .12, type: 'triangle' }); },
  great() { chord([659, 880, 1175], .07, .3, { g: .14, type: 'triangle' }); },
  brilliant() { chord([784, 988, 1175, 1568, 1976, 2349], .055, .55, { g: .11, type: 'sine' }); noise(0, .7, { g: .05, f: 7000, type: 'highpass' }); },
  mistake() { tone(330, 0, .16, { g: .14, type: 'triangle' }); tone(247, .13, .28, { g: .16, type: 'triangle' }); },
  blunder() { tone(110, 0, .7, { g: .55, to: 38, type: 'sine' }); noise(0, .25, { g: .5, f: 300, type: 'lowpass' }); tone(233, .12, .5, { g: .08, type: 'sawtooth', to: 110 }); },
  win() { [[523, 0], [659, .1], [784, .2], [1047, .32], [784, .46], [1047, .56]].forEach(([f, t]) => { tone(f, t, .35, { g: .16, type: 'triangle' }); tone(f / 2, t, .3, { g: .09, type: 'triangle' }); }); },
  lose() { [[392, 0], [349, .17], [311, .34], [247, .52]].forEach(([f, t]) => tone(f, t, .42, { g: .15, type: 'triangle' })); },
  start() { chord([392, 523, 659], .08, .25, { g: .12, type: 'triangle' }); },
  rewind() { for (let i = 0; i < 7; i++) tone(900 - i * 90, i * .035, .05, { g: .07, type: 'sawtooth', to: 1500 - i * 120 }); noise(0, .4, { g: .16, f: 3000, to: 500, q: 2 }); },
  /** a pen on wood: every arrow of a plan is a step higher */
  ink(n = 0) { const f = 392 * 2 ** ([0, 0, 2, 4, 7, 9, 12, 14, 16, 19, 21][Math.min(10, n)] / 12); tone(f, 0, .13, { g: .055, type: 'triangle' }); tone(f * 2, .008, .09, { g: .022 }); },
  wipe() { tone(330, 0, .09, { g: .03, type: 'triangle', to: 220 }); },
  combo(n) { const f = 440 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, n - 3)] / 12); tone(f, .02, .16, { g: .1, type: 'triangle' }); tone(f * 1.5, .07, .2, { g: .07, type: 'triangle' }); },
  tick() { tone(1200, 0, .03, { g: .06, type: 'square' }); },
  star() { chord([1047, 1319, 1568], .05, .25, { g: .1 }); },
  pop() { tone(420, 0, .07, { g: .1, to: 760, type: 'sine' }); },
  miku() { chord([1175, 1568, 1319, 1760], .055, .13, { g: .06, type: 'square' }); },
  neigh() { for (let i = 0; i < 9; i++) tone(760 - i * 38 + (i % 2) * 90, i * .042, .06, { g: .06, type: 'sawtooth', to: 700 - i * 40 }); noise(.36, .16, { g: .09, f: 700, q: 1.5 }); },
  evo(k = 0) { tone(196 * 2 ** (k / 12), 0, .16, { g: .11, type: 'square' }); tone(294 * 2 ** (k / 12), .05, .16, { g: .07, type: 'triangle' }); },
  boss() { tone(55, 0, 1.6, { g: .4, type: 'sawtooth', to: 41 }); tone(82, .1, 1.5, { g: .2, type: 'square', to: 78 }); noise(0, 1.2, { g: .22, f: 200, to: 2600, q: 3 }); chord([466, 554, 698, 932], .16, .9, { g: .07, type: 'sawtooth' }); },
  rise() { noise(0, .75, { g: .16, f: 300, to: 5200, q: 2 }); tone(110, 0, .8, { g: .2, type: 'sawtooth', to: 620, a: .3 }); },
  slam() { tone(95, 0, .8, { g: .7, to: 30 }); noise(0, .32, { g: .7, f: 420, type: 'lowpass' }); noise(0, .5, { g: .2, f: 5200, to: 900 }); },
  freeze() { tone(1976, 0, .5, { g: .09, to: 220 }); noise(0, .45, { g: .16, f: 6000, to: 260, q: 3 }); [.12, .34, .56].forEach(t => tone(1500, t, .03, { g: .09, type: 'square' })); },
  bolt() { noise(0, .5, { g: .8, f: 3800, to: 300, q: .7 }); tone(70, 0, .9, { g: .6, to: 28 }); for (let i = 0; i < 7; i++) noise(.02 + i * .035, .04, { g: .3, f: 2500 + Math.random() * 4000, q: 4 }); },
  slash() { noise(0, .2, { g: .5, f: 1400, to: 9000, q: 1.4 }); tone(2600, .1, .5, { g: .07, type: 'triangle', to: 1900 }); },
  zap() { tone(320, 0, .16, { g: .14, type: 'sawtooth', to: 1500 }); tone(480, .09, .16, { g: .12, type: 'sawtooth', to: 1900 }); },
  gallop() { for (let i = 0; i < 4; i++) [0, .07, .15].forEach((t, k) => { noise(i * .27 + t, .06, { g: .5 - k * .1, f: 520 - k * 90, q: 1.2 }); tone(120, i * .27 + t, .07, { g: .3, to: 60 }); }); setTimeout(() => on && ac() && S.neigh(), 380); },
  stage() { for (let i = 0; i < 4; i++) { tone(120, i * .36, .2, { g: .55, to: 42 }); noise(i * .36 + .18, .05, { g: .16, f: 8000, type: 'highpass' }); } [[659, 0], [784, .18], [988, .36], [1175, .54], [988, .72], [1319, .9], [1568, 1.08]].forEach(([f, t]) => { tone(f, t, .2, { g: .08, type: 'square' }); tone(f / 2, t, .2, { g: .06, type: 'triangle' }); }); },
  wall() { for (let i = 0; i < 3; i++) { noise(i * .05, .12, { g: .5, f: 260 + i * 60, type: 'lowpass' }); tone(90 - i * 9, i * .05, .16, { g: .4, to: 48 }); } },
  door() { noise(0, .5, { g: .16, f: 420, to: 210, q: 5, a: .06 }); tone(88, .42, .22, { g: .5, to: 52 }); noise(.42, .07, { g: .4, f: 700, type: 'lowpass' }); },
  land() { tone(112, 0, .06, { g: .26, to: 74 }); noise(0, .025, { g: .16, f: 900, type: 'lowpass' }); },
  step() { noise(0, .07, { g: .2, f: 520, q: 1.2 }); tone(150, 0, .05, { g: .16, to: 96 }); },
  hurt() { tone(190, 0, .3, { g: .3, type: 'sawtooth', to: 58 }); noise(0, .16, { g: .5, f: 640, type: 'lowpass' }); tone(74, 0, .34, { g: .7, to: 38 }); },
  table() { noise(0, .16, { g: 1, f: 260, type: 'lowpass' }); tone(62, 0, .34, { g: .9, to: 30 }); [.12, .17, .2, .25, .29, .36].forEach(t => { noise(t, .03, { g: .34, f: 1300 + Math.random() * 1600, q: 1.4 }); tone(200 + Math.random() * 120, t, .04, { g: .12, type: 'triangle' }); }); },
  tuba() { [[98, 0], [98, .24], [73.4, .5], [82.4, .9], [77.8, 1.16], [73.4, 1.42], [49, 1.8]].forEach(([f, t], i) => { const d = i === 6 ? .7 : .19; tone(f, t, d, { g: .34, type: 'triangle', a: .02 }); tone(f * 2, t, d * .8, { g: .07, type: 'sawtooth', a: .03 }); }); },
  ding() { tone(659, 0, .3, { g: .13, type: 'sine' }); tone(988, .09, .5, { g: .12, type: 'sine' }); },
  crowd() { noise(0, 1.5, { g: .34, f: 900, to: 1500, q: .5 }); noise(.1, 1.2, { g: .16, f: 2400, q: .8 }); for (let i = 0; i < 7; i++) tone(420 + Math.random() * 420, .05 + Math.random() * .4, .55, { g: .028, type: 'sawtooth', to: 620 + Math.random() * 500, a: .12 }); },
  switch() { noise(0, .02, { g: .6, f: 3200, q: 2 }); tone(140, .01, .03, { g: .3, type: 'square' }); },
  boom() { tone(58, 0, .42, { g: .95, to: 34 }); noise(0, .05, { g: .4, f: 900, type: 'lowpass' }); tone(116, 0, .12, { g: .22, type: 'square', to: 60 }); },
  squeak() { tone(2100, 0, .07, { g: .06, to: 2900 }); tone(2300, .1, .06, { g: .05, to: 3100 }); tone(2000, .2, .05, { g: .04, to: 2600 }); },
  whoosh() { noise(0, .28, { g: .2, f: 500, to: 3200, q: 1.2 }); },
};
export function play(n, x) { if (!on || !S[n]) return; try { const k = PK[pack] && { move: 0, capture: 1 }[n]; if (ac()) { if (k !== undefined && PK[pack]) PK[pack][k](); else S[n](x); } } catch (e) { /* sound is a bonus */ } }
const VOX = { miku: [620, 70, 'square'], kevin: [118, 12, 'sawtooth'], honse: [230, 26, 'square'], pip: [840, 90, 'sine'], sam: [560, 34, 'triangle'], dot: [720, 60, 'sine'], gus: [176, 22, 'sawtooth'], nettie: [610, 70, 'triangle'], boris: [140, 10, 'square'], vera: [430, 60, 'sawtooth'], otto: [236, 16, 'triangle'], sable: [330, 12, 'sine'], mort: [104, 9, 'sawtooth'], rv: [128, 18, 'sawtooth'], fish: [300, 150, 'square'], nova: [660, 40, 'sine'], basil: [290, 34, 'triangle'], neigh: [180, 40, 'sawtooth'], rook: [250, 60, 'square'], hush: [520, 14, 'sine'], cond: [210, 44, 'triangle'], nobody: [150, 30, 'sine'], lumi: [740, 80, 'sine'] };
/** somebody talks: the letters appear one after the other, with their own funny sound. gives back a way to stop it */
export function babble(node, text, who, per = 34, voiced = null) { let i = 0, real = voiced ? -1 : 0; if (voiced) voiced.then(v => { real = v; }); clearInterval(node.bbl); node.textContent = ''; const a9 = document.createTextNode(''), b9 = document.createElement('span'); b9.style.visibility = 'hidden'; b9.setAttribute('aria-hidden', 'true'); b9.textContent = text; node.append(a9, b9); /* the whole sentence has its room from the start: nothing grows or jumps while somebody talks */ const f = () => { i++; a9.data = text.slice(0, i); b9.textContent = text.slice(i); const c = text.charCodeAt(i - 1); if (real === 0 && i % 2 && /[a-z0-9]/i.test(text[i - 1] || '')) blip(c, who); if (i >= text.length) { clearInterval(node.bbl); if (a9.parentNode === node) node.textContent = text; } }; node.bbl = setInterval(f, per); f(); return () => { clearInterval(node.bbl); node.textContent = text; }; }
/** little talking sound, one per word. everybody has their own pitch */
export function blip(k = 0, who = 'miku') { if (!on || !blips) return; const [f, d, t] = VOX[who] || VOX.miku; try { if (ac()) tone(f + (k * 37 % 5) * d, 0, .045, { g: who === 'miku' ? .022 : /sine|triangle/.test(t) ? .075 : .036, type: t, to: f * .88 }); } catch (e) { /* fine */ } }
