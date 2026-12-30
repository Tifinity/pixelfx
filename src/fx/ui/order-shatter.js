import { fit, smooth, TAU, Rng } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame, glint, frost, gold } from "../_chapter.js";
import { diamond, hatchet, silver } from "./_encounter.js";

export const meta = {
  ...alfyn(1195, "破防", "击破要害", "行动取消", "行动栏", "break", "order", "one-shot"),
  name: "击破 · 行动取消",
  desc: "敌方在两回合中的标记同时亮白，碎成冰蓝小片后脱离行动栏。剩下的行动标记保持原色。",
  size: [272, 90], origin: [136, 42], duration: 34 / 30, loop: false, bg: "dark",
  options: { palette: frost, seed: 54 },
};
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), R = new Rng(o.seed), S = fit(silver, 7), G = fit(gold, 7);
  const k = 1 - smooth(27, 34, f);
  p.line(-110, 0, 115, 0, S[3], k * 0.7);
  for (const [x, size] of [[-107, 19], [94, 13]]) {
    diamond(p, S, x, 0, size, k);
    hatchet(p, G, x, 0, k);
  }
  for (let j = 0; j < 3; j++) p.polyline([[37 + j * 5, -8], [30 + j * 5, 0], [37 + j * 5, 8]], S[3], k);
  for (const x of [-69, 65]) {
    const flash = smooth(0, 2, f) * (1 - smooth(2, 7, f));
    diamond(p, C, x, 0, 13, 1 - smooth(2, 8, f));
    p.glow(x, 0, 20, C[4], 1.2 * flash);
    glint(p, C, x, 12, 8, flash);
    for (let i = 0; i < 15; i++) {
      const u = smooth(2, R.range(17, 23), f), a = (i + R.next()) * TAU / 15;
      const rad = R.range(4, 11), d = rad * (0.52 + 1.18 * u * u);
      const px = x + Math.cos(a) * d, py = Math.sin(a) * d + 11 * u * u;
      const angle = a + 1.8 * u, s = (1 - u * 0.49) * R.range(2.8, 6.1), dx = s * Math.cos(angle), dy = s * Math.sin(angle);
      const alpha = smooth(0, 2, f) * (1 - smooth(0.75, 1, u));
      p.poly([[px + dx, py + dy], [px - dx + dy, py - dy - dx], [px - dy, py + dx]], C[3 + i % 3], alpha);
      p.line(px - dy, py + dx, px + dx, py + dy, C[6], alpha);
    }
  }
}
