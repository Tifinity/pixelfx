import { episode, invoke } from "../_therion.js";
import { frame } from "../_chapter.js";
import { benediction, spirit } from "../_divine.js";

export const meta = {
  ...episode(null, 2110, null, "divine", "buff", "奥义", "药师", "全体化", "one-shot"),
  name: "灵药公德塔的恩惠",
  desc: "青烟绕身，绿白光轮旋开，细光上升。银柱从空中垂落，铺出冰蓝色光池，碎星落尽。",
  size: [242, 210], origin: [108, 150], duration: 149 / 30, loop: false, bg: "ground", actor: 2,
  options: {
    palette: ["#28439a", "#5565c8", "#8b9cf7", "#a7bdff", "#ccdaff", "#e7eeff", "#ffffff"],
    seal: ["#298549", "#55ae50", "#88cd64", "#bef888", "#d0ffb9", "#f4ffe6", "#ffffff"],
    flame: spirit, seed: 111,
  },
};
export const act = { poses: invoke(22, 57), follow: 0 };
export function drawBack(p, t, o) { benediction(p, frame(t), o, false, true); }
export function draw(p, t, o) { benediction(p, frame(t), o, false, false); }
