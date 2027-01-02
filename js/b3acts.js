// The Basement: what one sees when an answer is given. A short scene for every one of them: he walks over, somebody reaches out, things change hands.
import { ease, T } from './b3play.js';
import { rnd, tone } from './b3stage.js';
import { snd3 } from './basesnd.js';

const PI = Math.PI, pos = f => [f.root.position.x, f.root.position.z], sin1 = k => Math.sin(k * PI);
/** the tools of a scene. g: what changed: got/lost [[icon, how rare]], coins, max */
function kit(S, g, W, j) {
  const me = S.me, K = [], posed = new Set(), lamps = { on: 0 }; let to = [0, -1];
  const box = (w, h, d, c, x, y, z, ry = 0) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshStandardMaterial({ color: tone(c), roughness: .8 })); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; S.s.add(m); K.push(m); return m; };
  const disc = () => { const m = new T.Mesh(new T.CylinderGeometry(.085, .085, .03, 18), new T.MeshStandardMaterial({ color: tone('#f2c23e'), roughness: .35, metalness: .3, emissive: tone('#a87a10'), emissiveIntensity: .5 })); m.castShadow = true; S.s.add(m); K.push(m); return m; };
  const drop = m => { const i = K.indexOf(m); if (i >= 0) K.splice(i, 1); S.s.remove(m); m.geometry.dispose(); m.material.dispose(); };
  const fly = (m, a, b, ms = 420, h = .5, e = ease.io, f) => S.tw(ms, k => { m.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + sin1(k) * h, a[2] + (b[2] - a[2]) * k); if (f) f(k); }, e);
  const mouth = (y = .85) => [me.root.position.x + to[0] * .25, y, me.root.position.z + to[1] * .25];
  const a = {
    S, g, j, me, box, drop, fly, mouth, who: W, f: (n, i = 0) => S.things.filter(q => q.name === n)[i], wait: ms => S.wait(ms), snd: snd3, tw: (ms, f, e) => S.tw(ms, f, e),
    look(p) { const q = pos(me), dx = p[0] - q[0], dz = p[1] - q[1], l = Math.hypot(dx, dz) || 1; to = [dx / l, dz / l]; S.faceTo(me, dx, dz); },
    async go(x, z, at) { let p = pos(me); const d = Math.hypot(x - p[0], z - p[1]), n = Math.max(1, Math.round(d / 1.25)); if (d > .12) for (let i = 1; i <= n; i++) { const q = [p[0] + (x - p[0]) / (n - i + 1), p[1] + (z - p[1]) / (n - i + 1)]; snd3('hop'); await S.hop(me, p, q, { ms: 270, h: .5 }); snd3('land'); p = q; } if (at) { a.look(at); await S.wait(140); } },
    /** next to somebody, and looking there */
    by: (f, dx = -.92, dz = .42) => f && a.go(f.root.position.x + dx, f.root.position.z + dz, pos(f)),
    nod: async (n = 1) => { await S.tw(260 * n + 80, k => { me.nod = -.22 * Math.sin(k * n * PI) ** 2; }, ease.lin); me.nod = 0; },
    no: async () => { await S.tw(620, k => { me.root.rotation.y = Math.sin(k * PI * 4) * .2 * (1 - k); }, ease.lin); me.root.rotation.y = 0; },
    lean: (v, ms = 260) => { const r = me.root, x0 = r.rotation.x, z0 = r.rotation.z; return S.tw(ms, k => { r.rotation.x = x0 + (to[1] * v - x0) * k; r.rotation.z = z0 + (-to[0] * v - z0) * k; }, ease.io); },
    jump: (f = me, h = .4) => { snd3('hop'); return S.hop(f, pos(f), pos(f), { ms: 260, h, turn: false, land: 3.2 }); },
    /** a part of somebody goes to this turn and stays there */
    pose: async (f, n, r, ms = 260, e = ease.io) => { if (!f || f.at[n] === undefined) return; f.pose = f.pose || {}; posed.add(f); const s = (f.pose[n] || [0, 0, 0]).slice(); await S.tw(ms, k => { f.pose[n] = s.map((v, i) => v + ((r[i] || 0) - v) * k); }, e); },
    yes: async (f, n = 1) => { if (!f || f.at.head === undefined) return f && f.bump(4); f.pose = f.pose || {}; posed.add(f); await S.tw(300 * n, k => { f.pose.head = [f.hy + Math.sin(k * n * PI) ** 2 * .32, f.hx, 0]; }, ease.lin); delete f.pose.head; },
    shake: async f => { if (!f || f.at.head === undefined) return f && f.bump(4); f.pose = f.pose || {}; posed.add(f); await S.tw(680, k => { f.pose.head = [f.hy, f.hx + Math.sin(k * PI * 4) * .34 * (1 - k * .5), 0]; }, ease.lin); delete f.pose.head; },
    tilt: async (f, v = .3, hold = 420) => { if (!f || f.at.head === undefined) return; f.pose = f.pose || {}; posed.add(f); await S.tw(240, k => { f.pose.head = [f.hy, f.hx, v * k]; }, ease.io); await S.wait(hold); await S.tw(220, k => { f.pose.head = [f.hy, f.hx, v * (1 - k)]; }, ease.io); delete f.pose.head; },
    wave: async f => { if (!f || f.at.armR === undefined) return f && f.bump(5); await a.pose(f, 'armR', [0, 0, 2.3], 240); f.pose = f.pose || {}; await S.tw(760, k => { f.pose.armR = [0, 0, 2.3 + Math.sin(k * PI * 5) * .28]; }, ease.lin); await a.pose(f, 'armR', [0, 0, 0], 220); },
    reach: (f, ms = 260) => Promise.all([a.pose(f, 'armR', [-1.25, 0, 0], ms), f && f.at.armR === undefined ? S.wait(ms) : 0]), rest: (f, ms = 240) => Promise.all([a.pose(f, 'armR', [0, 0, 0], ms), a.pose(f, 'armL', [0, 0, 0], ms)]),
    scribble: async (f, x, y, z, ms = 900) => { const p = box(.26, .012, .34, '#f6f3ea', x, y, z), L = []; await a.pose(f, 'armR', [-1.0, .2, 0], 200); let i = 0; await S.tw(ms, k => { if (f && f.pose) f.pose.armR = [-1.0 + Math.sin(k * 40) * .07, .2 + Math.sin(k * 23) * .13, 0]; const n = Math.floor(k * 6); if (n > i && n < 6) { i = n; snd3('page'); L.push(box(.17, .004, .018, '#17171a', x, y + .009, z - .13 + n * .045)); } }, ease.lin); await a.pose(f, 'armR', [0, 0, 0], 200); return () => { for (const q of [p, ...L]) drop(q); }; },
    /** light goes down and comes back, slowly */
    dim: async (v, ms = 520) => { if (!lamps.on) Object.assign(lamps, { on: 1, k: 1, f: S.front.intensity, h: S.hemi.intensity, s: S.sun.intensity }); const k0 = lamps.k; await S.tw(ms, k => { const q = k0 + (v - k0) * k; lamps.k = q; S.front.intensity = lamps.f * q; S.hemi.intensity = lamps.h * q; S.sun.intensity = lamps.s * q; }, ease.io); },
    glow: (x, y, z, c = '#ffe9b8', i = 1) => S.light(2, { x, y, z, i: i * .55, c }), dark: () => S.light(2, null),
    async zzz(ms = 900) { me.st.sleep = 1; snd3('sleep'); const p = pos(me); S.pop(p[0], p[1], 'z z z', 'zz', me.root.position.y + 1.2); await a.dim(.42, 560); await S.wait(ms); await a.dim(1, 560); me.st.sleep = 0; },
    /** he lies down on a bed, along it */
    async lie(b) { const r = me.root, o = b.root.position, ry = b.root.rotation.y, c = Math.cos(ry), s = Math.sin(ry), at = (x, z) => [o.x + x * c + z * s, o.z - x * s + z * c]; const e = at(-.75, .35); await a.go(e[0], e[1], [o.x, o.z]); const p = pos(me), q = at(0, .46); me.ya = undefined; S.faceTo(me, -1, 0); me.yaw = 0; snd3('hop'); r.rotation.order = 'YXZ'; await S.tw(420, k => { r.position.set(p[0] + (q[0] - p[0]) * k, .42 * k + sin1(k) * .55, p[1] + (q[1] - p[1]) * k); r.rotation.set(-1.32 * Math.max(0, k - .45) / .55, ry * k, 0); }, ease.io); snd3('cloth'); me.bump(4); await a.zzz(700); snd3('hop'); await S.tw(420, k => { r.position.set(q[0] + (e[0] - q[0]) * k, .42 * (1 - k) + sin1(k) * .5, q[1] + (e[1] - q[1]) * k); r.rotation.set(-1.32 * Math.max(0, 1 - k / .6), ry * (1 - k), 0); }, ease.io); r.rotation.order = 'XYZ'; r.rotation.set(0, 0, 0); me.bump(4); snd3('land'); },
    /** what he gives away goes to p */
    async pay(p) { const n = Math.min(9, Math.max(0, -g.coins)); if (g.lost.length) { snd3('take'); await Promise.all(g.lost.splice(0).map(async ([ic, r], i) => { const q = mouth(), c = S.card(ic, r, q[0], q[1], q[2], undefined, { flat: 1 }); await S.wait(i * 140); await S.tw(620, k => { c.root.position.set(q[0] + (p[0] - q[0]) * k, q[1] - .3 + (p[1] - q[1] + .1) * k + sin1(k) * .5, q[2] + (p[2] - q[2]) * k); c.root.scale.setScalar(.6 * Math.min(1, k * 5) * (1 - .55 * Math.max(0, k - .7) / .3)); }, ease.io); c.free(); S.cards = S.cards.filter(x => x !== c); })); } if (g.max < 0) { const q = mouth(.55), c = S.card('heart', 2, q[0], q[1], q[2], undefined, { flat: 1, w: .6, h: .6 }); c.root.scale.setScalar(.01); me.bump(7); snd3('hurt'); await S.tw(420, k => { c.root.position.y = q[1] + .5 * k; c.root.scale.setScalar(.01 + .62 * k); }, ease.out); await S.wait(320); await S.tw(520, k => { c.root.position.set(q[0] + (p[0] - q[0]) * k, q[1] + .5 + (p[1] - q[1] - .5) * k + sin1(k) * .35, q[2] + (p[2] - q[2]) * k); c.root.scale.setScalar(.63 * (1 - .5 * k)); }, ease.io); c.free(); S.cards = S.cards.filter(x => x !== c); g.max = 0; } if (n) { await a.coins(mouth(), p, n); g.coins = 0; } },
    coins: async (p, q, n) => { await Promise.all(Array.from({ length: n }, async (_, i) => { await S.wait(i * 70); const m = disc(), e = [q[0] + rnd(.1, -.1), q[1], q[2] + rnd(.1, -.1)]; snd3('coins', 1); await fly(m, p, e, 430, .55, ease.lin, k => { m.rotation.set(k * 9, 0, k * 6); }); drop(m); })); },
    /** what he gets comes out of p, can be seen for a moment, and flies to him */
    async get(p, o = {}) { const n = Math.min(9, Math.max(0, g.coins)), L = g.got.splice(0); if (L.length) { snd3('card'); const C = L.map(([ic, r], i) => { const c = S.card(ic, r, p[0] + (i - (L.length - 1) / 2) * .62, p[1], p[2], undefined, { flat: 1 }); c.root.scale.setScalar(.01); return c; }), y = o.up ?? .3; a.glow(p[0], p[1] + .7, p[2] + .7, '#ffe9b8', .4); await S.tw(480, k => C.forEach((c, i) => { c.root.position.y = p[1] + y * k; c.root.scale.setScalar(Math.max(.01, .74 * k)); c.turn = (1 - k) * (i % 2 ? -2.6 : 2.6); }), ease.out); await S.wait(640); await Promise.all(C.map(async (c, i) => { await S.wait(i * 190); snd3('take'); const q = c.root.position.clone(), m = mouth(.6); await S.tw(440, k => { c.root.position.set(q.x + (m[0] - q.x) * k, q.y + (m[1] - q.y) * k + sin1(k) * .5, q.z + (m[2] - q.z) * k); c.root.scale.setScalar(.74 * (1 - .9 * k)); }, ease.io); c.free(); me.bump(6); })); S.cards = S.cards.filter(x => !C.includes(x)); a.dark(); g.shown = 1; } if (n) { await a.coins(p, mouth(.7), n); me.bump(4); g.coins = 0; g.cash = 1; } },
    end() { for (const f of posed) f.pose = null; for (const m of K.slice()) drop(m); if (lamps.on) { S.front.intensity = lamps.f; S.hemi.intensity = lamps.h; S.sun.intensity = lamps.s; } S.light(2, null); me.st.sleep = 0; me.nod = 0; const r = me.root; r.rotation.order = 'XYZ'; r.rotation.set(0, 0, 0); r.position.y = 0; r.visible = true; r.scale.setScalar(1); },
  };
  return a;
}
const top = (f, y) => [f.root.position.x, y ?? (f.h || 1) * f.root.scale.y, f.root.position.z], front = (f, y, d = .35) => [f.root.position.x, y, f.root.position.z + d];
/** furniture wobbles a little when somebody touches it */
const knock = async (a, f, s = 'lid') => { a.snd(s); f.bump(5); await a.wait(180); };
const walkOff = async (a, x = 1.6, z = .9) => { await a.no(); await a.go(x, z, [x + 1, z - .2]); };
/** he goes close, gives what he has to give, and gets what there is */
const plain = async a => { const f = a.who || a.S.things.find(q => !q.still && !q.mate && q !== a.me); if (!f) return a.nod(); const has = a.g.got.length || a.g.lost.length || a.g.coins || a.g.max || a.g.hp; if (!has) { await a.no(); return a.yes(f); } await a.by(f); await a.nod(); await a.pay(front(f, .7)); a.reach(f); await a.get(front(f, .7)); await a.rest(f); };

