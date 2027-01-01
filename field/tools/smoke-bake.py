#!/usr/bin/env python3
# Owner: smoke-fire. Makes field/data/smoke-puffs.js: eight puffs of smoke as real 3D densities, lit from six sides, flattened to pictures.
# Nothing is downloaded: shapes are heaps of spheres on spheres (fresh powder smoke) or torn noise (old smoke), warped the way rolling gas warps.
# Each puff gives three greyscale-RGB pictures: light from (right, left, above), light from (below, viewer, behind), and (optical depth, relief, -).
# python3 tools/smoke-bake.py [preview.png]      needs numpy and Pillow
import numpy as np, io, base64, sys, os
from PIL import Image
S, Z = 256, 112
rng = np.random.default_rng(1805)
def noise(shape, power, lo=1.5, seed=0, stretch=(1, 1, 1)):      # tiling noise with a given slope, by FFT; mean 0, deviation 1
    r = np.random.default_rng(seed); f = np.fft.rfftn(r.standard_normal(shape).astype(np.float32))
    k = np.sqrt(sum((np.fft.fftfreq(n)[(slice(None),) + (None,) * (2 - i)] * n * s) ** 2 if i < 2 else (np.fft.rfftfreq(n)[None, None, :] * n * s) ** 2 for i, (n, s) in enumerate(zip(shape, stretch))))
    f *= np.where(k < lo, 0, np.maximum(k, 1e-3) ** -power) * np.exp(-(k / 70) ** 2); v = np.fft.irfftn(f, s=shape, axes=(0, 1, 2)).astype(np.float32); return (v - v.mean()) / v.std()
# axes: z (towards the viewer is +), y (up is +), x (right is +); all -1..1
z, y, x = np.meshgrid(np.linspace(-1, 1, Z), np.linspace(1, -1, S), np.linspace(-1, 1, S), indexing='ij', sparse=False); x, y, z = (a.astype(np.float32) for a in (x, y, z))
smooth = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def fresh(seed):      # billows upon billows, like a cauliflower, then rolled
    r = np.random.default_rng(seed); balls = [(np.zeros(3), .40)]; last = balls
    for n, size, out in [(13, .27, .82), (7, .13, .95), (4, .066, 1.0)]:
        new = []
        for c, R in last:
            for _ in range(n if len(last) > 1 else 15):
                d = r.standard_normal(3); d /= np.linalg.norm(d)
                if d @ c < -.1 * np.linalg.norm(c): d = -d
                new.append((c + d * R * out * r.uniform(.8, 1.05), size * r.uniform(.6, 1.25)))
        balls = balls + new; last = new
    w = [noise((Z, S, S), 2.6, 2, seed * 7 + i) for i in range(3)]
    X, Y, Q = x * .8 + w[0] * .035, y * .8 + w[1] * .035, z * .8 + w[2] * .035; d = np.zeros_like(x)
    for c, R in balls:
        lim = (R * 1.08 + .14) / .8; i = [slice(max(0, int((v - lim + 1) / 2 * n)), min(n, int((v + lim + 1) / 2 * n) + 2)) for v, n in ((c[2] / .8, Z), (-c[1] / .8, S), (c[0] / .8, S))]; i = tuple(i)
        q = np.sqrt((X[i] - c[0]) ** 2 + (Y[i] - c[1]) ** 2 + (Q[i] - c[2]) ** 2) / R; d[i] = np.maximum(d[i], 1 - smooth(.62, 1.08, q))
    d *= 1 + .22 * noise((Z, S, S), 1.7, 6, seed * 7 + 5); return d, 15.
def torn(seed):      # old smoke: the same billows swollen soft, pulled along the wind, with holes and wisps
    d, _ = fresh(seed + 100); d = soften(d, 14); w = [noise((Z, S, S), 2.3, 1.5, seed * 11 + i) for i in range(3)]; n = noise((Z, S, S), 1.85, 2, seed * 11 + 4, (1, 1.5, .8))
    i = np.meshgrid(np.arange(Z), np.arange(S), np.arange(S), indexing='ij')
    for k in (13, 7): at = tuple((g + w[q] * k * (.45 if q == 0 else 1)).round().astype(int) for q, g in enumerate(i)); at = tuple(np.clip(g, 0, m - 1) for g, m in zip(at, (Z, S, S))); d = d[at]; n = n[at]
    r = np.sqrt(x * x + y * y + z * z); return np.clip(d * .9 + .16 * (1 - r), 0, None) * np.clip(.62 + .5 * n, 0, None) * (1 - smooth(.5, .95, r)), 6.
