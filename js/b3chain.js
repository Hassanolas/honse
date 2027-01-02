// One Chain, what makes it a chain: everybody he takes hangs on it, and his way glows on the floor. Also the ice, and the little arrows of those who walk.
import { T, Figure, rnd, ease } from './b3stage.js';
import { INK, tone } from './b3fig.js';
import { snd3 } from './basesnd.js';
import { calm } from './ui.js';
import { chain } from './b3more.js';

const M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(1, 1, 1), RED = '#ff2440', GAP = .135;
export class Links {
  /** n: how many hooks. H: the room */
  constructor(H, n) {
    this.H = H; this.n = n; this.L = []; this.way = []; this.ices = new Map(); this.arr = new Map(); this.sw = 0; this.sv = 0; this.tip = H.W > H.H ? -.8 : -.4; this.hot = 0; this.hotT = 0; this.up = 0; H.links = this; const R = H.R, D = H.D || R.h / 2 + .62; this.g = new T.Group(); this.g.position.set(0, 0, -D + .62); H.s.add(this.g);
    this.w = Math.min(R.w / 2 + .9, Math.max(1.6, n * .34 + .5)); this.y = H.W > H.H ? 1.95 : 2.5; this.sag = .34 + this.w * .09; const N = Math.ceil(this.w * 2.14 / GAP), geo = new T.TorusGeometry(.062, .019, 6, 12); geo.scale(1.35, 1, 1); this.mat = new T.MeshStandardMaterial({ color: INK.on ? '#d9d6cd' : '#a9a7a2', metalness: .55, roughness: .38, emissive: new T.Color(RED), emissiveIntensity: 0 });
    this.ch = new T.InstancedMesh(geo, this.mat, N); this.ch.castShadow = true; this.ch.frustumCulled = false; this.N = N; this.g.add(this.ch); this.hk = []; const hg = new T.TorusGeometry(.085, .02, 6, 16, 4.4); hg.rotateZ(2.5); for (let i = 0; i < n; i++) { const m = new T.Mesh(hg, this.mat); this.g.add(m); this.hk.push(m); } this.lay();
    this.red = new T.MeshBasicMaterial({ color: RED, transparent: true, opacity: .92, depthWrite: false }); this.glow = new T.MeshBasicMaterial({ color: RED, transparent: true, opacity: .2, depthWrite: false, blending: T.AdditiveBlending });
  }
  at(t) { return [(-1 + 2 * t) * this.w, this.y + this.up - this.sag * 4 * t * (1 - t)]; }
  /** every link in its place. the chain sways a bit when somebody new hangs on it */
  lay() { for (let i = 0; i < this.N; i++) { const t = (i + .5) / this.N, [x, y] = this.at(t), [a, b] = this.at(Math.min(1, t + .01)), sl = Math.atan2(b - y, a - x), k = Math.sin(t * 3.1416); E.set(i % 2 ? 1.571 : 0, 0, sl, 'ZYX'); Q.setFromEuler(E); P.set(x, y, this.sw * k * .5); M.compose(P, Q, S); this.ch.setMatrixAt(i, M); } this.ch.instanceMatrix.needsUpdate = true; this.hk.forEach((m, i) => { const [x, y] = this.at((i + .5) / this.n); m.position.set(x, y - .13, this.sw * .5); m.rotation.y = .5; }); }
  spot(i) { const [x, y] = this.at((i + .5) / this.n); return [x, y - .2, -(this.H.D || 0) + .62]; }
  /** somebody comes off the floor and onto the chain. now: without the flight, when a room is built again */
  hang(g, now) {
    const H = this.H, i = this.L.length, s1 = Math.max(.34, Math.min(.56, this.w * 2 / this.n * .74)), q = { g, i, a: 0, v: 0, on: false, s: s1, h: (g.h || .9) }; this.L.push(q); g.st.see = g.st.rest = 0; g.st.fear = 0; g.look = null; g.gone = undefined; H.things = H.things.filter(f => f !== g); H.things.push(g); const u0 = g.update.bind(g);
    g.update = (dt, t) => { u0(dt, t); if (!q.on) return; const [x, y, z] = this.spot(i); q.v += (-q.a * 26 - q.v * 1.5) * dt; q.a += q.v * dt; const a = q.a + Math.sin(t * .9 + i * 1.7) * .035; g.root.position.set(x + Math.sin(a) * q.h * s1, y - Math.cos(a) * q.h * s1 - .02, z + this.sw * .5); g.root.rotation.set(this.tip, 0, a); g.root.scale.setScalar(s1); };
    const r = g.root, [x1, y1, z1] = this.spot(i), to = [x1, y1 - q.h * s1, z1], go = () => { q.on = true; q.v = now ? 0 : (i < this.n / 2 ? 1 : -1) * 2.6; for (const o of this.L) if (o !== q && o.on) o.v += (Math.abs(o.i - i) < 3 ? 1 : .35) * rnd(1, .4) * (o.i < i ? -1 : 1); this.sv += now ? 0 : .7; }; g.yaw = 0; if (now || calm()) { r.scale.setScalar(s1); return go(); }
    const a = [r.position.x, r.position.y, r.position.z]; return H.tw(560, k => { const e = ease.io(k); r.position.set(a[0] + (to[0] - a[0]) * e, a[1] + (to[1] - a[1]) * e + Math.sin(k * 3.1416) * .7, a[2] + (to[2] - a[2]) * e); r.rotation.set(0, 0, k * 6.283 * (a[0] < to[0] ? -1 : 1)); r.scale.setScalar(1 + (s1 - 1) * e); }, k => k).then(() => { r.rotation.set(0, 0, 0); go(); snd3('chain'); });
  }
  /** his way, drawn on the floor in red */
  line(a, b, now) {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || .01, mk = (w, mat, y) => { const g = new T.PlaneGeometry(1, w); g.translate(.5, 0, 0); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, mat); m.position.set(a[0], y, a[1]); m.rotation.y = -Math.atan2(dz, dx); m.renderOrder = 3; m.scale.x = now ? l : .001; this.H.s.add(m); this.way.push(m); return m; }, A = mk(.055, this.red, .022), B = mk(.34, this.glow, .018); const dot = (p, r) => { const g = new T.CircleGeometry(r, 20); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, this.red); m.position.set(p[0], .024, p[1]); m.renderOrder = 3; this.H.s.add(m); this.way.push(m); return m; }; if (!this.way.some(m => m.st)) dot(a, .085).st = 1;
    if (now) return void dot(b, .085); this.H.tw(260, k => { A.scale.x = B.scale.x = Math.max(.001, l * k); }, ease.out).then(() => this.H.links === this && dot(b, .085));
  }
  /** a block of ice around somebody */
  ice(id) { const g = this.H.map.get(id); if (!g) return; const G = new T.BoxGeometry(.8, 1.06, .8, 1, 1, 1), m = new T.Mesh(G, new T.MeshStandardMaterial({ color: INK.on ? '#eef2f6' : '#a9dcf0', transparent: true, opacity: .42, roughness: .12, metalness: .1, emissive: new T.Color(INK.on ? '#8b8f96' : '#2f7fa0'), emissiveIntensity: .35, depthWrite: false })); m.position.y = .54; m.rotation.y = .12; const e = new T.Mesh(G, new T.MeshBasicMaterial({ color: '#ffffff', side: T.BackSide, transparent: true, opacity: .5, depthWrite: false })); e.scale.setScalar(1.06); m.add(e); g.root.add(m); g.st.sleep = 1; this.ices.set(id, m); }
  async melt(id) { const m = this.ices.get(id), g = this.H.map.get(id); if (!m) return; this.ices.delete(id); const p = g ? g.root.position : P.set(0, 0, 0); snd3('crack', 1, 'x'); this.H.spray(p.x, .6, p.z, 26, { v: 1.5, up: 1.9, g: 7, s: .09, l: .8, c: ['#ffffff', '#cfe9f4', '#9fd0e4'] }); if (g) { g.st.sleep = 0; g.bump(4); } await this.H.tw(260, k => { m.scale.set(1 + k * .1, Math.max(.01, 1 - k), 1 + k * .1); m.material.opacity = .42 * (1 - k); }); if (m.parent) m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); }
  /** where somebody who walks goes next */
  arrow(f) { const o = this.arr.get(f.id); if (o) { this.H.s.remove(o); o.geometry.dispose(); this.arr.delete(f.id); } if (!f.mv) return; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-.17, 0, -.21, .19, 0, 0, -.17, 0, .21]), 3)); g.setIndex([0, 2, 1]); const m = new T.Mesh(g, this.am = this.am || new T.MeshBasicMaterial({ color: '#ffcf4a', side: T.DoubleSide })), [x, z] = this.H.xz(f.x, f.y); m.position.set(x + f.mv[0] * .74, .035, z + f.mv[1] * .74); m.rotation.y = -Math.atan2(f.mv[1], f.mv[0]); m.renderOrder = 4; this.H.s.add(m); this.arr.set(f.id, m); }
  bare(id) { const o = this.arr.get(id); if (o) { this.H.s.remove(o); o.geometry.dispose(); this.arr.delete(id); } }
  step(dt) { this.sv += (-this.sw * 30 - this.sv * 2.2) * dt; this.sw += this.sv * dt; this.hot += (this.hotT - this.hot) * Math.min(1, dt * 3); this.mat.emissiveIntensity = this.hot * .85; this.lay(); }
  /** everybody hangs: the chain gets hot and pulls itself up */
  async full() { this.hotT = 1; snd3('chain'); for (const q of this.L) q.v += rnd(3, -3); if (calm()) return; await this.H.tw(700, k => { this.up = ease.out(k) * .34; }); this.hotT = .55; }
  free() { const H = this.H; H.s.remove(this.g); this.ch.geometry.dispose(); this.hk[0] && this.hk[0].geometry.dispose(); this.mat.dispose(); for (const m of this.way) { H.s.remove(m); m.geometry.dispose(); } for (const id of [...this.arr.keys()]) this.bare(id); this.red.dispose(); this.glow.dispose(); if (this.am) this.am.dispose(); if (H.links === this) H.links = null; }
}
chain(Links);
