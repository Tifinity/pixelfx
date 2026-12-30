import { Rng, TAU, fit, lerp, smooth } from "../../core/index.js";
import { episode, invoke } from "../_therion.js";
import { frame, glint } from "../_chapter.js";
import { restore } from "../_seal.js";
import { meta as plum } from "../holy/sp-fruit.js";

export const meta = {
  ...episode(7087, null, null, "SP传递", "盗贼", "SP", "transfer", "one-shot"),
  name: "SP传递",
  desc: "蓝色光点聚到施术者头顶，结成一团白热的光球。光球散开的同时，另一人脚下升起蓝紫光筒，旋开成环并回复 SP。",
  size: [278, 176], origin: [96, 139], duration: 71 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: plum.options.palette, seed: 173 },
};

const X = 114;
export const act = { target: { x: X }, poses: invoke(20, 12), follow: 0 };
export function drawBack(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  const k = smooth(5, 20, f) * (1 - smooth(32, 50, f));
  p.glowLine(0, -19, x, -18, 42, C[2], 0.51 * k);
  restore(p, C, x, f - 29, o.seed, true);
}
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  const R = new Rng(o.seed), cy = -62;
  const k = smooth(15, 21, f) * (1 - smooth(31, 38, f));
  if (k > 0) {
    const r = (2 + 21 * smooth(17, 25, f)) * (1 - smooth(30, 36, f));
    p.glow(0, cy, r + 24, C[2], k * 0.88);
    p.glow(0, cy, r + 9, C[4], k);
    if (r > 0.1) p.disc(0, cy, r, d => C[d > 0.91 ? 3 : d > 0.83 ? 4 : 6], k);
  }
  for (let i = 0; i < 47; i++) {
    const a = R.range(0, TAU), d = R.range(28, 74), size = R.range(0.63, 2.1);
    const scatter = i > 19;
    const u = scatter ? (f - R.range(30, 34)) / R.range(8, 14) : (f - R.range(0, 9)) / R.range(10, 18);
    if (u < 0 || u >= 1) continue;
    const r = scatter ? lerp(12, d, 1 - (1 - u) ** 2) : (1 - u * u) * d;
    const px = Math.cos(a + u * 0.48) * r, py = cy + Math.sin(a + u * 0.48) * r * 0.74;
    const v = Math.sin(Math.PI * u);
    p.disc(px, py, size, C[4], v);
    glint(p, C, px, py, size * 2.4, v);
  }
  restore(p, C, x, f - 29, o.seed, false);
}
