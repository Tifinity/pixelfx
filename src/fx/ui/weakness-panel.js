import { fit, smooth } from "../../core/index.js";
import { frame, glint, frost } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";
import { callout } from "./_lettering.js";
import { hatchet, readable, silver } from "./_encounter.js";

export const meta = {
  ...alfyn(17, "弱点", "弱点揭示", "弱点发现", "破盾", "护盾", "斧", "weakness", "one-shot"),
  name: "弱点栏 · 斧",
  desc: "五个未知弱点与四层护盾浮现。首次命中后盾值降为三，第二格迸出蓝光，问号翻成斧头标记。",
  size: [192, 88], origin: [96, 46], duration: 67 / 30, loop: false, bg: "dark",
  options: { palette: frost, seed: 4 },
};

export function draw(painter, t, o) {
  const p = readable(painter), f = frame(t), C = fit(o.palette, 7), S = fit(silver, 7);
  const hold = 1 - smooth(58, 67, f), k = smooth(-1, 6, f) * hold;
  const shield = smooth(18, 28, f) * hold, age = f - 36;
  const spark = smooth(-1, 4, age) * (1 - smooth(6, 17, age));
  callout(p, "弱点", -22, -11, S, k, 0, true);
  if (shield > 0) {
    const x = -58, y = 1 - 4 * (1 - smooth(18, 29, f)), outline = [[x - 13, y - 10], [x, y - 15], [x + 13, y - 10],
      [x + 10, y + 3], [x + 5, y + 12], [x, y + 17], [x - 5, y + 12], [x - 10, y + 3], [x - 13, y - 10]];
    p.poly(outline, C[0], shield);
    p.polyline(outline, C[4], shield);
    p.text(age < 0 ? "4" : "3", x, y - 7, C[6], { font: "big", scale: 2, align: "center", a: shield });
    p.glow(x, y, 24, C[2], (0.31 + 0.32 * spark) * shield);
  }
  const slot = o.slot ?? 1;
  for (let i = 0; i < 5; i++) {
    const x = -29 + 21 * i, b = smooth(i * 0.43, 5 + i * 0.43, f) * hold;
    p.rect(x - 9, 0, 18, 18, S[0], b);
    p.polyline([[x - 9, 0], [x + 8, 0], [x + 8, 17], [x - 9, 17], [x - 9, 0]], S[3], b * 0.75);
    if (i === slot && age > 5) hatchet(p, S, x, 9, b);
    else p.text("?", x, 4, S[5], { font: "big", align: "center", a: b });
  }
  const light = -29 + slot * 21;
  p.glow(light, 9, 25, C[2], spark);
  p.glow(light, 9, 12, C[5], 1.25 * spark);
  glint(p, C, light, 9, 14, spark, 1.8);
}
