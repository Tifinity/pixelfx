import { episode } from "../_therion.js";
import { self, brew, medicine, recipe } from "./_concoction.js";

export const meta = {
  ...episode(null, null, 14171, "药师", "调合", "SP", "恢复", "李子", "alchemy", "one-shot"),
  name: "李子的秘药",
  desc: "调合后蓝色光丝绕身而落，头顶的彩烟消散，脚下再荡开一大一小两圈银蓝水纹。",
  size: [196, 179], origin: [98, 143], duration: 74 / 30, loop: false, bg: "ground", actor: 2,
  options: recipe("SP"),
};
export const act = medicine(self);
export function drawBack(p, t, o) { brew(p, t, o, self, true); }
export function draw(p, t, o) { brew(p, t, o, self, false); }
