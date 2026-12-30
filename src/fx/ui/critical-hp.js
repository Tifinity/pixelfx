import { fit, smooth, hex } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame, gold } from "../_chapter.js";
import { callout } from "./_lettering.js";
import { readable, silver } from "./_encounter.js";

export const meta = {
  ...alfyn(1770, "濒危", "HP", "低血量", "血条", "低生命", "SP", "one-shot"),
  name: "低血量警示",
  desc: "生命值从 118 降到 99。血条右段转红并缓缓闪动，细小的绿色余量与下方 SP 条始终清楚可见。",
  size: [190, 112], origin: [95, 58], duration: 58 / 30, loop: false, bg: "dark",
  options: { palette: ["#28071c", "#500d19", "#891f22", "#c2352a", "#ff7959", "#ffc196", "#fffefe"], seed: 65 },
};
const green = hex("#9ac88d");
export function draw(painter, t, o) {
  const p = readable(painter), f = frame(t), C = fit(o.palette, 7), S = fit(silver, 7), G = fit(gold, 7);
  const k = 1 - smooth(51, 57, f), hurt = f >= 2, w = hurt ? 28 : 33;
  const danger = smooth(2, 6, f) * (0.42 + 0.21 * Math.sin((f - 4) * 0.23));
  callout(p, "亚芬", -47, -34, S, k, 0, true);
  for (let i = 0; i < 5; i++) {
    const x = -55 + 11 * i;
    p.disc(x, -19, 2.5, i < 4 ? G[4] : S[2], k);
    if (i < 4) p.glow(x, -19, 7, G[2], 0.41 * k);
  }
  for (const [y, label, value, len, c] of [[-10, "HP", hurt ? "99/427" : "118/427", w, green], [16, "SP", "38/54", 85, S[4]]]) {
    p.text(label, -62, y, S[4], { font: "big", scale: 2, a: k });
    p.text(value, 59, y, S[6], { font: "big", align: "right", scale: 2, a: k });
    p.rect(-58, y + 16, 121, 4, S[0], k);
    p.rect(-58, y + 16, len, 4, c, k);
    if (y === -10 && hurt) {
      p.rect(-58 + w, 6, 121 - w, 3, C[1], k);
      p.glowLine(-58 + w, 7, 62, 7, 8, C[2], danger * k);
    }
  }
}
