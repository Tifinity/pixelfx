import { fit, smooth, clamp } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, gold, hit, echo, ribbon } from "../_chapter.js";
import { targets, invoke } from "../_therion.js";
import { rim } from "../_seal.js";
import { streak } from "./_blade.js";
import { chip, filings } from "./_lance.js";

export const meta = {
  ...journey(null, 3190, null, "枪士", "掷枪", "投枪", "落枪", "枪雨", "spear", "multi-hit", "one-shot"),
  name: "掷枪",
  desc: "五杆玫红长枪从金环中先后升空。停顿片刻，枪尖依次垂直落向不同位置，每枪触地都化为白金光柱和一片向上飞溅的火星。",
  size: [407, 193], origin: [82, 147], duration: 104 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#81204f", "#d8306a", "#fc468b", "#ff77ac", "#ffbfe0", "#fff1f8", "#ffffff"], seed: 190 },
};
const G = fit(gold, 7), xs = [102, 146, 190, 234], order = [3, 2, 0, 1, 3];
const land = i => 41 + i * 9;
export const act = {
  targets: targets(xs), poses: invoke(2, 24), follow: 0,
  hits: order.map((at, i) => ({ ...hit(land(i), 1.65, 1.3), at })),
};

function lance(p, C, x, y, dx, dy, len, k) {
  if (k <= 0 || len <= 1) return;
  // The two guards bow away from the spear except at its point.
  for (const sign of [-1, 1]) {
    const n = Math.min(38, len);
    for (let d = 1; d < n; d += 0.56) {
      const u = d / 38, edge = Math.sin(Math.PI * u), h = sign * (2 + 9.1 * Math.sin(u * 2.16));
      const px = x - d * dx - h * dy, py = y - d * dy + h * dx;
      p.blend(px, py, C[5], k * edge);
      p.blend(px - 1, py, C[3], k * edge);
    }
    const ox = x + sign * dy * 3.5, oy = y - sign * dx * 3.5;
    streak(p, C, ox, oy, dx, dy, -len, -5, 1.52, k);
  }
  streak(p, C, x, y, dx, dy, -len, 0, 5.2, k);
  p.glowLine(x - len * dx, y - len * dy, x - 6 * dx, y - 6 * dy, 13, C[2], k);
  p.glow(x - 12 * dx, y - 12 * dy, 26, C[3], k);
  p.glow(x - 23 * dx, y - 23 * dy, 12, C[5], k * 0.73);
}

function launch(p, C, x, f, j) {
  if (f < 0 || f >= 11) return;
  const u = clamp(f / 5.2), d = -4 + 130 * u;
  const k = 1 - smooth(3.7, 8, f);
  lance(p, C, x + d * 0.62, -26 - d * 0.785, 0.62, -0.785, d + 32 - 63 * smooth(4, 8, f), k);
  echo(p, G, x, -26, (f - 0.5) * 1.58, 28, j);
}
function plunge(p, C, x, a, seed) {
  if (a < -4 || a > 23) return;
  if (a < 1.5) {
    const h = 12 + 105 * smooth(-4, 0.3, a);
    lance(p, C, x, -128 + h, 0, 1, h, smooth(-4, -3, a) * (1 - smooth(0, 1.5, a)));
  }
  if (a < 0) return;
  const k = smooth(-1, 1, a) * (1 - smooth(7, 13, a)), collapse = smooth(5, 11, a);
  const w = (8 + 4 * smooth(0, 3, a)) * (1 - 0.94 * collapse);
  if (k > 0) {
    p.glowLine(x, -114, x, 0, 30, G[3], k);
    for (let i = -Math.floor(w + 4); i <= w + 4; i++) {
      const edge = Math.abs(i) / w, alpha = k * (edge < 1 ? 1 : Math.abs(i) % 2 ? 0.52 : 0.14);
      for (let y = -128; y <= 0; y++) p.blend(x + i, y, G[edge < 0.85 ? 6 : 4], alpha * smooth(-128, -110, y));
    }
    for (const b of [true, false]) rim(p, G, x, 0, 9 + smooth(-2, 9, a) * 28, 0.13, k, b, a);
    p.glow(x, -4, 31, G[3], k);
    ribbon(p, G, x - 7, -3, 44, 4, 0.28, 3.2, 1, k, 0.02);
  }
  filings(p, G, x, -4, a, seed, true);
  chip(p, G, x, -19, a, seed);
}

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  for (const [j, x] of [5, 48, -18, 35, 4].entries()) launch(p, C, x, f - 6 * j, j);
  for (const [i, at] of order.entries()) plunge(p, C, xs[at], f - land(i), o.seed + i);
}
