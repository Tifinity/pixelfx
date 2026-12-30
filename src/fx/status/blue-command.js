import { READY, Rng, fit, smooth, TAU, clamp, lerp } from "../../core/index.js";
import { frame, track, frost } from "../_chapter.js";
import { rim } from "../_seal.js";
import { episode } from "../_therion.js";

export const meta = {
  ...episode(null, 151, 11412, "太慢了", "怒吼", "达留斯", "状态", "command", "one-shot"),
  name: "太慢了",
  desc: "冰蓝色波纹从脚底推开。白色光粒喷起，逐渐散到两侧，从亮白退成蓝色。镜头虚焦时亮点会化成圆斑。",
  size: [224, 146], origin: [112, 107], duration: 34 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: frost, seed: 152, defocus: 1 },
};

const raise = { ...READY, weapon: "dagger", sa: -1.5, lean: -2, fx: 11, fy: -33, bx: -8, by: -15 };
const down = { ...raise, lean: 6, crouch: 5, sa: 0.27, fx: 16, fy: -20, bx: 6, by: -20 };
export const act = { poses: track([[-6, READY], [-1, raise], [1, down, "snap"], [10, down], [18, READY]]) };

function plume(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7), R = new Rng(o.seed);
  const focus = clamp(o.defocus), k = smooth(-1, 4, f) * (1 - smooth(11, 23, f));
  if (back) {
    const radius = lerp(15, 70, smooth(0, 11, f));
    p.glowLine(-radius, -2, radius, -2, 28, C[3], 0.8 * k);
    p.glow(0, -5, 51, C[4], k);
  }
  for (const lag of [0, 3]) {
    const u = (f - lag) / 11;
    if (u < 0 || u >= 1) continue;
    const r = 13 + 82 * (1 - (1 - u) ** 2.4);
    rim(p, C, 0, -2, r, 0.18, 1 - u * u, back, 0, true);
  }
  for (let i = 0; i < 202; i++) {
    const a = TAU * R.next(), age = f - R.range(-1.3, 9.2), life = R.range(13, 24.3);
    const u = age / life, d = R.range(16, 95), height = R.range(26, 85), size = R.range(0.81, 2.12);
    if (u <= 0 || u >= 1 || (Math.sin(a) < 0) !== back) continue;
    const unfold = 1 - (1 - u) ** 2.2, x = Math.cos(a) * d * (0.29 + 0.71 * unfold);
    const y = Math.sin(a) * d * 0.13 - height * unfold + 19 * u * u;
    const light = smooth(0, 0.13, u) * (1 - smooth(0.61, 1, u));
    const blur = focus * smooth(0, 0.48, u);
    const r = size * (0.46 + 1.17 * blur), c = C[u < 0.32 ? 6 : u < 0.61 ? 4 : 2];
    p.line(x, y, x * 0.98, y + 5 * (1 - blur) * (1 - u), c, v => (1 - v) * light);
    p.disc(x, y, r, c, light * (1 - 0.28 * blur));
    p.glow(x, y, 3 + r, C[3], light * 0.63);
  }
}
export function drawBack(p, t, o) { plume(p, t, o, true); }
export function draw(p, t, o) { plume(p, t, o, false); }
