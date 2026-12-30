import { fit, star, TAU, hex, rand } from "../../core/index.js";
import { chapter, frame, track } from "../_chapter.js";

export const meta = {
  ...chapter(1301, "stun", "dizzy", "debuff", "破防", "眩晕", "星星", "loop"),
  name: "破防眩晕",
  desc: "三颗黄星沿倾斜的椭圆绕过头顶，靠近时放大，转到后方时缩小。破防中的红光随身体缓慢明灭。",
  size: [78, 92], origin: [39, 74], duration: 45 / 30, loop: true, bg: "ground", actor: 2,
  options: { palette: ["#8b4b11", "#c48719", "#ffc335", "#ffe153", "#fff999", "#ffffbe", "#ffffff"], seed: 9 },
};

const slumped = { turn: 0.94, lean: 4, crouch: 4, fx: 6, fy: -13, bx: 10, by: -18, hy: 2, ffx: 6, fbx: -7 };
const down = { ...slumped, lean: 6, hx: 1, crouch: 6, fy: -12 };
export const act = { onBody: true, follow: 0, poses: track([[0, slumped], [21, down], [45, slumped]]) };
const red = hex("#ed292b");

function orbit(p, t, o, back) {
  const C = fit(o.palette, 7), ph = frame(t) / 45, z = rand(o.seed, 3);
  if (!back) {
    const a = o.actor, k = 0.23 + 0.17 * Math.cos(ph * TAU);
    for (let j = 0; j < a.h; j++) for (let i = 0; i < a.w; i++)
      if (a.mask.data[j * a.w + i]) p.blend(a.x + i, a.y + j, red, k);
    p.glow(0, -23, 29, red, k * 0.85);
  }
  for (let i = 0; i < 3; i++) {
    const a = TAU * (ph + i / 3 + z), depth = Math.sin(a);
    if ((depth < 0) !== back) continue;
    const x = 17 * Math.cos(a) + 3, y = -43 + 4 * depth;
    const r = 5.15 + 1.26 * depth, th = -Math.PI * 0.5 + 0.18 * Math.cos(a * 2);
    p.poly(star(x, y, r, r * 0.43, 5, th), C[back ? 2 : 3]);
    p.poly(star(x, y, r * 0.71, r * 0.28, 5, th), C[back ? 5 : 6]);
    p.glow(x, y, r * 1.98, C[3], 0.6 + 0.3 * depth);
  }
}
export function drawBack(p, t, o) { orbit(p, t, o, true); }
export function draw(p, t, o) { orbit(p, t, o, false); }
