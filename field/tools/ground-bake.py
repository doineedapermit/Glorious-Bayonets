#!/usr/bin/env python3
"""Bakes data/land-colour.js and data/land-form.js: nine kinds of ground, each one tile.
   python3 -I ground-bake.py FOLDER   (FOLDER holds the 2K jpgs NAME_a/_n/_h/_o.jpg of the CC0 sources named in CREDITS.md)
Colour is stored relative to its own mean (mean = 0.22 linear), with the large blotches taken out, so that the shader sets the true albedo and no tile shows.
Form holds normal x, normal y and height."""
import sys, io, base64, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
SRC, OUT = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
N, M, MEAN = 1024, 512, .22
lin = lambda v: np.where(v <= .04045, v / 12.92, ((v + .055) / 1.055) ** 2.4)
srgb = lambda v: np.where(v <= .0031308, v * 12.92, 1.055 * np.clip(v, 1e-9, None) ** (1 / 2.4) - .055)
def load(n, k, size=N):
    im = Image.open(f'{SRC}/{n}_{k}.jpg'); return np.asarray(im.convert('I;16') if im.mode.startswith('I') and False else im.convert('RGB' if k in 'an' else 'L')
        .resize((size, size), Image.LANCZOS), dtype=np.float32) / 255
def low(a, sigma):                       # wrapping gaussian by FFT
    n = a.shape[0]; f = np.fft.fftfreq(n); g = np.exp(-2 * (np.pi * sigma) ** 2 * (f[:, None] ** 2 + f[None, :] ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a, axes=(0, 1)) * (g[..., None] if a.ndim == 3 else g), axes=(0, 1))).astype(np.float32)
def level(c, chroma=1, contrast=1, flat=.8):   # relative colour without the blotches of the photograph
    l = low(c, N / 9); m = c.mean((0, 1)); c = c / (l * flat + m * (1 - flat)); g = (c @ [.3, .59, .11])[..., None]; c = g + (c - g) * chroma; c = np.clip(c, .02, None) ** contrast; return c / c.mean((0, 1))
def form(n, k=1):
    a = load(n, 'n'); h = load(n, 'h'); h = h - low(h, N / 7); h = h / (h.std() * 5) + .5
    return np.dstack([(a[..., 0] * 2 - 1) * k, (a[..., 1] * 2 - 1) * k, np.clip(h, 0, 1)])
