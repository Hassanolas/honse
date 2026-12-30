# Takes the weights out of maia3-5m-int8.onnx and writes one flat file for maia.c. usage: python maia-extract.py model.onnx out.bin
import sys, numpy as np, onnx
from onnx import numpy_helper as nh
g = onnx.load(sys.argv[1]).graph; T = {i.name: nh.to_array(i) for i in g.initializer}
out = bytearray()
def f32(a): out.extend(np.asarray(a, np.float32).tobytes())
def q8(name):
    w = T[name + '_quantized']; s = np.atleast_1d(T[name + '_scale']).astype(np.float32); z = np.atleast_1d(T[name + '_zero_point']).astype(np.int32)
    assert w.dtype == np.int8 and (z == 0).all(), (name, w.dtype, z[:4]); n = w.shape[1]
    f32(np.broadcast_to(s, (n,))); out.extend(w.tobytes()); return w.shape
def order(prefix='onnx::MatMul_'): return sorted((k[:-10] for k in T if k.startswith(prefix) and k.endswith('_quantized')), key=lambda k: int(k.split('_')[-1]))
mm = order(); print(len(mm), 'plain matrices')
def emb(n): w = T[n + '_quantized'].astype(np.float32); s = float(np.ravel(T[n + '_scale'])[0]); z = float(np.ravel(T[n + '_zero_point'])[0]); return ((w - z) * s).ravel()
f32(emb('model.elo_embedding_low.weight')); f32(emb('model.elo_embedding_high.weight'))
G = T['model.gab_shared_weight']; s = np.abs(G).max(0) / 127; f32(s); out.extend(np.clip(np.round(G / s), -127, 127).astype(np.int8).tobytes())
print('token_projection', q8(mm[0])); f32(T['model.token_projection.bias'])
k = 1
for i in range(8):
    p = f'model.transformer.layers.{i}.'
    q8(p + 'self_attn.sm2.weight_Transposed'); f32(T[p + 'self_attn.sm2.bias']); f32(T[p + 'self_attn.ln1.weight']); f32(T[p + 'self_attn.ln1.bias'])
    q8(p + 'self_attn.sm3.weight_Transposed'); f32(T[p + 'self_attn.sm3.bias']); f32(T[p + 'self_attn.ln2.weight']); f32(T[p + 'self_attn.ln2.bias'])
    sh = [q8(mm[k + j]) for j in range(2)]; f32(T[p + 'norm1.weight']); sh += [q8(mm[k + 2])]; f32(T[p + 'linear1.bias']); sh += [q8(mm[k + 3])]; f32(T[p + 'linear2.bias']); f32(T[p + 'norm2.weight']); k += 4
    if i == 0: print(sh)
f32(T['model.transformer.norm.weight']); f32(T['model.transformer.norm.bias'])
print('from,to,promo', q8(mm[k]), q8(mm[k + 1]), q8(mm[k + 2])); assert k + 3 == len(mm)
f32(T['model.last_ln.weight']); f32(T['model.last_ln.bias']); q8('model.fc_value_hid.weight_Transposed'); f32(T['model.fc_value_hid.bias']); q8('model.fc_value.weight_Transposed'); f32(T['model.fc_value.bias'])
while len(out) % 16: out.append(0)
open(sys.argv[2], 'wb').write(out); print(len(out), 'bytes')
