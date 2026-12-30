import { chapter, frame, gold } from "../_chapter.js";
import { chop, chopFx } from "./_weapon-art.js";

export const meta = {
  ...chapter(942, "melee", "slash", "战斗", "普攻", "普通攻击", "sword", "盗贼", "剑击", "one-shot"),
  name: "战斗 · 剑",
  desc: "挥剑时三条白线向下合拢。剑光斜贯目标，卷出扇形火花和三段金色残环。",
  size: [276, 148], origin: [40, 110], duration: 32 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 4 },
};

export const act = chop("sword");

export function draw(p, t, o) {
  chopFx(p, frame(t), o, false);
}
