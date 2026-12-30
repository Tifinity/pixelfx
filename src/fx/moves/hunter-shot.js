import { episode } from "../_therion.js";
import { frame } from "../_chapter.js";
import { shafts, arrows, volley } from "./_archery.js";

export const meta = {
  ...episode(6920, null, null, "bow", "ranged", "普攻", "弓箭", "one-shot"),
  name: "战斗 · 弓",
  desc: "拉满弓弦，亮金箭水平飞出，弓前荡起两圈细光。箭尖触敌时炸开金扇和断环。",
  size: [284, 147], origin: [36, 105], duration: 24 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: shafts, seed: 108 },
};
const xs = [142], shots = [[0, 3, 0, -26]];
export const act = volley(xs, shots);
export function draw(p, t, o) {
  arrows(p, frame(t), o, xs, shots);
}
