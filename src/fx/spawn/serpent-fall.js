import { fit, smooth, Rng, TAU, mix } from "../../core/index.js";
import { frame, glint } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";
import { puff } from "../_plumes.js";

export const meta = {
  ...alfyn(4124, "曼陀罗蛇", "首领", "击败", "退场", "烟雾", "消散", "dissolve", "boss", "one-shot"),
  name: "巨蛇退场",
  desc: "轮廓泛白，烟雾从下往上盖过身体。暖白光点在烟中成片亮起，散向两边，剩下细小的光屑沿地面熄灭。",
  size: [254, 164], origin: [127, 134], duration: 43 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#554857", "#8e8585", "#c5bab4", "#edddc9", "#fff2c7", "#fffde4", "#ffffff"], seed: 20, silhouette: true },
};
export const actorAlpha = t => 1 - smooth(2, 9, frame(t));

export function drawBack(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  p.glowLine(-40, -21, 40, -21, 54, C[3], 0.32 * smooth(3, 16, f) * (1 - smooth(19, 34, f)));
}

export function draw(p, t, o) {
  const f = frame(t), R = new Rng(o.seed), C = fit(o.palette, 7), a = o.actor;
  if (f < 10) {
    const k = smooth(-1, 3, f) * (1 - smooth(4, 10, f));
    if (o.silhouette) for (let j = 0; j < a.h; j++) for (let i = 0; i < a.w; i++)
      if (a.mask.data[j * a.w + i]) p.blend(a.x + i, a.y + j, mix(C[2], C[6], j / a.h), k);
    p.glow(0, -22, 37, C[5], k * 0.53);
  }
  for (let j = 0; j < 77; j++) {
    const u = (f - R.range(0.6, 8)) / R.range(12, 21);
    const x = R.range(-60, 60), h = R.range(14, 83), r = R.range(7, 19), w = R.range(0, TAU);
    if (u < 0 || u >= 1) continue;
    const k = smooth(0, 0.27, u) * (1 - smooth(0.42, 1, u));
    const y = -8 - h * (1 - (1 - u) ** 1.75) * (1 - 0.42 * Math.abs(x / 59));
    puff(p, x * (0.71 + 0.67 * u) + Math.sin(u * 6 + w) * 5, y, r * (0.58 + 0.97 * u), C[1], C[j % 4 ? 3 : 5], k * 0.66);
  }
  for (let j = 0; j < 387; j++) {
    const u = (f - R.range(11, 17)) / R.range(11, 24);
    const d = R.range(-1, 1), height = R.range(4, 72), r = R.range(0.68, 2.47), w = R.range(0, TAU);
    if (u < 0 || u >= 1) continue;
    const k = smooth(0, 0.21, u) * (1 - smooth(0.46, 1, u)), q = 1 - (1 - u) ** 2;
    const x = d * (39 + 65 * q) + 4 * Math.sin(5 * u + w);
    const y = -height * (1 - d * d * 0.51) - 25 * q + 13 * u * u;
    const b = k * (0.8 + 0.2 * Math.sin(w + 8 * u));
    p.disc(x, y, r * (0.39 + k * 0.65), C[j % 4 ? 5 : 6], b);
    p.glow(x, y, 1 + 2.9 * r, C[4], b * 0.42);
    if (j % 29 === 0) glint(p, C, x, y, 4, k);
  }
}
