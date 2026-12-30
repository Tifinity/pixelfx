import { episode } from "../_therion.js";
import { all, brew, medicine, recipe } from "./_concoction.js";

export const meta = {
  ...episode(945, 865, null, "药师", "调合", "BP", "恢复", "石榴喷雾", "alchemy", "one-shot"),
  name: "石榴之烟",
  desc: "拔开小瓶，五色药雾升起。四道朱红光筒同步展开，随后脚下荡开第二轮淡绿波纹。",
  size: [376, 179], origin: [95, 143], duration: 74 / 30, loop: false, bg: "ground", actor: 2,
  options: recipe("BP"),
};
export const act = medicine(all);
export function drawBack(p, t, o) { brew(p, t, o, all, true); }
export function draw(p, t, o) { brew(p, t, o, all, false); }
