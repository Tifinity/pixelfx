import { READY, fit, smooth } from "../../core/index.js";
import { chapter, frame, hit, track, glint, ribbon } from "../_chapter.js";
import { crown, flareHit, flame } from "./_ignition.js";

export const meta = {
  ...chapter(150, "fire", "spell", "magic", "鬼火", "烈火", "盗贼", "one-shot"),
  name: "鬼火",
  desc: "一圈地火合成火种，再从两侧升起包住目标。火球亮起，向外洒出圆头火星，留下三道渐远的金弧。",
  size: [238, 144], origin: [44, 108], duration: 65 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: flame, seed: 18 },
};

const X = 107;
const ready = { ...READY, weapon: "dagger", fx: 7, fy: -20, sa: -0.3, bx: 10, by: -22 };
const summon = { ...ready, lean: -2, fx: -8, fy: -16, sa: 2.4, bx: 11, by: -33 };
const cast = { ...summon, bx: 16, by: -26, fx: -5, fy: -19, lean: 6, ffx: 9, fbx: -8, crouch: 5 };
export const act = {
  target: { x: X },
  poses: track([[-6, ready], [0, summon], [8, summon], [12, { ...summon, by: -36 }], [16, cast, "snap"], [24, cast], [36, ready]]),
  hits: [hit(23, 2.2, 1.45)],
};

export function drawBack(p, t, o) {
  const f = frame(t), F = fit(o.palette, 9), x = o.targetX ?? X;
  crown(p, F, x, f - 1, o.seed, true);
  if (f > 18 && f < 30) {
    const C = fit(o.palette, 7), k = 1 - smooth(24, 30, f);
    const r = 31 + (f - 18) * 2;
    ribbon(p, C, x, -27, r, r, -3.72, -1.95, 1.3, k);
    ribbon(p, C, x, -27, r, r, -1.86, 0.69, 1.2, k);
  }
}

export function draw(p, t, o) {
  const f = frame(t), F = fit(o.palette, 9), C = fit(o.palette, 7), x = o.targetX ?? X;
  crown(p, F, x, f - 1, o.seed, false);
  const fold = smooth(9, 16, f) * (1 - smooth(17, 23, f));
  p.glow(x, -6, 32, F[3], 1.3 * fold);
  glint(p, C, x, -7, 13, fold);
  const heat = smooth(18, 23, f) * (1 - smooth(40, 64, f));
  p.glow(x, -26, 36, F[3], heat * 0.68);
  flareHit(p, C, x, -26, f - 23, o.seed);
}
