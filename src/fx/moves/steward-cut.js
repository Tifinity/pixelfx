import { READY, fit, smooth } from "../../core/index.js";
import { chapter, frame, hit, track, gold } from "../_chapter.js";
import { sweep, cut, impact, scatter } from "./_blade.js";

export const meta = {
  ...chapter(485, "slash", "sword", "管家", "希斯柯特", "普通攻击", "普攻", "one-shot"),
  name: "管家普攻",
  desc: "管家身上先闪过白光，长剑在上方拉出黄白色大月牙。弧光收完后，远处落下一刀。",
  size: [326, 154], origin: [52, 112], duration: 36 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 35 },
};

const rest = { ...READY, weapon: "sword", fx: 4, fy: -20, bx: 13, by: -21, sa: -0.48, lean: 5 };
const coil = { ...rest, fx: -9, fy: -33, bx: 7, by: -23, sa: -2.64, lean: -3, crouch: 2 };
const follow = { ...rest, fx: 17, fy: -20, sa: 0.42, lean: 7, toeB: true, ffx: 9, fbx: -9 };
const X = 103;
export const act = {
  target: { x: X },
  poses: track([[-4, rest], [0, rest], [5, coil], [6, { ...rest, fx: 11, fy: -34, sa: -0.7 }, "snap"],
    [7, { ...follow, fy: -28, sa: -0.12 }, "snap"], [9, follow, "snap"], [14, follow], [21, rest]]),
  hits: [hit(13, 1.8, 1.65)],
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), [x, y] = o.contact ?? [X, -23];
  const k = (1 - smooth(0, 3, f)) * 0.85;
  p.glow(1, -23, 28, C[6], k);
  const swing = f - 6;
  if (swing >= 0) sweep(p, C, swing * (0.39 + 0.076 * swing), 1.38, 8);
  cut(p, C, x, y, f - 12);
  impact(p, C, x, y, f - 15, o.seed);
  scatter(p, C, x, y, f - 15);
}
