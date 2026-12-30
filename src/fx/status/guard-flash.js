import { READY, fit, smooth, Rng, TAU } from "../../core/index.js";
import { frame, track, glint } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";

export const meta = {
  ...alfyn(3780, "防御", "白光", "guard", "defend", "one-shot"),
  name: "防御",
  desc: "胸前的圆形白光一闪，细亮边迅速扩至脚底。圆环打开后，银白色余光沿身体向上消散。",
  size: [138, 114], origin: [69, 85], duration: 23 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#465376", "#7595ba", "#a4c5eb", "#d5e9ff", "#e3f1ff", "#f6fcff", "#ffffff"], seed: 5 },
};

const brace = { ...READY, crouch: 5, lean: 3, fx: 7, fy: -23, bx: 9, by: -19, fbx: -8 };
export const act = { poses: track([[-5, READY], [0, brace], [5, { ...brace, crouch: 7 }], [16, brace], [23, READY]]) };

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), k = smooth(-1, 1, f) * (1 - smooth(4, 8, f));
  const r = 12 + 21 * smooth(0, 6, f);
  if (k > 0) {
    p.disc(0, -18, r, C[4], d => k * (1 - d) ** 2);
    p.ring(0, -18, r, 1.15, C[6], k);
    p.glowRing(0, -18, r, 5, C[3], k * 0.57);
    p.glow(0, -18, r + 3, C[5], k * 1.06);
    p.glowLine(-31, -1, 31, -1, 18, C[4], k * 0.52);
  }
  const after = smooth(0, 3, f) * (1 - smooth(6, 21, f));
  p.glow(1, -21, 46, C[3], 0.42 * after);
  const R = new Rng(o.seed);
  for (let j = 0; j < 9; j++) {
    const u = (f - R.range(3, 7)) / R.range(5, 15), a = R.range(0, TAU);
    if (u <= 0 || u >= 1) continue;
    glint(p, C, 13 * Math.cos(a), -11 - 31 * u + 7 * Math.sin(a), 1.87, Math.sin(u * Math.PI) * after);
  }
}
