import { Rng, fit, TAU, smooth } from "../../core/index.js";
import { journey, lime } from "../_alfyn.js";
import { frame } from "../_chapter.js";
import { mixPoses, powders, highMix } from "../_alchemy.js";
import { gas } from "../_vapour.js";
import { bubbles } from "../status/venom-beads.js";
import { streak } from "../moves/_blade.js";

export const meta = {
  ...journey(1367, null, null, "凡妮莎", "调合", "猛毒药", "中毒", "毒雾", "poison", "alchemy", "one-shot"),
  name: "猛毒药",
  desc: "药瓶上方腾起彩烟，绿色毒液在远处炸成放射状的尖刺。烟雾翻滚着退到两侧，几颗毒泡从中升起。",
  size: [313, 192], origin: [58, 152], duration: 67 / 30, loop: false, bg: "ground", actor: 2,
  options: { powder: powders, palette: lime, seed: 367 },
};
const X = 164;
export const act = { poses: mixPoses, target: { x: X } };
export function drawBack(p, t, o) {
  const f = frame(t);
  highMix(p, f, o, true);
}
export function draw(p, t, o) {
  const f = frame(t), a = f - 14, x = o.targetX ?? X;
  highMix(p, f, o, false);
  if (a < 0) return;
  const R = new Rng(o.seed), C = fit(o.palette, 7);
  if (a < 9) for (let i = 0; i < 83; i++) {
    const angle = R.range(-Math.PI, 0.04 * TAU), d = R.range(18, 56), h = R.range(0.55, 3.65);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const u = (a - R.range(-0.51, 1.1)) / R.range(4.6, 8.6);
    if (u <= 0 || u >= 1) continue;
    const r = d * (1 - (1 - u) ** 4), k = 1 - smooth(0.53, 1, u);
    streak(p, C, x, -12, dx, dy, r * (0.36 + 0.62 * u), r, h, k);
    p.disc(x + dx * r, -12 + dy * r, 1.41 * k, C[3], k);
  }
  const swell = smooth(0, 6, a), split = smooth(9, 20, a);
  for (const side of [-1, 1]) {
    const px = x + side * (9 + split * 21);
    gas(p, C, px, -14 - split * 8, 26 * swell, 32 * swell, a, o.seed + side,
      1 - smooth(10, 24, a), 1 - split);
  }
  if (a >= 12) bubbles(p, C, x, -30, a, o.seed, smooth(12, 19, a) * (1 - smooth(39, 52, a)));
}
