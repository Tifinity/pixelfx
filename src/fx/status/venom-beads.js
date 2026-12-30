import { READY, fit, fract, Rng, smooth, TAU } from "../../core/index.js";
import { chapter, frame, track } from "../_chapter.js";

export const meta = {
  ...chapter(676, "poison", "status", "中毒", "毒泡", "持续", "loop"),
  name: "中毒",
  desc: "深浅不同的绿色毒泡从肩边鼓起，往头顶飘散。几颗较大的气泡爆开后落下小液滴。",
  size: [70, 96], origin: [35, 80], duration: 48 / 30, loop: true, bg: "ground", actor: 2,
  options: { palette: ["#10291d", "#196317", "#309629", "#65bc24", "#afd552", "#ddfc8f", "#faffdc"], seed: 28 },
};

const stoop = { ...READY, lean: 4, crouch: 4, fx: 7, fy: -17, bx: -4, by: -16 };
export const act = { poses: track([[0, stoop], [23, { ...stoop, crouch: 6, lean: 5, hy: 1 }], [48, stoop]]) };

export function bubbles(p, C, x, y, f, seed, alpha) {
  const R = new Rng(seed);
  for (let i = 0; i < 11; i++) {
    const u = fract(f / 48 + (i + R.next()) / 11);
    const angle = R.range(0, TAU), d = R.range(-9, 10), h = R.range(21, 37);
    const k = smooth(0, 0.14, u) * (1 - smooth(0.81, 1, u)) * alpha;
    const r = R.range(1.25, i % 3 ? 3.5 : 4.6) * Math.sin(Math.PI * u) ** 0.42;
    const px = x + d + Math.cos(u * TAU + angle) * 3, py = y - h * u;
    if (u < 0.83) {
      p.disc(px, py, r, (v, a) => C[v > 0.78 ? 1 : a < -0.75 ? 3 : 2], k);
      if (r > 1.6) p.blend(px - r * 0.38, py - r * 0.44, C[5], 0.89 * k);
      p.glow(px, py, r * 2.65, C[2], 0.31 * k);
    } else {
      p.blend(px - u * 3, py - 1, C[3], k);
      p.blend(px + u * 2, py + 2, C[4], k);
    }
  }
}

export function draw(p, t, o) {
  bubbles(p, fit(o.palette, 7), 1, -29, frame(t), o.seed, 1);
}
