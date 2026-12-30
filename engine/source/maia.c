// Runs the Maia-3 5M network (human move prediction) with plain WebAssembly SIMD. No libraries.
// Build: see tools/build-maia.sh. Weights come from maia-extract.py and sit inside the module.
#include <wasm_simd128.h>
typedef unsigned char u8; typedef signed char i8; typedef v128_t v;
#define D 256
#define H 8
#define HD 32
#define FF 512
#define L 8
#define EXPORT(n) __attribute__((export_name(n)))
#ifndef BIN
#define BIN "maia.bin"
#endif
__asm__(".section .rodata.blob,\"\",@\n.globl blob\n.p2align 4\nblob:\n.incbin \"" BIN "\"\n.size blob, " SIZE "\n");
extern const u8 blob[];

typedef struct { int m, n; float *p; } Mat; // weights kept in columns of 8 for speed
static float pool[5400000] __attribute__((aligned(16))); static int used = 0; static const u8 *rd;
static float *take(int n) { float *p = pool + used; used += (n + 3) & ~3; return p; }
static const float *fl(int n) { float *p = take(n); u8 *d = (u8 *)p; for (int i = 0; i < n * 4; i++) d[i] = rd[i]; rd += n * 4; return p; }
static Mat q8(int m, int n) {
  int c = (n + 7) / 8; Mat w = { m, n, take(c * 8 * m) }; float s[1024]; u8 *d = (u8 *)s; for (int i = 0; i < n * 4; i++) d[i] = rd[i]; rd += n * 4;
  const i8 *b = (const i8 *)rd; rd += m * n;
  for (int j = 0; j < c * 8; j++) for (int i = 0; i < m; i++) w.p[(j / 8) * 8 * m + i * 8 + (j & 7)] = j < n ? b[i * n + j] * s[j] : 0.f;
  return w;
}
static struct { Mat sm2, sm3, qkv, out, l1, l2; const float *b2, *g1, *o1, *b3, *g2, *o2, *n1, *bl1, *bl2, *n2; } B[L];
static const float *eLo, *eHi, *gab, *tpB, *fnG, *fnO, *lnG, *lnO, *vhB, *vB; static Mat tp, from, to, promo, vh, val;

EXPORT("init") void init(void) {
  rd = blob; eLo = fl(128); eHi = fl(128);
  { float s[64]; u8 *d = (u8 *)s; for (int i = 0; i < 256; i++) d[i] = rd[i]; rd += 256; float *g = take(4096 * 64); const i8 *b = (const i8 *)rd; for (int i = 0; i < 4096 * 64; i++) g[i] = b[i] * s[i & 63]; rd += 4096 * 64; gab = g; }
  tp = q8(352, D); tpB = fl(D);
  for (int i = 0; i < L; i++) {
    B[i].sm2 = q8(D, 64); B[i].b2 = fl(64); B[i].g1 = fl(64); B[i].o1 = fl(64); B[i].sm3 = q8(64, 512); B[i].b3 = fl(512); B[i].g2 = fl(512); B[i].o2 = fl(512);
    B[i].qkv = q8(D, 768); B[i].out = q8(D, D); B[i].n1 = fl(D); B[i].l1 = q8(D, FF); B[i].bl1 = fl(FF); B[i].l2 = q8(FF, D); B[i].bl2 = fl(D); B[i].n2 = fl(D);
  }
  fnG = fl(D); fnO = fl(D); from = q8(D, D); to = q8(D, D); promo = q8(D, 4); lnG = fl(D); lnO = fl(D); vh = q8(D, D); vhB = fl(D); val = q8(D, 3); vB = fl(3);
}

