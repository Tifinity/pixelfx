import { smooth } from "../../core/index.js";
import { chapter, frame } from "../_chapter.js";
import { fall } from "./_fall.js";

export const meta = {
  ...chapter(2877, "death", "dissolve", "defeat", "死亡", "消散", "退场", "guard", "卫兵", "士兵", "one-shot"),
  name: "士兵退场",
  desc: "士兵的身影沉进一团深蓝烟雾，零星的金色微光从烟里飘起，最后一点点熄灭。",
  size: [124, 104], origin: [62, 81], duration: 37 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#483b0f", "#bc8218", "#f5b42f", "#ffd646", "#ffe17c", "#fff7ac", "#ffffdb"], seed: 7, smoke: ["#0d0c2c", "#181648", "#2a277e", "#4247a7"] },
};

export const actorAlpha = t => 1 - smooth(1, 5, frame(t));

export function draw(p, t, o) {
  fall(p, frame(t), o, false);
}
