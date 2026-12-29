# Draws a picture from the studio's sheets as ink and watercolour: contour lines that swell and thin, hatching that follows the form, washes that pool at their edges, on paper.
import sys, json, os
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1:3]
J = json.load(open(src + '.json')); w, h, W = J['w'], J['h'], J['W']; k = w / W  # k: sheet points per picture point
R = lambda n: np.frombuffer(open(src + '.' + n, 'rb').read(), np.uint8).reshape(h, w, 4)[::-1].astype(np.float32) / 255
G = lambda a, s: cv2.GaussianBlur(a, (0, 0), float(s))
clip = lambda a, lo=0., hi=1.: np.clip(a, lo, hi)
def ease(a, b, x): t = clip((x - a) / (b - a)); return t * t * (3 - 2 * t)
rng = np.random.default_rng(sum(map(ord, os.path.basename(src))))
Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
def noise(cell, seed=0, sx=1., sy=1.):
    r = np.random.default_rng(seed + 11); a = r.random((max(4, int(h / cell / sy) + 4), max(4, int(w / cell / sx) + 4))).astype(np.float32)
    return cv2.resize(a, None, fx=cell * sx, fy=cell * sy, interpolation=cv2.INTER_CUBIC)[:h, :w]
def fbm(cell, seed=0, n=4, **q):
    v = 0; t = 0; a = 1.
    for i in range(n): v = v + noise(max(2, cell), seed + i * 7, **q) * a; t += a; a *= .5; cell /= 2
    return v / t
def rgb(s): return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
color, normal, light, part, dep = R('color'), R('normal'), R('light'), R('part'), R('depth')
ink0 = 1 - color[..., 3]; alb = color[..., :3]; N = normal[..., :3] * 2 - 1; fur = normal[..., 3] > .95; gloss = normal[..., 3]
pid = np.round(part[..., 0] * 255).astype(np.int32); fig = np.round(part[..., 1] * 255).astype(np.int32); metal = part[..., 2]
fg = pid > 0; ink0 = np.where(fg, ink0, 0)
depth = (dep[..., 0] + dep[..., 1] / 255 + dep[..., 2] / 65025) * 385 + 15; depth = np.where(fg, depth, 420)
names = {v: n for n, v in J['ids'].items()}
near = float(np.percentile(depth[fg], 5)) if fg.any() else 50
far = J['more'].get('far', near * 2.2); fade = ease(near * 1.12, far, depth) * fg  # things farther off are paler, their lines thinner
# ---------- tone ----------
occ = 0
for s, m in ((7 * k / 3, .55), (22 * k / 3, .5)): d = np.where(fg, depth, near * 1.3); occ = occ + m * clip((d - G(d, s) - .03) / (.9 + s * .03), 0, 1)
tone = .30 + .16 * light[..., 2] + .62 * light[..., 0] - .42 * clip(occ)
skin = np.isin(pid, [J['ids'].get(n, -1) for n in ('face', 'hand', 'eye')]); tone = np.where(skin, tone * .72 + .24, tone)
tone = np.where(fg, tone, 1); lum = alb @ np.array([.3, .59, .11], np.float32)
wob = (fbm(26 * k, 5) - .5) * .16 + (fbm(7 * k, 9) - .5) * .06
# ---------- lines ----------
def jump(a, r=1): return np.maximum(np.abs(a - np.roll(a, r, 0)), np.abs(a - np.roll(a, r, 1)))
gd = jump(depth, 2); slope = clip(np.abs(N[..., 2]), .12, 1)
e_fig = (jump(fig) > 0) | (jump(fg.astype(np.int32)) > 0); e_dep = gd > np.where(skin, .16, .5 + depth * .004) / slope; I_ = J['ids']; both = lambda n: jump(np.where(np.isin(pid, [I_.get('seat', -1), I_.get(n, -1)]), 999, pid)) > 0; e_part = (jump(pid) > 0) & both('legL') & both('legR')  # trousers are one piece
lab = cv2.cvtColor(G(alb, .8), cv2.COLOR_RGB2LAB); gc = np.sqrt((jump(lab[..., 0], 2)) ** 2 + (jump(lab[..., 1], 2)) ** 2 + (jump(lab[..., 2], 2)) ** 2); e_col = (gc > 11) & fg
for e_ in (e_fig, e_dep, e_part, e_col): e_[:4] = e_[-4:] = False; e_[:, :4] = e_[:, -4:] = False
Ns = np.dstack([G(N[..., i], 1.6 * k / 3) for i in range(3)]); r = max(2, int(1.6 * k)); crease = 1 - np.minimum((np.roll(Ns, r, 0) * np.roll(Ns, -r, 0)).sum(-1), (np.roll(Ns, r, 1) * np.roll(Ns, -r, 1)).sum(-1))
wt = clip(1.25 - 1.0 * G(tone, 6 * k)) * .9 + .45; wn = .72 + .62 * fbm(30 * k, 21); lens = 1 - .62 * fade
wx = (fbm(16 * k, 31, 2) - .5) * 2.2 * k; wy = (fbm(16 * k, 37, 2) - .5) * 2.2 * k
def stroke(mask, width):  # width in picture points
    d = cv2.distanceTransform((~mask).astype(np.uint8), cv2.DIST_L2, 5); return clip((width * k * .5 - d) / 1.2 + .5)
