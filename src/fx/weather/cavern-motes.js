import { fit, Rng, fract, TAU, smooth } from "../../core/index.js";
import { alfyn, cycle } from "../_alfyn.js";
import { glint } from "../_chapter.js";
import { puff } from "../_plumes.js";

export const meta = {
  ...alfyn(1, "洞窟", "场景", "浮尘", "微光", "薄雾", "motes", "ambient", "loop"),
  name: "洞窟 · 浮光",
  desc: "冷色薄雾在低处漂移，稀疏的暖色光点从水面上浮起。近处的微光较大，远处的亮点忽明忽暗。",
  size: [320, 180], origin: [160, 130], duration: 4, loop: true, bg: "dark",
  options: { palette: ["#1f343c", "#445566", "#9cb7c6", "#b0c8ca", "#f6d198", "#ffe9bc", "#fffce0"], seed: 57 },
};
export function draw(p, t, o) {
  const ph = cycle(t, meta.duration), a = ph * TAU, R = new Rng(o.seed), C = fit(o.palette, 7);
  for (let i = 0; i < 27; i++) {
    const u = fract(ph + R.next()), x = R.range(-91, 91), y = R.range(-51, 5);
    const r = R.range(13, 29) * (0.75 + 0.57 * u);
    puff(p, x + 32 * (u - 0.5), y - 9 * u, r, C[0], C[2], 0.08 * Math.sin(u * Math.PI));
  }
  p.glowLine(-86, -19, 89, -9, 63, C[2], 0.079);
  for (let i = 0; i < 30; i++) {
    const u = fract(ph * (1 + i % 2) + R.next()), z = R.next(), d = R.range(-18, 18);
    const x = R.range(-118, 118) + d * u + Math.sin(a + i) * (2 + 4 * z);
    const y = R.range(-38, 24) - u * (24 + z * 38) + 5 * Math.cos(a + i);
    const b = smooth(0, 0.22, u) * (1 - smooth(0.6, 1, u));
    const k = b * (0.43 + 0.39 * Math.cos(3 * a + i) + z * 0.18);
    p.disc(x, y, 0.6 + z * z * 1.08, C[z > 0.5 ? 4 : 5], k * 0.71);
    p.glow(x, y, 3 + 5 * z, C[4], 0.25 * k);
    if (i % 6 === 0) glint(p, C, x, y, 1.9, k);
  }
}
