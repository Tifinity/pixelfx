import { frame } from "../_chapter.js";
import { episode } from "../_therion.js";
import { drain, siphonAct, mana, shell } from "./_drain.js";

export const meta = {
  ...episode(4137, null, 8644, "SP", "盗贼", "multi-hit", "吸收", "drain", "one-shot"),
  name: "吸魔匕首",
  desc: "绿焰结成红色穹顶，先后两次刺出蓝紫色光刃。金色冲击中洒出蓝紫光点，回到施术者脚下，化成蓝环并补充 SP。",
  size: [326, 160], origin: [72, 114], duration: 88 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: mana, shell, seed: 31 },
};
const hits = [19, 25];
export const act = siphonAct(hits);
export function drawBack(p, t, o) { drain(p, frame(t), o, hits, 46, true, true); }
export function draw(p, t, o) { drain(p, frame(t), o, hits, 46, true, false); }
