import { fit, smooth } from "../../core/index.js";
import { chapter, frame } from "../_chapter.js";
import { alchemy, mixPoses, powders } from "../_alchemy.js";
import { restore } from "../_seal.js";

export const meta = {
  ...chapter(2489, "alchemy", "heal", "hp", "恢复", "调合", "药师", "朱树", "one-shot"),
  name: "毒利朱树之药",
  desc: "药瓶冒出五色烟雾。青绿色药光在同伴脚下旋开，细碎的光屑从光圈中升起。",
  size: [262, 162], origin: [62, 125], duration: 55 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#125039", "#378843", "#6cde48", "#a4fc53", "#cfff87", "#ecffce", "#ffffff"], seed: 20, powder: powders },
};

const X = 123;
export const act = { target: { x: X }, poses: mixPoses };

function drawLayer(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  alchemy(p, f, o, back);
  restore(p, C, x, f - 8, o.seed, back);
  if (back) {
    const k = smooth(7, 10, f) * (1 - smooth(24, 54, f));
    p.glow(x, -28, 48, C[2], k * 0.92);
    p.glowLine(x - 24, -1, x + 24, -1, 12, C[3], 0.55 * k);
  }
}

export function drawBack(p, t, o) { drawLayer(p, t, o, true); }
export function draw(p, t, o) { drawLayer(p, t, o, false); }