wid = wt * wn * lens
line = np.zeros((h, w), np.float32)
line = np.maximum(line, stroke(e_fig, 3.5 * wid)); line = np.maximum(line, stroke(e_dep, 2.5 * wid)); line = np.maximum(line, stroke(e_part & ~e_fig, 1.75 * wid)); line = np.maximum(line, stroke(e_col, 1.0 * wid) * .85)
cr = clip((crease - .30) * 2.6) * np.where(fur, .55, 1) * fg * (1 - .6 * fade); line = np.maximum(line, cr * .85)
line = cv2.remap(line, X + wx * .5, Y + wy * .5, cv2.INTER_LINEAR); line = np.maximum(line, clip(ink0 * 1.25 - .1) * (1 - .5 * fade))
# ---------- hatching: rows of strokes bent by the form ----------
def hatch(ang, period, bend, seed): a = np.deg2rad(ang); u = X * np.cos(a) + Y * np.sin(a); v = -X * np.sin(a) + Y * np.cos(a); p = u / (period * k) + bend * (Ns[..., 0] * np.cos(a) - Ns[..., 1] * np.sin(a)) + (fbm(40 * k, seed, 2) - .5) * 1.3; brk = noise(11 * k, seed + 3); return np.abs((p % 1) - .5) * 2, brk
t2 = tone + wob * .7; H = np.zeros((h, w), np.float32); whitish = ease(.55, .8, lum); th1 = np.where(whitish > .5, .47, .50); darkc = ease(.30, .12, lum)
for ang, per, bend, th, amp, seed in ((38, 4.6, 1.5, th1, .95, 1), (-32, 5.0, 1.4, .36, .85, 2), (82, 4.4, 1.2, .24, .8, 3)):
    s, brk = hatch(ang, per, bend, seed); wdt = clip((th - t2) * 3.2, 0, .62) * (.65 + .7 * brk); H = np.maximum(H, ease(-.10, .10, wdt - s) * (wdt > .03) * amp)
H = H * fg * (1 - .75 * fade) * (1 - .45 * whitish); H = np.where(skin, H * .30, H); H = np.where(np.isin(pid, [J['ids'].get('eye', -1)]), 0, H)
black = ease(.20, .06, t2 + .5 * lum) * fg * (1 - fade)  # the deepest places are filled in
# light strokes on dark cloth, fur and leather
s, brk = hatch(-28, 5.2, 1.3, 8); hi = ease(-.1, .1, clip((t2 - .60) * 1.8, 0, .5) * (.5 + brk) - s) * darkc * fg * (1 - fade)
if fur.any():
    ang = np.arctan2(Ns[..., 1], Ns[..., 0] + 1e-4); f1 = fbm(5 * k, 51, 2, sx=.35, sy=2.4); H = np.maximum(H, fur * ease(.60, .72, f1) * clip(1.0 - tone) * .8 * (1 - fade) * (lum > .10)); hi = np.maximum(hi, fur * darkc * ease(.62, .74, noise(4 * k, 57, .35, 2.8)) * clip(tone * 1.6 - .55) * .8)
