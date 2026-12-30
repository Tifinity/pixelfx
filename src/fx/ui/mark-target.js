import { fit, smooth, TAU } from "../../core/index.js";
import { chapter, frame, glint } from "../_chapter.js";

export const meta = {
  ...chapter(118, "ui", "selection", "锁定", "目标", "菱形", "选择", "one-shot"),
  name: "锁定目标",
  desc: "行动栏里的菱形亮成钴蓝色，细框向外弹开，白手指在选中目标前轻移。",
  size: [132, 122], origin: [66, 98], duration: 30 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#263762", "#3252b6", "#536bfb", "#758afa", "#aabefe", "#dcecff", "#ffffff"], seed: 4 },
};

const hand = ["..ww.....", "..www....", ".wwwwwww.", "bwwwwwwww", "bwwwww...", "bwwwww...", ".bbbbb..."];
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), k = smooth(-1, 2, f) * (1 - smooth(24, 30, f));
  const pulse = (0.78 + 0.22 * Math.sin(f / 19 * TAU)) * k;
  const r = 12 + 2 * (1 - smooth(0, 6, f));
  for (let y = -15; y <= 15; y++) for (let x = -15; x <= 15; x++) {
    const d = Math.abs(x) + Math.abs(y);
    if (d > r + 1) continue;
    p.blend(x, y - 66, d > r ? C[5] : d > r - 1 ? C[2] : C[1], d > r - 1 ? k : pulse);
  }
  p.glow(0, -66, 24, C[2], 0.8 * pulse);
  const icon = ["..aaa..", ".abbba.", "abccaba", ".abbba.", "..bcb..", "...a..."];
  p.sprite(icon, { a: C[3], b: C[5], c: C[0] }, -7, -72, { scale: 2, a: k });
  glint(p, C, -10, -68, 6, pulse * (1 - smooth(2, 14, f)));
  const x = Math.round(-26 + 2 * Math.sin(f * 0.37));
  p.sprite(hand, { w: C[6], b: C[0] }, x, -27, { a: k });
}
