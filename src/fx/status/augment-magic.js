import { fit, smooth } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { episode, invoke, pools } from "../_therion.js";
import { rim } from "../_seal.js";

export const meta = {
  ...episode(2181, null, null, "奥立克", "强化魔法", "群体", "魔攻", "enchant", "one-shot"),
  name: "强化魔法",
  desc: "三处紫白魔光同时从地面冲起，铺成一片重叠的玫紫光圈。白色晶点上浮，身体上的紫辉最后消散。",
  size: [278, 130], origin: [77, 94], duration: 47 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#5a145a", "#96218c", "#d437cd", "#f37aeb", "#ffa4fd", "#ffdeff", "#ffffff"], seed: 77 },
};

const xs = [0, 62, 128];
export const act = { targets: [{ x: 62 }, { x: 128 }], poses: invoke(4, 21) };
function layer(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7);
  const v = smooth(-1, 3, f) * (1 - smooth(9, 20, f)), k = smooth(-1, 2, f) * (1 - smooth(21, 46, f));
  pools(p, C, xs, f, o.seed, back, 39);
  for (const x of xs) {
    if (back) {
      p.glowLine(x - 16, -4, x + 16, -4, 30, C[4], v * 1.32);
      p.glow(x, -26, 49, C[2], k * 0.81);
    } else p.glowLine(x, -42, x, -9, 19, C[3], k * 0.48);
    if (f < 18) rim(p, C, x, -2, 13 + 46 * smooth(0, 14, f), 0.19, v * 0.93, back, 0, true);
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
