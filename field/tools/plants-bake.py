# Makes data/plants-cards.js: branch ends with leaves, grass and corn as alpha pictures, composed from single photographed leaves (CC0) and stalks drawn in code.
# Owner: vegetation. Colour is stored around mid-grey (mean = 128, sRGB), so that species and season give the colour in plants.js.
# python3 -I plants-bake.py LEAFDIR SRCDIR OUT.js   (needs numpy, PIL)
import sys, io, base64, glob, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
LEAF, SRC, OUT = sys.argv[1:4]; S = 512; K = 2; N = S * K; R = np.random.default_rng(12)
def parts(col, alp, least=500, box=None, flip=None):      # cut a sheet into its single leaves
    c = Image.open(col).convert('RGB'); a = Image.open(alp).convert('L').resize(c.size)
    if box: w, h = c.size; b = tuple(int(v * q) for v, q in zip(box, (w, h, w, h))); c, a = c.crop(b), a.crop(b)
    small = a.resize((a.width // 4, a.height // 4)); m = np.asarray(small) > 90; seen = np.zeros(m.shape, int); out = []; n = 0
    for y, x in zip(*np.nonzero(m)):
        if seen[y, x]: continue
        n += 1; st = [(y, x)]; seen[y, x] = n; ys, xs = [], []
        while st:
            p, q = st.pop(); ys.append(p); xs.append(q)
            for dy, dx in ((0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (-1, -1), (1, -1), (-1, 1)):
                u, v = p + dy, q + dx
                if 0 <= u < m.shape[0] and 0 <= v < m.shape[1] and m[u, v] and not seen[u, v]: seen[u, v] = n; st.append((u, v))
        if len(ys) * 16 < least: continue
        b = (min(xs) * 4, min(ys) * 4, max(xs) * 4 + 4, max(ys) * 4 + 4); im = c.crop(b).convert('RGBA'); im.putalpha(a.crop(b)); out.append(im)
    return out
def ls(n): d = glob.glob(f'{LEAF}/{n}/*Color*')[0]; return parts(d, glob.glob(f'{LEAF}/{n}/*Opacity*')[0], 2000)
def lay(im, leaf, x, y, ang, size, shade=1.0, thin=1.0, stem=(.5, 1.0)):      # a leaf with its stalk at x, y, pointing along ang (radians, 0 up, clockwise)
    k = size / leaf.height; l = leaf.resize((max(2, int(leaf.width * k * thin)), max(2, int(size))), Image.LANCZOS)
    if shade != 1: q = np.asarray(l).astype(float); q[..., :3] *= shade; l = Image.fromarray(np.clip(q, 0, 255).astype('uint8'))
    D = int(size * 2.3) + l.width; c = Image.new('RGBA', (D, D)); c.paste(l, (D // 2 - int(l.width * stem[0]), D // 2 - int(l.height * stem[1]))); c = c.rotate(-math.degrees(ang), Image.BICUBIC); im.alpha_composite(c, (0, 0)) if 0 else paste(im, c, int(x - D / 2), int(y - D / 2))
def paste(im, c, x, y):
    a, b = max(0, -x), max(0, -y); w, h = min(c.width, im.width - x), min(c.height, im.height - y)
    if w > a and h > b: im.alpha_composite(c.crop((a, b, w, h)), (x + a, y + b))
def line(d, p, w0, w1, col):
    for i in range(1, len(p)): w = w0 + (w1 - w0) * i / len(p); d.line([p[i - 1], p[i]], fill=col, width=max(1, int(round(w)))); r = w / 2; d.ellipse([p[i][0] - r, p[i][1] - r, p[i][0] + r, p[i][1] + r], fill=col)
def curve(x, y, a, L, bend, n=14, wob=.0):
    p = [(x, y)]
    for i in range(n): a += bend / n + R.normal(0, wob); x += math.sin(a) * L / n; y -= math.cos(a) * L / n; p.append((x, y))
    return p
WOOD = (96, 84, 66, 255)
def spray(leaves, size, side=9, per=7, droop=0., spread=1., stem=WOOD, length=.86, thin=(.45, 1.), layers=3, fan=1.1, tw=.42):
    # the end of a branch: a stem from the bottom middle, side twigs on both hands, leaves along them, the hinder ones darker
    im = Image.new('RGBA', (N, N))
    for z in range(layers):
        sh = .62 + .38 * z / max(1, layers - 1); d = ImageDraw.Draw(im); main = curve(N / 2, N * .985, R.normal(0, .1), N * length * (.9 + .1 * z / layers), R.normal(0, .25) + droop * .3, 30); line(d, main, 9, 2, tuple(int(v * sh) for v in WOOD[:3]) + (255,)); todo = []
        for i in range(side):
            t = .1 + .88 * (i + R.random() * .6) / side; x, y = main[int(t * 29)]; s = 1 if (i + z) % 2 else -1; L = N * tw * (1.05 - .62 * abs(t - .38) * 1.5) * (.8 + R.random() * .35) * spread
            tw_ = curve(x, y, s * (fan + R.normal(0, .2)) * (1.05 - t * .5), L, s * (-.35 + droop) + R.normal(0, .25), 16); line(d, tw_, 5, 1.5, tuple(int(v * sh) for v in WOOD[:3]) + (255,))
            for j in range(per): u = .12 + .88 * (j + R.random() * .5) / per; q = tw_[min(16, int(u * 16))]; a = math.atan2(tw_[-1][0] - x, -(tw_[-1][1] - y)); todo.append((*q, a + (1 if j % 2 else -1) * R.uniform(.25, 1.15) * (1 - u * .5) + R.normal(0, .15)))
        for j in range(per): q = main[int((.45 + .54 * j / per) * 29)]; todo.append((*q, R.normal(0, .7)))
        R.shuffle(todo)
        for x, y, a in todo: lay(im, leaves[R.integers(len(leaves))], x, y, a + droop * .5 * (1 if a > 0 else -1), N * size * R.uniform(.75, 1.15), sh * R.uniform(.72, 1.12), R.uniform(*thin))
    return im
def twigs(depth=4, L=.3, fine=7, droop=0., start=3):      # bare winter branch ends: twigs upon twigs
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im)
    def go(x, y, a, L, w, k):
        p = curve(x, y, a, L, R.normal(0, .35) + droop * (1 if a > 0 else -1), 12); g = int(R.uniform(70, 125)); line(d, p, w, max(1.3, w * .6), (g, int(g * .9), int(g * .78), 255))
        if k: 
            n = fine if k < depth else fine + 2
            for i in range(n): t = .15 + .83 * (i + R.random() * .7) / n; q = p[min(12, int(t * 12) + 1)]; s = 1 if i % 2 else -1; go(*q, a + s * R.uniform(.3, .85), L * R.uniform(.42, .68) * (1.12 - t * .45), max(1.3, w * .6), k - 1)
    for i in range(start): go(N / 2, N * .985, (i - (start - 1) / 2) * .35 + R.normal(0, .08), N * .62 * (1 if i == start // 2 else .8), 8, depth - 1)
    return im
def needles(rows=7, size=.055, tuft=True):      # pine: needles in brushes at the ends of the twigs
    im = Image.new('RGBA', (N, N))
    for z in range(3):
        sh = .55 + .45 * z / 2; d = ImageDraw.Draw(im); main = curve(N / 2, N * .985, R.normal(0, .1), N * .82, R.normal(0, .2), 30); ends = [(main, 9)]
        for i in range(rows): t = .22 + .75 * i / rows; x, y = main[int(t * 29)]; s = 1 if (i + z) % 2 else -1; ends.append((curve(x, y, s * R.uniform(.7, 1.1), N * .42 * (1.1 - t * .6), -s * .5, 14), 5))
        for p, w in ends: line(d, p, w, 3, tuple(int(v * sh) for v in (110, 78, 54)) + (255,))
        for p, w in ends:
            n = len(p)
            for j in range(210): i = min(n - 2, int((1 - R.random() ** 1.5 * .55) * (n - 1))); q = p[i]; a = math.atan2(p[i + 1][0] - q[0], q[1] - p[i + 1][1]) + R.normal(0, .75); L = N * size * R.uniform(.8, 1.5); g = sh * R.uniform(.6, 1.25); line(d, curve(*q, a, L, R.normal(0, .25), 3), 3.4, 2.2, (int(112 * g), int(132 * g), int(96 * g), 255))
    return im
def blade(d, x, a, L, w, col, bend, n=14, y=None, tip=1.0):
    p = curve(x, N * .998 if y is None else y, a, L, bend, n); l, r = [], []
    for i, (px, py) in enumerate(p): t = i / (len(p) - 1); q = p[min(i + 1, len(p) - 1)]; o = p[max(i - 1, 0)]; g = math.atan2(q[0] - o[0], o[1] - q[1]); ww = w * (1 - t ** 1.6 * tip) * (.75 + .5 * min(1, t * 4)) / 2; l.append((px + math.cos(g) * ww, py + math.sin(g) * ww)); r.append((px - math.cos(g) * ww, py - math.sin(g) * ww))
    d.polygon(l + r[::-1], fill=col); d.line(p[: len(p) * 3 // 4], fill=tuple(int(v * 1.12) for v in col[:3]) + (255,), width=max(1, int(w * .18))); return p
def tone(base, z, j=.12): g = z * (1 + R.normal(0, j)); return tuple(int(np.clip(v * g * (1 + R.normal(0, .03)), 0, 255)) for v in base) + (255,)
def grass(n=150, tall=.8, dry=.15, heads=0, w=10):
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im)
    for i in range(n): z = i / n; c = (188, 168, 112) if R.random() < dry else (120, 138, 74); blade(d, N * (.5 + R.normal(0, .17)), R.normal(0, .22), N * tall * R.uniform(.4, 1) * (1.1 - .3 * z), w * R.uniform(.7, 1.3), tone(c, .55 + .55 * z), R.normal(0, .8))
    for i in range(heads):
        p = blade(d, N * R.uniform(.3, .7), R.normal(0, .12), N * R.uniform(.75, .95), 5, tone((176, 160, 110), 1), R.normal(0, .3), tip=.4)
        for q in p[-5:]: 
            for s in (-1, 1): line(d, curve(*q, s * R.uniform(.4, .9), N * .035, -s * .4, 4), 5, 3, tone((178, 158, 112), 1))
    return im
def stubble(n=90):
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im)
    for i in range(n): z = .5 + .55 * i / n; blade(d, N * R.uniform(.04, .96), R.normal(0, .13), N * R.uniform(.35, .8), 15, tone((196, 172, 112), z), R.normal(0, .12), 6, tip=.15)
    for i in range(24): blade(d, N * R.uniform(.1, .9), R.choice((-1, 1)) * R.uniform(.9, 1.6), N * R.uniform(.2, .4), 9, tone((196, 172, 116), 1), R.normal(0, .5), 8, y=N * R.uniform(.72, .96))
    return im
def herb(leaves, n=60):      # clover, weeds and low plants
    im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im)
    for i in range(n): z = .5 + .55 * i / n; x = N * (.5 + R.normal(0, .17)); p = blade(d, x, R.normal(0, .35), N * R.uniform(.3, .8), 6, tone((120, 132, 80), z), R.normal(0, .5), 10, tip=.2); [lay(im, leaves[R.integers(len(leaves))], *p[k], R.uniform(-1.9, 1.9), N * R.uniform(.07, .12), z * R.uniform(.8, 1.1), R.uniform(.5, 1)) for k in (-1, -1, -1, -3, -5)]
    return im
def grey(im, hue=.4):      # shrink, spread the colour under the clear parts (no dark seams), mean colour to mid-grey
    a = np.asarray(im).astype(float) / 255; A = a[..., 3:]; P = a[..., :3] * A; f = lambda q: q.reshape(S, K, S, K, -1).mean((1, 3)); al = f(A); c = f(P) / np.maximum(al, 1e-4); w = al; m = (c * w).sum((0, 1)) / w.sum(); c = c / m; y = c.mean(2, keepdims=True); c = np.clip(y + (c - y) * hue, 0, 1.9) * .5
    acc, wt = c * w, w.copy(); k = 2
    while k <= S: q = lambda v: np.repeat(np.repeat(v.reshape(S // k, k, S // k, k, -1).mean((1, 3)), k, 0), k, 1); lo, lw = q(c * w), q(w); need = np.maximum(0, .02 - wt) / .02; acc += lo / np.maximum(lw, 1e-6) * need * .02 * (lw > 1e-5); wt += need * .02 * (lw > 1e-5); k *= 2
    c = acc / np.maximum(wt, 1e-6); al = np.clip(al * 1.15, 0, 1); al[: 2] = 0; return Image.fromarray((np.clip(np.concatenate([c, al], 2), 0, 1) * 255).astype('uint8'))
# ---------- cards drawn in true measure. W x H metres fill the picture; each has its own seed, so that one can be made again without changing the rest ----------
def plot(W, H): return lambda q: [(N * (.5 + x / W), N * (1 - y / H)) for x, y in q]
def ribbon(d, T, p, w0, w1, col):      # a tapering band along points given in metres
    l, r = [], []
    for i in range(len(p)):
        a, b = p[max(0, i - 1)], p[min(len(p) - 1, i + 1)]; g = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; w = (w0 + (w1 - w0) * i / max(1, len(p) - 1)) / 2; nx, ny = -(b[1] - a[1]) / g * w, (b[0] - a[0]) / g * w; l.append((p[i][0] + nx, p[i][1] + ny)); r.append((p[i][0] - nx, p[i][1] - ny))
    d.polygon(T(l + r[::-1]), fill=col)
def way(x, y, a, L, bend, n=10, wob=0.):      # a: lean from upright; bend: added along the way
    p = [(x, y)]
    for i in range(n): a += bend[i] if hasattr(bend, '__len__') else bend / n; a += R.normal(0, wob) if wob else 0; x += math.sin(a) * L / n; y += math.cos(a) * L / n; p.append((x, y))
    return p, a
def standing(kind, n, H, seed):      # a slice of standing corn a metre wide: thin stalks below, and in the top fifth a mass of bowed ears
    global R; R = np.random.default_rng(seed); im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im); T = plot(1., H); ST, EAR, AWN = (150, 128, 80), (206, 164, 92), (212, 176, 110); side = R.choice((-1, 1))
    ear, wide, nod, awn = {'rye': (.15, .023, 1.5, .045), 'wheat': (.115, .022, .95, .012), 'barley': (.105, .021, 1.7, .12), 'oats': (.2, 0, .5, 0)}[kind]      # ears half as large again as in nature, or they are lost in the small picture
    for i in range(n):
        z = i / n; k = .5 + .56 * z; x = R.uniform(-.5, .5); tall = H * R.uniform(.72, .9) * (1.03 - .12 * z); s = side if R.random() < .68 else -side; lean = R.normal(.03, .07) * side; m = 14; top = R.uniform(.35, 1.1) * nod
        bend = [0.02 * s] * 9 + [s * top * v for v in (.03, .05, .09, .13, .17)]; p, a = way(x, -.02, lean, tall, bend, m); c = tone(ST, k, .1); ribbon(d, T, p, .0056, .004, c)
        for _ in range(R.integers(0, 3) if R.random() < .6 else 0): q = p[R.integers(2, 9)]; t = R.choice((-1, 1)); l, _a = way(*q, t * R.uniform(.25, .6), R.uniform(.14, .26), t * R.uniform(1., 2.2), 8); ribbon(d, T, l, .008, .001, tone((158, 136, 86), k * .9, .1))
        if kind == 'oats':
            for j in range(22): q = p[-1 - j // 5]; t = 1 if j % 2 else -1; l, _a = way(*q, a + t * R.uniform(.4, 1.1), R.uniform(.03, .09), t * 1.5, 6); ribbon(d, T, l, .0018, .0014, c); g = l[-1]; l, _a = way(*g, math.pi + R.normal(0, .3), .022, 0, 3); ribbon(d, T, l, .007, .002, tone(AWN, k, .1))
            continue
        e, b = way(*p[-1], a, ear * R.uniform(.8, 1.2), s * nod * R.uniform(.15, .5), 12)
        for j in range(12):
            g = math.atan2(e[j + 1][0] - e[j][0], e[j + 1][1] - e[j][1]); w = wide * (1 - .8 * abs(j / 11 - .35))
            for t in (-1, 1):
                q = (e[j][0] + math.cos(g) * t * w * .3, e[j][1] - math.sin(g) * t * w * .3); l, _a = way(*q, g + t * .35, .015, -t * .3, 3); ribbon(d, T, l, w * .62, w * .2, tone(EAR, k * (1.1 if t == s else .72) * (1.06 if j % 2 else .88), .07))
                if awn: l, _a = way(*l[-1], g + t * .16 + R.normal(0, .07), awn * R.uniform(.7, 1.2), t * .1, 2); ribbon(d, T, l, .0024, .0012, tone(AWN, k, .1))
    a = np.asarray(im).astype(float); y = (1 - np.arange(N) / N)[:, None]; a[..., :3] *= (.5 + .5 * np.clip((y - .2) / .55, 0, 1))[..., None]; return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))      # the light does not reach the foot
def strand(leaves, seed, size=.052, lines=7, per=24):      # the end of a birch bough: thin strings of small leaves, sky between them
    global R; R = np.random.default_rng(seed); im = Image.new('RGBA', (N, N)); even = []
    for l in leaves: q = np.asarray(l).astype(float); a = q[..., 3:] > 128; m = (q[..., :3] * a).sum((0, 1)) / max(1, a.sum()); q[..., :3] = np.clip((q[..., :3] - m) * .7 + (112, 124, 88), 0, 255); even.append(Image.fromarray(q.astype('uint8')))
    leaves = even
    for z in range(2):
        d = ImageDraw.Draw(im); sh = .68 + .32 * z; todo = []
        for i in range(lines):
            a = ((i + .5) / lines - .5) * .95 + R.normal(0, .07); L = N * R.uniform(.62, .93); p = curve(N / 2, N * .99, a, L, -a * .75 + R.normal(0, .18), 24, .03); line(d, p, 5, 1.6, tuple(int(v * sh) for v in (92, 72, 58)) + (255,))
            for j in range(per): u = .14 + .84 * (j + R.random() * .5) / per; k = min(23, int(u * 24)); g = math.atan2(p[k + 1][0] - p[k][0], p[k][1] - p[k + 1][1]); todo.append((*p[k], g + (1 if j % 2 else -1) * R.uniform(.3, 1.25), N * size * R.uniform(.7, 1.15) * (1.1 - .35 * u)))
        for x, y, a, s in todo: lay(im, leaves[R.integers(len(leaves))], x, y, a, s, sh * R.uniform(.75, 1.15), R.uniform(.45, 1.))
    return im
def stocks(seed):      # two vine stocks in winter, each .62 x 1.35 m: a knotted foot, this year's canes cut short or left, a leaning stake
    global R; R = np.random.default_rng(seed); im = Image.new('RGBA', (N, N)); d = ImageDraw.Draw(im); T = plot(1.24, 1.35)
    for half in (-1, 1):
        x0 = half * .31; l = R.normal(0, .05) + half * .03; ribbon(d, T, [(x0 + .06 * half, -.02), (x0 + .06 * half + l * 1.15, 1.15 + R.uniform(0, .14))], .03, .024, (106, 101, 92, 255)); p, a = way(x0, -.02, -half * .22, R.uniform(.34, .44), half * .35, 7, .16)
        for o, w, g in ((0, .066, 74), (-.011, .03, 92), (.014, .02, 56)): t = [(x + o, y) for x, y in p]; [ribbon(d, T, t[i:i + 3], w * (1.15 - .05 * i), w * (1.05 - .05 * i), (g, int(g * .86), int(g * .7), 255)) for i in range(len(t) - 1)]
        h = p[-1]
        for i in range(7): q = (h[0] + R.normal(0, .035), h[1] + R.normal(0, .025)); r = R.uniform(.016, .032); g = int(R.uniform(62, 84)); d.ellipse([*T([(q[0] - r, q[1] + r)])[0], *T([(q[0] + r, q[1] - r)])[0]], fill=(g, int(g * .86), int(g * .7), 255))
        for i in range(5): L = R.uniform(.4, .78) if i < 3 else R.uniform(.06, .14); c, a = way(h[0] + R.normal(0, .03), h[1], (i % 3 - 1) * .5 + R.normal(0, .12), L, R.normal(0, .5) - (i % 3 - 1) * .5, 12, .07); g = R.uniform(.8, 1.15); ribbon(d, T, c, .0125, .007, (int(118 * g), int(82 * g), int(56 * g), 255))
    return im
oak, beech, horn, lime, dry, vine = ls('016'), ls('024'), ls('014'), ls('004'), ls('030'), ls('025'); fir = [f.rotate(90 if 1 else 0, expand=True) for f in ls('019')]
dry = [d.rotate(-90, expand=True) for d in dry]; wil = parts(f'{SRC}/shrub_02-Diffuse.png', f'{SRC}/shrub_02-Alpha.png', 2500, (.16, 0, 1, 1)); holm = parts(f'{SRC}/shrub_04-Diffuse.png', f'{SRC}/shrub_04-Alpha.png', 2500, (0, 0, .7, 1)); vine = [v for v in vine if v.width * v.height > 30000]
print({n: len(v) for n, v in dict(oak=oak, beech=beech, horn=horn, lime=lime, dry=dry, vine=vine, fir=fir, wil=wil, holm=holm).items()})
MAKE = {'oak': lambda: spray(oak, .135, 9, 7), 'oakdry': lambda: spray(dry, .125, 7, 4, layers=2), 'beech': lambda: spray(beech + horn, .11, 11, 9), 'lime': lambda: spray(lime, .12, 10, 8), 'willow': lambda: spray(wil, .15, 11, 9, length=.78, droop=.25, thin=(.5, .9), fan=.8), 'holm': lambda: spray(holm, .075, 13, 11), 'spruce': lambda: spray(fir, .27, 11, 3, layers=3, thin=(.7, 1.), tw=.24, length=.7), 'pine': lambda: needles(), 'bare': lambda: twigs(4, fine=6), 'barebirch': lambda: twigs(4, fine=7, droop=.35, start=3), 'vine': lambda: spray(vine, .15, 8, 4, layers=2, length=.76, tw=.33), 'hedge': lambda: spray(horn + oak, .095, 12, 9, fan=.9), 'grass': lambda: grass(), 'meadow': lambda: grass(110, .85, .4, 16, 8), 'stubble': lambda: stubble(), 'herb': lambda: herb(lime + beech),
     'wheat': lambda: standing('wheat', 84, 1.22, 31), 'rye': lambda: standing('rye', 76, 1.68, 32), 'oats': lambda: standing('oats', 80, 1.05, 33), 'barley': lambda: standing('barley', 84, .9, 34), 'birch': lambda: strand(horn + lime, 35), 'stock': lambda: stocks(36)}
ONLY = [a for a in sys.argv[5:] if a in MAKE]; HEAD = '// Branch ends, grass and corn with alpha, colour around mid-grey. Composed by tools/plants-bake.py from ambientCG LeafSet004, 014, 016, 019, 024, 025, 030 and Poly Haven shrub_02, shrub_04 leaves (all CC0); needles, twigs, vine stocks, grass and corn drawn in code.\n'
# with names after the sheet's path only those cards are made anew and put into the file: LEAFDIR SRCDIR OUT.js SHEET.png rye wheat
old = {l.split("'")[1].split('/')[1]: l for l in open(OUT) if l.startswith('FIELD.asset')} if ONLY else {}; C = {n: MAKE[n]() for n in (ONLY or MAKE)}
for n, i in C.items(): g = grey(i, .55 if n == 'stock' else .4); b = io.BytesIO(); g.save(b, 'WEBP', quality=70, alpha_quality=70, method=6); old[n] = f"FIELD.asset('plants/{n}','data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}');\n"; C[n] = g
with open(OUT, 'w') as f: f.write(HEAD); f.writelines(old.values())
if len(sys.argv) > 4: W = Image.new('RGB', (1792, 768), (150, 170, 200))
for i, (n, g) in enumerate(C.items() if len(sys.argv) > 4 else ()): q = g.resize((256, 256), Image.LANCZOS); W.paste(q, (i % 7 * 256, i // 7 * 256), q)
if len(sys.argv) > 4: W.save(sys.argv[4])      # a sheet to look at
