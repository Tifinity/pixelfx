import { fit, smooth, lerp } from "../../core/index.js";
import { frame, glint, gold } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";
import { diamond, silver, hatchet } from "./_encounter.js";

export const meta = {
  ...alfyn(16, "开战", "先手", "行动顺序", "行动栏", "initiative", "one-shot"),
  name: "开战 · 行动顺序",
  desc: "空菱形和细线先浮现。下回合的敌我标记从右侧滑入，先手标记在左端放大，冷光沿边缘一闪。",
  size: [300, 74], origin: [150, 37], duration: 64 / 30, loop: false, bg: "dark",
  options: { palette: silver, seed: 3 },
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), G = fit(gold, 7);
  const k = smooth(0, 7, f) * (1 - smooth(56, 64, f));
  for (const y of [-1, 1]) p.line(-119, y, 131, y, C[3], k * 0.42);
  for (let i = 0; i < 3; i++) {
    const x = 39 - i * 6;
    p.polyline([[x, -7], [x - 7, 0], [x, 7]], C[4], k * (0.72 - i * 0.16));
  }
  diamond(p, C, -110, 0, 22, k * (1 - smooth(43, 51, f)));
  for (let i = 0; i < 4; i++) {
    const q = smooth(32 + i, 41 + i, f), step = smooth(45, 51, f);
    const x = i < 2 ? lerp(48 + i * 23, -77 + i * 24 - step * 33, q) : 62 + (i - 2) * 24;
    const b = (i < 2 ? q : smooth(26, 33, f)) * k, s = 11 + (i === 0 ? 8 * step : 0);
    if (b < 0.01) continue;
    diamond(p, C, x, 0, s, b);
    if (!(i % 2)) {
      hatchet(p, G, x, 0, b);
      p.glow(x, 0, 10 + 5 * step, G[3], b * 0.32);
    } else {
      p.polyline([[x - 5, -1], [x - 2, -4], [x + 3, -3], [x + 4, 1], [x, 4], [x - 4, 2]], G[2], b);
      p.glow(x, 0, 11, G[1], b * 0.55);
    }
  }
  glint(p, C, -119, -9, 7, smooth(44, 49, f) * (1 - smooth(49, 56, f)));
}
