import { fit, smooth, mix } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { journey } from "../_alfyn.js";
import { rows } from "../weather/_lib.js";

export const meta = {
  ...journey(null, null, 5016, "回忆", "白光", "白场", "转场", "flash", "transition", "one-shot"),
  name: "回忆 · 白场",
  desc: "冷白光缓缓铺满画面，停留片刻，再较快地褪去。可将场景切换放在全白的停顿中。",
  size: [320, 180], origin: [160, 90], duration: 120 / 30, loop: false, bg: "ground",
  options: { palette: ["#edeaf5", "#f9f9fc", "#fbfbfc"] },
};
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 3);
  const a = smooth(0, 63, f) * (1 - smooth(79, 120, f));
  if (a < 0.004) return;
  const shade = a < 0.7 ? mix(C[0], C[1], a / 0.7) : mix(C[1], C[2], (a - 0.7) / 0.3);
  rows(p, meta, -90, 89, (y, row) => {
    row.c.fill(shade); row.b.fill(1); row.a.fill(a);
  });
}
