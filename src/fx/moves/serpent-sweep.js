import { READY, fit, smooth, lerp } from "../../core/index.js";
import { frame, gold, glint, hit, track, ribbon } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";
import { impact } from "./_blade.js";

export const meta = {
  ...alfyn(1049, "曼陀罗蛇", "横扫", "甩尾", "sweep", "one-shot"),
  name: "曼陀罗蛇 · 横扫",
  desc: "一条极扁的赤金弧线从身后绕出，越过目标再绕回。红光沿地面铺开，消退时留下一道弓形冲击和飞溅的火星。",
  size: [340, 164], origin: [54, 113], duration: 41 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#670f23", "#bb2820", "#ff5637", "#ff915e", "#ffbd80", "#fff0ce", "#ffffff"], seed: 7 },
};

const X = 164, HIT = 7;
const curl = { ...READY, lean: -2, crouch: 8, turn: 1.04, fx: -13, fy: -15, bx: 7, by: -21 };
const reach = { ...READY, lean: 7, crouch: 5, fx: 18, fy: -20, bx: 9, by: -26, toeB: true, ffx: 11, fbx: -9 };
export const act = {
  target: { x: X },
  poses: track([[-9, READY], [-2, curl], [0, curl], [3, { ...reach, fx: 8, fy: -24 }, "snap"],
    [HIT, reach], [18, { ...reach, crouch: 7, fy: -15 }], [31, READY]]),
  hits: [hit(HIT, 2, 1.8)],
};

function lash(p, C, f, back) {
  if (f >= 12) return;
  const head = lerp(-1.73, 1.28, 1 - (1 - Math.min(1, f / 10)) ** 1.33);
  const tail = -3.19 + 4.63 * smooth(4.5, 10, f), k = 1 - smooth(6, 12, f);
  const a = back ? tail : Math.max(0, tail), b = back ? Math.min(0, head) : head;
  if (a >= b) return;
  for (let i = 0; i < 2; i++)
    ribbon(p, C, 107, -8, 139 - i * 6, 24 - i * 2.9, a, b, i ? 0.5 : 1.24, i ? k * 0.58 : k, 0.018);
  if ((head < 0) === back) glint(p, C, 107 + Math.cos(head) * 139, -7 + Math.sin(head) * 24, 4, k, 2.15);
}

export function drawBack(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  lash(p, C, f, true);
  const k = smooth(5, 7, f) * (1 - smooth(15, 22, f));
  p.glowLine(0, -22, X + 18, -22, 89, C[1], k * 0.97);
  p.glowLine(-8, 0, X + 26, 0, 30, C[2], k * 0.42);
  for (let i = 0; i < 15; i++) {
    const x = i * 15 - 10 + 5 * Math.cos(3.11 * i), d = Math.cos(1.61 * i);
    p.glow(x, 1, 8 + 3 * d, C[3], (0.15 + 0.12 * d) * k);
  }
}
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  lash(p, C, f, false);
  const k = smooth(6, 7, f) * (1 - smooth(13, 21, f));
  p.glow(X, -21, 48, C[3], 0.94 * k);
  p.glow(0, -21, 47, C[3], 0.77 * k);
  impact(p, fit(gold, 7), X, -21, f - 19, o.seed);
}
