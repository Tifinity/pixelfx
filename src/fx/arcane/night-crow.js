import { episode, invoke, targets } from "../_therion.js";
import { red, drop } from "./_bind.js";

export const meta = {
  ...episode(null, null, 11751, "达留斯", "夜鸦", "weakness", "降攻", "敌全体", "one-shot"),
  name: "夜鸦",
  desc: "两组细红环悬在队员上空，竖线和光环一层层落下。接近地面时两片红色光幕相叠，从脚边淡去。",
  size: [276, 134], origin: [39, 98], duration: 43 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: red, seed: 69 },
};
const xs = [97, 165];
export const act = { targets: targets(xs), poses: invoke(2, 13) };
export function drawBack(p, t, o) { drop(p, t, o, true, 0, xs); }
export function draw(p, t, o) { drop(p, t, o, false, 0, xs); }
