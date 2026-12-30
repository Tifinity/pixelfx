import { fit, smooth, lerp } from "../../core/index.js";
import { chapter, frame, glint, frost } from "../_chapter.js";
import { callout } from "./_lettering.js";

export const meta = {
  ...chapter(800, "ui", "round", "turn", "行动条", "下一回合", "切换", "one-shot"),
  name: "下一回合",
  desc: "一颗青白星沿行动栏向左划过。菱形格依次就位，下一回合的字样在蓝色光带中出现后淡去。",
  size: [260, 66], origin: [130, 33], duration: 27 / 30, loop: false, bg: "dark",
  options: { palette: frost, seed: 11 },
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), k = smooth(-1, 2, f) * (1 - smooth(19, 27, f));
  const t0 = smooth(1, 18, f), x = lerp(96, -92, t0);
  p.glowLine(-83, 0, 91, 0, 21, C[2], k * 0.52);
  p.line(-106, 0, 106, 0, C[4], k * 0.46);
  for (let i = 0; i < 4; i++) {
    const u = smooth(i * 1.12, 10 + i, f), dx = -93 + 22 * i + (1 - u) * 91;
    const s = (i === 0 ? 15 : 10) * (0.75 + u * 0.25);
    const shape = [[dx - s, 0], [dx, -s], [dx + s, 0], [dx, s], [dx - s, 0]];
    p.poly(shape, C[0], k * 0.73);
    p.polyline(shape, C[4], k * 0.9);
    p.line(dx - 4, 4, dx + 4, -4, C[6], k);
    p.line(dx - 4, 0, dx, 4, C[5], k);
  }
  const word = smooth(7, 14, f) * (1 - smooth(18, 23, f));
  callout(p, "下一回合", 28, 0, C, word, 0.14, true);
  const centre = Math.min(x + 21, 106);
  p.glowLine(x, 0, centre, 0, 9, C[3], k * 0.8);
  glint(p, C, x, 0, 15, k, 1.85);
}
