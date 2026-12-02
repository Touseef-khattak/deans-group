/* Turns the logo and the building images into particle targets. Everything runs in the
   browser from the same files the site already ships — no pre-processing step. */

export type Cutout = { canvas: HTMLCanvasElement; w: number; h: number; data: Uint8ClampedArray };

const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const img = new Image();
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error(`Could not load ${src}`));
  img.src = src;
});

function draw(img: HTMLImageElement, maxW: number) {
  const w = Math.min(maxW, img.naturalWidth), h = Math.round(w * img.naturalHeight / img.naturalWidth);
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, w, h);
  return { canvas, ctx, w, h, pixels: ctx.getImageData(0, 0, w, h) };
}

export async function loadLogo(src: string): Promise<Cutout> {
  const { canvas, w, h, pixels } = draw(await load(src), 900);
  return { canvas, w, h, data: pixels.data };
}

/* Removes the sky so a building stands on its own against the dark page: flood fill from the
   top edge through bright, smooth, non-warm pixels, then feather the bottom and side edges.
   'frame' is for photos with no clean skyline (aerials, courtyards): no sky cut, soft edges all round. */
export async function loadBuilding(src: string, mode: 'cut' | 'frame' = 'cut'): Promise<Cutout> {
  const { canvas, ctx, w, h, pixels } = draw(await load(src), 1200);
  const d = pixels.data;
  const sky = new Uint8Array(w * h);
  const skyLike = (i: number) => {
    const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
    return 0.3 * r + 0.59 * g + 0.11 * b > 165 && b >= r - 3 && g >= r - 6;
  };
  const near = (a: number, b: number) =>
    Math.abs(d[a * 4] - d[b * 4]) + Math.abs(d[a * 4 + 1] - d[b * 4 + 1]) + Math.abs(d[a * 4 + 2] - d[b * 4 + 2]) < 16;
  const stack: number[] = [];
  const seed = (i: number) => { if (!sky[i] && skyLike(i)) { sky[i] = 1; stack.push(i); } };
  if (mode === 'cut') {
    for (let x = 0; x < w; x++) seed(x);
    for (let y = 0; y < h * 0.45; y++) { seed(y * w); seed(y * w + w - 1); }
  }
  while (stack.length) {
    const i = stack.pop()!, x = i % w;
    for (const n of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
      if (n >= 0 && n < w * h && !sky[n] && skyLike(n) && near(i, n)) { sky[n] = 1; stack.push(n); }
    }
  }
  const ramp = (v: number) => Math.min(1, Math.max(0, v));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    // average the mask over 3x3 for a soft edge
    let s = 0, c = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx >= 0 && xx < w && yy >= 0 && yy < h) { s += sky[yy * w + xx]; c++; }
    }
    const edge = mode === 'cut'
      ? ramp((h - y) / (h * 0.22)) * ramp(Math.min(x, w - 1 - x) / (w * 0.07)) * ramp(y / (h * 0.04))
      : ramp((h - y) / (h * 0.24)) * ramp(Math.min(x, w - 1 - x) / (w * 0.18)) * ramp(y / (h * 0.16));
    d[i * 4 + 3] = Math.round(255 * (1 - s / c) * edge);
  }
  ctx.putImageData(pixels, 0, 0);
  return { canvas, w, h, data: d };
}

/* `count` points spread evenly over the opaque pixels, as world positions (centred, `width` units wide)
   with their colours. Sorted left-to-right so one shape flows into the next instead of crossing over. */
export function samplePoints(src: Cutout, count: number, width: number, depth: number) {
  const { w, h, data } = src;
  const opaque: number[] = [];
  for (let i = 0; i < w * h; i++) if (data[i * 4 + 3] > 40) opaque.push(i);
  const scale = width / w;
  const step = opaque.length / count;
  const pts = Array.from({ length: count }, (_, k) => {
    const i = opaque[Math.min(opaque.length - 1, Math.floor((k + Math.random()) * step))];
    const x = (i % w) + Math.random(), y = Math.floor(i / w) + Math.random();
    const r = data[i * 4] / 255, g = data[i * 4 + 1] / 255, b = data[i * 4 + 2] / 255;
    const lum = 0.3 * r + 0.59 * g + 0.11 * b;
    return {
      x: (x - w / 2) * scale, y: (h / 2 - y) * scale, z: (lum - 0.5) * depth,
      r, g, b, a: data[i * 4 + 3] / 255, key: x / w + Math.random() * 0.12,
    };
  }).sort((p, q) => p.key - q.key);

  const position = new Float32Array(count * 3), color = new Float32Array(count * 4);
  pts.forEach((p, k) => {
    position.set([p.x, p.y, p.z], k * 3);
    color.set([p.r, p.g, p.b, p.a], k * 4);
  });
  // world-space gap between neighbouring points, used to size them so the surface reads as solid
  const spacing = Math.sqrt((opaque.length * scale * scale) / count);
  return { position, color, spacing, height: h * scale };
}

/* The night map: a dim land mass, a gold coastline-and-border stroke and a glow at each city. */
export function drawMap(path: string, view: { w: number; h: number }, cities: readonly { x: number; y: number }[]): Cutout {
  const k = 2, canvas = document.createElement('canvas');
  canvas.width = view.w * k; canvas.height = view.h * k;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.scale(k, k);
  const land = new Path2D(path);
  ctx.fillStyle = 'rgba(46,160,112,0.3)'; ctx.fill(land);
  ctx.strokeStyle = 'rgba(217,190,132,1)'; ctx.lineWidth = 2.6; ctx.stroke(land);
  for (const c of cities) {
    const glow = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 13);
    glow.addColorStop(0, 'rgba(255,240,200,1)'); glow.addColorStop(1, 'rgba(255,210,120,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(c.x, c.y, 13, 0, Math.PI * 2); ctx.fill();
  }
  return { canvas, w: canvas.width, h: canvas.height, data: ctx.getImageData(0, 0, canvas.width, canvas.height).data };
}
