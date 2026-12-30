import { smooth } from "../../core/index.js";
import { chapter, frame } from "../_chapter.js";
import { fall } from "./_fall.js";

export const meta = {
  ...chapter(7573, "death", "dissolve", "defeat", "死亡", "消散", "退场", "boss", "管家", "首领", "one-shot"),
  name: "首领退场",
  desc: "身形褪成一层灰白轮廓，烟雾向上剥离。成片的浅金光点向两边散开，逐渐缩小熄灭。",
  size: [164, 122], origin: [82, 94], duration: 37 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#8b6f3b", "#b39c56", "#ffda86", "#ffe698", "#fff6c4", "#fffce3", "#ffffff"], seed: 51, smoke: ["#443948", "#8a7885", "#d0c7c1", "#fff9ef"] },
};

export const actorAlpha = t => 1 - smooth(1, 7, frame(t));

export function draw(p, t, o) {
  fall(p, frame(t), o, true);
}