# ---------- washes ----------
lvl = t2; st = lambda a, b: ease(b - .035, b + .035, G(lvl, 1.2 * k / 3)) * (1 - a) + a
shade = .50 + .25 * ease(.24, .32, lvl) + .25 * ease(.46, .54, lvl) + .10 * ease(.80, .88, lvl); shade = G(shade.astype(np.float32), .8 * k); cool = rgb('#54586e'); warm = np.array([1.04, 1.0, .93], np.float32)
g = lum[..., None]; base = g + (alb - g) * .78; base = np.clip(base, .05, .97); sh = shade[..., None]; col = base * sh * (warm * ease(.6, 1.1, sh) + (1 - ease(.6, 1.1, sh))) + cool * (1 - clip(sh)) * .16
pig = (fbm(60 * k, 61) - .5) * .20 + (fbm(14 * k, 67) - .5) * .12; col = col * (1 + pig[..., None] * np.where(whitish > .5, .35, 1)[..., None])
d = cv2.distanceTransform((~(e_part | e_fig | e_col)).astype(np.uint8), cv2.DIST_L2, 5) / k; col = col * (1 - .16 * np.exp(-d / 2.6) * fg)[..., None]  # colour pools at the edges
spec = clip(light[..., 3] * 1.5 - .25) * np.maximum(metal, gloss * .8 * (gloss < .8)); col = col + (rgb('#fff6e2') - col) * (clip(spec * 1.3) * .85)[..., None]
paper = rgb('#eadfc6'); dist = fade[..., None]; col = col * (1 - dist * .62) + (paper * .92) * dist * .62
# ---------- behind the men ----------
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'grounds.py')).read())
back, bline = ground(J['bg'])
if w > h:  # men in the open throw their shade on the grass
    m = G(fg.astype(np.float32), 5 * k); m = np.roll(np.roll(m, int(9 * k), 0), int(-16 * k), 1); m = np.maximum(m, np.roll(m, int(-14 * k), 1) * .8) * ease(.52, .62, Y / h); back = back * (1 - .45 * m[..., None]); s, brk = hatch(8, 5.5, 0, 91); bline = np.maximum(bline, ease(-.1, .1, .5 * m - s) * .5 * (m > .1))
a = G(fg.astype(np.float32), .7)[..., None]; halo = ease(26 * k, 0, cv2.distanceTransform((~fg).astype(np.uint8), cv2.DIST_L2, 5))[..., None]; back = back + (paper * 1.02 - back) * halo * .32
pic = back * (1 - a) + col * a; INK = rgb('#1c1411'); L = np.maximum(line, bline * (1 - a[..., 0]) * (1 - halo[..., 0] * .6)); dark = np.maximum(np.maximum(H * .82, black * .9), L * .96)
pic = pic + (rgb('#8f93a0') * .9 - pic) * (hi * .55 * (1 - L))[..., None]; pic = pic * (1 - dark[..., None]) + INK * dark[..., None]
# ---------- paper ----------
grain = (np.random.default_rng(5).random((h // 3 + 1, w // 3 + 1)).astype(np.float32)); grain = cv2.resize(G(grain, .8), (w, h), interpolation=cv2.INTER_CUBIC) - .5; tooth = grain * .10 + (fbm(5 * k, 71, 2) - .5) * .05
pic = pic * (1 + tooth[..., None]) ; pic = pic * (.90 + .10 * paper / paper.max()); vg = ((X / w - .5) ** 2 + (Y / h - .5) ** 2); pic = pic * (1 - vg[..., None] * J['more'].get('vig', .32))
res = cv2.resize(clip(pic), (W, int(round(W * h / w))), interpolation=cv2.INTER_AREA); res = clip(res + (res - G(res, 1.1)) * .35); im = Image.fromarray((res * 255 + .5).astype(np.uint8)); im.save(out + '.webp', quality=J['more'].get('q', 82), method=6)
if os.environ.get('PNG'): im.save(out + '.png')
