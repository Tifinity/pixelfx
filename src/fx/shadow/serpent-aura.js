import { READY, fit, TAU, fract, Rng } from "../../core/index.js";
import { alfyn, cycle } from "../_alfyn.js";
import { plume } from "../_vapour.js";
import { puff } from "../_plumes.js";
import { track, frame } from "../_chapter.js";

export const meta = {
  ...alfyn(2825, "曼陀罗蛇", "扭动", "蓄力", "紫雾", "紫焰", "focus", "loop"),
  name: "曼陀罗蛇 · 蓄力紫雾",
  desc: "深紫色烟流从身后卷起，亮紫色涡流向外剥离。脚边的薄雾从前景掠过，持续到勒紧发动。",
  size: [192, 146], origin: [96, 123], duration: 72 / 30, loop: true, bg: "ground", actor: 2,
  options: { palette: ["#251444", "#461761", "#7d288c", "#af3bc9", "#df66ed", "#fa9cee", "#ffffff"], seed: 43 },
};
const watch = { ...READY, lean: 4, crouch: 3, fx: 9, fy: -24, bx: 12, by: -19 };
const coil = { ...watch, crouch: 6, lean: 6, hx: 1, fy: -17 };
export const act = { poses: track([[0, watch], [22, coil], [36, watch], [57, coil], [72, watch]]) };

export function aura(p, C, f, seed, back, k) {
  const ph = cycle(f, 72);
  if (k <= 0) return;
  if (back) {
    const up = Math.sin(2 * TAU * ph);
    plume(p, C, ph, seed, 89, 102 + 13 * up, k);
    p.glow(6, -22, 54, C[2], k * (0.41 + 0.15 * up));
    return;
  }
  const R = new Rng(seed);
  for (let j = 0; j < 22; j++) {
    const v = fract(3 * ph + R.next()), x = R.range(-43, 43), r = R.range(4, 10);
    const b = Math.sin(Math.PI * v) * k;
    const dx = x + x * v * 0.37 + Math.sin(j + v * 7) * 3;
    puff(p, dx, -r * 0.43 - v * v * 12, r, C[1], C[3], b * 0.36);
  }
}
export function drawBack(p, t, o) { aura(p, fit(o.palette, 7), frame(t), o.seed, true, 1); }
export function draw(p, t, o) { aura(p, fit(o.palette, 7), frame(t), o.seed, false, 1); }
