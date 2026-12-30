import { episode } from "../_therion.js";
import { single, brew, medicine, recipe } from "./_concoction.js";

export const meta = {
  ...episode(null, null, 8915, "药师", "调合", "BP", "恢复", "单体", "alchemy", "one-shot"),
  name: "石榴的秘药",
  desc: "彩烟在药师头顶绽开。单个同伴脚下橙色药光翻卷，随后荡开浅绿色涟漪。",
  size: [301, 179], origin: [95, 143], duration: 74 / 30, loop: false, bg: "ground", actor: 2,
  options: recipe("BP"),
};
export const act = medicine(single);
export function drawBack(p, t, o) { brew(p, t, o, single, true); }
export function draw(p, t, o) { brew(p, t, o, single, false); }
