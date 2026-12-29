# The land and sky behind the figures, in thin washes with a few ink strokes. Used by ink.py.
# kind: sky top, sky low, near ground, middle ground, far hills, horizon, trees (how many, how big), what stands there, smoke
KINDS = {
    'field': ('#aebcc4', '#ecdfc3', '#a69a62', '#8a925f', '#a9b3ac', .60, 14, 1.0, None, 0), 'wood': ('#a9b6b4', '#e4dcc0', '#7f8452', '#6b7a50', '#93a190', .56, 26, 2.1, None, 0),
    'smoke': ('#b7b3aa', '#eadfc8', '#978a5c', '#8a8660', '#a8a89c', .60, 8, .9, None, 1), 'plain': ('#a7b9c6', '#f0e2c2', '#b09a5c', '#979458', '#a7b3b4', .66, 9, .8, None, .25),
    'ridge': ('#9fb0bd', '#ebdfc6', '#8f9258', '#7a8a56', '#8fa1a0', .55, 10, .8, 'ridge', 0), 'snowless': ('#a3adb5', '#e6dcc6', '#a08a5e', '#8a8560', '#9ba4a2', .62, 20, 1.0, 'huts', 0),
    'dunes': ('#a5bcc6', '#f3e0b8', '#c0a062', '#b59b63', '#bfae90', .62, 7, .6, 'town', 0), 'camp': ('#a2b7c2', '#f2dfba', '#b59a5e', '#a39660', '#b2ab94', .62, 8, .8, 'tents', 0),
}
def ground(kind):
    top, low, near_, mid_, far_, hz, trees, tsize, props, smoke = KINDS.get(kind, KINDS['field']); u = Y / h; r = np.random.default_rng(len(kind) * 7 + W); u = u * h / w * .8 if w > h else u; hz = .41 if w > h else hz; hh = h if h > w else h * (w / h * .8) ** 0; wide = w > h
    sky = rgb(low) + (rgb(top) - rgb(low)) * ease(hz, 0, Y / h)[..., None]; sd = 101 + sum(map(ord, os.path.basename(src))) % 97; cl = fbm(190 * k, sd, 5, sx=1.4); lit = cl - np.roll(cl, int(-12 * k), 0)
    c = ease(.44, .62, cl)[..., None]; sky = sky * (1 - .16 * c * (1 - ease(-.05, .09, lit)[..., None])) + rgb('#fbf2dd') * .20 * c * ease(-.02, .10, lit)[..., None]; pic = sky; lines = np.zeros((h, w), np.float32)
    edge = clip(1 - np.abs(cl - .52) / .006) * ease(.1, .5, noise(40 * k, sd + 5)) * 0
    def put(pic, m, wash): return pic * (1 - m[..., None]) + wash * m[..., None]
    for i, (y0, amp, cc, seed) in enumerate(((hz - .055, .05, far_, 111), (hz, .03, mid_, 117), (hz + .08, .025, near_, 123))):
        if props == 'ridge' and i < 2: amp *= 2.6
        ridge = ((y0 + (fbm((330 if wide else 170) * k, seed + len(kind), 4)[0] - .5) * amp * 2) * h).astype(np.float32); m = ease(-1.5, 1.5, Y - ridge[None, :]); wash = rgb(cc) * (1 + (fbm(50 * k, seed + 3) - .5)[..., None] * .4) * (1 - .12 * ease(50 * k, 0, Y - ridge[None, :]))[..., None]
        if i: wash = wash * (1 - .16 * ease(.52, .62, fbm(26 * k, seed + 5, 3, sx=4))[..., None])
        pic = put(pic, m * (.72 if i == 0 else .9), wash); lines = np.maximum(lines * (1 - m), clip(1.1 - np.abs(Y - ridge[None, :]) / (.5 * k) + (noise(9 * k, seed)[0] - .6)) * (.35 + .15 * i))
        if i == 1 and props: pic, lines = stand(pic, lines, ridge, props, r, wide)
        if i < 2:
            n = trees * (2 if wide else 1); cx = r.random(n) * w; cs = (8 + r.random(n) * 13) * k * (1 + i * .5) * tsize * (1.3 if wide else 1); tr = np.zeros((h, w), np.float32); lt = np.zeros((h, w), np.float32); bump = (fbm(6 * k, seed + 9, 3) - .5) * 1.5
            for a_, s_ in zip(cx, cs):
                yb = ridge[min(w - 1, int(a_))]; x0, x1 = int(max(0, a_ - s_ * 2)), int(min(w, a_ + s_ * 2)); q = np.s_[:, x0:x1]; e = 1 - np.hypot((X[q] - a_) / s_, (Y[q] - yb + s_ * .6) / (s_ * .95)) + bump[q] * .5; t_ = ease(-.08, .08, e); tr[q] = np.maximum(tr[q], t_); lt[q] = np.where(t_ > .5, clip(.5 - (Y[q] - yb + s_ * .7) / s_ * .5 - (X[q] - a_) / s_ * .3 + bump[q] * .7), lt[q])
            leaf = (rgb('#6d7a52') if i else rgb('#94a090')) * (.72 + .5 * ease(.35, .6, lt))[..., None]; pic = put(pic, tr * .88, leaf); ed = clip(np.abs(tr - np.roll(tr, 1, 0)) + np.abs(tr - np.roll(tr, 1, 1))) * 1.6; lines = np.maximum(lines, clip(ed) * (.3 + .3 * i)); 
            if i: s_, b_ = hatch(40, 4.2, 0, 77); lines = np.maximum(lines, tr * ease(-.1, .1, .42 * (lt < .42) - s_) * (.5 * b_ + .1))
    for _ in range(90 * (3 if wide else 1)):  # grass
        gx, gy = r.random() * w, (hz + .12 + r.random() ** .8 * (.88 - hz)) * h; s_ = (2 + 9 * (gy / h - hz)) * k * 1.5
        for q in range(3): cv2.line(lines, (int(gx + q * s_ * .3), int(gy)), (int(gx + q * s_ * .3 + (q - 1) * s_ * .35), int(gy - s_ * (.7 + .5 * r.random()))), .5, max(1, int(.5 * k)), cv2.LINE_AA)
    if smoke:
        sm = fbm(120 * k, 141, 5, sx=1.5); m = ease(.42, .66, sm + .22 * np.exp(-((Y / h - hz + .04) / .15) ** 2) - .06) * smoke * ease(1.02, hz + .05, Y / h) * .85; lt = ease(-.05, .08, sm - np.roll(sm, int(-9 * k), 0)); pic = put(pic, m, rgb('#cfc6b4') + (rgb('#f3ead8') - rgb('#cfc6b4')) * lt[..., None]); lines = lines * (1 - m) + clip(1 - np.abs(m - .42) / .012) * .22 * ease(.3, .6, noise(26 * k, 9))
    return pic.astype(np.float32), clip(lines)