#define F(x) wasm_f32x4_splat(x)
#define ADD wasm_f32x4_add
#define MUL wasm_f32x4_mul
#define MLA(a, b, c) wasm_f32x4_add(a, wasm_f32x4_mul(b, c))
static inline float hsum(v a) { a = ADD(a, wasm_i32x4_shuffle(a, a, 2, 3, 0, 1)); a = ADD(a, wasm_i32x4_shuffle(a, a, 1, 0, 3, 2)); return wasm_f32x4_extract_lane(a, 0); }
static inline v vexp(v x) {
  x = wasm_f32x4_pmin(F(88.f), wasm_f32x4_pmax(F(-87.f), x)); v n = wasm_f32x4_nearest(MUL(x, F(1.44269504f)));
  v r = wasm_f32x4_sub(wasm_f32x4_sub(x, MUL(n, F(.693359375f))), MUL(n, F(-2.12194440e-4f)));
  v p = F(1.9875691500e-4f); p = MLA(F(1.3981999507e-3f), p, r); p = MLA(F(8.3334519073e-3f), p, r); p = MLA(F(4.1665795894e-2f), p, r); p = MLA(F(1.6666665459e-1f), p, r); p = MLA(F(5.0000001201e-1f), p, r);
  p = ADD(MLA(F(1.f), F(1.f), r), MUL(MUL(r, r), p));
  return MUL(p, wasm_i32x4_shl(wasm_i32x4_add(wasm_i32x4_trunc_sat_f32x4(n), wasm_i32x4_splat(127)), 23));
}
static void gelu(float *x, int n) { // exact form: x/2 * (1 + erf(x / sqrt 2))
  for (int i = 0; i < n; i += 4) {
    v a = wasm_v128_load(x + i), z = MUL(a, F(.70710678f)), s = wasm_f32x4_abs(z), t = wasm_f32x4_div(F(1.f), MLA(F(1.f), F(.3275911f), s));
    v p = F(1.061405429f); p = MLA(F(-1.453152027f), p, t); p = MLA(F(1.421413741f), p, t); p = MLA(F(-.284496736f), p, t); p = MLA(F(.254829592f), p, t); p = MUL(p, t);
    v e = wasm_f32x4_sub(F(1.f), MUL(p, vexp(wasm_f32x4_neg(MUL(s, s))))); e = wasm_v128_or(e, wasm_v128_and(z, F(-0.f)));
    wasm_v128_store(x + i, MUL(MUL(a, F(.5f)), ADD(F(1.f), e)));
  }
}
static void mul(const float *X, int rows, const Mat *w, const float *bias, float *Y) {
  int m = w->m, n = w->n;
  for (int r = 0; r < rows; r += 4) {
    int k = rows - r < 4 ? rows - r : 4; const float *x0 = X + r * m, *x1 = k > 1 ? x0 + m : x0, *x2 = k > 2 ? x0 + 2 * m : x0, *x3 = k > 3 ? x0 + 3 * m : x0;
    for (int j = 0; j < n; j += 8) {
      const float *p = w->p + j * m; v a0 = F(0), a1 = a0, b0 = a0, b1 = a0, c0 = a0, c1 = a0, d0 = a0, d1 = a0;
      for (int i = 0; i < m; i++, p += 8) {
        v u = wasm_v128_load(p), z = wasm_v128_load(p + 4), s;
        s = wasm_v128_load32_splat(x0 + i); a0 = MLA(a0, s, u); a1 = MLA(a1, s, z); s = wasm_v128_load32_splat(x1 + i); b0 = MLA(b0, s, u); b1 = MLA(b1, s, z);
        s = wasm_v128_load32_splat(x2 + i); c0 = MLA(c0, s, u); c1 = MLA(c1, s, z); s = wasm_v128_load32_splat(x3 + i); d0 = MLA(d0, s, u); d1 = MLA(d1, s, z);
      }
      float o[32]; wasm_v128_store(o, a0); wasm_v128_store(o + 4, a1); wasm_v128_store(o + 8, b0); wasm_v128_store(o + 12, b1); wasm_v128_store(o + 16, c0); wasm_v128_store(o + 20, c1); wasm_v128_store(o + 24, d0); wasm_v128_store(o + 28, d1);
      for (int q = 0; q < k; q++) for (int c = 0; c < 8 && j + c < n; c++) Y[(r + q) * n + j + c] = o[q * 8 + c] + (bias ? bias[j + c] : 0.f);
    }
  }
}
static void rms(float *x, const float *g) { for (int r = 0; r < 64; r++, x += D) { v s = F(0); for (int i = 0; i < D; i += 4) { v a = wasm_v128_load(x + i); s = MLA(s, a, a); } v k = F(1.f / __builtin_sqrtf(hsum(s) / D + 1.1920929e-7f)); for (int i = 0; i < D; i += 4) wasm_v128_store(x + i, MUL(MUL(wasm_v128_load(x + i), k), wasm_v128_load(g + i))); } }
static void lnorm(float *x, int rows, int n, const float *g, const float *o) {
  for (int r = 0; r < rows; r++, x += n) { float m = 0, s = 0; for (int i = 0; i < n; i++) m += x[i]; m /= n; for (int i = 0; i < n; i++) s += (x[i] - m) * (x[i] - m); s = 1.f / __builtin_sqrtf(s / n + 1e-5f); for (int i = 0; i < n; i++) x[i] = (x[i] - m) * s * g[i] + o[i]; }
}
static float in[64 * 96], X[64 * 352], A[64 * D], C[64 * D], Q[64 * 768], G[64 * FF], bias[H * 4096], out[4096 + 256 + 3], fr[64 * D], tt[64 * D];
EXPORT("input") float *input(void) { return in; }
EXPORT("run") float *run(float a, float b) {
  a = (a < 0 ? 0 : a > 5000 ? 5000 : a) / 5000.f; b = (b < 0 ? 0 : b > 5000 ? 5000 : b) / 5000.f;
  for (int s = 0; s < 64; s++) { float *x = X + s * 352; for (int i = 0; i < 96; i++) x[i] = in[s * 96 + i]; for (int i = 0; i < 128; i++) { x[96 + i] = a * eLo[i] + (1 - a) * eHi[i]; x[224 + i] = b * eLo[i] + (1 - b) * eHi[i]; } }
  mul(X, 64, &tp, tpB, A);
  for (int l = 0; l < L; l++) {
    float y[D], y2[64], y3[512];
    for (int i = 0; i < D; i++) { float m = 0; for (int s = 0; s < 64; s++) m += A[s * D + i]; y[i] = m / 64; }
    mul(y, 1, &B[l].sm2, B[l].b2, y2); gelu(y2, 64); lnorm(y2, 1, 64, B[l].g1, B[l].o1); mul(y2, 1, &B[l].sm3, B[l].b3, y3); gelu(y3, 512); lnorm(y3, 1, 512, B[l].g2, B[l].o2);
    for (int o = 0; o < 4096; o++) { const float *g = gab + o * 64; for (int h = 0; h < H; h++) { const float *q = y3 + h * 64; v s = F(0); for (int i = 0; i < 64; i += 4) s = MLA(s, wasm_v128_load(q + i), wasm_v128_load(g + i)); bias[h * 4096 + o] = hsum(s); } }
    mul(A, 64, &B[l].qkv, 0, Q); const float sc = .17677669f;
    for (int h = 0; h < H; h++) for (int i = 0; i < 64; i++) {
      const float *q = Q + i * 768 + h * HD; float w[64]; v mx = F(-1e30f);
      for (int j = 0; j < 64; j++) { const float *k = Q + j * 768 + 256 + h * HD; v s = F(0); for (int c = 0; c < HD; c += 4) s = MLA(s, wasm_v128_load(q + c), wasm_v128_load(k + c)); w[j] = hsum(s) * sc + bias[h * 4096 + i * 64 + j]; }
      for (int j = 0; j < 64; j += 4) mx = wasm_f32x4_max(mx, wasm_v128_load(w + j));
      float m = wasm_f32x4_extract_lane(mx, 0); if (wasm_f32x4_extract_lane(mx, 1) > m) m = wasm_f32x4_extract_lane(mx, 1); if (wasm_f32x4_extract_lane(mx, 2) > m) m = wasm_f32x4_extract_lane(mx, 2); if (wasm_f32x4_extract_lane(mx, 3) > m) m = wasm_f32x4_extract_lane(mx, 3);
      v sum = F(0); for (int j = 0; j < 64; j += 4) { v e = vexp(wasm_f32x4_sub(wasm_v128_load(w + j), F(m))); sum = ADD(sum, e); wasm_v128_store(w + j, e); }
      float k = 1.f / hsum(sum); v o[HD / 4]; for (int c = 0; c < HD / 4; c++) o[c] = F(0);
      for (int j = 0; j < 64; j++) { v z = F(w[j] * k); const float *vv = Q + j * 768 + 512 + h * HD; for (int c = 0; c < HD / 4; c++) o[c] = MLA(o[c], z, wasm_v128_load(vv + c * 4)); }
      for (int c = 0; c < HD / 4; c++) wasm_v128_store(C + i * D + h * HD + c * 4, o[c]);
    }
    mul(C, 64, &B[l].out, 0, fr); for (int i = 0; i < 64 * D; i++) A[i] += fr[i]; rms(A, B[l].n1);
    mul(A, 64, &B[l].l1, B[l].bl1, G); gelu(G, 64 * FF); mul(G, 64, &B[l].l2, B[l].bl2, C); for (int i = 0; i < 64 * D; i++) A[i] += C[i]; rms(A, B[l].n2);
  }
  lnorm(A, 64, D, fnG, fnO); mul(A, 64, &from, 0, fr); mul(A, 64, &to, 0, tt);
  for (int i = 0; i < 64; i++) for (int j = 0; j < 64; j++) { v s = F(0); for (int c = 0; c < D; c += 4) s = MLA(s, wasm_v128_load(fr + i * D + c), wasm_v128_load(tt + j * D + c)); out[i * 64 + j] = hsum(s) / 16.f; }
  float pb[32]; mul(tt + 56 * D, 8, &promo, 0, pb);
  for (int f = 0; f < 8; f++) for (int t = 0; t < 8; t++) for (int p = 0; p < 4; p++) out[4096 + f * 32 + t * 4 + p] = out[(48 + f) * 64 + 56 + t] + pb[t * 4 + p] * 16.f;
  float y[D], z[D], q[8]; for (int i = 0; i < D; i++) { float m = 0; for (int s = 0; s < 64; s++) m += A[s * D + i]; y[i] = m / 64; } lnorm(y, 1, D, lnG, lnO); mul(y, 1, &vh, vhB, z); for (int i = 0; i < D; i++) if (z[i] < 0) z[i] = 0; mul(z, 1, &val, vB, q); for (int i = 0; i < 3; i++) out[4352 + i] = q[i];
  return out;
}
