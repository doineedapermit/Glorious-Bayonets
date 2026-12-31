# python3 tools/pictures/wood.py : the dark walnut of the bottom bar, a small tile that repeats sideways. Needs numpy and pillow.
import os, numpy as np
from PIL import Image
W, H = 640, 128; r = np.random.default_rng(4); x = np.arange(W) / W; y = np.arange(H); X, Y = np.meshgrid(x, y)
wave = lambda n: sum(np.sin(2 * np.pi * (k * X + r.random())) * r.normal() / k for k in range(1, n))
warp = wave(5) * 3.2 + np.sin(Y * .05) * 2; g = np.interp((Y + warp) % H, np.arange(H + 1), np.r_[(q := np.convolve(r.random(H + 8), np.ones(5) / 5, 'same')[4:H + 4]), q[0]])
f = r.random((H, W)); f = sum(np.roll(f, i, 1) for i in range(26)) / 26; t = .62 + (g - .5) * .9 + (f - .5) * .9; img = np.clip(np.array([70, 43, 27]) * t[..., None], 0, 255)
Image.fromarray(img.astype(np.uint8)).save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../pictures/wood.webp'), quality=62, method=6)
