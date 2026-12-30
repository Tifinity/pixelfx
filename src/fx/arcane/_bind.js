import { fit, smooth } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { descent } from "./shackle-foe.js";

export const red = ["#82223d", "#ca3249", "#f05066", "#ff7e87", "#ff999e", "#ffd0d2", "#fff8f8"];

// The same descending rings accompany reduced attack, a speed penalty
// and the two targets in Night Crow. Only the entrance and tint differ.
export function drop(p, t, o, back, time, xs) {
  const C = fit(o.fall ?? o.palette, 7), f = frame(t) - time;
  for (const [j, x] of (o.contacts ?? xs).entries()) {
    const a = f - j * 1.15;
    descent(p, C, x, a + 22, o.seed + j, back);
    if (back && a >= 0 && a < 39) {
      const k = smooth(0, 16, a) * (1 - smooth(23, 39, a));
      p.glowLine(x - 23, -1, x + 23, -1, 10, C[2], k * 0.41);
    }
  }
}
