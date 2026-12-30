import { Rng, TAU, fract, fit, smooth, clamp } from "../../core/index.js";
import { alfyn, cycle } from "../_alfyn.js";
import { puff } from "../_plumes.js";
import { flow } from "../_vapour.js";

export const meta = {
  ...alfyn(0, "场景", "瀑布", "洞窟", "水雾", "waterfall", "loop"),
  name: "洞窟 · 远瀑",
  desc: "一小股灰白水流从暗处折下，落到青色水面上。水柱分出几缕细流，潭边扬起的水雾缓缓向两边漂。",
  size: [210, 154], origin: [105, 125], duration: 3, loop: true, bg: "dark",
  options: { palette: ["#213740", "#335354", "#547675", "#749a99", "#a9bfbe", "#d4e0dd", "#fff7ec"], seed: 31 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 7), R = new Rng(o.seed), ph = cycle(t, meta.duration), a = ph * TAU;
  const shift = Math.sin(a) * 1.4;
  p.glowLine(0, -85, 0, -9, 44, C[3], 0.21);
  // The far side stays diffuse behind the individual streaks.
  for (let j = 0; j < 92; j++) {
    const dy = j / 92;
    const w = 10 - 4 * Math.sin(Math.PI * dy);
    for (let x = -12; x <= 12; x++) {
      const n = flow(x * 0.18 + Math.cos(a), dy * 5 + Math.sin(a));
      p.blend(x, j - 92, C[4], clamp(w - Math.abs(x) + n * 2) * 0.47);
    }
  }
  p.glowLine(-54, 0, 64, 0, 16, C[3], 0.31);
  // A flat lip turns through a quarter of an ellipse, then the narrow
  // strands accelerate down the column under gravity.
  for (let j = 0; j < 24; j++) {
    const x = R.range(-10, 10), y = R.range(-98, -92), phase = R.next();
    const w = R.range(0.7, 1.5);
    for (let i = 0; i < 19; i++) {
      const u = i / 19;
      p.blend(x - 17 * (1 - u) ** 2, y + 10 * u * u, C[4 + j % 3], (0.22 + u * 0.36) * w);
    }
    for (let h = 0; h < 92; h++) {
      const u = h / 92, v = fract(phase + 4 * ph - 1.9 * Math.sqrt(u));
      const dx = x * (1 - 0.39 * Math.sin(Math.PI * u)) + u * (shift + Math.sin(3 * u + j) * 3);
      const dy = y + h + 9;
      if (dy > 0) break;
      const shine = 1 - smooth(0.03, 0.31, Math.abs(v - 0.5));
      const k = 0.48 - 0.24 * u + shine * 0.36;
      p.blend(dx, dy, C[shine > 0.64 ? 5 : j % 3 ? 4 : 3], k * w);
      p.blend(dx - 1, dy, C[3], k * 0.66);
    }
  }
  for (let j = 0; j < 87; j++) {
    const u = fract(ph * (j % 2 + 1) + R.next()), d = R.range(-84, 84), z = R.range(-4, 12);
    const x = d + Math.sin(a + j) * 2, l = R.range(1, 13) * Math.sin(Math.PI * u);
    const k = clamp(1 - Math.abs(d / 90)) * Math.sin(Math.PI * u);
    for (let i = 0; i < l; i++) p.blend(x + i, z, C[j % 4 + 2], k * 0.71);
  }
  for (let j = 0; j < 36; j++) {
    const u = fract(ph * (1 + j % 2) + R.next()), d = R.range(-48, 48), r = R.range(5, 17);
    const x = d * (0.28 + 0.9 * u), y = -u * R.range(9, 31) + Math.sin(a + j) * 2;
    puff(p, x, y, r * (0.5 + u), C[2], C[5], Math.sin(Math.PI * u) * 0.16);
  }
  for (let j = 0; j < 57; j++) {
    const u = fract(5 * ph + R.next()), d = R.range(-31, 31);
    const x = d * (u + 0.3), y = -4 * u * (1 - u) * R.range(4, 16);
    p.blend(x, y, C[5], Math.sin(Math.PI * u) * 0.73);
  }
}

// The same water and spray at the open cliff, in three overlapping curtains.
export const overlook = {
  meta: { ...meta, name: "断崖 · 暮光瀑布", size: [312, 186], origin: [156, 145],
    desc: "三片宽窄不同的水帘沿断崖落下，阳光映着瀑口的水波，水雾在下方翻起。",
    options: { palette: ["#252c51", "#394465", "#59658b", "#81849b", "#bac2db", "#e7dfde", "#fff6ea"], seed: 76 } },
  draw(p, t, o) {
    const C = fit(o.palette, 7), R = new Rng(o.seed), phase = cycle(t, meta.duration), a = phase * TAU;
    const sun = fit(["#ed865b", "#ffc17a", "#fff7c9"], 3);
    for (let j = 0; j < 20; j++) {
      const u = fract(phase * 2 + j / 20), x = 45 + 3.9 * Math.sin(a + j * 77);
      const y = -101 - 30 * u, w = 1 + (2.3 + 4.6 * R.next()) * Math.sin(Math.PI * u), k = Math.sin(Math.PI * u);
      p.glow(x, y, 14, sun[0], k * 0.18);
      for (let i = -w; i < w; i++) p.blend(x + i, y, sun[j % 2 + 1], k * 0.92);
    }
    p.glow(45, -108, 35, sun[1], 0.53);
    p.glowLine(45, -122, 45, -101, 7, sun[1], 0.94);
    for (const [n, [x, y, w]] of [[-89,-81,18], [-41,-92,24], [39,-96,51]].entries()) {
      for (let i = -w; i <= w; i++) {
        const z = R.range(0, 1), edge = smooth(0, 5, w + 1 - Math.abs(i));
        const top = y + 2 * flow(i * 0.11 + n, Math.cos(a));
        for (let j = 0; j < -top; j++) {
          const u = j / -top, q = 6 * phase - Math.sqrt(u) * 2.4;
          const v = flow(i * 0.23 + n * 4, Math.sin(TAU * q) * 0.74) + 0.35 * Math.sin(TAU * (z + q));
          const k = edge * (0.48 + 0.26 * v + 0.24 * (1 - u));
          const dx = x + i + u * 1.53 * Math.sin(a + n * 2.1 + 3 * u);
          p.blend(dx, top + j, C[j < 2 ? 6 : j < 8 ? 5 : v > 0.1 ? 4 : 3], k * 0.92);
          p.blend(dx + 1, top + j, C[4], edge * (0.47 - 0.19 * u));
        }
      }
      p.glowLine(x - w, y + 1, x + w, y + 1, 11, C[5], 0.47);
    }
    for (let i = 0; i < 95; i++) {
      const u = fract(R.next() + (1 + i % 2) * phase);
      const x = R.range(-112, 99) + 18 * u, y = 2 - R.range(13, 41) * u;
      const r = R.range(5, 14) * (0.6 + u);
      puff(p, x, y, r, C[2], C[5], Math.sin(Math.PI * u) * 0.37);
    }
  },
};
