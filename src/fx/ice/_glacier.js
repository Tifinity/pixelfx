import { Rng, smooth, TAU, clamp } from "../../core/index.js";
import { glint } from "../_chapter.js";
import { puff } from "../_plumes.js";
import { glassPoly } from "./_lib.js";

export const glass = ["#383f86", "#5d70bd", "#859ade", "#a4bdf8", "#ccddff", "#e6f3ff", "#ffffff"];

// A nearly transparent heart, one frosted plane and a narrow secondary
// bevel. The cap is oblique, so adjacent columns do not read as triangles.
export function spire(p, C, x, y, h, lean, w, a, life, seed) {
  if (a <= 0 || a >= life) return;
  const rise = 1 - (1 - clamp(a / 6)) ** 3, k = 1 - smooth(life - 2, life, a);
  const high = h * rise, slope = lean / h, R = new Rng(seed);
  const shoulder = R.range(0.52, 0.78), ridge = R.range(-0.45, 0.14);
  const gleam = 0.81 - 0.79 * smooth(1.1, 5.6, a);
  const base = (0.62 + 0.38 * rise) * w, top = x + rise * lean;
  for (let j = 0; j < high; j++) {
    const u = j / high, d = clamp((u - shoulder) / (1 - shoulder));
    const cx = x + slope * j, width = base * (1 - u * 0.25);
    const l = width * (1 - d), r = width * (1 - clamp(d * 1.37 - 0.37));
    const line = ridge * l, edge = 0.52 * r;
    for (let s = -Math.floor(l); s <= r; s++) {
      const v = (s + l) / (r + l), py = y - j;
      const rim = s < 1 - l || s >= r - 0.9 || Math.abs(s - line) < 0.5;
      const cross = Math.abs(j - 1.16 * s - h * 0.29) < 0.62 || Math.abs(s - 0.39 * j + w * 0.38) < 0.47;
      const ref = Math.sin(0.83 * s + 0.09 * j + seed) * 0.063;
      const side = s < line ? 3 : s < edge ? 2 : 4;
      const cap = d - 0.43 * (v - 0.3);
      const tint = Math.sin(0.54 * s + seed + 0.36 * j) + Math.cos(0.82 * j + s * 0.31);
      const color = rim || (cross && v < 0.77) || cap > 0.81 ? 6 : cap > 0.24 ? 4 : side;
      const alpha = (color === 6 ? 0.89 : 0.62 + ref + d * 0.16 + tint * 0.044) * k;
      p.blend(cx + s, py, C[gleam > 0.73 && w > 14 ? 6 : color], alpha);
      if (!rim && R.next() > 0.925) p.blend(cx + s, py, C[5], R.next() * 0.32 * k);
    }
  }
  glint(p, C, top, y - high, 4 + gleam * 7, k * (0.33 + 0.66 * gleam));
  p.glowLine(x, y, top, y - high, w * 1.38, C[4], (gleam * 0.61 + 0.092) * k * (w < 14 ? 0.31 : 1));
}

export function floorLight(p, C, x, r, k) {
  if (k <= 0) return;
  for (let i = -Math.ceil(r); i <= r; i++) {
    const b = Math.max(0, 1 - (i / r) ** 2);
    for (let j = -10; j <= 10; j++) {
      const a = Math.max(0, b - (j / 10) ** 2);
      if (a > 0) p.blend(x + i, j, C[5], k * a * a);
    }
  }
  p.glowLine(x - r * 0.61, 0, x + r * 0.61, 0, 19, C[3], k * 0.78);
}

export function splinters(p, C, x, a, seed, big) {
  if (a < 0 || a > 34) return;
  const R = new Rng(seed);
  for (let j = 0; j < (big ? 27 : 44); j++) {
    const u = (a - R.range(0, 4)) / R.range(14, big ? 30 : 22);
    const radius = R.range(2, big ? 8.1 : 5), angle = R.range(0, TAU), speed = R.range(-8, 8);
    const length = R.range(23, big ? 101 : 83), height = R.range(28, big ? 113 : 87);
    const h0 = R.range(5, big ? 79 : 39);
    if (u < 0 || u >= 1) continue;
    const t = 1 - (1 - u) ** 2, k = 1 - smooth(0.48, 1, u);
    const px = x + Math.cos(angle) * (8 + length * t);
    const py = Math.min(3, -h0 * (1 - u) - height * t + (height * 0.72 + 7) * u * u);
    const th = angle + speed * u, dx = Math.cos(th), dy = Math.sin(th);
    const w = radius * (0.49 + 0.26 * Math.cos(th * 3)), h = radius * (0.65 + 0.6 * k);
    const pts = [[0, -1.3], [0.95, -0.3], [0.7, 0.61], [-0.2, 1], [-1, 0.33], [-0.84, -0.37]]
      .map(([s, d]) => [px + s * dx * w - d * dy * h, py + s * dy * w + d * dx * h]);
    glassPoly(p, pts, C[3], k * 0.84);
    glassPoly(p, [pts[0], pts[1], pts[3]], C[5], k * 0.94);
    for (let m = 0; m < 6; m++) {
      const [x0, y0] = pts[m], [x1, y1] = pts[(m + 1) % 6];
      p.line(x0, y0, x1, y1, C[m < 2 ? 6 : 4], k);
    }
    p.glow(px, py, radius * 1.86, C[3], 0.54 * k);
  }
}

export function mist(p, C, x, f, seed, size) {
  if (f < 0 || f >= 28) return;
  const R = new Rng(seed);
  for (let i = 0; i < 37; i++) {
    const u = (f - R.range(0, 5)) / R.range(8, 23), dx = R.range(-61, 61);
    const y = R.range(10, 92), r = R.range(7, 25), k = Math.sin(Math.PI * u);
    if (u <= 0 || u >= 1) continue;
    const px = x + dx * size * (0.45 + u * 0.86), py = -y * size * (0.49 + 0.49 * u);
    puff(p, px, py, r * size * (0.67 + 0.6 * u), C[2], C[5], k * 0.44);
  }
}
