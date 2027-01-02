// More life in the rooms and on the road. Everything here answers something that just happened: somebody is taken, a landing, a step back.
// house() is for the Basement and One Chain, road() for the Night Ride, chain() for the chain itself.
import { T, Figure, ease } from './b3stage.js';
import { INK } from './b3fig.js';
import { calm } from './ui.js';

const rnd = (a = 1, b = -a) => b + Math.random() * (a - b), io = ease.io, out = ease.out, lin = k => k, off = H => { H.geometry && H.geometry.dispose(); H.material && H.material.dispose(); if (H.parent) H.parent.remove(H); };
const wrap = (P, n, f) => { const o = P[n]; P[n] = function (...a) { return f.call(this, o.bind(this), ...a); }; };
/** something small that flies in an arc to where somebody stands. to: () => [x, y, z] */
function toss(S, mesh, a, to, ms, h, spin = 9) { S.s.add(mesh); return S.tw(ms, k => { const b = to(), e = k * k * (3 - 2 * k); mesh.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(k * 3.1416) * h, a[2] + (b[2] - a[2]) * e); mesh.rotation.y = k * spin; mesh.scale.setScalar(k > .85 ? 1 - (k - .85) / .15 * .8 : 1); }, lin).then(() => off(mesh)); }
const disc = c => { const g = new T.CylinderGeometry(.1, .1, .03, 14); g.rotateX(1.571); return new T.Mesh(g, new T.MeshBasicMaterial({ color: c })); };

