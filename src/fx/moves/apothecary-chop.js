import { fit, smooth } from "../../core/index.js";
import { frame, gold, echo, ribbon } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";
import { sweep, cut, impact } from "./_blade.js";
import { chop, reach } from "./_weapon-art.js";

export const meta = {
  ...alfyn(111, "斧", "普攻", "战斗", "普通攻击", "axe", "slash", "one-shot"),
  name: "亚芬 · 斧击",
  desc: "斧口的三道白弧掠到脚边。金色切线在远处撑出第一圈月牙，短暂停顿后，扇形火星穿过第二圈残弧。",
  size: [280, 168], origin: [42, 113], duration: 34 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 38 },
};

export const act = chop("axe");

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), age = f - act.hits[0].t * 30;
  const [x, y] = o.contact ?? [reach, -28];
  sweep(p, C, f, 1.04, 2);
  cut(p, C, x, y, age + 1);
  if (age < 0) return;
  if (age < 6) {
    const r = 49 + 19 * smooth(0, 6, age), k = 1 - smooth(0.6, 6, age);
    ribbon(p, C, x, y, r, r, 2.68, 4.72, 1.29, k);
    ribbon(p, C, x, y, r - 5, r - 5, 3.13, 4.56, 0.65, k);
    ribbon(p, C, x, y, r, r, -1.13, 0.8, 1.31, k);
  }
  const k = 1 - smooth(6, 13, age);
  p.glow(x, y, 63, C[2], 0.87 * k);
  p.glowLine(x - 50, -1, x + 42, -1, 30, C[3], 0.52 * k);
  impact(p, C, x, y - 6, age - 0.7, o.seed);
  echo(p, C, x, y - 12, age - 10.5, 64, 0.5);
}
