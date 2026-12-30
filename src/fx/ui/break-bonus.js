import { fit, smooth, Rng, lerp } from "../../core/index.js";
import { chapter, frame, glint } from "../_chapter.js";
import { callout } from "./_lettering.js";
import { digits } from "./_readout.js";

export const meta = {
  ...chapter(8330, "ui", "exp", "reward", "bonus", "结算", "奖励", "击破要害", "胜利", "one-shot"),
  name: "击破奖励",
  desc: "结算时，经验奖励 +3 亮起，青白星点沿着击破要害字样滑行。亮线先擦过上方的字，再向两端收散。",
  size: [256, 80], origin: [128, 40], duration: 35 / 30, loop: false, bg: "dark",
  options: { palette: ["#23375b", "#385e9d", "#507fba", "#92dbea", "#b7f5ef", "#ddfbfa", "#ffffff"], seed: 30, amount: 3 },
};

export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), R = new Rng(o.seed);
  const k = smooth(0, 6, f) * (1 - smooth(27, 35, f));
  digits(p, C, -67, 3, f, "+" + o.amount, 1, 34);
  callout(p, "击破要害", 33, -7, C, k, 0, true);
  callout(p, "奖励", 15, 10, C, k, 0, true);
  const a = smooth(0, 4, f) * (1 - smooth(10, 17, f));
  const tip = lerp(-76, 89, smooth(-2, 15, f));
  p.line(tip - 52, -2, tip + 24, -2, C[5], u => Math.sin(u * Math.PI) * a);
  p.glowLine(tip - 34, -2, tip + 8, -2, 6, C[3], 0.62 * a);
  glint(p, C, tip, -2, 7, a, 2.66);
  for (let i = 0; i < 16; i++) {
    const u = (f - R.range(0, 7)) / R.range(5, 14);
    const x = -64 + i * 8 + 21 * u, y = R.range(-9, 4);
    if (u > 0 && u < 1) glint(p, C, x, y, 2 + (i % 4), Math.sin(u * Math.PI));
  }
}
