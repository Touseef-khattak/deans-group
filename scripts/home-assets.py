"""One-off artwork for the final homepage (needs numpy and Pillow). Run from the repo root:
   python scripts/home-assets.py
Makes two original cloud layers for the hero and a blended building backdrop for Core Values."""
import numpy as np
from PIL import Image

OUT = 'public/img/home'


def noise(w, h, seed):
    rng = np.random.default_rng(seed)
    total, amp_sum = np.zeros((h, w)), 0
    for octave, cells in enumerate((4, 8, 16, 32, 64, 128)):
        amp = 0.56 ** octave
        small = (rng.random((max(2, cells * h // w), cells)) * 255).astype(np.uint8)
        total += amp * np.asarray(Image.fromarray(small).resize((w, h), Image.BICUBIC), float) / 255
        amp_sum += amp
    return total / amp_sum


def cloud(name, seed, flip):
    w, h = 1000, 900
    x = np.linspace(0, 1, w)[None, :]
    y = np.linspace(0, 1, h)[:, None]
    if flip:
        x = 1 - x
    body = np.clip((noise(w, h, seed) - 0.36) * 3.2, 0, 1)
    edge = np.clip(1.25 - x * 1.45 + (noise(w, h, seed + 7) - 0.5) * 0.9, 0, 1)   # thick at the outer side
    alpha = np.clip(body * edge * 1.15 + np.clip(0.35 - x, 0, 1) * 1.4, 0, 1)
    alpha *= np.clip(y * 5, 0, 1) * np.clip((1 - y) * 6, 0, 1)
    shade = 232 + noise(w, h, seed + 3) * 23
    rgba = np.dstack([shade, shade, np.minimum(shade + 4, 255), alpha * 255]).astype(np.uint8)
    Image.fromarray(rgba, 'RGBA').save(f'{OUT}/{name}.webp', quality=82, method=6)


cloud('cloud-left', 11, False)
cloud('cloud-right', 29, True)

# Core Values backdrop: three developments blended side by side
H, panel, fade = 900, 780, 180
sources = ['deans-complex', 'deans-commercial-centre', 'deans-apartments-one']
canvas = np.zeros((H, panel * 3 - fade * 2, 3))
weight = np.zeros((H, panel * 3 - fade * 2, 1))
for i, name in enumerate(sources):
    im = Image.open(f'public/img/projects/{name}.jpg').convert('RGB')
    scale = max(panel / im.width, H / im.height)
    im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    left, top = (im.width - panel) // 2, (im.height - H) // 2
    tile = np.asarray(im.crop((left, top, left + panel, top + H)), float)
    ramp = np.ones(panel)
    if i > 0:
        ramp[:fade] = np.linspace(0, 1, fade)
    if i < len(sources) - 1:
        ramp[-fade:] = np.linspace(1, 0, fade)
    x0 = i * (panel - fade)
    canvas[:, x0:x0 + panel] += tile * ramp[None, :, None]
    weight[:, x0:x0 + panel] += ramp[None, :, None]
Image.fromarray((canvas / np.maximum(weight, 1e-6)).astype(np.uint8)).save(f'{OUT}/values-backdrop.jpg', quality=84, optimize=True, progressive=True)