def light(d, k):      # light reaching each grain from six sides; the second, slower term stands for light scattered many times (smoke is white)
    out = []
    for ax, rev in ((2, 1), (2, 0), (1, 0), (1, 1), (0, 1), (0, 0)):      # right, left, above, below, viewer, behind
        v = np.flip(d, ax) if rev else d; c = np.cumsum(v, ax, dtype=np.float32) * (2 / d.shape[ax]) * k; c = np.flip(c, ax) if rev else c; out.append(.62 * np.exp(-c) + .38 * np.exp(-.16 * c))
    return out
def soften(v, n):
    for ax in range(3):
        for _ in range(n): v = (np.roll(v, 1, ax) + 2 * v + np.roll(v, -1, ax)) / 4
    return v
sheets, pics = [], {}
for i in range(8):
    d, k = fresh(40 + i) if i < 4 else torn(40 + i); edge = 1 - smooth(.84, .97, np.sqrt(x * x + y * y)); d = d * edge
    L = light(soften(d, 2), k); v = d[::-1]; step = v * (2 / Z) * k * (1.3 if i < 4 else 1.); T = np.exp(-(np.cumsum(step, 0) - step)); w = T * (1 - np.exp(-step)); W = w.sum(0) + 1e-5
    six = [np.where(W > .004, (w * l[::-1]).sum(0) / W, 0) for l in L]
    for j, l in enumerate(six):      # carry colour outwards past the edge, so that it does not darken when filtered
        m = (W > .004).astype(np.float32); a = l * m; A, M = a.copy(), m.copy()
        for q in (1, 2, 4, 8, 16, 32):
            for ax in (0, 1): A = A + np.roll(A, q, ax) + np.roll(A, -q, ax); M = M + np.roll(M, q, ax) + np.roll(M, -q, ax)
        six[j] = np.where(m > 0, l, A / np.maximum(M, 1e-6))
    depth = d.sum(0) * (2 / Z); depth /= (depth.sum() / (np.pi * (S / 2) ** 2)); front = (w * np.linspace(1, 0, Z)[:, None, None]).sum(0) / W      # depth: mean 1 over the disc
    im = lambda *c: Image.fromarray((np.clip(np.stack(c, -1), 0, 1) * 255 + .5).astype(np.uint8))
    trio = [im(six[0], six[1], six[2]), im(six[3], six[4], six[5]), im(np.sqrt(depth / 6), front * (W > .004), np.zeros_like(depth))]
    for j, p in enumerate(trio): b = io.BytesIO(); p.save(b, 'WEBP', quality=86 if j == 2 else 78, method=6); pics[f'smoke/{i}{"abc"[j]}'] = b.getvalue()
    a = 1 - np.exp(-depth * (3. if i < 4 else 1.)); sun = six[2] * .55 + six[0] * .45; sheets.append(np.clip((np.array([.30, .36, .22]) * (1 - a[..., None]) + a[..., None] * (sun[..., None] * np.array([1., .95, .86]) * .85 + np.array([.22, .26, .32]))) * 255, 0, 255).astype(np.uint8)); print(i, 'peak depth', round(float(depth.max()), 2), 'light', [round(float((s * (W > .1)).sum() / (W > .1).sum()), 2) for s in six], flush=True)
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', 'data', 'smoke-puffs.js')
open(out, 'w').write('// Made by tools/smoke-bake.py: eight puffs of smoke (0-3 fresh, 4-7 old), three pictures each. Made in code, no source to credit.\n' + ''.join(f"FIELD.asset('{k}','data:image/webp;base64,{base64.b64encode(v).decode()}');\n" for k, v in pics.items())); print(os.path.getsize(out) // 1024, 'KB')
if len(sys.argv) > 1: Image.fromarray(np.concatenate([np.concatenate(sheets[:4], 1), np.concatenate(sheets[4:], 1)], 0)).save(sys.argv[1])
