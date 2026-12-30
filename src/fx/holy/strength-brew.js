import { fit, smooth } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame } from "../_chapter.js";
import { highMix } from "../_alchemy.js";
import { offset } from "../_therion.js";
import { rim, ward } from "../_seal.js";
import { pair, medicine, recipe } from "./_concoction.js";

export const meta = {
  ...journey(3044, null, null, "凡妮莎", "调合", "增强药", "药师", "强化", "buff", "alchemy", "one-shot"),
  name: "增强药",
  desc: "五色烟团向上鼓起，两圈橙红药纹在脚下连成一片。外环迅速向外掠开，内环原地旋转，金色小星向上飘散。",
  size: [309, 192], origin: [110, 152], duration: 57 / 30, loop: false, bg: "ground", actor: 2,
  options: recipe("BP"),
};
export const act = medicine(pair);

function layer(p, t, o, back) {
  const f = frame(t), a = f - 12, C = fit(o.palette, 7);
  highMix(p, f, o, back);
  if (a < 0) return;
  for (const [j, x] of pair.entries()) {
    const q = offset(p, x);
    ward(q, C, a, o.seed + j, back, 96);
    const k = smooth(0, 3, a) * (1 - smooth(13, 24, a));
    rim(q, C, 0, -1, 37 + 2 * Math.sin(a * 0.4), 0.17, k, back, a * 0.34);
    if (back) q.glowLine(-27, -2, 27, -2, 16, C[2], k * 0.62);
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
