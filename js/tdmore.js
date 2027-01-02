// Let Him Sleep: more life in the room. Everything answers something that just happened. This file is packed together with the stage.
import * as T from './three.js';
import { calm } from './ui.js';

const wrap = (P, n, f) => { const o = P[n]; P[n] = function (...a) { return f.call(this, o.bind(this), ...a); }; }, lin = t => t, out = t => 1 - (1 - t) ** 3, io = t => t * t * (3 - 2 * t);
const BIG = 'CMK';
export function night(C) {
  const P = C.prototype;
  const put = (N, m) => { N.s.add(m); N.rib.push(m); return m; }, off = (N, m) => { N.s.remove(m); m.geometry.dispose(); m.material.dispose(); N.rib = N.rib.filter(q => q !== m); };
  const flat = (g, c, a) => { g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false })); m.renderOrder = 4; return m; };
  /** 1. a dream comes out of a dark puddle */
  P.pool9 = function (x, z, r) { if (calm()) return; const m = put(this, flat(new T.CircleGeometry(r, 28), '#05040a', .8)); m.position.set(x, .045, z); this.anim(1000, k => { m.scale.setScalar(k < .3 ? out(k / .3) : 1 - io((k - .3) / .7)); }, lin).then(() => off(this, m)); };
  /** 2. a big one comes in: everybody turns to it and leans back */
  P.gasp = function (x, z) { let i = 0; for (const f of this.men.values()) { if (f.dn || f.still) continue; const p = f.root.position, a = f.yaw; f.yaw = Math.atan2(x - p.x, z - p.z) + (f.m && f.m.t === 'N' ? Math.PI / 2 : 0); if (calm()) { f.yaw = a; continue; } const w = f.yaw; this.anim(1100, k => { f.lean = -.26 * Math.sin(Math.min(1, k * 1.4) * Math.PI); }, lin, i++ * 50).then(() => { f.lean = 0; if (f.yaw === w) f.yaw = a; }); } };
  /** 3. a caught dream leaves a small light that goes up to the window */
  P.soul = function (x, z, big) { if (calm() || (this.sl9 || 0) > 14) return; const n = big ? 7 : 1; for (let i = 0; i < n; i++) { this.sl9 = (this.sl9 || 0) + 1; const m = put(this, new T.Mesh(new T.SphereGeometry(big ? .085 : .07, 10, 8), new T.MeshBasicMaterial({ color: '#d9f2ff', transparent: true, opacity: .95, depthWrite: false }))), a = Math.random() * 6.283, s = big ? .5 : .12; m.position.set(x, .5, z); this.anim(950, k => { m.position.set(x + Math.sin(a + k * 5) * s * (big ? k : 1), .5 + k * k * 2.6 + k * .5, z + Math.cos(a + k * 5) * s * (big ? k : 1)); m.material.opacity = k > .6 ? .95 * (1 - (k - .6) / .4) : .95; m.scale.setScalar(1 - k * .4); }, lin, i * 60).then(() => { this.sl9--; off(this, m); }); } };
  /** 4. whoever gets hit is pushed back a bit */
  P.shove = function (d, from) { if (calm() || !d || !from) return; const p = d.root.position, dx = p.x - from[0], dz = p.z - from[1], l = Math.hypot(dx, dz) || 1, b = d.body.position, s = d.sh9 = (d.sh9 || 0) + 1, w = BIG.includes(d.f.t) ? .09 : .2; this.anim(260, k => { if (d.sh9 !== s) return; const q = Math.sin(k * Math.PI) * w; b.x = dx / l * q; b.z = dz / l * q; }, lin); };
  /** 5. kicked over: it sees stars */
  P.dizzy = function (f) { if (calm() || !f) return; for (let i = 0; i < 4; i++) { const m = put(this, new T.Mesh(new T.SphereGeometry(.06, 4, 2), new T.MeshBasicMaterial({ color: i % 2 ? '#ffd98a' : '#ffffff', transparent: true }))), p = f.root.position; this.anim(1500, k => { const a = i * 1.571 + k * 12; m.position.set(p.x + Math.cos(a) * .36, .72 + Math.sin(a * 2) * .04, p.z + Math.sin(a) * .36); m.material.opacity = k > .75 ? (1 - k) * 4 : 1; }, lin, 180).then(() => off(this, m)); } };
  /** 6. ready for more: it hops twice and glows */
  P.ready9 = function (m) { const f = this.men.get(m.id); if (!f || f.dn || calm()) return; const p = f.root.position; this.ring(p.x, p.z, '#ffd98a', 1.1); f.tap(.9); this.anim(620, k => { f.lift = Math.abs(Math.sin(k * 6.283)) * .3 * (1 - k * .4); }, lin).then(() => { f.lift = 0; f.bump(2); }); };
  /** 7. the hour begins: a light runs along every road, from the door to the bed */
  P.route = function () { if (calm() || !this.L) return; for (const r of this.L.roads) { const n = r.length; r.forEach((s, i) => { const [x, z] = this.xz(...s), m = put(this, flat(new T.PlaneGeometry(.8, .8), '#ff5a6e', 0)); m.position.set(x, .05, z); this.anim(460, k => { m.material.opacity = Math.sin(k * Math.PI) * .42; m.scale.setScalar(.6 + .4 * k); }, lin, i * Math.min(70, 900 / n)).then(() => off(this, m)); }); } };
  /** 8. the hour is over: everybody hops, one after the other, from the bed outwards */
  P.hooray = function () { if (calm() || !this.bed) return; const b = this.bed.root.position; for (const f of this.men.values()) { if (f.still) continue; const p = f.root.position; this.anim(430, k => { if (!f.dn) f.lift = Math.sin(k * Math.PI) * .42; }, lin, 200 + Math.hypot(p.x - b.x, p.z - b.z) * 95).then(() => { f.lift = 0; f.bump(3); }); } };
  /** 9. a new piece is welcome: whoever protects it nods to it */
  P.nods = function (L) { if (calm()) return; L.forEach((id, i) => { const f = this.men.get(id); if (f && !f.dn && !f.still) this.anim(380, k => { f.lean = Math.sin(k * Math.PI) * .3; }, lin, 240 + i * 90).then(() => { f.lean = 0; }); }); };
  /** 10. six o'clock: the sun comes in through the window and goes over the floor */
  P.dawn = function () { const A = this.lv && [...this.lv], c0 = this.hemi.color.clone(), c1 = new T.Color('#ffdcae'), w = this.warm.color; void w; if (calm() || !A || this.dwn) return; this.dwn = 1; const W = 9, c9 = document.createElement('canvas'), x9 = (c9.width = 64, c9.height = 4, c9.getContext('2d')), g9 = x9.createLinearGradient(0, 0, 64, 0); for (const [o, a] of [[0, 0], [.35, .55], [.5, 1], [.65, .55], [1, 0]]) g9.addColorStop(o, `rgba(255,255,255,${a})`); x9.fillStyle = g9; x9.fillRect(0, 0, 64, 4); const t9 = new T.CanvasTexture(c9), m = put(this, flat(new T.PlaneGeometry(6, 18), '#ffb45a', 0)); m.material.map = t9; m.material.blending = T.AdditiveBlending; m.rotation.y = .5; this.anim(2600, k => { m.position.set(-W + k * W * 2, .09, 0); m.material.opacity = Math.sin(k * Math.PI) * .5; }, io).then(() => { t9.dispose(); off(this, m); }); this.anim(2200, k => { this.lv = [A[0] * (1 + k * .9), A[1]]; this.hemi.color.copy(c0).lerp(c1, k * .8); }, io); for (const f of [...this.foes.values()]) { const p = f.root.position; this.smoke(p.x, p.z, 8); } this.hooray(); };
  /** 11. something reached the bed: everybody around looks over */
  P.oops = function () { if (calm() || !this.bed) return; const b = this.bed.root.position; this.ring(b.x, b.z, '#ff5a6e', 1.7); for (const f of this.men.values()) { if (f.dn || f.still) continue; const p = f.root.position, l = Math.hypot(p.x - b.x, p.z - b.z); if (l > 3.6) continue; const a = f.yaw, w = f.yaw = Math.atan2(b.x - p.x, b.z - p.z) + (f.m && f.m.t === 'N' ? Math.PI / 2 : 0); f.bump(-2.4); this.anim(650, () => 0).then(() => { if (f.yaw === w) f.yaw = a; }); } };

  wrap(P, 'foe', function (o, f, sq, next) { const r = o(f, sq, next), [x, z] = this.xz(...sq); this.pool9(x, z, BIG.includes(f.t) ? .8 : .42); if (BIG.includes(f.t)) this.gasp(x, z); return r; });
  wrap(P, 'strike', function (o, m, T_, fork) { const f = this.men.get(m.id); if (f) this.by9 = [f.root.position.x, f.root.position.z]; return o(m, T_, fork); });
  wrap(P, 'hurt', function (o, f, dead) { const d = this.foes.get(f.id); if (d) { const p = d.root.position; if (dead) this.soul(p.x, p.z, BIG.includes(f.t)); else this.shove(d, this.by9); } return o(f, dead); });
  wrap(P, 'lie', function (o, id, on) { const f = this.men.get(id), was = f && !!f.dn; const r = o(id, on); if (f && on && !was) this.dizzy(f); return r; });
  wrap(P, 'stir', function (o, awake) { if (!awake) this.oops(); return o(awake); });
}
