import { episode } from "../_therion.js";
import { all, pair, brew, medicine, recipe } from "./_concoction.js";

export const meta = {
  ...episode(null, null, 7421, "药师", "调合", "HP", "恢复", "神秘之烟", "葡萄喷雾", "alchemy", "one-shot"),
  name: "神秘喷雾",
  desc: "调合时五色药雾升起，两名同伴身上同时涌出黄绿色药光，落到脚下化成光环。",
  size: [240, 179], origin: [94, 143], duration: 56 / 30, loop: false, bg: "ground", actor: 2,
  options: recipe("HP"),
};
export const act = medicine(pair);
export function drawBack(p, t, o) { brew(p, t, o, pair, true); }
export function draw(p, t, o) { brew(p, t, o, pair, false); }

// Same green tincture, with four recipients in P16 and P18.
export const party = {
  meta: { ...meta, size: [376, 179], origin: [95, 143],
    desc: "五色药雾在头顶散开，四道碧绿的光筒同时旋落，在同伴脚下荡成涟漪。" },
  act: medicine(all),
  drawBack(p, t, o) { brew(p, t, o, all, true); },
  draw(p, t, o) { brew(p, t, o, all, false); },
};
