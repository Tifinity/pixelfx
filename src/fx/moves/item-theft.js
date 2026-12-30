import { fit, smooth } from "../../core/index.js";
import { frame, hit } from "../_chapter.js";
import { episode } from "../_therion.js";
import { sweepAct, drawSweep } from "./_sweep.js";

export const meta = {
  ...episode(null, null, 5875, "偷窃", "道具被偷走了", "达留斯", "sweep", "夺取道具", "one-shot"),
  name: "道具被偷走了",
  desc: "紫色细弧从达留斯身后扫到队尾，紫光染亮两名队员。短暂停顿后同时结算，两团白金碎片向侧面飞散。",
  size: [320, 152], origin: [54, 111], duration: 41 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#3a193e", "#af2ed3", "#e44efe", "#f788ff", "#ffd1ff", "#fff2ff", "#ffffff"], seed: 5 },
};

const swing = sweepAct(false);
export const act = {
  ...swing, poses: swing.poses.map(([t, pose, ease]) => [t > 0.2 ? t + 7 / 30 : t, pose, ease]),
  hits: [hit(16, 2.34, 1.9)],
};

export function drawBack(p, t, o) {
  const f = frame(t), k = smooth(5, 9, f) * (1 - smooth(13, 22, f));
  if (k > 0) p.glowLine(6, -20, 201, -17, 59, fit(o.palette, 7)[1], k * 0.61);
}
export function draw(p, t, o) {
  const f = frame(t);
  drawSweep(p, f < 6 ? f * 0.65 : f < 16 ? 3.9 + (f - 6) * 0.4 : f - 8.1, o, false);
}