def stand(pic, lines, ridge, props, r, wide):  # huts, a town with minarets, tents
    pic = np.ascontiguousarray(pic.astype(np.float32)); lines = np.ascontiguousarray(lines); lw = max(1, int(.7 * k)); f = 1.4 if wide else 1
    def poly(p, c, a=1): p = np.array(p, np.int32); cv2.fillPoly(pic, [p], tuple(float(v) for v in rgb(c)), cv2.LINE_AA); cv2.polylines(lines, [p], True, .7, lw, cv2.LINE_AA)
    xs = np.linspace(.04, .96, 7 if wide else 5) + (r.random(7 if wide else 5) - .5) * .1
    for i, x in enumerate(xs):
        X0 = x * w; yb = ridge[int(np.clip(X0, 0, w - 1))] + 2 * k; s = (15 + 9 * r.random()) * k * f
        if props == 'huts': poly([(X0 - s, yb), (X0 - s, yb - s * .55), (X0 + s, yb - s * .55), (X0 + s, yb)], '#a98f68'); poly([(X0 - s * 1.2, yb - s * .5), (X0 - s * .8, yb - s * 1.15), (X0 + s * .9, yb - s * 1.15), (X0 + s * 1.2, yb - s * .5)], '#8d7a55')
        elif props == 'tents':
            c = ['#d8c49a', '#b9605a', '#d9cba8', '#8fa39c', '#cfa95c'][i % 5]; poly([(X0 - s * 1.1, yb), (X0 - s * .75, yb - s * .75), (X0, yb - s * 1.5), (X0 + s * .75, yb - s * .75), (X0 + s * 1.1, yb)], c); cv2.line(lines, (int(X0), int(yb - s * 1.5)), (int(X0), int(yb - s * 1.95)), .8, lw, cv2.LINE_AA); poly([(X0, yb - s * 1.95), (X0 + s * .45, yb - s * 1.82), (X0, yb - s * 1.7)], '#a8322c')
            for q in (-.35, .35): cv2.line(lines, (int(X0 + q * s * .4), int(yb - s * 1.2)), (int(X0 + q * s * 1.7), int(yb)), .5, lw, cv2.LINE_AA)
        elif props == 'town':
            poly([(X0 - s, yb), (X0 - s, yb - s * .8), (X0 + s * .7, yb - s * .8), (X0 + s * .7, yb)], '#dcc9a2'); poly([(X0 - s * .5, yb - s * .8)] + [(X0 - s * .05 - np.cos(t) * s * .45, yb - s * .8 - np.sin(t) * s * .5) for t in np.linspace(0, np.pi, 14)] + [(X0 + s * .4, yb - s * .8)], '#9fb0ab'); m = X0 + s * 1.05; poly([(m - s * .09, yb), (m - s * .09, yb - s * 2.2), (m, yb - s * 2.7), (m + s * .09, yb - s * 2.2), (m + s * .09, yb)], '#e6d6b2')
    return pic, lines
