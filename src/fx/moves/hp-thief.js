import { frame } from "../_chapter.js";
import { episode } from "../_therion.js";
import { drain, siphonAct, health, shell } from "./_drain.js";

export const meta = {
  ...episode(null, null, 6258, "HP", "盗贼", "multi-hit", "吸收", "drain", "one-shot"),
  name: "吸血匕首",
  desc: "绿焰结成红色穹顶，先后两次刺出碧绿色光刃。金色冲击中洒出碧绿光点，回到施术者脚下，化成绿环并回复 HP。",
  size: [326, 160], origin: [72, 114], duration: 88 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: health, shell, seed: 31 },
};
const hits = [15, 24];
export const act = siphonAct(hits);
export function drawBack(p, t, o) { drain(p, frame(t), o, hits, 46, false, true); }
export function draw(p, t, o) { drain(p, frame(t), o, hits, 46, false, false); }
