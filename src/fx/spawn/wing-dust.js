import { Rng, fit, smooth, clamp } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { journey } from "../_alfyn.js";
import { field, sample, rows } from "../weather/_lib.js";
import { dust, puff } from "../_plumes.js";

export const meta = {
  ...journey(null, null, 12134, "天狗鹫", "着地", "落地", "水雾", "烟尘", "landing", "one-shot"),
  name: "振翅落地",
  desc: "贴地的白尘被气流推往两边，远处的雾墙随即向上翻起。近处的碎尘先退去，两侧的雾团再缓慢散开。",
  size: [320, 182], origin: [154, 147], duration: 73 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#5e6074", "#888ca0", "#a6a9bc", "#c6c5d1", "#dfdee1", "#f2edf0", "#fff9ed"], seed: 134 },
};
export function drawBack(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t);
  const swell = smooth(-1, 10, f), lift = smooth(0, 42, f), end = smooth(27, 70, f);
  if (end >= 1) return;
  const w = 42 + 87 * swell, h = 15 + 66 * swell + 27 * lift;
  const cx = 15 + 5 * lift, cy = -14 - 18 * swell - 12 * lift;
  const F = field(o.seed, 256, 128, [9, 16, 34, 64]);
  rows(p, meta, -139, 8, (y, row) => {
    const v = (y - cy) / h, v2 = v * v;
    if (v2 > 1) return;
    const fade = smooth(-139, -102, y) * (1 - smooth(-10, 8, y)) * swell;
    const half = Math.sqrt(1 - v2) * w, ay = 1.34 * y + 0.83 * f;
    for (let j = Math.ceil(cx - half); j < cx + half; j++) {
      const u = (j - cx) / w, r = u * u + v2;
      const ax = (j - u * lift * 31) * 1.4 + o.seed;
      const n = sample(F, ax, ay) - 0.5;
      const e = sample(F, 2.3 * ax + n * 11, 2.1 * ay + n * 8) - 0.5;
      const d = 0.87 - r + n * 0.84 + e * 0.51 - end * 1.04;
      const a = clamp(d * 2) * clamp((1 - r) * 6) * fade;
      if (a < 0.01) continue;
      const shade = clamp(0.63 + 0.57 * n + 0.41 * e + 0.13 * d - 0.12 * v);
      const ix = j + meta.origin[0];
      row.c[ix] = C[Math.floor(6.98 * shade)]; row.a[ix] = a * 0.86; row.b[ix] = 1;
    }
  });
  const R = new Rng(o.seed);
  for (let j = 0; j < 18; j++) {
    const u = (f - R.range(-1, 13)) / R.range(30, 59);
    const x = R.range(-94, 106), h0 = R.range(12, 85), r = R.range(6, 19);
    if (u <= 0 || u >= 1) continue;
    const k = Math.sin(Math.PI * u);
    puff(p, x * (0.64 + 0.68 * u), -h0 * (0.43 + 0.74 * u), r * (0.93 + 0.48 * u), C[2], C[6], k * 0.19);
  }
}
export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t);
  dust(p, [C[2], C[4], C[6]], 0, f, o.seed + 2, 103, 58, 66, 1.35);
  dust(p, [C[1], C[4], C[5]], -5, f - 4, o.seed, 81, 46, 30, 0.42);
}
