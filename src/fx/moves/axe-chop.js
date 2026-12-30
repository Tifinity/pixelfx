import { chapter, frame, gold } from "../_chapter.js";
import { chop, chopFx } from "./_weapon-art.js";

export const meta = {
  ...chapter(731, "melee", "slash", "战斗", "普攻", "普通攻击", "axe", "药师", "one-shot"),
  name: "战斗 · 斧",
  desc: "斧刃划出三道短弧，远端金弧随斜切落下。命中时溅出一圈碎金。",
  size: [276, 148], origin: [40, 110], duration: 32 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 17 },
};

export const act = chop("axe");

export function draw(p, t, o) {
  chopFx(p, frame(t), o, true);
}
