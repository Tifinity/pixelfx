import { fit, smooth, lerp } from "../../core/index.js";
import { frame, hit, ribbon, glint } from "../_chapter.js";
import { episode } from "../_therion.js";
import { charge } from "./last-stand.js";
import { meta as axe, act as swing, drawBack as earth, eruption } from "./last-stand-cleave.js";

export const meta = {
  ...episode(null, 3430, 9387, "大切断", "药师", "axe", "单体", "斧", "one-shot"),
  name: "大切断",
  desc: "绿焰转红，停顿后赤光扫过对手。粗短的多股斧弧只出现在目标脚边，一记重劈掀起碎石和火雨，金环随后张开。",
  size: [412, 243], origin: [94, 181], duration: 77 / 30, loop: false, bg: "ground", actor: 2,
  options: { ...axe.options, seed: 274 },
};

const LAND = 34;
const delay = f => 13 * smooth(5, 14, f);
export const act = {
  target: swing.target,
  poses: swing.poses.map(([t, pose, curve]) => [t + delay(t * 30) / 30, pose, curve]),
  hits: [{ ...hit(LAND, 4, 3), shake: 0.27 }],
};

// The high arc of Last Stand never appears over the caster. Only the far
// quarter of the axe fan breaks through, just before the floor explodes.
function chop(p, C, f) {
  if (f < 28 || f >= 36) return;
  const k = smooth(27, 29, f) * (1 - smooth(33, 36, f)), end = smooth(28, 34, f);
  for (let i = 0; i < 10; i++) {
    const r = 52 + 3.8 * i;
    const w = [0.8, 1.4, 3.8, 1.6, 3.3, 3.2, 1.4, 1.8, 0.96, 0.66][i];
    const start = lerp(-1.91, -1.08, end) + 0.08 * Math.cos(i * 31);
    ribbon(p, C, 69, 1, r, r * 0.93, start, 0.073, w, k);
  }
  glint(p, C, 139, -6, 12, k);
}
function layer(p, f, o, back) {
  const C = fit(o.palette, 7), g = f - LAND;
  if (back) {
    if (g >= -1) earth(p, (g + 21) / 30, o);
    const k = smooth(17, 21, f) * (1 - smooth(27, 34, f));
    if (k > 0) {
      const S = fit(o.shell, 7);
      p.glowLine(25, -26, 175, -26, 62, S[1], k * 0.68);
      p.glow(143, -21, 57, S[4], k * 0.74);
    }
    return;
  }
  charge(p, f, fit(o.shell, 7), o.seed);
  chop(p, C, f);
  eruption(p, C, fit(o.stone, 5), g, o);
}

export function drawBack(p, t, o) { layer(p, frame(t), o, true); }
export function draw(p, t, o) { layer(p, frame(t), o, false); }

// The last blow in P24 stretches the spray, without another hit.
const extra = 30;
function slow(f) {
  if (f <= LAND + 1) return f;
  if (f >= LAND + 10 + extra) return f - extra;
  return LAND + 1 + 9 * ((f - LAND - 1) / (9 + extra)) ** 0.36;
}
export const finisher = {
  meta: { ...meta, duration: meta.duration + extra / 30, sourceFrames: { therion3: 4391 } },
  act: { ...act, poses: act.poses.map(([t, pose, curve]) => [t > LAND / 30 + 0.01 ? t + extra / 30 : t, pose, curve]) },
  drawBack(p, t, o) { layer(p, slow(frame(t)), o, true); },
  draw(p, t, o) { layer(p, slow(frame(t)), o, false); },
};
export const variants = [
  { label: "常规" }, { label: "终结一击", exportName: "finisher", sourceFrames: { therion3: 4391 } },
];
