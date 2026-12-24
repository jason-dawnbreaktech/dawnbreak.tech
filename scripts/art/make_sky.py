"""Procedurally paint the hero sky (src/assets/sky.webp).

Original artwork: domain-warped noise for dust, seeded random stars, no source
images. Needs numpy + Pillow. Only run it to change the art:
    python3 scripts/art/make_sky.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

W, H = 2400, 1500
rng = np.random.default_rng(1112)


def noise(cells, seed):
    r = np.random.default_rng(seed)
    g = r.random((max(2, int(cells * H / W)) + 1, cells + 1)).astype(np.float32)
    return np.asarray(Image.fromarray(g).resize((W, H), Image.BICUBIC))


def fbm(base, octaves, seed, ridged=False):
    out, amp, total = 0, 1.0, 0
    for i in range(octaves):
        n = noise(base * 2**i, seed + i)
        if ridged:
            n = 1 - np.abs(2 * n - 1)
        out, total, amp = out + amp * n, total + amp, amp * 0.6
    out /= total
    lo, hi = np.percentile(out, (1, 99))
    return np.clip((out - lo) / (hi - lo), 0, 1)


def warp(a, dx, dy, k):
    y, x = np.mgrid[0:H, 0:W]
    return a[np.clip(y + (dy - .5) * k, 0, H - 1).astype(int),
             np.clip(x + (dx - .5) * k, 0, W - 1).astype(int)]


y, x = np.mgrid[0:H, 0:W].astype(np.float32)
u, v = x / W, y / H
wx, wy = fbm(3, 5, 10), fbm(3, 5, 40)
cloud = warp(fbm(5, 8, 71), wx, wy, 420)
dust = warp(fbm(5, 8, 120, ridged=True), wy, wx, 460)

# A tilted band of cloud running up and away from the sunrise.
slope = .8
d = (v - (1.02 - slope * u)) / np.sqrt(1 + slope**2) + (wx - .5) * .16
band = np.exp(-(d / .2) ** 2)
core = np.exp(-(d / .085) ** 2)
c = (.10 + .62 * band + .45 * core) * np.clip(cloud * 1.25 - .18, 0, 1) ** 1.25
lanes = np.clip((dust - .52) * 2.6, 0, 1) * np.clip(band * 1.3, 0, 1)
c = c * (1 - .85 * lanes)

img = np.zeros((H, W, 3), np.float32)
img += np.array([5, 7, 15])
img += v[..., None] * np.array([3, 6, 13])
img += c[..., None] * np.array([52, 70, 102])
img += (np.clip(c - .3, 0, 1) ** 1.2)[..., None] * np.array([112, 98, 84])
warm = np.exp(-(((u - .64) / .42) ** 2 + ((v - .92) / .5) ** 2))
img += (warm * c)[..., None] * np.array([86, 40, 8])

# Fine static stars, denser inside the band. The moving ones are canvas.
stars = np.zeros((H, W), np.float32)
n = 26000
sx, sy = rng.integers(0, W, n), rng.integers(0, H, n)
keep = rng.random(n) < .10 + .75 * band[sy, sx] * (1 - lanes[sy, sx])
stars[sy[keep], sx[keep]] = 22 + 150 * rng.random(keep.sum()) ** 5
soft = np.asarray(Image.fromarray(stars.astype(np.uint8)).filter(ImageFilter.GaussianBlur(.8)))
img += (stars * .55 + soft * 1.5)[..., None] * np.array([.95, .97, 1.0])
img += rng.normal(0, 1.5, (H, W, 1))  # grain hides banding

out = Path(__file__).resolve().parents[2] / "src/assets/sky.webp"
Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).save(out, quality=84, method=6)
print(out, out.stat().st_size // 1024, "KB")
