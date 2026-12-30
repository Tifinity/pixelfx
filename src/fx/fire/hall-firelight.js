import { fit, smooth, TAU, fract } from "../../core/index.js";
import { episode } from "../_therion.js";
import { noiseFor, hotFirst, flameTongue } from "./_lib.js";

export const meta = {
  ...episode(null, null, 0, "烛火", "火盆", "灯光", "火焰", "fire", "ambient", "loop"),
  name: "礼堂 · 灯火",
  desc: "廊柱下橘红的小火苗和战场石台上发白的火盆。火焰时高时低，地面暖光和周围的光晕随之明灭。",
  size: [128, 108], origin: [64, 62], duration: 3, loop: true, bg: "ground",
  options: { palette: ["#66203a", "#ba202a", "#e24b21", "#e76023", "#ff8630", "#ffaf51", "#ffcd8d", "#ffedc5", "#fffdee"],
    seed: 42, brazier: 0 },
};
export const variants = [
  { label: "廊灯", options: { brazier: 0 } },
  { label: "火盆", options: { brazier: 1 }, sourceFrames: { therion4: 5071 } },
];

const loop = noiseFor(meta.duration);
const rim = [[1, 1, 6], [0.87, 0.97, 4], [0.68, 0.86, 2], [0.45, 0.62, 0]];
const white = [[1, 1, 4], [0.85, 0.93, 2], [0.68, 0.77, 1], [0.52, 0.71, 0]];

export function draw(p, t, o) {
  const C = fit(o.palette, 9), F = hotFirst(C), large = o.brazier > 0;
  const N = (rate, seed, z) => loop(t, rate, seed + o.seed, z);
  const flicker = 1 + N(10, 2) * 0.16 + N(4, 12) * 0.21;
  const w = large ? 10 : 5, h = large ? 24 : 17, n = large ? 5 : 1;
  const glow = (large ? 0.87 : 0.65) * flicker;
  p.glowLine(-w * 1.9, 1, w * 1.9, 1, 9, C[3], 0.59 * glow);
  p.glow(0, -8, large ? 44 : 32, C[3], glow * 0.99);
  for (let i = 0; i < n; i++) {
    const s = large ? (i - 2) / 2 : 0, a = i * 27;
    const x = w * s * 0.82, height = h * (0.92 - 0.4 * Math.abs(s) + 0.22 * N(7, a + 4) + N(12, a + 2) * 0.15);
    const sway = 3.4 * N(6, a + 1) + N(11, a);
    flameTongue(p, x, 0, height, large ? 5.2 : 4.6, sway, N, a + 130, F, large ? white : rim, 0.5, 1.47);
  }
  p.glow(0, -6, 14, C[large ? 7 : 4], glow);
  if (!large) return;
  for (let i = 0; i < 4; i++) {
    const u = fract(t / meta.duration * 4 + 0.31 * i);
    const x = (i - 1.5) * 4.7 + Math.sin(TAU * u + i) * 2, y = -11 - u * 27;
    const k = smooth(0, 0.28, u) * (1 - smooth(0.36, 1, u));
    p.disc(x, y, 1.18 * (1 - u), C[5], k);
    p.glow(x, y, 4 - 2 * u, C[3], k);
  }
}
