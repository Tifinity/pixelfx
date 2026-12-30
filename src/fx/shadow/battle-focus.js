import { READY, fit, smooth } from "../../core/index.js";
import { chapter, frame, track } from "../_chapter.js";
import { pressure, violet } from "./_pressure.js";

export const meta = {
  ...chapter(5194, "charge", "aura", "focus", "紫焰", "蓄力", "集中注意力", "管家", "loop"),
  name: "集中注意力",
  desc: "暗紫色烟团从脚下向上翻卷。外缘紫焰周期性抬升，粉白色火团一前一后绕过双脚，持续到一闪出手。",
  size: [150, 139], origin: [75, 108], duration: 72 / 30, loop: true, bg: "ground", actor: 2,
  options: { palette: violet, seed: 29 },
};

const watch = { ...READY, weapon: "dagger", sa: -0.54, lean: 4, crouch: 4, fx: 6, fy: -20, bx: 13, by: -22 };
const coil = { ...watch, fy: -22, crouch: 6, lean: 6, hx: 1 };
export const act = { poses: track([[0, watch], [12, coil], [31, watch], [54, coil], [72, watch]]) };

function aura(p, t, o, back) {
  const f = frame(t), rise = smooth(0, 16, f) * (1 - smooth(17, 41, f));
  const hold = smooth(0, 7, f) * (1 - smooth(52, 72, f));
  pressure(p, fit(o.palette, 7), f, o.seed, back, 0.68 + 0.32 * hold, 0.84 + rise * 1.05);
}
export function drawBack(p, t, o) { aura(p, t, o, true); }
export function draw(p, t, o) { aura(p, t, o, false); }
