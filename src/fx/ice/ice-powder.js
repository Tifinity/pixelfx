import { fit, smooth, Rng } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, hit, gold, echo } from "../_chapter.js";
import { alchemy, mixPoses, powders } from "../_alchemy.js";
import { chip } from "../moves/_lance.js";
import { floorLight, glass, spire, splinters, mist } from "./_glacier.js";

export const meta = {
  ...journey(null, null, 16025, "冰粉", "冰粉×3", "三段", "调合", "冰属性", "ice", "multi-hit", "one-shot"),
  name: "冰粉×3",
  desc: "药瓶绽开彩雾，三轮薄冰扇形刺出，每轮间隔八帧。交叠的冰刃短暂停留，末击的金光散开后，整簇崩成细碎的冰屑。",
  size: [351, 191], origin: [63, 145], duration: 75 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: glass, seed: 25, powder: powders },
};
const X = 158, G = fit(gold, 7), beats = [18, 26, 34];
export const act = { poses: mixPoses, target: { x: X }, hits: beats.map((n, i) => hit(n, 1.5 + 0.31 * i, 1.5)) };

function layer(p, t, o, back) {
  const C = fit(o.palette, 7), f = frame(t), x = o.targetX ?? X;
  alchemy(p, f, o, back);
  if (back) floorLight(p, C, x, 74, smooth(8, 16, f) * 0.8 * (1 - smooth(41, 60, f)));
  for (const [i, n] of beats.entries()) {
    const R = new Rng(o.seed + i);
    for (let j = 0; j < 7; j++) {
      const side = (j - 3) / 3, h = R.range(41, 72) * (1.1 - 0.36 * Math.abs(side));
      const tilt = side * R.range(24, 49), w = R.range(6, 13);
      const start = n - R.range(0.4, 2.9), end = 42 + R.range(0, 4);
      if ((j % 2 === 0) !== back) continue;
      const dx = side * 22 + 9 * (i - 1);
      spire(p, C, x + dx, back ? -1 : 3, h, tilt, w, f - start, end - start, o.seed + j);
    }
    if (!back) {
      const y = -31 - i * 9;
      chip(p, G, x, y, f - n, o.seed + i);
      echo(p, G, x, y, (f - n - 3) * 0.77, 51 + i * 7, i);
    }
  }
  if (!back) {
    mist(p, C, x, f - 40, o.seed, 0.72);
    splinters(p, C, x, f - 42, o.seed, false);
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
