import { fit, TAU } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame } from "../_chapter.js";
import { orbit, act as droop, meta as dizzy } from "./swoon.js";

export const meta = {
  ...alfyn(1248, "破防", "击破要害", "眩晕", "双星", "力竭", "break", "loop"),
  name: "破防 · 红光与双星",
  desc: "护盾归零后，星星贴着头顶回旋。红色光晕缓缓明灭，直至护盾恢复。",
  size: [110, 102], origin: [55, 78], duration: 60 / 30, loop: true, bg: "ground", actor: 2,
  options: { palette: ["#6c1329", "#a92031", "#cc2324", "#ed3637", "#fa866b", "#ffebc6", "#fffbee"], seed: 18 },
};
const stars = fit(dizzy.options.palette, 7);
export const act = { poses: droop.poses.map(([t, pose]) => [t * 2, pose]) };

export function drawBack(p, t, o) { orbit(p, stars, frame(t), o.seed, true, 1, -46); }
export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), pulse = 0.5 + 0.5 * Math.sin(f / 60 * TAU);
  p.glowLine(2, -6, 3, -31, 21, C[2], 0.12 + 0.43 * pulse);
  p.glow(0, -16, 42, C[1], pulse * 0.33);
  orbit(p, stars, f, o.seed, false, 1, -46);
}