rng = np.random.default_rng(5)
def straw(base, tufts, fallen, width):   # cut straw on earth: stubs standing in tufts, stalks lying about. Sown broadcast, so no rows
    S = 2048; col = Image.fromarray((np.clip(srgb(base * MEAN), 0, 1) * 255).astype('uint8')).resize((S, S), Image.LANCZOS); hi = Image.new('L', (S, S), 0); D, H = ImageDraw.Draw(col), ImageDraw.Draw(hi)
    def stalk(x, y, a, l, w, c, z):
        for ox in (-S, 0, S):
            for oy in (-S, 0, S):
                X, Y = x + ox, y + oy
                if -l < X < S + l and -l < Y < S + l:
                    e = (X + np.cos(a) * l, Y + np.sin(a) * l); D.line([(X + 2, Y + 3), (e[0] + 2, e[1] + 3)], fill=(58, 44, 28), width=w); D.line([(X, Y), e], fill=c, width=w); D.line([(X, Y - w * .3), (e[0], e[1] - w * .3)], fill=tuple(min(255, int(v * 1.18)) for v in c), width=max(1, w // 3)); H.line([(X, Y), e], fill=z, width=w)
    def tone(): q = rng.uniform(.55, 1.05); r = rng.random(); b = (196, 164, 104) if r < .6 else (170, 138, 84) if r < .85 else (208, 190, 146); return tuple(int(v * q) for v in b)
    for _ in range(fallen): stalk(rng.uniform(0, S), rng.uniform(0, S), rng.uniform(0, 6.3), rng.uniform(40, 260), int(rng.integers(width, width + 2)), tone(), 90)
    for _ in range(tufts):
        x, y = rng.uniform(0, S, 2); a0 = rng.uniform(0, 6.3)
        for _ in range(int(rng.integers(3, 9))): stalk(x + rng.normal(0, 12), y + rng.normal(0, 12), a0 + rng.normal(0, .9), rng.uniform(8, 30), int(rng.integers(width, width + 3)), tone(), 235)
    return lin(np.asarray(col.resize((N, N), Image.LANCZOS), dtype=np.float32) / 255), np.asarray(hi.resize((N, N), Image.LANCZOS), dtype=np.float32) / 255
def normals(h, k): dx = (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * k; dy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k; l = np.sqrt(dx * dx + dy * dy + 1); return dx / l, dy / l
L = []
def put(name, c, f): L.append((name, c, f)); print(name, c.std((0, 1)).round(2), f[..., :2].std().round(3))
C = lambda n: lin(load(n, 'a')) * (.5 + .5 * load(n, 'o')[..., None])
put('turf', level(C('Grass004'), .8), form('Grass004'))
put('pasture', level(C('grass_ground'), .9, 1.4), form('grass_ground', 1.3))
put('dry', level(C('withered_grass'), .8, 1.1), form('withered_grass'))
soil = level(C('brown_mud_dry'), .7); dry = level(C('withered_grass'), .8, 1.1); k = np.clip((low(rng.normal(0, 1, (N, N)).astype(np.float32), 14) * 26 + .62), 0, 1)[..., None]; c, h = straw(soil * np.array([.62, .5, .36]) * .8 * (1 - k) + dry * np.array([1.3, 1.02, .66]) * k, 1300, 3600, 2); f = form('brown_mud_dry', .5); nx, ny = normals(low(h, 1.2), 2.2)
put('stubble', level(c, .9), np.dstack([np.clip(f[..., 0] + nx, -1, 1), np.clip(f[..., 1] + ny, -1, 1), np.clip(f[..., 2] * .5 + h * .6, 0, 1)]))
put('plough', level(C('brown_mud_dry'), .7), form('brown_mud_dry', 1.2))
put('mud', level(C('brown_mud_02'), .7), form('brown_mud_02', 1.1))
put('dust', level(C('park_dirt'), .12), form('park_dirt'))
put('litter', level(C('forest_leaves_03'), .5, .8), form('forest_leaves_03'))
put('snow', level(C('snow_02'), .3, .6), form('snow_02'))
def js(name, kind):
    with open(f'{OUT}/land-{name}.js', 'w') as o:
        o.write('// Made by tools/ground-bake.py from CC0 photographs of polyhaven.com and ambientcg.com: see CREDITS.md.\n')
        for n, c, f in L:
            b = io.BytesIO()
            if kind == 'c': Image.fromarray((np.clip(srgb(c * MEAN), 0, 1) * 255 + .5).astype('uint8')).save(b, 'WEBP', quality=72, method=6)
            else: Image.fromarray((np.clip(np.dstack([f[..., 0] * .5 + .5, f[..., 1] * .5 + .5, f[..., 2]]), 0, 1) * 255 + .5).astype('uint8')).resize((M, M), Image.BOX).save(b, 'JPEG', quality=84, subsampling=0)
            o.write(f"FIELD.asset('land/{name}-{n}', 'data:image/{'webp' if kind == 'c' else 'jpeg'};base64,{base64.b64encode(b.getvalue()).decode()}');\n")
    print(name, os.path.getsize(f'{OUT}/land-{name}.js') / 1e6, 'MB')
js('colour', 'c'); js('form', 'f')
if len(sys.argv) > 2: S = Image.new('RGB', (5 * 400, 800)); [S.paste(Image.fromarray((np.clip(srgb(c * MEAN), 0, 1) * 255).astype('uint8')).crop((0, 0, 400, 400)), (i % 5 * 400, i // 5 * 400)) for i, (n, c, f) in enumerate(L)]; S.save(sys.argv[2])
