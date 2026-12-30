import { READY, fit } from "../../core/index.js";
import { chapter, frame, track } from "../_chapter.js";
import { ward } from "../_seal.js";

export const meta = {
  ...chapter(844, "shield", "guard", "armor", "defense", "提升防御", "增益", "one-shot"),
  name: "提升防御",
  desc: "银蓝内环以脚底为圆心转动，外圈贴地荡开。一簇白色菱片沿腿侧上浮，碎光最后熄灭。",
  size: [180, 102], origin: [90, 75], duration: 45 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#365196", "#6e93d2", "#88bdfd", "#adeaff", "#def5ff", "#e7f9ff", "#ffffff"], seed: 31 },
};

const guard = { ...READY, weapon: "sword", fx: 7, fy: -22, sa: -0.16, offWeapon: "shield", bx: 13, by: -21, sb: 0 };
const brace = { ...guard, fx: 3, fy: -18, sa: -1.31, bx: 14, by: -23, crouch: 6, lean: 5, ffx: 9, fbx: -9 };
export const act = { poses: track([[-4, guard], [2, brace], [16, brace], [27, guard]]) };

export function drawBack(p, t, o) { ward(p, fit(o.palette, 7), frame(t), o.seed, true); }
export function draw(p, t, o) { ward(p, fit(o.palette, 7), frame(t), o.seed, false); }
