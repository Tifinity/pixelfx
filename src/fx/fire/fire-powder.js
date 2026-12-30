import { fit, smooth } from "../../core/index.js";
import { chapter, frame, hit } from "../_chapter.js";
import { alchemy, mixPoses, powders } from "../_alchemy.js";
import { rim } from "../_seal.js";
import { bubbles } from "../status/venom-beads.js";
import { flame, flareHit } from "./_ignition.js";

export const meta = {
  ...chapter(3346, "alchemy", "fire", "spell", "调合", "火粉", "火粉×2", "双段", "中毒", "one-shot"),
  name: "火粉×2",
  desc: "开瓶调出五色烟云，火粉在同一目标上前后炸开两次。两股火星分头飞散，绿毒泡从余焰里浮起。",
  size: [286, 166], origin: [59, 126], duration: 65 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: flame, seed: 63, powder: powders, venom: ["#10291d", "#196317", "#309629", "#65bc24", "#afd552", "#ddfc8f", "#faffdc"] },
};

// The two distinct shield ticks in both casts are nine frames apart.
const X = 131, FIRST = 18, SECOND = 27;
export const act = {
  target: { x: X }, poses: mixPoses,
  hits: [hit(FIRST, 1.6, 1.32), hit(SECOND, 2.2, 1.72)],
};

export function drawBack(p, t, o) {
  const f = frame(t);
  alchemy(p, f, o, true);
  ignition(p, fit(o.palette, 7), o.targetX ?? X, f, true);
}

// The powder first catches at ground level. Both flares come out of the
// same ring, which recedes as the second one climbs towards the chest.
function ignition(p, C, x, f, back) {
  if (f < 12 || f >= 31) return;
  const rise = smooth(12, 18, f), k = rise * (1 - smooth(23, 31, f));
  const r = 7 + 23 * rise + (f - 17) * 0.45;
  rim(p, C, x, -1, r, 0.24, k, back, f * 0.56);
  rim(p, C, x, -3, r * 0.84, 0.24, k * 0.69, back, -f * 0.31);
  if (back) p.glowLine(x - 14, -6, x + 14, -6, 17, C[3], k * 0.84);
}

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  alchemy(p, f, o, false);
  ignition(p, C, x, f, false);
  for (const [i, start] of [FIRST, SECOND].entries()) {
    const age = f - start, y = i ? -30 : -18;
    const flash = smooth(-7, -1, age) * (1 - smooth(1, 9, age));
    p.glow(x, y, 45, C[2], flash * 0.9);
    p.glow(x, y, 18, C[4], flash * 0.92);
    flareHit(p, C, x + (i ? 4 : -5), y, age, o.seed + i * 3, i ? 1 : 0.83);
  }
  if (f > 33) bubbles(p, fit(o.venom, 7), x + 1, -44, f, o.seed, smooth(33, 39, f) * (1 - smooth(52, 60, f)));
}
