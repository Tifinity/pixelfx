import { READY, smooth, fit, mix } from "../../core/index.js";
import { chapter, frame, track } from "../_chapter.js";

export const meta = {
  ...chapter(1002, "miss", "dodge", "未命中", "闪避", "飘字", "one-shot"),
  name: "闪避 · Miss",
  desc: "躲过攻击时身体向后错开，带暗边的斜体 Miss 小幅弹起，轻轻向上漂走。",
  size: [114, 90], origin: [59, 68], duration: 33 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#160f2c", "#3d385e", "#797998", "#aeb7d0", "#d8dcec", "#f4f7ff", "#ffffff"], seed: 6 },
};

const lean = { ...READY, x: -6, lean: -6, hy: -1, crouch: 5, fx: -4, fy: -19, bx: 6, by: -27, ffx: 10, fbx: -9 };
export const act = { poses: track([[-5, READY], [-1, lean, "out"], [4, lean], [12, READY]]) };

// Mixed case, with the tiny dot of the i above the two s's.
const miss = [
  "##....##..##..............",
  "###..###..##..............",
  "####.###......####..####..",
  "##.##.##..##.##....##.....",
  "##.##.##..##.###...###....",
  "##....##..##...###...###..",
  "##....##..##....##....##..",
  "##....##..##.####..####...",
];
export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), k = 1 - smooth(25, 33, f);
  const h = f < 10 ? 6 * Math.sin(Math.PI * f / 10) : f < 16 ? 2 * Math.sin(Math.PI * (f - 10) / 6) : 0;
  const y = -14 - h - (1 - k) * 6;
  for (const pass of [0, 1]) for (let r = 0; r < miss.length; r++) {
    for (let i = 0; i < miss[r].length; i++) if (miss[r][i] === "#") {
      const X = 10 + p.fx * (i - 12 + Math.round((4 - r) * 0.33)), Y = y + r;
      if (pass) p.blend(X, Y, mix(C[6], C[3], r / 9), k);
      else p.rect(X - 1, Y - 1, 3, 3, C[0], k);
    }
  }
}
