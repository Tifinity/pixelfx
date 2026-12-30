import { fit, TAU, star, rand } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame, track } from "../_chapter.js";

export const meta = {
  ...alfyn(3218, "昏迷", "眩晕", "星星", "勒紧", "stun", "loop"),
  name: "昏迷 · 双星",
  desc: "两颗暖白色五角星相对绕行，一前一后掠过额头。远处的星星缩小，身体低头轻晃。",
  size: [98, 86], origin: [49, 69], duration: 30 / 30, loop: true, bg: "ground", actor: 2,
  options: { palette: ["#a4641d", "#dd8a27", "#f6bf48", "#ffdc6f", "#fff4a1", "#ffffc9", "#ffffff"], seed: 6 },
};
const stoop = { turn: 1, lean: 4, crouch: 4, fx: 4, fy: -12, bx: 11, by: -16, hy: 2, ffx: 6, fbx: -7 };
export const act = { poses: track([[0, stoop], [15, { ...stoop, lean: 6, crouch: 6, hy: 3 }], [30, stoop]]) };

export function orbit(p, C, f, seed, back, k = 1, y = -36) {
  const a = TAU * (f / 30 + rand(seed, 3)), d = Math.sin(a);
  const depth = back ? -Math.abs(d) : Math.abs(d);
  const x = 4 + Math.cos(a) * ((d < 0) === back ? 22 : -22);
  const h = y + 2.35 * depth, r = 5.1 + 1.23 * depth, theta = -1.57 + 0.23 * Math.cos(2 * a);
  p.poly(star(x, h, r, r * 0.46, 5, theta), C[back ? 3 : 4], k);
  p.poly(star(x, h, r * 0.78, r * 0.31, 5, theta), C[back ? 5 : 6], k);
  p.glow(x, h, 2.16 * r, C[4], k * 0.59);
}
export function drawBack(p, t, o) { orbit(p, fit(o.palette, 7), frame(t), o.seed, true); }
export function draw(p, t, o) { orbit(p, fit(o.palette, 7), frame(t), o.seed, false); }
