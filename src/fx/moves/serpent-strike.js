import { READY, fit, smooth, lerp } from "../../core/index.js";
import { frame, gold, hit, ribbon, track } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";
import { cut, impact } from "./_blade.js";

export const meta = {
  ...alfyn(610, "曼陀罗蛇", "蛇击", "普攻", "普通攻击", "战斗", "melee", "one-shot"),
  name: "曼陀罗蛇 · 普攻",
  desc: "白光掠过攻击者，三条象牙色弧线向前翻下。弧尾消失后远端才亮起斜切，弓形冲击向外抛出铜色火星。",
  size: [334, 162], origin: [58, 116], duration: 44 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 13 },
};

const X = 170, HIT = 21;
const rear = { ...READY, crouch: 4, lean: -4, fx: -10, fy: -34, bx: 7, by: -29, fbx: -8 };
const lunge = { ...READY, crouch: 6, lean: 7, fx: 19, fy: -21, bx: 11, by: -23, toeB: true, ffx: 11, fbx: -9 };
export const act = {
  target: { x: X },
  poses: track([[0, READY], [8, rear], [10, { ...rear, lean: 3, fx: 14, fy: -36 }, "snap"],
    [13, lunge, "snap"], [20, { ...lunge, fy: -16 }], [29, READY]]),
  hits: [hit(HIT, 1.65)],
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  const flare = smooth(-1, 1, f) * (1 - smooth(2, 5, f));
  p.glow(0, -21, 45, C[5], flare * 0.66);
  p.glowLine(-1, -32, 2, -7, 17, C[6], flare * 0.42);
  if (f >= 9 && f < 17) {
    const a = lerp(-2.64, 1.48, smooth(10, 17, f));
    const b = lerp(-1.04, 1.59, smooth(8.1, 14, f)), k = 1 - smooth(14, 17, f);
    for (let j = 0; j < 3; j++) {
      const r = 71 - 4.6 * j;
      ribbon(p, C, 10, -39, r, r * 0.53, a + 0.07 * j, b - 0.1 * j, j === 1 ? 1.68 : 0.76, k, 0.086);
    }
    p.glow(10 + Math.cos(b) * 64, -38 + Math.sin(b) * 34, 24, C[5], k * 0.47);
  }
  cut(p, C, X, -23, f - HIT + 0.6);
  impact(p, C, X, -23, f - HIT - 3, o.seed);
}
