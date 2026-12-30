import { TAU, clamp, fit, mix, smooth } from "../../core/index.js";
import { journey, cycle } from "../_alfyn.js";
import { rows, field, sample } from "./_lib.js";

export const meta = {
  ...journey(null, null, 21504, "命之毒", "毒雾", "天狗鹫", "场景", "screen", "poison", "loop"),
  name: "命之毒",
  desc: "黄绿薄雾从四角洇开，卷动中逐渐转为青、蓝、紫、玫红和金色。中央保持透明，四秒回到起始色。",
  size: [320, 180], origin: [160, 90], duration: 4, loop: true, bg: "dark",
  options: { palette: ["#a7b313", "#6ec917", "#13cc86", "#13bdd6", "#4742df", "#ae19cc", "#dd1e70", "#d3711b"], seed: 504 },
};
export function create(o) {
  const C = fit(o.palette, 8), F = field(o.seed, 128, 128, [5, 8, 16, 32]);
  return { draw(p, t) {
    const ph = cycle(t, meta.duration), theta = TAU * ph;
    const u = (ph * 8 + 0.14) % 8, i = Math.floor(u), color = mix(C[i], C[(i + 1) % 8], u - i);
    const dx = Math.sin(theta) * 19, dy = Math.cos(theta) * 14;
    const strength = 0.89 + 0.11 * Math.cos(theta - 1.54);
    rows(p, meta, -90, 89, (y, row) => {
      const v = y / 90, v2 = v * v;
      for (let j = 0; j < 320; j++) {
        const x = (j - 159.5) / 160, r = v2 + x * x;
        if (r < 0.69) continue;
        const mist = sample(F, j * 0.76 + dx, y * 1.09 + dy);
        const air = sample(F, j * 1.43 - dy, y * 2 - dx);
        const density = clamp(0.73 * mist + 0.39 * air - 0.13);
        const k = smooth(0.72, 1.71, r + (mist - 0.43) * 0.48);
        const a = k * (0.13 + density * 0.93) * strength;
        if (a < 0.005) continue;
        row.c[j] = color; row.b[j] = 1; row.a[j] = a * 0.34;
        row.l[j] = color; row.k[j] = a * 0.38;
      }
    });
  } };
}
