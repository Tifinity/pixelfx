import { fit } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, gold, hit } from "../_chapter.js";
import { invoke } from "../_therion.js";
import { chip } from "../moves/_lance.js";
import { air, leaf, sun, well, helix } from "./_gale.js";

export const meta = {
  ...journey(null, null, 13617, "天狗鹫", "风斩", "狂风斩", "风刃", "wind", "multi-hit", "one-shot"),
  name: "风斩",
  desc: "翠色光池中迸出细小菱光，琥珀、浅绿、冰蓝与淡金色的宽风刃先后交叉，三次切过同一目标，末端收成一道细线。",
  size: [326, 194], origin: [46, 151], duration: 69 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: leaf, seed: 617 },
};
const X = 164, G = fit(gold, 7), cuts = [10, 18, 26], storm = [7, 17, 27, 37];
const slash = beats => ({
  target: { x: X }, poses: invoke(3, 16), hits: beats.map(n => hit(n, 1.38, 1.31)),
});
export const act = slash(cuts);

function layer(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X, tight = !!o.tight;
  well(p, C, x, f, tight ? 69 : 50, o.seed, back, tight ? 54 : 61);
  if (tight) {
    for (let i = 0; i < 7; i++) {
      helix(p, i % 2 ? C : air, x, (f - i * 5) / 48, i * 2.18, back, true);
    }
  } else {
    for (const [i, B] of [G, C, air, sun].entries()) {
      helix(p, B, x, (f - 6 - i * 6) / 42, i * 2.47, back, false);
    }
  }
  if (!back) for (const [i, n] of (tight ? storm : cuts).entries()) {
    chip(p, G, x, -21 - i * 1.5, f - n, o.seed + i);
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }

export const raging = {
  meta: { ...meta, name: "狂风斩", duration: 81 / 30, sourceFrames: { alfyn4: 14260 },
    desc: "风刃收紧成束，青绿与冰白的旋涡交替盘升。四记冲击沿风柱接连卷起，顶端的风丝最后散开。",
    options: { ...meta.options, tight: true } },
  act: slash(storm), draw, drawBack,
};
export const variants = [{ label: "风斩" }, { label: "狂风斩", exportName: "raging" }];
