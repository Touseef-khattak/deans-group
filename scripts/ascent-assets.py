"""One-off artwork for the Ascent variant (needs opencv-python and Pillow). Run from the repo root:
   python scripts/ascent-assets.py
Writes the traced line art for the logo and the hero building, and a skyline for dark backgrounds."""
import json
import cv2
import numpy as np
from PIL import Image

OUT = 'public/ascent'


def to_path(points, closed):
    d = 'M' + ' L'.join(f'{x:.1f} {y:.1f}' for x, y in points)
    return d + (' Z' if closed else '')


def save(name, w, h, paths):
    with open(f'{OUT}/{name}.json', 'w') as f:
        json.dump({'w': w, 'h': h, 'paths': paths}, f, separators=(',', ':'))
    print(name, len(paths), 'paths')


# logo: outline of every letter and flourish, traced at 3x for smooth curves
logo = np.array(Image.open('public/img/logos/deans-group.png').convert('RGBA'))
h, w = logo.shape[:2]
alpha = cv2.GaussianBlur(cv2.resize(logo[:, :, 3], (w * 3, h * 3), interpolation=cv2.INTER_CUBIC), (5, 5), 0)
contours, _ = cv2.findContours((alpha > 110).astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
paths = [to_path(cv2.approxPolyDP(c, 1.6, True)[:, 0] / 3, True) for c in contours if cv2.arcLength(c, True) > 60]
save('logo-lines', w, h, paths)

# hero building: edges of the render, longest first, ordered bottom-up so it draws like construction
img = cv2.imread('public/img/projects/deans-complex.jpg')
h, w = img.shape[:2]
gray = cv2.bilateralFilter(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), 7, 40, 7)
edges = cv2.Canny(gray, 40, 110)
contours, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
lines = [cv2.approxPolyDP(c, 1.1, False)[:, 0] for c in contours if cv2.arcLength(c, False) > 46]
lines = sorted(lines, key=lambda l: -cv2.arcLength(l, False))[:900]
lines.sort(key=lambda l: -l[:, 1].mean())
# grouped into 24 bands so the browser animates 24 paths instead of 900
bands = np.array_split(np.arange(len(lines)), 24)
save('complex-lines', w, h, [' '.join(to_path(lines[i], False) for i in band) for band in bands])

# hero building without its studio backdrop: flood in from the borders across the smooth pale gradient
mask = np.zeros((h + 2, w + 2), np.uint8)
smooth = cv2.GaussianBlur(img, (3, 3), 0)
seeds = [(x, 0) for x in range(0, w, 40)] + [(x, h - 1) for x in range(0, w, 40)] +         [(x, y) for x in (0, w - 1) for y in range(0, h, 40)]
for seed in seeds:
    if mask[seed[1] + 1, seed[0] + 1] == 0 and gray[seed[1], seed[0]] > 170:
        cv2.floodFill(smooth, mask, seed, 0, (3, 3, 3), (3, 3, 3), cv2.FLOODFILL_MASK_ONLY | (255 << 8) | 4)
keep = cv2.morphologyEx(255 - mask[1:-1, 1:-1], cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
keep = cv2.GaussianBlur(keep, (3, 3), 0).astype(float)
keep *= np.clip((h - np.arange(h)) / 60, 0, 1)[:, None]
Image.fromarray(np.dstack([cv2.cvtColor(img, cv2.COLOR_BGR2RGB), keep.astype(np.uint8)]), 'RGBA').save(f'{OUT}/complex-cut.png', optimize=True)

# skyline for dark and dusk backgrounds: the supplied strip (public/img/skyline-strip.png, transparent sky)
# fades into white at the bottom, which reads as haze on dark pages. Turn that fade into transparency.
sky = np.array(Image.open('public/img/skyline-strip.png').convert('RGBA')).astype(float)
h, w = sky.shape[:2]
y = np.arange(h)[:, None]
low = np.clip((y - h * 0.50) / (h * 0.22), 0, 1)                      # only the lower part of the strip
white = np.clip((sky[:, :, :3].min(axis=2) - 150) / 90, 0, 1)         # how washed-out each pixel is
fade = np.clip((h * 0.94 - y) / (h * 0.30), 0, 1)                     # and everything dissolves at the very base
sky[:, :, 3] *= (1 - low * white) * fade
Image.fromarray(sky.astype(np.uint8), 'RGBA').save(f'{OUT}/skyline-cut.png', optimize=True)
print('skyline', w, h)
