import { READY, fit, smooth } from "../../core/index.js";
import { chapter, frame, track } from "../_chapter.js";
import { ward } from "../_seal.js";

export const meta = {
  ...chapter(5052, "buff", "evasion", "up", "闪避", "回避率", "回避率上升", "管家", "one-shot"),
  name: "回避率上升",
  desc: "白绿色环纹从脚下荡开，绿光自下而上照亮全身。细小的星屑散去后，身上的亮色逐渐褪回原色。",
  size: [184, 118], origin: [92, 80], duration: 50 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#0d592d", "#2c9d38", "#65e52f", "#a4ff5a", "#ccff9a", "#edffcf", "#ffffff"], seed: 57 },
};

const pose = { ...READY, lean: 4, weapon: "sword", sa: -0.44, fx: 4, fy: -21, bx: 12, by: -23 };
const light = { ...pose, lean: -2, fy: -24, bx: 11, by: -33, crouch: 1 };
export const act = { onBody: true, follow: 0, poses: track([[-6, pose], [0, light], [14, light], [28, pose]]) };

export function drawBack(p, t, o) {
  ward(p, fit(o.palette, 7), frame(t), o.seed, true, 82);
}

export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), a = o.actor;
  const k = smooth(-1, 1, f) * (1 - smooth(24, 47, f));
  if (k > 0) {
    for (let r = 0; r < a.h; r++) {
      const v = k * (1 - smooth(34 + r * 0.29, 40 + r * 0.18, f));
      for (let j = 0; j < a.w; j++) if (a.mask.data[r * a.w + j])
        p.blend(a.x + j, a.y + r, C[r < 22 ? 5 : 3], v * 0.64);
    }
    p.glow(0, -23, 56, C[2], k * 0.87);
    p.glow(0, -26, 31, C[4], (1 - smooth(0, 12, f)) * 0.66);
  }
  ward(p, C, f, o.seed, false, 82);
}
