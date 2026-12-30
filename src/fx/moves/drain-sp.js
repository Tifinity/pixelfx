import { frame } from "../_chapter.js";
import { episode } from "../_therion.js";
import { drain, siphonAct, mana } from "./_drain.js";

export const meta = {
  ...episode(null, null, 8327, "SP", "达留斯", "single", "吸收", "drain", "one-shot"),
  name: "夺取SP",
  desc: "达留斯只出一刀，横向抽出一道蓝紫色光刃。金色冲击中洒出蓝紫光点，回到施术者脚下，化成蓝环并补充 SP。",
  size: [326, 160], origin: [72, 114], duration: 68 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: mana, seed: 68 },
};
const hits = [4];
export const act = siphonAct(hits);
export function drawBack(p, t, o) { drain(p, frame(t), o, hits, 26, true, true); }
export function draw(p, t, o) { drain(p, frame(t), o, hits, 26, true, false); }
