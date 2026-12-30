import { READY, smooth, fit } from "../../core/index.js";
import { chapter, frame, track, glint, frost } from "../_chapter.js";
import { dust } from "../_plumes.js";

export const meta = {
  ...chapter(6732, "spawn", "guard", "smoke", "召集士兵", "增援", "登场", "one-shot"),
  name: "召集士兵",
  desc: "剑盾士兵现身，两脚向外卷起灰尘。脚下两个弱点标记同时闪蓝，烟尘散尽后进入持盾姿态。",
  size: [170, 100], origin: [85, 69], duration: 33 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: frost, seed: 11, smoke: ["#2c2228", "#675655", "#a49788", "#ebdfd5"] },
};

const guard = { ...READY, weapon: "sword", sa: -0.18, wl: 0.77, offWeapon: "shield", sb: 0,
  fx: 3, fy: -21, bx: 14, by: -22, lean: 4, crouch: 4, ffx: 9, fbx: -10 };
const plant = { ...guard, crouch: 8, fx: 8, fy: -16, sa: -0.12, bx: 14, by: -17, lean: 6, toeB: true };
export const act = { onBody: true, follow: 0, poses: track([[0, plant], [5, plant], [14, guard]]) };
export const actorAlpha = t => frame(t) >= 2 ? 1 : 0;

export function drawBack(p, t, o) {
  dust(p, fit(o.smoke, 3), 0, frame(t), o.seed, 61, 30, 35, 0.61);
}

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), S = fit(o.smoke, 4);
  dust(p, [S[0], S[2], S[3]], 0, f, o.seed + 3, 43, 25, 15, 0.38);
  const k = smooth(1, 4, f) * (1 - smooth(8, 16, f));
  if (k > 0) for (const x of [-5, 5]) {
    p.rect(x - 4, 9, 8, 8, C[1], k);
    p.glow(x, 13, 12, C[3], k);
    glint(p, C, x, 13, 9, k);
  }
}
