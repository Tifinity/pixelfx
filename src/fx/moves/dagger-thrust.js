import { READY, fit, smooth, lerp, clamp } from "../../core/index.js";
import { chapter, frame, hit, track, glint, ribbon, gold } from "../_chapter.js";
import { streak, impact } from "./_blade.js";

export const meta = {
  ...chapter(655, "dagger", "stab", "thief", "普攻", "短剑", "匕首", "战斗", "普通攻击", "one-shot"),
  name: "短剑突刺",
  desc: "腕边白弧压成一道梭形金光，转瞬刺穿目标。狭长的横线收尽后，火花沿刺击方向迸散。",
  size: [280, 146], origin: [42, 108], duration: 28 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 14 },
};

const X = 129;
const ready = { ...READY, weapon: "dagger", lean: 3, sa: -0.38, fx: 9, fy: -23, bx: -7, by: -19, ffx: 8, fbx: -8 };
const prep = { ...ready, lean: -2, fx: -7, fy: -25, sa: -2.91, bx: 12, by: -24, crouch: 5 };
const drive = { ...ready, fx: 18, fy: -23, sa: 0, lean: 8, crouch: 5, x: 4, bx: -5, ffx: 11, fbx: -11, toeB: true };
export const act = {
  target: { x: X },
  poses: track([[-7, ready], [-2, prep, "in"], [0, { ...ready, sa: -0.72, fy: -28 }, "snap"],
    [2, drive, "snap"], [7, drive], [10, { ...drive, sa: 0.22, fx: 14 }], [16, ready]]),
  hits: [hit(5, 1.6, 1.8)],
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), [x, y] = o.contact ?? [X, -23];
  if (f < 2.6) {
    const k = 1 - smooth(1, 2.6, f);
    ribbon(p, C, 12, -23, 21, 7, -3.1 + f, 0.1 + f * 0.56, 1.35, k, -0.1);
    ribbon(p, C, 12, -23, 19, 5, -2.7 + f, 0.12 + f * 0.55, 0.68, k);
    glint(p, C, 25, -24, 6, k);
  }
  if (f >= 1.5 && f < 11) {
    const k = 1 - smooth(5.5, 11, f), u = clamp((f - 1.55) / 2.65);
    const tip = lerp(35, x + 29, u), root = 21 + (x - 21) * smooth(4.5, 11, f);
    const w = (2.1 + 4.1 * (1 - smooth(2, 4.6, f))) * k;
    const len = Math.hypot(tip - root, y + 23) || 1;
    streak(p, C, root, -23, (tip - root) / len, (y + 23) / len, 0, len, w, k);
    p.glowLine(root + 7, -23, tip - 4, y, 9 + w, C[2], 0.82 * k);
    p.glow(tip - 18, y, 23 + w * 3, C[4], k * 0.92);
    if (f > 3) p.glow(x, y, 51, C[2], k * 0.67);
  }
  impact(p, C, x, y, f - 5, o.seed);
}
