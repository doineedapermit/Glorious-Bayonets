# The marks a hard fight leaves on a portrait: wear.webp (dust, scratches, creased edges), blood1.webp and blood2.webp.
import numpy as np, cv2, sys
from PIL import Image
W, H = 360, 480; out = sys.argv[1] if len(sys.argv) > 1 else 'pictures'
def noise(r, s, o=4):
    a = np.zeros((H, W), np.float32)
    for i in range(o):
        k = max(2, int(s / 2 ** i)); a += cv2.resize(r.random((H // k + 3, W // k + 3)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) / 2 ** i
    return (a - a.min()) / (a.max() - a.min())
def save(n, rgb, a): Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a * 255, 0, 255)]).astype(np.uint8), 'RGBA').save(f'{out}/{n}.webp', quality=80, method=6)
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); edge = np.minimum(np.minimum(xx, W - xx), np.minimum(yy, H - yy))
r = np.random.default_rng(4)
# wear: dirt creeps in from the edges, pale scuffs and scratches run across the paper
dirt = np.clip((1 - edge / 105) * .75 + noise(r, 70) * .85 - .62, 0, 1) * .85; rgb = np.dstack([np.full((H, W), v, np.float32) for v in (58, 42, 26)]); pale = np.zeros((H, W), np.float32)
for _ in range(26):
    x, y, a, l = r.uniform(0, W), r.uniform(0, H), r.normal(-.9, .35), r.uniform(25, 120); cv2.line(pale, (int(x), int(y)), (int(x + np.cos(a) * l), int(y + np.sin(a) * l)), float(r.uniform(.3, .8)), 1, cv2.LINE_AA)
crease = np.exp(-np.abs(yy - (H * .74 + (xx - W / 2) * .16)) / 1.6) * .6 * (noise(r, 14) > .4) + np.exp(-np.abs(xx - (W * .78 + (yy - H / 2) * .1)) / 1.3) * .4 * (noise(r, 14) > .45)
chip = ((edge < 13 * noise(r, 22) - 1)).astype(np.float32); pale = np.clip(cv2.GaussianBlur(np.maximum(pale, crease), (0, 0), .6) * 1.2 + cv2.GaussianBlur(chip, (0, 0), .8) * .9, 0, 1)[..., None]
save('wear', rgb * (1 - pale) + np.array([226, 208, 172], np.float32) * pale, np.maximum(dirt, pale[..., 0] * .85))
# blood: big splats with fingers, a spray of drops flung from each, and a few runs
def blood(seed, hits):
    r = np.random.default_rng(seed); f = np.zeros((H, W), np.float32)
    for x, y, R in hits:
        th = np.arctan2(yy - y, xx - x); d = np.hypot(xx - x, yy - y); arm = np.zeros_like(d)
        for _ in range(13): a, w, k = r.uniform(-np.pi, np.pi), r.uniform(.05, .16), r.uniform(.15, 1.0); t = np.angle(np.exp(1j * (th - a))); arm = np.maximum(arm, k * np.exp(-(t / w) ** 2))
        f = np.maximum(f, np.clip((R * (.62 + arm * .75 + noise(r, 26) * .25) - d) / 3, 0, 1))
        for _ in range(int(R * 1.5)):
            a, q = r.uniform(-np.pi, np.pi), R * (1 + r.exponential(.75)); s = min(R / 9, max(.8, r.exponential(R / 20))); cv2.ellipse(f, (int(x + np.cos(a) * q), int(y + np.sin(a) * q)), (max(1, int(s * 1.7)), max(1, int(s))), np.degrees(a), 0, 360, 1., -1, cv2.LINE_AA)
        for _ in range(2): X, L = x + r.uniform(-.4, .4) * R, r.uniform(.9, 2) * R; cv2.line(f, (int(X), int(y)), (int(X), int(y + L)), 1., max(2, int(R / 16)), cv2.LINE_AA); cv2.circle(f, (int(X), int(y + L)), max(2, int(R / 11)), 1., -1, cv2.LINE_AA)
    f = cv2.GaussianBlur(f, (0, 0), .8); thick = cv2.GaussianBlur(f, (0, 0), 7); rim = np.clip(f - thick, 0, 1); n = noise(r, 34); v = (.72 + n * .5 - rim * .55)[..., None]
    gx = cv2.Sobel(cv2.GaussianBlur(f, (0, 0), 2.4), cv2.CV_32F, 0, 1); shine = np.clip(gx * .5 - .1, 0, .16)[..., None]
    return np.array([116, 12, 9], np.float32) * v + shine * np.array([120, 60, 50], np.float32), f * (.84 + n * .14)
save('blood1', *blood(11, [(300, 92, 48), (48, 372, 60)]))
save('blood2', *blood(23, [(306, 96, 70), (50, 350, 84), (270, 436, 52), (70, 60, 34)]))
