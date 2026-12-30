import { fit, smooth } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { alfyn, lime } from "../_alfyn.js";
import { alchemy, mixPoses, powders } from "../_alchemy.js";
import { bubbles } from "../status/venom-beads.js";
import { restore } from "../_seal.js";

export const meta = {
  ...alfyn(2034, "毒利米树之药", "调合", "恢复", "解毒", "自疗", "heal", "alchemy", "one-shot"),
  name: "毒利米树之药 · 自疗",
  desc: "拔开药瓶，彩雾在头顶铺开。脚边两股黄绿细纹一边旋转一边下沉，毒泡消失，光屑散去。",
  size: [206, 184], origin: [91, 148], duration: 57 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: lime, powder: powders, seed: 95 },
};
export const act = { poses: mixPoses };

function layer(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7);
  // Centre the cloud over the person drinking the dose. Keep the vial
  // at the hand throughout the lift.
  if (back) {
    const cloud = Object.assign(Object.create(Object.getPrototypeOf(p)), p);
    const dx = -29 * smooth(7, 15, f), dy = -14 * smooth(7, 16, f);
    cloud.tx = p.toX(dx, dy);
    cloud.ty = p.toY(dx, dy);
    alchemy(cloud, f, o, true);
  } else alchemy(p, f, o, false);
  restore(p, C, 0, f - 8, o.seed, back);
  if (!back) {
    if (f < 13) bubbles(p, C, 0, -30, f, o.seed, 1 - smooth(6, 13, f));
    const k = smooth(6, 10, f) * (1 - smooth(28, 56, f));
    p.glowLine(0, -5, 0, -36, 23, C[3], 0.53 * k);
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
