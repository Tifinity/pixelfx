import { fit, READY, Rng, TAU, fract } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame, glint, track } from "../_chapter.js";
import { plume } from "../_vapour.js";
import { meta as boost } from "./battle-boost.js";

export const meta = {
  ...alfyn(1879, "一级增幅", "增幅待机", "火种", "BP", "boost", "loop"),
  name: "增幅待机 · 赤焰",
  desc: "一级增幅停在指令选择时，红橙热浪贴地卷起。几颗带白芯的火种交替绕到身前，碎火向上飘散。",
  size: [150, 126], origin: [75, 93], duration: 60 / 30, loop: true, bg: "ground", actor: 2,
  options: { palette: boost.options.red, seed: 64 },
};
const brace = { ...READY, lean: 4, fx: 12, fy: -21, bx: 6, by: -26, crouch: 4, ffx: 9, fbx: -8 };
export const act = { poses: track([[0, brace], [16, { ...brace, crouch: 2, fy: -23 }], [30, brace], [51, { ...brace, crouch: 6 }], [60, brace]]) };

function warmth(p, t, o, back) {
  const C = fit(o.palette, 7), R = new Rng(o.seed), ph = frame(t) / 60;
  if (back) {
    plume(p, C, ph, o.seed, 46, 57 + 8 * Math.sin(ph * 2 * TAU), 0.61);
    p.glowLine(-25, -1, 25, -1, 27, C[1], 0.34 + 0.09 * Math.cos(ph * 3 * TAU));
  }
  for (let i = 0; i < 28; i++) {
    const u = fract(ph * (2 + i % 3) + R.next()), a = (2 * ph + R.next()) * TAU;
    const h = R.range(21, 58), r = R.range(12, 29);
    if ((Math.sin(a) < 0) !== back) continue;
    const x = Math.cos(a) * r, y = -4 - u * h + Math.sin(a) * 4, k = Math.sin(u * Math.PI);
    if (i >= 4) {
      p.blend(x, y, C[4], k);
      p.glow(x, y, 4, C[2], k * 0.43);
      continue;
    }
    for (let j = 0; j < 10; j++) {
      const v = 1 - j / 10;
      p.disc(x + Math.sin(a + 3 * v) * v * 6, y - 9 * v, 3.1 * k * (1 - v), C[v > 0.4 ? 3 : 6], k);
    }
    p.glow(x, y, 14, C[3], k);
    glint(p, C, x, y, 5, 0.65 * k, 1.2);
  }
}
export function drawBack(p, t, o) { warmth(p, t, o, true); }
export function draw(p, t, o) { warmth(p, t, o, false); }