export function house(C) {
  const P = C.prototype;
  /** 1. the floor itself answers: a wave runs through the boards, away from him */
  P.ripple = function (x, z, amp = .2) { const R = this.R; if (calm() || !R || !this.floor || this.rpl) return; const L = []; for (let i = 0; i < R.w * R.h; i++) if (Math.abs(this.lift[i] || 0) < .01) { const [a, b] = this.cell(i); L.push([i, Math.hypot(a - x, b - z)]); } const on = this.rpl = {}; this.tw(1150, k => { if (this.rpl !== on || this.R !== R) return; for (const [i, d] of L) { const u = k * 9 - d; this.plate(i, u > 0 && u < 2.4 ? Math.sin(u / 2.4 * 3.1416) * amp * (1 - k * .7) : 0); } }, lin).then(() => { if (this.rpl === on) { if (this.R === R) for (const [i] of L) this.plate(i, 0); this.rpl = null; } }); };
  /** 2. whoever stands next to it flinches */
  P.flinch = function (x, z) { if (calm()) return; for (const g of this.map.values()) { if (g.st.off > .5 || g.st.sleep > .5 || g.tr9 || g._fl) continue; const p = g.root.position, dx = p.x - x, dz = p.z - z, l = Math.hypot(dx, dz); if (l < .2 || l > 1.7) continue; const b = g.body.position, k0 = .15 / l; g._fl = 1; g.bump(-2.6); this.tw(360, k => { const q = k < .35 ? out(k / .35) : 1 - io((k - .35) / .65); b.x = dx * k0 * q; b.z = dz * k0 * q; }, lin).then(() => { g._fl = 0; b.x = b.z = 0; }); } };
  /** 3. several in one turn: he leaves pictures of himself behind */
  P.echo = function (x, z) { const me = this.me; if (!me || calm() || (this.ech || 0) > 2) return; this.ech = (this.ech || 0) + 1; const s = new Figure(this.K.F, me.name, me.pal); s.px = me.px; s.yaw = me.yaw; s.ya = me.ya; s.root.position.set(x, 0, z); s.mat.transparent = true; s.lmat.transparent = true; s.mesh.castShadow = false; s.mat.depthWrite = false; s.update(0, this.t); this.s.add(s.root); s.lu.uA.value = .5; this.tw(520, k => { s.mat.opacity = .34 * (1 - k); s.lu.uA.value = .55 * (1 - k); s.root.scale.setScalar(1 + k * .06); }, out).then(() => { s.free(); this.ech--; }); };
  /** 4. long slides leave two dark lines on the floor */
  P.skid = function (a, b) { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * .17, nz = dx / l * .17, c = INK.on ? '#2a2a30' : '#14141a', s = .45; for (const q of [-1, 1]) { const m = this.ribbon([a[0] + dx * s + nx * q, a[1] + dz * s + nz * q], [b[0] + nx * q, b[1] + nz * q], .055, c, .5, .014); this.tw(1500, k => { m.material.opacity = .5 * (1 - k); }, lin).then(() => { this.s.remove(m); m.geometry.dispose(); m.material.dispose(); }); } };
  /** 5. coins don't lie around: they come to him */
  P.purse = function (x, z, n) { const me = this.me; if (!me || calm()) return; for (let i = 0; i < Math.min(8, n); i++) { const a = rnd(3.14), m = disc('#ffd35a'), p = [x + Math.cos(a) * .35, .35, z + Math.sin(a) * .35]; this.wait(i * 55).then(() => this.on && toss(this, m, p, () => [me.root.position.x, .7, me.root.position.z], 460, 1.1 + Math.random() * .5).then(() => { if (this.on && me.root.parent) me.bump(.8); })); } };
  /** 6. friends are happy with him */
  P.cheer = function () { if (calm()) return; const L = [...(this.pals ? this.pals.values() : []), ...this.things.filter(q => /^pal_/.test(q.name || ''))]; L.slice(0, 5).forEach((g, i) => { if (g._ch) return; g._ch = 1; const y = g.root.position.y; this.wait(i * 70).then(() => this.tw(420, k => { g.root.position.y = y + Math.abs(Math.sin(k * 6.283)) * .22 * (1 - k * .5); }, lin)).then(() => { g.root.position.y = y; g._ch = 0; }); }); };
  /** 7. only one is left: the light falls on him, and he knows */
  P.alone = function () { const L = [...this.map.values()].filter(g => g.st.off < .5 && !'cw'.includes((g.f || {}).t)); if (L.length !== 1) return; const g = L[0], p = g.root.position, old = this.sp9 === g; this.sp9 = g; this.light(0, { x: p.x, y: 2.1, z: p.z + .2, i: 1.7, c: '#ffe2b0' }); if (old) return; g.bump(5); if (!calm()) this.tw(620, k => { g.body.rotation.z = Math.sin(k * 18.85) * .07 * (1 - k); }, lin).then(() => { g.body.rotation.z = 0; }); };
  /** 8. he walked through ink: his next steps show it. 9. with the last heart he limps */
  P.steps9 = function (b) { const me = this.me; if (this.inky > 0) { this.inky--; const a = me.ya ?? me.yaw, c = Math.cos(a), s = Math.sin(a); for (const q of [-1, 1]) this.splat(b[0] + c * .11 * q, b[1] - s * .11 * q, '#060608', .17); } if (this.low9 && !calm()) this.tw(300, k => { me.body.rotation.z = Math.sin(k * 3.1416) * .17; }, lin).then(() => { me.body.rotation.z = 0; }); };
  /** 10. the last one is down: a draught comes in from the door, with all the dust of the cellar */
  P.draught = function () { if (calm()) return; for (let i = 0; i < 3; i++) this.wait(i * 130).then(() => { if (!this.on || !this.R) return; for (let q = 0; q < 7; q++) this.spray(rnd(this.R.w / 2.2), .12 + Math.random() * .5, -this.D + .5, 1, { v: .5, up: .35, g: -.05, s: .16, l: 1.4, a: .32, c: [INK.on ? '#c9c9cf' : '#8f8a80'], d: .6, dir: 1 }); }); };
  /** One Chain: no, not that one */
  P.nope = function () { const me = this.me; if (!me || calm() || me._no) return; me._no = 1; const a = me.yaw; this.tw(420, k => { me.yaw = a + Math.sin(k * 12.57) * .42 * (1 - k); }, lin).then(() => { me.yaw = a; me._no = 0; }); };
  /** One Chain: this one. it jumps twice on the spot */
  P.pickme = function (id) { const g = this.map.get(id); if (!g || calm()) return; this.ring(g.root.position.x, g.root.position.z, '#ffcf4a', 1, 620); this.tw(760, k => { g.root.position.y = Math.abs(Math.sin(k * 6.283)) * .34 * (1 - k * .35); }, lin).then(() => { g.root.position.y = 0; g.bump(2); }); };
  /** One Chain: everybody comes down from above, row after row. a room is set like a table */
  P.setTable = function () { if (calm() || !this.R) return Promise.resolve(); const L = [...this.map.values()]; return Promise.all(L.map(g => { const p = g.root.position, d = (p.z + this.R.h / 2) * 62 + (p.x + this.R.w / 2) * 24; p.y = 4.4; return this.wait(d + 20).then(() => this.tw(300, k => { p.y = 4.4 * (1 - k); }, ease.inn)).then(() => { p.y = 0; g.bump(4.2); this.puff(p.x, p.z, 4); }); })); };
  /** One Chain: a step back. whoever hung there lets go and falls back on his square */
  P.letGo = function (id) { const g = this.map.get(id); if (!g || calm()) return; const p = g.root.position; p.y = 2.6; g.bump(-2); this.tw(340, k => { p.y = 2.6 * (1 - k * k); g.body.rotation.y = (1 - k) * 5; }, lin).then(() => { p.y = 0; g.body.rotation.y = 0; g.bump(5); this.puff(p.x, p.z, 8); }); };
  /** One Chain: every further one a bit hotter */
  P.heat9 = function (x, z, n) { const C = ['#f3f1ec', '#ffd9b0', '#ffb27a', '#ff8a5e', '#ff5f4a', '#ff2440']; this.ring(x, z, C[Math.min(5, Math.floor(n / 2))], .9 + Math.min(1.2, n * .1), 420); };

  // where they belong
  wrap(P, 'play', function (o, ev, G, R, ui) { if (!ev.some(e => e.k === 'go' && e.take)) this.tk9 = 0; this.low9 = G && G.hp === 1 && G.max > 1; return o(ev, G, R, ui).then(q => { if (q === 'go' && this.on) this.alone(); return q; }); });
  wrap(P, 'gone', async function (o, e, G, R, ui, nx, at) { const g = this.map.get(e.f.id), p = g && [g.root.position.x, g.root.position.z]; this.tk9 = e.chain || (this.tk9 || 0) + 1; const r = o(e, G, R, ui, nx, at); if (p) { this.flinch(...p); this.cheer(); } return r; });
  wrap(P, 'hop', async function (o, f, a, b, q = {}) { const me = f === this.me && q.pre === undefined && this.run; if (me && (this.tk9 || 0) > 0) this.echo(a[0], a[1]); const r = await o(f, a, b, q); if (me && this.R) this.steps9(b); return r; });
  wrap(P, 'slide', async function (o, f, a, b, q = {}) { const me = f === this.me; if (me && (this.tk9 || 0) > 0) this.echo(a[0], a[1]); const r = await o(f, a, b, q); if (me && Math.hypot(b[0] - a[0], b[1] - a[1]) > 1.8) this.skid(a, b); return r; });
  wrap(P, 'splat', function (o, x, z, c, s) { const me = this.me; if (me && (s === undefined || s > .5) && Math.hypot(me.root.position.x - x, me.root.position.z - z) < .8) this.inky = 3; return o(x, z, c, s); });
  wrap(P, 'coins', function (o, x, z, n) { o(x, z, Math.ceil(n / 2)); this.purse(x, z, n); });
  wrap(P, 'glad', function (o) { const me = this.me; if (me) { this.ripple(me.root.position.x, me.root.position.z); if (!this.links) this.draught(); } this.light(0, null); return o(); });
}

