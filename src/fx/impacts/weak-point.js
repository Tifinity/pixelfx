import { fit, smooth } from "../../core/index.js";
import { chapter, frame, glint, frost } from "../_chapter.js";
import { digits } from "../ui/_readout.js";
import { callout } from "../ui/_lettering.js";

export const meta = {
  ...chapter(947, "ui", "damage", "weak", "weakness", "弱点", "伤害", "红字", "飘字", "one-shot"),
  name: "弱点",
  desc: "一抹细红光擦出「弱点」，左缘闪过白星，红色伤害数字错拍弹起，下方的弱点标记同步点亮。",
  size: [162, 110], origin: [79, 85], duration: 34 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#80213a", "#bf293b", "#ec3b3f", "#ff6071", "#ffabab", "#ffe4d9", "#fffaf7"], seed: 16, amount: 41 },
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), F = fit(frost, 7);
  const k = smooth(-0.8, 3, f) * (1 - smooth(13, 26, f));
  const y = -39 - 4 * smooth(0, 5, f);
  p.glowLine(-28, y + 4, 9, y + 4, 10, C[2], 0.54 * k);
  callout(p, "弱点", -11, y, C, k, 1 - smooth(2, 6, f));
  glint(p, C, -28, y - 1, 9, k * (1 - smooth(3, 13, f)));
  const hit = smooth(-1, 3, f) * (1 - smooth(6, 17, f));
  if (hit > 0.01) {
    const shield = [[-6, 5], [0, 3], [6, 5], [5, 11], [0, 16], [-5, 11], [-6, 5]];
    p.poly(shield, F[0], hit);
    p.polyline(shield, F[5], hit);
    glint(p, F, 0, 9, 8, hit, 1.52);
  }
  digits(p, C, 11, -8, f - 1, Math.round(o.amount), 2);
}