const SC = {
  ida: {
    'Ask who': async a => { const w = a.who; await a.by(w); a.lean(.2); await a.tilt(w, -.32, 620); a.lean(0); await a.reach(w); await a.get(front(w, .55, .3)); await a.rest(w); },
    'Give her': async a => { const w = a.who; await a.by(w, -.7, .45); await a.lean(.28); await a.reach(w); await a.pay(front(w, .62, .28)); a.lean(0); await a.pose(w, 'armR', [-2.5, 0, 0], 320); a.snd('cloth'); await a.wait(420); w.bump(6); a.S.spray(w.root.position.x, .7, w.root.position.z + .25, 12, { c: ['#fff6df', '#c9c9cf'], v: .9, up: 1.5, g: 2, s: .045 }); await a.reach(w); await a.get(front(w, .6, .3)); await a.rest(w); },
    'Stay with': async a => { const w = a.who, p = pos(w); await a.go(p[0] - .75, p[1] + .12, [p[0] - .75 + 1.5, p[1] + 2]); a.me.bump(5); a.tilt(w, .3, 1100); a.glow(p[0] - .3, 1.3, p[1] + .8, '#ffe2b0', .9); await a.dim(.62, 700); await a.wait(700); await a.dim(1, 600); },
    'Take her': async a => { const w = a.who; await a.by(w, -.7, .4); await a.nod(); await a.reach(w); a.me.bump(4); await a.rest(w); await a.jump(w, .3); },
    'Tell her': async a => { const w = a.who; await a.by(w, -.62, .3); await a.lean(.36, 320); for (let i = 0; i < 3; i++) { a.me.bump(3); await a.wait(190); } await a.tilt(w, -.25, 260); await a.yes(w); a.lean(0); await a.reach(w); await a.get(front(w, .55, .3)); await a.rest(w); },
    'Say goodbye': async a => { a.nod(2); await a.wave(a.who); },
  },
  eight: {
    Yes: async a => { await a.nod(); await a.jump(a.who, .35); await a.jump(a.who, .55); },
    'It is too': async a => { await a.no(); await a.wait(120); a.who.look = null; await a.yes(a.who); await a.get(front(a.who, .5)); },
  },
  cat: {
    Scratch: async a => { const w = a.who; await a.by(w, -.72, .2); for (let i = 0; i < 3; i++) { await a.lean(.34, 170); w.bump(2.5); a.snd('cloth'); await a.lean(.12, 170); } await a.tilt(w, .34, 420); await a.lean(0, 160); },
    'Just sit': async a => { const r = a.f('radiator'), p = pos(r || a.who); await a.go(p[0] - .8, p[1] + .7, [p[0] + 1.5, p[1] + 2]); a.me.bump(5); a.glow(p[0] - .4, .7, p[1] + .6, '#ffb45a', 1.1); await a.wait(900); await a.get([p[0] - .4, .25, p[1] + .15]); },
  },
  phone: {
    'Pick up': async a => { const f = a.f('phone'), p = pos(f); await a.by(f, -.78, .3); await a.lean(.26); a.snd('lid'); await a.pose(f, 'head', [0, 0, .5], 260, ease.back); await a.wait(260); for (let i = 0; i < 3; i++) { a.snd('voice', 210); f.bump(2); await a.wait(330); } a.me.bump(3); await a.pose(f, 'head', [0, 0, 0], 180); a.snd('lid'); f.bump(4); a.lean(0); await a.get([p[0], .55, p[1] + .25]); },
    'Let it': async a => { const f = a.f('phone'); for (let i = 0; i < 2; i++) { a.snd('ring1'); a.tw(460, k => { f.root.rotation.z = Math.sin(k * PI * 6) * .03 * (1 - k); }, ease.lin); await a.wait(620); } f.root.rotation.z = 0; await a.no(); },
  },
  keeper: {
    'Help him': async a => { const w = a.who, p = pos(w); await a.go(p[0] - 1.15, p[1] + 1.0, [p[0] - 2, p[1] + 1.2]); for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1; a.snd('swing'); a.pose(w, 'armR', [-.5, s * .5, 0], 230); a.tw(260, k => { a.me.root.rotation.y = Math.sin(k * PI) * .55 * s; }, ease.io); a.S.puff(p[0] + .55 + s * .3, p[1] + .9, 6); a.S.puff(p[0] - 1.1 + s * .35, p[1] + 1.25, 6); await a.wait(290); } a.me.root.rotation.y = 0; await a.rest(w); await a.get([p[0] - .5, .1, p[1] + 1.2], { up: .5 }); },
    'Ask him': async a => { const w = a.who; await a.by(w, -1.0, .75); await a.nod(); await a.tilt(w, .16, 300); await a.pose(w, 'armR', [-.9, 0, 0], 260); await a.wait(300); await a.yes(w); await a.rest(w); },
    'Ask for his': async a => { const w = a.who, p = front(w, .8, .55); await a.by(w, -.95, .8); await a.reach(w); const c = a.box(.15, .16, .15, '#f3f1ec', p[0] + .25, p[1], p[2]), t = a.box(.11, .01, .11, '#6b4a2a', p[0] + .25, p[1] + .085, p[2]), q = a.mouth(.72); a.snd('take'); await Promise.all([a.fly(c, [p[0] + .25, p[1], p[2]], q, 480, .2), a.fly(t, [p[0] + .25, p[1] + .085, p[2]], [q[0], q[1] + .085, q[2]], 480, .2)]); a.drop(t); await a.tw(300, k => { c.rotation.z = .9 * k; a.me.nod = .22 * k; }, ease.io); a.snd('heal'); await a.wait(380); a.me.nod = 0; a.rest(w); await a.fly(c, q, [p[0] + .25, p[1], p[2]], 360, .2, ease.io, k => { c.rotation.z = .9 * (1 - k); }); a.drop(c); },
  },
  hand: {
    'Give it': async a => { const f = a.f('counter'), p = pos(f); await a.go(p[0] - .55, p[1] + .95, p); await a.pay([p[0] + .09, 1.1, p[1] - .2]); a.snd('cloth'); await a.pose(f, 'head', [0, 1.2, 0], 420); await a.pose(f, 'head', [0, -1.2, 0], 620); await a.pose(f, 'head', [0, 0, 0], 300); await a.lean(.25); for (let i = 0; i < 3; i++) { a.pose(f, 'head', [.3, 0, 0], 130); await a.wait(150); a.me.bump(2.5); a.pose(f, 'head', [-.1, 0, 0], 130); await a.wait(150); } a.lean(0); await a.pose(f, 'head', [0, 0, 0], 120); await a.get([p[0] + .1, .95, p[1] + .15]); },
    Keep: async a => { const f = a.f('counter'); await a.no(); await a.tw(460, k => { f.pose = { head: [0, 0, 0, 1, sin1(k) * .1] }; }, ease.io); f.pose = null; },
  },
  same: {
    'Take it': async a => { const w = a.who; await a.by(w, -.95, .6); await a.lean(.42, 320); await a.wait(160); await a.get(front(w, .35, .3), { up: .55 }); await a.lean(0); await a.nod(); },
    'Put him': async a => { const w = a.who, r = w.root; await a.by(w, -.8, .45); await a.lean(.4); a.snd('cloth'); const z = r.rotation.z, y = r.position.y; a.lean(-.1, 560); await a.tw(620, k => { r.rotation.z = z * (1 - k); r.position.y = y * (1 - k); }, ease.back); r.position.y = 0; r.rotation.z = 0; w.st.sleep = 0; w.bump(6); a.snd('land'); a.S.puff(...pos(w), 9); a.lean(0); await a.wait(420); },
  },
  desk: {
    'Give him': async a => { const w = a.who, d = a.f('desk') || w, p = pos(d); await a.go(p[0] - .35, p[1] + .98, pos(w)); await a.wait(120); a.pose(w, 'armL', [-1.1, 0, 0], 320); await a.pay([p[0] - .32, .95, p[1] + .05]); a.snd('lid'); await a.pose(w, 'armL', [-.3, 0, .4], 240); const c = await a.scribble(w, p[0] + .2, .745, p[1] + .02, 640); await a.yes(w); await a.pose(w, 'armR', [-1.15, 0, 0], 240); await a.get([p[0], .78, p[1] + .1], { up: .2 }); c(); await a.rest(w); },
    Sign: async a => { const w = a.who, d = a.f('desk') || w, p = pos(d); await a.go(p[0], p[1] + .95, pos(w)); await a.reach(w); await a.lean(.3); await a.scribble(null, p[0], .745, p[1] + .1, 1100); a.lean(0); a.rest(w); await a.yes(w); await a.dim(.3, 900); await a.wait(200); },
    No: async a => { await a.no(); const w = a.who; a.pose(w, 'armR', [-.7, 0, 0], 260); await a.tilt(w, .2, 520); await a.rest(w); },
  },
  plush: {
    'Take her': async a => { await a.by(a.who, -.72, .3); await a.lean(.3); a.who.bump(8); a.snd('free'); await a.pose(a.who, 'armR', [0, 0, .9], 200); await a.wait(200); a.lean(0); await a.jump(a.who, .4); await a.rest(a.who); },
    'Bring her': async a => { const w = a.who, s = a.f('shelf'), q = pos(s), r = w.root; await a.by(w, -.7, .3); await a.lean(.3); a.snd('take'); const p = pos(w); a.lean(0); a.look(q); await a.tw(760, k => { r.position.set(p[0] + (q[0] - p[0]) * k, 1.42 * k + sin1(k) * .55, p[1] + (q[1] + .05 - p[1]) * k); r.scale.setScalar(1.15 - .5 * k); }, ease.io); w.bump(6); a.snd('puff'); await a.go(q[0] - .55, q[1] + .95, q); a.pose(w, 'armR', [0, 0, .8], 200); await a.get([q[0], 1.5, q[1] + .35], { up: .25 }); await a.rest(w); },
  },
  sister: {
    'Hold the': async a => { const w = a.who, p = pos(w); await a.go(p[0] - 1.0, p[1] + .55, p); a.pose(w, 'armL', [-1.1, 0, 0], 300); await a.pose(w, 'armR', [-1.1, 0, 0], 300); const th = a.box(.012, .012, 1, '#d3202a', 0, 1, 0), e = a.mouth(.85), s = [p[0], 1.0, p[1] + .4]; th.scale.z = Math.hypot(e[0] - s[0], e[1] - s[1], e[2] - s[2]); th.position.set((e[0] + s[0]) / 2, (e[1] + s[1]) / 2, (e[2] + s[2]) / 2); th.lookAt(...e); for (let i = 0; i < 6; i++) { a.pose(w, i % 2 ? 'armR' : 'armL', [-1.35, 0, 0], 130); a.snd('string'); await a.wait(150); a.pose(w, i % 2 ? 'armR' : 'armL', [-1.0, 0, 0], 130); th.position.y += i % 2 ? -.015 : .015; await a.wait(120); } a.drop(th); await a.get([p[0], .95, p[1] + .45]); await a.rest(w); },
    'Tell her': async a => { const w = a.who; await a.by(w, -1.0, .6); await a.nod(); await a.shake(w); await a.get([w.root.position.x + .35, .08, w.root.position.z + .5]); },
  },
  thief: {
    Seven: async a => { const w = a.who; await a.by(w, -.85, .5); await a.reach(w); await a.pay(front(w, .6, .3)); w.bump(4); await a.yes(w); await a.get(front(w, .45, .35)); await a.rest(w); },
    Steal: async a => { const w = a.who, p = pos(w), won = a.g.got.length; await a.go(p[0] - .95, p[1] - .25, p); await a.wait(200); await a.lean(.4, 420); if (won) { await a.get([p[0] - .2, .5, p[1]], { up: .35 }); a.lean(0); } else { await a.tilt(w, .3, 120); a.lean(0, 120); a.snd('hurt'); a.me.bump(6); await a.pay(front(w, .6, .2)); await a.shake(w); } },
    'Go on': async a => { a.no(); await a.wave(a.who); },
  },
  post: {
    'Read it': async a => { const l = a.f('lockers'), p = pos(l), s = [p[0] + .1, 1.0, p[1] + .32]; await a.go(p[0] - .5, p[1] + 1.05, p); const e = a.box(.34, .24, .012, '#f3f1ec', ...s), q = [s[0] - .25, 1.15, s[2] + .5]; a.snd('page'); await a.fly(e, s, q, 420, .2); await a.tw(300, k => { e.scale.y = 1 + .7 * k; }, ease.io); a.snd('page'); a.glow(q[0], 1.2, q[2] + .6); for (let i = 0; i < 2; i++) await a.nod(); await a.wait(260); await a.get([q[0], 1.05, q[2]]); a.snd('page'); await a.tw(260, k => { e.scale.set(1 - k * .95, (1.7) * (1 - k * .95), 1); }, ease.inn); a.drop(e); },
    'Leave it': async a => { const l = a.f('lockers'), p = pos(l), e = a.box(.3, .2, .012, '#f3f1ec', p[0] + .1, .95, p[1] + .28); a.look(p); await a.wait(420); await a.no(); a.drop(e); await walkOff(a); },
    'Write back': async a => { const p = pos(a.f('lockers')); await a.go(p[0] - .3, p[1] + 1.15, [p[0], p[1] + 3]); await a.lean(.34); const c = await a.scribble(null, a.mouth()[0], .02, a.mouth()[2] + .25, 1200); a.lean(0); c(); const e = a.box(.26, .18, .012, '#f3f1ec', ...a.mouth()); a.snd('slide', 3); await a.fly(e, a.mouth(), [p[0] + .7, 3.6, p[1] + .1], 760, .3, ease.inn); a.drop(e); },
    You: async a => { const q = a.mouth(.8), e = a.box(.3, .035, .035, '#e0a63a', ...q); for (let i = 0; i < 4; i++) { await a.tw(170, k => { a.me.nod = -sin1(k) * .1; }, ease.io); a.snd('land'); } a.me.nod = 0; a.drop(e); },
  },
  other: {
    'Tell him': async a => { const w = a.who; await a.by(w, -1.0, .4); await a.nod(2); a.glow(w.root.position.x - .4, 1.8, w.root.position.z + .9, '#ffd98a', 1.5); await a.wait(520); const r = w.root; a.tw(700, k => { r.scale.setScalar(1.05 + sin1(k) * .1); }, ease.io); await a.yes(w, 2); a.dark(); },
    '"Tonight': async a => { const w = a.who, r = w.root; await a.by(w, -1.0, .4); await a.nod(); a.snd('swap'); await a.tw(900, k => { r.scale.setScalar(1.05 + .22 * k); }, ease.io); await a.wait(420); },
    'Go on': async a => { const w = a.who, p = pos(w), m = pos(a.me); await a.go(m[0] + 1.1, m[1] - .05, [3, 1]); a.snd('hop'); await a.S.hop(w, p, [p[0] + .9, p[1] + .12], { ms: 300, h: .4 }); await a.wait(200); },
  },
  light: {
    'Hold the': async a => { const w = a.who, l = a.f('lampst'), q = pos(l); await a.go(q[0] + .95, q[1] + .55, q); await a.lean(.16); l.u.uLit.value = .1; const p = pos(w); await a.S.hop(w, p, [q[0] + .05, q[1] + .5], { ms: 380, h: .5, land: 3 }); await a.tw(340, k => { w.root.position.y = .8 * k; }, ease.io); for (let i = 0; i < 3; i++) { a.snd('page'); a.tw(170, k => { w.root.rotation.y = .5 * sin1(k); }, ease.io); await a.wait(200); } a.glow(q[0], 1.5, q[1] + .6, '#ffdc9a', 1.7); await a.tw(600, k => { l.u.uLit.value = .1 + 1.1 * k; }, ease.io); a.snd('heal'); await a.tw(280, k => { w.root.position.y = .8 * (1 - k); }, ease.io); w.root.position.y = 0; w.bump(4); a.lean(0); await a.get([q[0], .6, q[1] + .55]); },
    'Ask for': async a => { const w = a.who; await a.by(w, -.8, .4); await a.nod(); w.bump(4); a.glow(w.root.position.x, .9, w.root.position.z + .6, '#ffd08a', 1.3); await a.wait(300); await a.get(front(w, .4, .3), { up: .5 }); },
    'Ask why': async a => { const w = a.who; await a.by(w, -.75, .15); a.me.bump(4); a.glow(w.root.position.x - .3, .9, w.root.position.z + .7, '#ffb45a', 1.3); w.bump(3); await a.wait(700); await a.nod(); },
  },
  doll: {
    'Hide on': async a => { const w = a.who, s = a.f('shelf'), q = pos(s), p = pos(w), r = a.me.root; await a.go(q[0] - .3, q[1] + 1.0, q); const b = pos(a.me); a.snd('hop'); await a.tw(460, k => { r.position.set(b[0] + (q[0] - b[0]) * k, .98 * k + sin1(k) * .5, b[1] + (q[1] + .1 - b[1]) * k); r.scale.setScalar(1 - .42 * k); }, ease.io); a.me.bump(4); w.yaw = 0; for (const x of [.7, -.6, .5]) { a.snd('slide', 2); await a.S.hop(w, pos(w), [p[0] + x, p[1] + .45], { ms: 420, h: .12, land: 1.5 }); w.look = [q[0], q[1]]; await a.wait(140); } await a.tilt(w, .28, 200); await a.get([q[0] - .1, 1.15, q[1] + .3], { up: .3 }); const c = [r.position.x, r.position.z]; a.snd('hop'); await a.tw(420, k => { r.position.set(c[0] + (b[0] - c[0]) * k, .98 * (1 - k) + sin1(k) * .4, c[1] + (b[1] - c[1]) * k); r.scale.setScalar(.58 + .42 * k); }, ease.io); a.me.bump(5); a.snd('land'); },
    'Hide behind': async a => { const w = a.who; await a.go(1.9, 1.1, [3, 1]); w.look = null; for (const y of [.9, -.9, 0]) { w.yaw = y; a.snd('slide', 1); await a.wait(380); } },
    Count: async a => { const w = a.who; await a.by(w, -.9, .4); w.yaw = 0; w.look = pos(a.me); for (let i = 0; i < 4; i++) { a.nod(); await a.yes(w); } await a.tilt(w, .28, 360); },
  },
  two: {
    0: async a => two(a, 0), 1: async a => two(a, 1),
    "Don't": async a => { const k = a.f('k'), q = a.f('q'); await a.no(); a.yes(q); await a.yes(k); },
  },
  wings: {
    Sit: async a => { const l = a.f('lampst'), q = pos(l); await a.go(q[0] - .85, q[1] + .65, q); a.me.bump(4); a.glow(q[0] - .2, 1.3, q[1] + .6, '#ffdc9a', 1.5); a.me.nod = .2; await a.wait(1000); a.me.nod = 0; },
    Brush: async a => { const w = a.who, p = pos(w); await a.by(w, -1.05, .7); for (let i = 0; i < 3; i++) { a.snd('cloth'); await a.lean(.34, 170); a.S.spray(p[0] + rnd(.4, -.4), 1.0, p[1] + .35, 14, { c: ['#cfcabb', '#8d8a80'], v: 1, up: 1.2, g: 1.2, s: .06, l: 1.2, a: .8 }); await a.lean(.08, 170); } await a.lean(0, 140); a.tw(700, k => { w.root.rotation.y = Math.sin(k * PI * 5) * .14 * (1 - k); }, ease.lin); a.snd('wings'); await a.wait(520); await a.get(front(w, .7, .5), { up: .25 }); },
    'Turn off': async a => { const w = a.who, l = a.f('lampst'), q = pos(l), p = pos(w), r = w.root; await a.go(q[0] - .8, q[1] + .55, q); await a.lean(.24); a.snd('lid'); a.tw(420, k => { l.u.uLit.value = 1 - .97 * k; }, ease.io); await a.dim(.3, 620); a.lean(0); a.snd('wings'); await a.tw(900, k => { r.position.set(p[0] - 1.4 * k, 2.6 * k, p[1] + 3.4 * k); r.scale.setScalar(.62 + .25 * k); }, ease.inn); r.visible = false; await a.dim(1, 600); await a.get([p[0], .15, p[1] + .2]); },
  },
  bench: {
    Sit: async a => { const b = a.f('bench'), p = pos(b), r = a.me.root; await a.go(p[0], p[1] + .95, [p[0] + 2.6, p[1] + 3]); const q = pos(a.me); a.snd('hop'); await a.tw(380, k => { r.position.set(q[0] + (p[0] - q[0]) * k, .44 * k + sin1(k) * .35, q[1] + (p[1] - q[1]) * k); }, ease.io); a.me.bump(5); b.bump(3); a.snd('land'); await a.zzz(800); const e = pos(a.me); a.snd('hop'); await a.tw(340, k => { r.position.set(e[0], .44 * (1 - k) + sin1(k) * .3, e[1] + (q[1] - e[1]) * k); }, ease.io); a.me.bump(4); },
    'Let them': async a => { const b = a.f('bench'), p = pos(b); a.look(p); await a.wait(260); a.S.pop(p[0], p[1], 'z z z', 'zz', 1.2); a.snd('sleep'); await a.go(p[0] + .9, p[1] + .9, [p[0], p[1]]); await a.lean(.34); await a.get([p[0] + .45, .15, p[1] + .35], { up: .6 }); a.lean(0); },
  },
  vend: {
    Pay: async a => { const f = a.f('vend'), p = pos(f); await a.go(p[0] - .35, p[1] + 1.0, p); await a.pay([p[0] + .3, 1.0, p[1] + .4]); a.snd('lid'); f.bump(3); await a.wait(320); a.snd('drop'); await a.wait(360); f.bump(5); await a.get([p[0], .2, p[1] + .5], { up: .75 }); },
    Kick: async a => { const f = a.f('vend'), p = pos(f); await a.go(p[0] - .1, p[1] + 1.05, p); a.snd('swing'); await a.lean(-.22, 200); await a.lean(.45, 110); a.snd('bighit'); f.bump(11); a.tw(520, k => { f.root.rotation.z = Math.sin(k * PI * 4) * .05 * (1 - k); }, ease.lin); a.S.puff(p[0], p[1] + .5, 10); a.lean(0, 260); await a.wait(460); f.root.rotation.z = 0; await a.pay([p[0], .9, p[1] + .3]); await a.get([p[0], .2, p[1] + .5], { up: .75 }); },
    'Go on': async a => { const f = a.f('vend'); await walkOff(a); await a.tw(600, k => { f.u.uLit.value = 1 - .95 * k; }, ease.io); },
  },
  glass: {
    Look: async a => { const f = a.f('glass'), p = pos(f); await a.go(p[0] - .05, p[1] + .9, p); await a.wait(200); await a.lean(.16); a.glow(p[0], 1.2, p[1] + .5, '#cfe0ff', 1.3); await a.wait(360); await a.pay([p[0], .9, p[1] + .1]); a.snd('swap'); f.bump(3); await a.wait(420); a.lean(0); },
    Break: async a => { const f = a.f('glass'), p = pos(f); await a.go(p[0], p[1] + 1.15, p); await a.lean(-.24, 260); a.snd('swing'); await a.lean(.5, 120); a.snd('crack', 1, 'x'); f.bump(8); a.S.spray(p[0], 1.05, p[1] + .15, 34, { c: ['#ffffff', '#cfe0ff', '#9aa4b4'], v: 2.4, up: 2.4, g: 8, s: .08, l: 1.1, dz: 1 }); a.tw(420, k => { f.root.scale.set(1.15, Math.max(.05, 1.15 * (1 - .95 * k)), 1.15); }, ease.inn).then(() => { f.root.visible = false; }); await a.lean(0, 300); await a.wait(200); await a.get([p[0], .15, p[1] + .5], { up: .7 }); },
    "Don't": async a => { const p = pos(a.f('glass')); a.look([p[0] - 3, p[1] + 3]); await a.go(-.3, 1.15, [3, 1.3]); await a.go(1.4, 1.1, [3, 1]); },
  },
  cake: {
    'Eat it': async a => { const f = a.f('cake'), p = pos(f); await a.go(p[0] - .2, p[1] + 1.0, p); for (let i = 0; i < 3; i++) { await a.lean(.42, 170); a.snd('cloth'); a.S.spray(p[0], .8, p[1] + .35, 7, { c: ['#f6e9d2', '#d3202a', '#ffffff'], v: .9, up: 1.5, g: 6, s: .06 }); f.bump(3); f.root.scale.setScalar(1.05 - .06 * (i + 1)); await a.lean(.1, 170); } await a.lean(0, 140); for (const u of [a.f('u', 0), a.f('u', 1)]) if (u) u.bump(4); await a.wait(420); },
    Sing: async a => { a.look(pos(a.f('cake'))); for (let i = 0; i < 4; i++) { a.snd('note9', i); await a.tw(300, k => { a.me.nod = sin1(k) * .18; a.me.root.rotation.z = Math.sin(k * PI) * (i % 2 ? .1 : -.1); }, ease.io); } a.me.nod = 0; a.me.root.rotation.z = 0; await a.wait(520); await a.get([.6, .1, -.1]); },
    Leave: async a => { const p = pos(a.me); a.look(pos(a.f('cake'))); for (let i = 1; i <= 3; i++) { a.snd('hop'); await a.S.hop(a.me, pos(a.me), [p[0] + .42 * i, p[1] + .1 * i], { ms: 300, h: .2, turn: false }); await a.wait(110); } },
  },
  piano: {
    Play: async a => { const f = a.f('piano'), p = pos(f); await a.go(p[0] - .15, p[1] + 1.05, p); for (const n of [1, 4, 3, 6, 2, 5]) { a.snd('note9', n); a.lean(.3, 90); f.bump(1.5); await a.wait(150); a.lean(.1, 90); await a.wait(120); } await a.lean(0); a.glow(p[0], 1.5, p[1] + .9, '#ffe2b0', .9); await a.wait(260); },
    Look: async a => { const f = a.f('piano'), p = pos(f); await a.go(p[0] + .35, p[1] + 1.0, p); a.snd('lid'); f.bump(4); await a.lean(.4, 300); await a.wait(260); const e = a.box(.2, .26, .01, '#d8c7a0', p[0], 1.2, p[1] + .3); await a.fly(e, [p[0], 1.15, p[1] + .2], [p[0], 1.55, p[1] + .5], 420, .1); await a.wait(420); await a.get([p[0] + .1, 1.2, p[1] + .2]); a.lean(0); await a.tw(240, k => { e.scale.setScalar(1 - .95 * k); }, ease.inn); },
  },
  lift: {
    'Get in': async a => { const f = a.f('lift'), p = pos(f), r = a.me.root; await a.go(p[0], p[1] + 1.05, p); a.snd('bigdoor'); await a.tw(620, k => { f.pose = { armL: [0, 0, 0, 1 - .9 * k], armR: [0, 0, 0, 1 - .9 * k] }; }, ease.io); await a.get([p[0], .15, p[1] + .25], { up: .7 }); { const q = pos(a.me); a.snd('hop'); await a.tw(420, k => { r.position.set(q[0] + (p[0] - q[0]) * k, sin1(k) * .22, q[1] + (p[1] + .34 - q[1]) * k); r.scale.setScalar(1 - .14 * k); }, ease.io); } a.snd('bigdoor'); await a.tw(380, k => { f.pose = { armL: [0, 0, 0, .1 + .9 * k], armR: [0, 0, 0, .1 + .9 * k] }; r.visible = k < .8; }, ease.io); r.visible = false; await a.dim(.16, 520); a.snd('glide', 'r'); await a.wait(700); a.snd('ding'); await a.dim(1, 460); a.snd('bigdoor'); await a.tw(420, k => { f.pose = { armL: [0, 0, 0, 1 - .9 * k], armR: [0, 0, 0, 1 - .9 * k] }; r.visible = k > .2; }, ease.io); r.visible = true; { const q = pos(a.me); a.snd('hop'); await a.tw(420, k => { r.position.set(q[0] + .3 * k, sin1(k) * .22, q[1] + .95 * k); r.scale.setScalar(.86 + .14 * k); }, ease.io); } a.me.bump(4); await a.tw(300, k => { f.pose = { armL: [0, 0, 0, .1 + .9 * k], armR: [0, 0, 0, .1 + .9 * k] }; }, ease.io); f.pose = null; },
    Take: async a => { const f = a.f('lift'); await a.no(); a.snd('glide', 'r'); f.bump(3); await a.go(1.6, 1.1, [3, 1]); },
  },
  coin: {
    'Put in': async a => { const p = pos(a.f('lockers')); await a.go(p[0] - .45, p[1] + 1.05, p); await a.pay([p[0], 1.0, p[1] + .3]); await knock(a, a.f('lockers')); const w = a.S.prop('pal_pawn', p[0], p[1] + .1, { s: .3, pal: 'pal_pawn' }); w.look = pos(a.me); a.snd('crawl'); await a.S.hop(w, pos(w), [p[0] + .25, p[1] + .85], { ms: 420, h: .5, turn: false }); await a.tw(240, k => { w.root.scale.setScalar(.3 + .75 * k); }, ease.back); await a.tilt(w, .25, 320); await a.get(front(w, .5, .2)); await a.yes(w); await a.S.hop(w, pos(w), [1.5, .2], { ms: 360, h: .5 }); await a.S.hop(w, pos(w), [2.9, 1.1], { ms: 420, h: .5 }); w.root.visible = false; },
    Sit: async a => { const p = pos(a.f('lockers')); await a.go(p[0] - .75, p[1] + .6, [p[0], p[1] + 3]); a.me.bump(5); await a.dim(.66, 620); for (let i = 0; i < 2; i++) { a.me.bump(2); a.f('lockers').bump(1.2); await a.wait(620); } await a.dim(1, 520); },
    'Leave three': async a => { const p = pos(a.f('lockers')); await a.go(p[0] - .3, p[1] + 1.1, p); await a.lean(.34); await a.pay([p[0], .12, p[1] + .42]); await a.wait(260); await a.lean(0); await a.nod(); },
    Close: async a => { const l = a.f('lockers'), p = pos(l); await a.go(p[0] - .2, p[1] + 1.05, p); await a.lean(.3, 180); await knock(a, l); await a.lean(0); await a.wait(160); await knock(a, l, 'page'); },
    Say: async a => { const p = pos(a.f('lockers')); await a.go(p[0] - .9, p[1] + 1.15, [p[0] + .2, p[1] + .9]); const w = a.S.prop('q', p[0] + .25, p[1] + .1, { s: .3 }); w.look = pos(a.me); a.snd('crawl'); await a.S.hop(w, pos(w), [p[0] + .25, p[1] + .9], { ms: 460, h: .5, turn: false }); await a.tw(300, k => { w.root.scale.setScalar(.3 + .72 * k); }, ease.back); await a.nod(); await a.yes(w); await a.reach(w); await a.get(front(w, .75, .3)); await a.rest(w); await knock(a, a.f('lockers')); },
  },
  locker: {
    'Put your': async a => { const l = a.f('lockers'), p = pos(l); await a.go(p[0] - .4, p[1] + 1.05, p); await a.pay([p[0] + .1, 1.0, p[1] + .2]); await knock(a, l); await a.nod(); },
    Open: async a => { const l = a.f('lockers'), p = pos(l), bad = !a.g.got.length; await a.go(p[0] + .2, p[1] + 1.05, p); await a.lean(.28); await knock(a, l); if (bad && a.g.curse) { a.lean(0, 120); a.me.bump(8); const w = a.S.prop('p', p[0] + .1, p[1] + .1, { s: .5 }); a.snd('runoff'); await a.S.hop(w, pos(w), [1.3, .3], { ms: 300, h: .7, turn: false }); await a.S.hop(w, pos(w), [3.1, .8], { ms: 360, h: .5 }); w.root.visible = false; } else { await a.get([p[0] + .2, .8, p[1] + .3]); a.lean(0); } },
    Listen: async a => { const l = a.f('lockers'), p = pos(l); await a.go(p[0] - .35, p[1] + .85, p); await a.lean(.3); for (let i = 0; i < 3; i++) { l.bump(1.6); a.snd('sleep'); await a.wait(430); } a.me.bump(5); await a.lean(0, 160); },
  },
  rain: {
    Stand: async a => { const p = pos(a.f('cloud')); await a.go(p[0], p[1] + .1, [p[0], p[1] + 3]); for (let i = 0; i < 6; i++) { a.S.spray(p[0] + rnd(.35, -.35), 1.25, p[1] + .1 + rnd(.3, -.3), 5, { c: ['#bcd3e8', '#ffffff'], v: .8, up: .8, g: 6, s: .045 }); a.me.bump(1); await a.wait(150); } await a.tw(620, k => { a.me.root.rotation.y = Math.sin(k * PI * 6) * .22 * (1 - k); }, ease.lin); a.S.spray(p[0], .8, p[1], 20, { c: ['#bcd3e8', '#ffffff'], v: 2.2, up: 1.6, g: 7, s: .05 }); await a.get([p[0] + .8, .08, p[1] + .5]); },
    Collect: async a => { const p = pos(a.f('cloud')); await a.go(p[0] - .9, p[1] + .45, p); const b = a.box(.3, .26, .3, '#8b8b92', p[0], .13, p[1] + .1), w = a.box(.25, .01, .25, '#bcd3e8', p[0], .05, p[1] + .1); await a.tw(1100, k => { w.position.y = .05 + .215 * k; }, ease.lin); a.snd('puff'); void b; await a.get([p[0] - .1, .1, p[1] + .7], { up: .3 }); },
    'Go around': async a => { const p = pos(a.f('cloud')); await a.go(p[0] - .7, p[1] + 1.55, [3, 1]); await a.go(p[0] + .9, p[1] + 1.45, [3, 1]); },
  },
  tv: {
    The: async a => { const f = a.f('tvs'), p = pos(f), w = a.g.label; await a.go(p[0] - .5, p[1] + 1.25, p); a.me.bump(4); a.snd('smoke'); a.glow(p[0], 1.1, p[1] + .8, /snow/.test(w) ? '#dfe6ff' : /film/.test(w) ? '#ffe2b0' : '#a9c8ff', 1.7); await a.dim(.5, 560); await a.wait(520); if (/snow/.test(w)) { a.me.st.sleep = 1; const q = pos(a.me); a.S.pop(q[0], q[1], 'z z z', 'zz', 1.3); a.snd('sleep'); await a.wait(700); a.me.st.sleep = 0; } else await a.nod(2); await a.dim(1, 500); await a.get([p[0], 1.5, p[1] + .15]); },
  },
  wash: {
    'Put your': async a => { const f = a.f('washer', 0), p = pos(f); await a.go(p[0] - .25, p[1] + 1.15, p); await a.pay([p[0], .46, p[1] + .35]); a.snd('lid'); f.bump(4); await a.wait(160); a.snd('glide', 'r'); await a.tw(1300, k => { f.pose = { head: [0, 0, -k * k * (3 - 2 * k) * 22] }; f.body.position.x = Math.sin(k * 46) * .008 * sin1(k); }, ease.lin); f.pose = null; f.body.position.x = 0; a.snd('lid'); await a.get([p[0], .46, p[1] + .5], { up: .5 }); },
    Look: async a => { const f = a.f('washer', 1) || a.f('washer', 0), p = pos(f); await a.go(p[0] - .1, p[1] + 1.05, p); a.snd('lid'); await a.lean(.46, 260); for (let i = 0; i < 3; i++) { a.snd('cloth'); a.me.bump(3); f.bump(2.5); await a.wait(260); } await a.lean(0, 220); await a.get([p[0], .46, p[1] + .5]); },
  },
  frames: {
    Take: async a => { const f = a.f('frame', 0) || a.f('frame2'), p = f.root.position; await a.go(p.x + .1, p.z + 1.1, [p.x, p.z]); a.snd('page'); await a.tw(460, k => { f.root.scale.setScalar(1 - .98 * k); f.root.position.y = 1.4 - .2 * k; }, ease.inn); f.root.visible = false; await a.get([p.x, 1.1, p.z + .35], { up: .25 }); },
    Look: async a => { const f = a.f('frame2') || a.f('frame', 0), p = f.root.position; await a.go(p.x - .1, p.z + 1.0, [p.x, p.z]); a.snd('page'); await a.tw(320, k => { f.root.rotation.z = .5 * k; }, ease.back); await a.lean(.3); await a.wait(240); if (a.g.coins > 0) await a.get([p.x, p.y, p.z + .2]); else { a.snd('hurt'); a.lean(-.15, 120); a.me.bump(9); await a.wait(260); } a.lean(0); await a.tw(300, k => { f.root.rotation.z = .5 * (1 - k); }, ease.io); },
    Hang: async a => { for (const [n, i] of [['frame', 0], ['frame2', 0], ['frame', 1]]) { const f = a.f(n, i); if (!f) continue; const p = f.root.position; f.root.rotation.z = i ? -.14 : .14; await a.go(p.x, p.z + 1.15, [p.x, p.z]); const z = f.root.rotation.z; a.snd('page'); await a.tw(240, k => { f.root.rotation.z = z * (1 - k); }, ease.back); f.root.rotation.z = 0; } await a.nod(); const p = pos(a.me); await a.get([p[0] - .5, .1, p[1] - .2]); },
  },
  clock: {
    Look: async a => { const f = a.f('wclock'), p = f.root.position; await a.go(p.x, p.z + 1.45, [p.x, p.z]); a.me.nod = .18; f.spd = -3; a.snd('tick'); await a.pay([p.x, p.y + .1, p.z + .1]); await a.dim(.55, 480); await a.wait(480); await a.dim(1, 480); f.spd = 1; a.me.nod = 0; f.bump(4); },
    Turn: async a => { const f = a.f('wclock'), p = f.root.position; await a.go(p.x - .1, p.z + 1.1, [p.x, p.z]); await a.lean(.24); f.spd = 12; for (let i = 0; i < 5; i++) { a.snd('tick'); await a.wait(200 - i * 24); } f.spd = 1; a.lean(0); const q = pos(a.me); a.S.ring(q[0], q[1], '#ffd35a', 1.5, 620); a.snd('full'); await a.wait(360); },
    'Look away': async a => { const q = pos(a.me); a.look([q[0] + 1 + 1.5, q[1] + 2]); a.snd('tick'); await a.wait(620); const f = a.f('wclock'); f.spd = -1; a.snd('tick'); await a.wait(620); },
  },
  house: {
    Wave: async a => { const p = pos(a.f('stand')); await a.go(p[0] - .8, p[1] + .6, p); await a.tw(900, k => { a.me.root.rotation.z = Math.sin(k * PI * 4) * .12 * (1 - k); }, ease.lin); a.me.root.rotation.z = 0; await a.dim(.5, 360); a.snd('swing'); await a.wait(260); await a.dim(1, 420); },
    Reach: async a => { const p = pos(a.f('stand')); await a.go(p[0] - .6, p[1] + .75, p); await a.lean(.44, 380); a.snd('cloth'); await a.wait(360); await a.get([p[0], .6, p[1] + .1], { up: .35 }); a.lean(0); },
  },
  pool: {
    Swim: async a => { const r = a.me.root; await a.go(-.2, .1, [3, -.6]); a.snd('hop'); await a.tw(460, k => { r.position.y = .55 * k; r.rotation.z = -.5 * k; }, ease.io); const p = pos(a.me); a.me.yaw = PI; await a.tw(1700, k => { const t = k * PI * 2; r.position.set(p[0] + Math.sin(t) * .95, .55 + Math.sin(k * 18) * .07, p[1] + (1 - Math.cos(t)) * .38); r.rotation.z = -.5 * Math.cos(t); a.me.yaw = PI - t; }, ease.io); if (a.g.hp < 0) { a.snd('drop'); await a.tw(200, k => { r.position.y = .55 * (1 - k); r.rotation.z = -.5 * (1 - k); }, ease.inn); a.S.puff(p[0], p[1], 12); } else await a.tw(420, k => { r.position.y = .55 * (1 - k); r.rotation.z = -.5 * (1 - k); }, ease.io); r.position.y = 0; a.me.bump(6); },
    Throw: async a => { a.look([.4, -.6]); if (a.g.coins < 0) await a.pay([.4, .02, -.6]); else await a.coins(a.mouth(), [.4, .02, -.6], 1); for (let i = 1; i < 4; i++) { a.S.ring(.4, -.6, '#bcd3e8', .5 * i, 700); await a.wait(160); } await a.wait(300); await a.get([.4, .1, -.6], { up: .8 }); },
    'Go on': async a => { await walkOff(a); },
  },
  seats: {
    Tell: async a => { const p = pos(a.f('seats')); await a.go(p[0], p[1] + 1.5, p); await a.nod(2); await a.wait(620); a.me.bump(3); await a.wait(420); for (let i = -1; i < 2; i++) a.S.sparks(p[0] + i * .8, .9, p[1], '#ffd35a', 4); await a.get([p[0] + .3, .9, p[1]]); },
    'Take a': async a => { const p = pos(a.f('seats')); await a.go(p[0], p[1] + 1.5, p); await a.lean(.55, 420); await a.wait(420); await a.lean(0, 380); for (let i = 0; i < 5; i++) { a.snd('land'); a.f('seats').bump(1); await a.wait(110 + i * 20); } await a.get([p[0], .9, p[1]]); },
    Sit: async a => { const s = a.f('seats'), p = pos(s), r = a.me.root; await a.go(p[0] - .75, p[1] + 1.0, [p[0] - .75 + 3.0, p[1] + 4]); const q = pos(a.me); a.snd('hop'); await a.tw(380, k => { r.position.set(q[0], .34 * k + sin1(k) * .35, q[1] + (p[1] - q[1]) * k); }, ease.io); a.me.bump(5); a.snd('land'); a.glow(0, 1.4, 1.7, '#dfe6ff', 1.6); await a.dim(.42, 560); await a.wait(900); await a.dim(1, 520); const e = pos(a.me); await a.tw(340, k => { r.position.set(e[0], .34 * (1 - k) + sin1(k) * .3, e[1] + (q[1] - e[1]) * k); }, ease.io); a.me.bump(4); },
  },
  cage: {
    Open: async a => { const f = a.f('z'), p = pos(f); await a.by(f, -.82, .45); await a.lean(.3); a.snd('chain'); await a.wait(160); await a.pose(f, 'head', [0, 1.5, 0], 420); a.lean(0); a.S.spray(p[0], .7, p[1], 12, { c: ['#cfcabb', '#f3f1ec'], v: 1.1, up: 2, g: 1, s: .05, l: 1.2 }); a.snd('wings'); await a.wait(420); },
    Keep: async a => { const f = a.f('z'); await a.by(f, -.82, .45); await a.lean(.28); a.snd('chain'); await a.get(front(f, .4, .35), { up: .5 }); a.lean(0); f.bump(5); a.snd('wings'); await a.wait(360); },
  },
  nurse: {
    Lie: async a => a.lie(a.f('bed')),
    'Take the': async a => { const b = a.f('bed'), p = pos(b); await a.go(p[0] - .8, p[1] + .5, p); await a.lean(.34); a.snd('cloth'); const s = a.box(.7, .03, .9, '#f3f1ec', p[0], .52, p[1] + .15), q = a.mouth(1.35); await a.fly(s, [p[0], .52, p[1] + .15], [q[0] - .2, q[1], q[2]], 620, .5, ease.io, k => { s.scale.set(1 - .35 * k, 1, 1 - .45 * k); s.rotation.z = Math.sin(k * 7) * .25 * (1 - k); }); a.lean(0); await a.tw(300, k => { s.position.y = q[1] - .25 * k; s.scale.multiplyScalar(1); }, ease.inn); a.me.bump(5); await a.wait(340); a.drop(s); await a.get(a.mouth(1.1)); },
  },
  /** the room with the bed */
  rest: {
    Sleep: async a => a.lie(a.f('bed')),
    Practise: async a => { await a.go(-.7, .55, [3, .4]); for (let i = 0; i < 3; i++) { await a.lean(-.16, 150); a.snd('swing'); await a.lean(.4, 110); const p = pos(a.me); a.S.ring(p[0], p[1], i === 2 ? '#ffd35a' : '#f3f1ec', 1.1 + i * .35, 520); a.S.puff(p[0] + .4, p[1], 7); await a.lean(0, 200); await a.jump(a.me, .25 + i * .15); a.snd('land'); } a.snd('full'); },
  },
  better: { '': async a => { const p = a.mouth(.9), c = a.S.card(a.g.icon, a.g.rare, p[0] + .35, .6, p[2], undefined, { flat: 1 }); c.root.scale.setScalar(.01); a.snd('card'); a.glow(p[0] + .3, 1.3, p[2] + .7); await a.tw(460, k => { c.root.position.y = .6 + .3 * k; c.root.scale.setScalar(.01 + .85 * k); }, ease.out); for (let i = 0; i < 2; i++) { await a.wait(160); a.snd('land'); a.S.sparks(p[0] + .35, 1.3, p[2] + .1, '#ffd35a', 8); await a.tw(160, k => { c.root.position.y = .9 + sin1(k) * .08; }, ease.io); } a.snd('full'); await a.tw(520, k => { c.turn = PI * 2 * k; c.root.scale.setScalar(.86 + sin1(k) * .16); }, ease.io); await a.wait(260); const q = c.root.position.clone(), m = a.mouth(.6); await a.tw(380, k => { c.root.position.set(q.x + (m[0] - q.x) * k, q.y + (m[1] - q.y) * k + sin1(k) * .3, q.z + (m[2] - q.z) * k); c.root.scale.setScalar(.86 * (1 - .9 * k)); }, ease.io); c.free(); a.S.cards = a.S.cards.filter(x => x !== c); a.me.bump(6); } },
  /** something lies in an empty room */
  gift: {
    'Take it': async a => { await a.go(-.75, .2, [0, -.4]); await a.lean(.26); const c = a.S.cards[0]; if (!a.g.got.length || !c) { a.lean(0); return a.no(); } a.g.got.length = 0; a.g.shown = 1; a.snd('take'); const q = c.root.position.clone(), m = a.mouth(.7); await a.tw(300, k => { c.root.position.y = q.y + .3 * k; }, ease.out); await a.wait(260); await a.tw(460, k => { c.root.position.set(q.x + (m[0] - q.x) * k, q.y + .3 + (m[1] - q.y - .3) * k + sin1(k) * .4, q.z + (m[2] - q.z) * k); c.root.scale.setScalar(1 - .9 * k); c.turn = k * 6; }, ease.io); c.free(); a.S.cards = a.S.cards.filter(x => x !== c); a.S.acts.clear(); a.me.bump(7); a.lean(0); },
    'Leave it': async a => { await a.no(); await a.go(.9, 1.1, [3, 1]); const L = Array.from({ length: 6 }, (_, i) => i); a.g.coins = 0; a.g.cash = 1; await Promise.all(L.map(async i => { await a.wait(i * 110); const m = a.box(.15, .15, .03, '#f2c23e', .1, .08, -.1), e = pos(a.me); a.snd('coins', 1); await a.tw(760, k => { m.position.set(.1 + (e[0] - .3 - .1) * k, .08, -.1 + (e[1] + .1) * k); m.rotation.z = -k * 14; }, ease.out); a.drop(m); })); a.look([0, -.4]); a.me.bump(4); await a.wait(200); },
  },
  /** the old carousel horse at the top of the stairs */
  start: {
    Show: async a => { const w = a.who; await a.by(w, -1.15, .7); for (const f of [w, a.me]) { a.snd('swing'); await a.jump(f, .7); const p = pos(f); a.S.ring(p[0], p[1], f === w ? '#f3f1ec' : '#ffd35a', 1.5, 560); a.snd('land'); await a.wait(160); } a.snd('full'); },
    'One more': async a => { const w = a.who, p = pos(w), c = a.S.card('heart', 2, p[0], .6, p[1] + .3, undefined, { flat: 1, w: .6, h: .6 }); c.root.scale.setScalar(.01); await a.by(w, -1.05, .6); w.bump(6); a.snd('take'); await a.tw(460, k => { c.root.position.y = .6 + .5 * k; c.root.scale.setScalar(.01 + .7 * k); }, ease.out); await a.wait(420); const q = c.root.position.clone(), m = a.mouth(.6); await a.tw(500, k => { c.root.position.set(q.x + (m[0] - q.x) * k, q.y + (m[1] - q.y) * k + sin1(k) * .35, q.z + (m[2] - q.z) * k); c.root.scale.setScalar(.71 * (1 - .85 * k)); }, ease.io); c.free(); a.S.cards = a.S.cards.filter(x => x !== c); a.me.bump(7); },
    '': async a => { const w = a.who, p = pos(w); await a.by(w, -1.1, .65); await a.nod(); await a.pay(front(w, .8, .4)); await a.tw(260, k => { w.nod = -.3 * k; }, ease.io); a.snd('lid'); await a.wait(260); await a.tw(260, k => { w.nod = -.3 * (1 - k); }, ease.io); w.nod = 0; await a.get([p[0], .65, p[1] + .5]); },
  },
};
/** two at a board: he says something, she does it */
async function two(a) { const q = a.f('q'), k = a.f('k'), p = pos(a.f('stand') || q), won = a.g.got.length; await a.go(p[0], p[1] + 1.25, pos(q)); await a.nod(); await a.reach(q, 320); const c = a.box(.07, .13, .07, '#f3f1ec', p[0] + .12, .62, p[1]); a.snd('land'); await a.fly(c, [p[0] + .12, .62, p[1]], [p[0] - .1, .62, p[1] - .05], 360, .18); await a.rest(q); if (won) { await a.tilt(k, .25, 300); k.look = pos(a.me); await a.shake(k); } else { await a.shake(q); } await a.reach(q); await a.get(front(q, .8, .35)); await a.rest(q); }

/** plays what one sees for this answer. g: { got, lost, coins, max, hp, label, curse } */
export async function acting(S, where, label, g, j) {
  const me = S.me; if (!me) return; const W = (S.acts.get('who') || {}).f || null, a = kit(S, g, W && W.root.parent && W.bump ? W : null, j), L = SC[where] || {}, k = Object.keys(L).find(k => k && label.startsWith(k)) ?? (L[j] && where === 'two' ? String(j) : '' in L ? '' : null), sp = S.speed, fast = () => { S.speed = sp * 3.2; for (const t of S.tws) t.ms /= 3.2; }; let hurry = 0; const on = () => { if (!hurry) { hurry = 1; fast(); } };
  addEventListener('pointerdown', on, true);
  try { await (k !== null ? L[k] : plain)(a); await a.pay(W ? front(W, .7) : a.mouth(.2)); await a.get(W ? front(W, .7) : a.mouth(.3)); } catch (e) { if (globalThis.__b3fast) console.log('SCENE', where, label, e.message); } finally { removeEventListener('pointerdown', on, true); S.speed = sp; a.end(); }
}