export function chain(C) {
  const P = C.prototype;
  /** a wave runs along the links */
  P.wave = function () { if (calm()) return; this.L.forEach((q, i) => this.H.wait(i * 45).then(() => { if (q.on) q.v += (i % 2 ? 1 : -1) * 2.4; })); this.sv += 1.1; };
  /** nobody can get away from here: the chain hangs down. on: false when a step back opens it again */
  P.sad = function (on) { if (this.sd === on || calm()) return; this.sd = on; const a = this.up, b = on ? -.24 : 0; this.H.tw(on ? 620 : 380, k => { this.up = a + (b - a) * k; }, on ? io : out); if (on) for (const q of this.L) q.v += rnd(.8); };
  /** done: one after the other turns around once, from the left to the right */
  P.finale = function () { if (calm()) return; this.L.forEach((q, i) => this.H.wait(260 + i * 90).then(() => this.H.tw(520, k => { q.g.yaw = k * 6.283; q.g.ya = q.g.yaw; }, io)).then(() => { q.g.yaw = q.g.ya = 0; })); };
}

export function road(C) {
  const P = C.prototype, X = c => c - 2;
  const hoof = () => { const g = new T.TorusGeometry(.1, .024, 6, 16, 4.5); g.rotateZ(-2.25 + 1.571); g.rotateX(-1.571); return g; };
  /** 1. hooves glow on the road for a moment */
  P.prints = function (c, r, hot) { if (calm()) return; for (const q of [-1, 1]) { const m = new T.Mesh(hoof(), new T.MeshBasicMaterial({ color: hot ? this.P.glow : this.P.edge, transparent: true, opacity: .9, depthWrite: false })); m.renderOrder = 5; this.s.add(m); this.on9(m, X(c) + q * .17, .035, r + q * .1, 1); this.tw(900, k => { m.material.opacity = .9 * (1 - k); }, lin).then(() => off(m)); } };
  /** 2. in time with the music, several times: two lights run off to the sides */
  P.sweep = function (r) { if (calm()) return; for (const q of [-1, 1]) { const g = new T.PlaneGeometry(.16, 1); g.rotateX(-1.571); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: this.P.glow, transparent: true, opacity: .85, depthWrite: false, blending: T.AdditiveBlending })); m.renderOrder = 5; this.s.add(m); this.tw(420, k => { this.on9(m, q * k * 2.5, .03, r, 1); m.material.opacity = .85 * (1 - k); }, out).then(() => off(m)); } };
  /** 3. everybody beside the road jumps up, one after the other */
  P.ola = function (r) { this.oa = { r, t: 0 }; };
  /** 4. notes come to him */
  P.fetch = function (c, r) { if (calm() || !this.rd || (this.ft || 0) > 9) return; this.ft = (this.ft || 0) + 1; const g = new T.SphereGeometry(.12, 4, 2), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: this.P.note })); toss(this, m, [X(c), .5, -r], () => [this.rd.root.position.x, this.rd.root.position.y + .8, this.rd.root.position.z], 330, .5, 7).then(() => { this.ft--; }); };
  /** 5. whoever he only just missed turns around to him */
  P.near9 = function (c, r) { for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1], [-1, -1], [1, -1]]) { const f = this.live.get(`f${c + a},${r + b}`); if (f) { f.bump(3.4); f.nr = 1; } } };
  /** 6. he rears up. 7. after a hit he turns around once, and sees stars */
  P.rear = function () { if (!calm()) this.rr = 1; }; P.dizzy = function () { if (calm()) return; this.dz = 1; const p = () => this.rd && this.rd.root.position; for (let i = 0; i < 5; i++) { const g = new T.SphereGeometry(.07, 4, 2), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: i % 2 ? '#ffd35a' : '#ffffff' })); this.s.add(m); this.tw(1150, k => { const q = p(), a = i * 1.257 + k * 11; if (q) m.position.set(q.x + Math.cos(a) * .48, q.y + 1.5 + Math.sin(a * 2) * .05, q.z + Math.sin(a) * .48); m.scale.setScalar(k > .8 ? (1 - k) * 5 : 1); }, lin).then(() => off(m)); } };
  /** 8. the bubble bursts into pieces */
  P.burstB = function () { if (calm() || !this.rd) return; const q = this.rd.root.position; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, g = new T.CylinderGeometry(0, .1, .14, 3), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#bff2ff', transparent: true, opacity: .9 })), x = q.x, y = q.y + .6, z = q.z, v = .9 + Math.random() * .6, u = rnd(.9, .1); this.s.add(m); this.tw(620, k => { m.position.set(x + Math.cos(a) * v * k, y + u * k * 1.6 - k * k * 1.5, z + Math.sin(a) * v * k); m.rotation.set(k * 6, k * 5, 0); m.material.opacity = .9 * (1 - k); }, lin).then(() => off(m)); } };
  /** 9. a new land: one rides through a gate of light */
  P.gate9 = function (r) { if (calm()) return; const g = new T.TorusGeometry(3.3, .07, 8, 48, 3.1416), m = new T.Mesh(g, new T.MeshBasicMaterial({ color: this.P.glow, transparent: true, opacity: 0, depthWrite: false })); m.renderOrder = 4; this.s.add(m); this.on9(m, 0, -.2, r, 1); this.tw(2600, k => { m.material.opacity = Math.min(1, k * 5) * (k > .8 ? (1 - k) * 5 : 1) * .9; m.scale.setScalar(.7 + .3 * out(Math.min(1, k * 4))); }, lin).then(() => off(m)); };
  /** 10. something one picks up flies around him twice and is gone */
  P.orbit = function (c) { if (calm() || !this.rd) return; const m = new T.Mesh(new T.SphereGeometry(.11, 12, 8), new T.MeshBasicMaterial({ color: c })); this.s.add(m); this.tw(900, k => { const q = this.rd.root.position, a = k * 12.57; m.position.set(q.x + Math.cos(a) * .62 * (1 - k * .7), q.y + .35 + k * .8, q.z + Math.sin(a) * .62 * (1 - k * .7)); m.scale.setScalar(1 - k * .6); }, lin).then(() => off(m)); };
  wrap(P, 'got', function (o, c, r) { o(c, r); this.fetch(c, r); });
  wrap(P, 'draw', function (o, dt, D) {
    const sh = !!D.S.shield; if (this.sh9 && !sh && D.on) this.burstB(); this.sh9 = sh; if (this.lk9 !== undefined && this.lk9 !== D.k && D.on) this.gate9(Math.round(D.S.cam) + 12); this.lk9 = D.k; if (D.landed && D.on) { const S = D.S, b = !!(D.J && D.J.beat); this.prints(S.col, S.row, b); this.near9(S.col, S.row); if (b) { this.bt9 = (this.bt9 || 0) + 1; if (this.bt9 % 4 === 0) this.sweep(S.row); if (this.bt9 % 8 === 0) { this.ola(S.row); } } else this.bt9 = 0; }
    if (this.oa && (this.oa.t += dt) > 1.6) this.oa = null; if (this.rr) this.rr = Math.max(0, this.rr - dt * 1.7); if (this.dz) this.dz = Math.max(0, this.dz - dt * 1.3); const r = o(dt, D); return r;
  });
}
