import { fit, Rng, smooth } from "../../core/index.js";
import { episode, invoke } from "../_therion.js";
import { frame, hit, ribbon, glint } from "../_chapter.js";
import { streak } from "../moves/_blade.js";
import { puff } from "../_plumes.js";

export const meta = {
  ...episode(null, null, 13028, "火龙", "达留斯", "火柱", "fire", "eruption", "one-shot"),
  name: "火龙",
  desc: "脚边一点火光炸开，细密的赤金火刺垂直冲起，两股弯曲火带贴地翻卷。第二层短刺散成金粉，零星火球从烟中升起。",
  size: [266, 162], origin: [45, 127], duration: 47 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#4a111d", "#af3620", "#ff6127", "#ff913d", "#ffd094", "#ffedcf", "#fffefa"], seed: 302 },
};
const X = 125;
export const act = { target: { x: X }, poses: invoke(2, 12), hits: [hit(6, 2, 1.52)] };

function flare(p, C, x, f, seed, back) {
  const R = new Rng(seed), up = smooth(-1, 5, f), roll = smooth(9, 17, f);
  const k = up * (1 - smooth(12, 25, f)), hot = smooth(2, 8, f) * (1 - smooth(10, 16, f));
  if (back) {
    p.glowLine(x - 33, -3, x + 33, -3, 25, C[2], k);
    p.glowLine(x, -4, x, -23 - 18 * up, 38, C[3], k * 1.23);
    p.glow(x, -30, 62, C[3], hot * 0.79);
  }
  for (let i = 0; i < 114; i++) {
    const age = f - R.range(-0.32, 7.2), life = R.range(6, 13);
    const a = -Math.PI * 0.5 + R.range(-1, 1) ** 3 * 1.34, vx = Math.cos(a), vy = Math.sin(a);
    const r = R.range(27, 95), dx = R.range(-22, 22), w = R.range(0.38, 1.81);
    const u = age / life;
    if ((i % 3 !== 0) !== back || u <= 0 || u >= 1) continue;
    const d = r * (1 - (1 - u) ** 3) * (1 - 0.4 * Math.abs(vx));
    const t = Math.sin(u * Math.PI);
    streak(p, C, x + dx, -2, vx, vy, d * u ** 2.6, d, w, t * 0.82);
    p.glow(x + dx + vx * d, -2 + vy * d, 5, C[3], t * 0.65);
  }
  for (let i = 0; i < 42; i++) {
    const u = (f - R.range(1, 13)) / R.range(10, 20), dx = R.range(-39, 39), size = R.range(3, 10);
    const h = R.range(9, 58);
    if (back !== (i % 3 !== 0) || u <= 0 || u > 1) continue;
    const v = Math.sin(u * Math.PI), xx = x + dx * (0.42 + u), yy = -7 - h * u;
    puff(p, xx, yy, size * v, C[1], C[4], v * 0.57);
    p.glow(xx, yy, size, C[3], v * 0.65);
  }
  if (k > 0) for (let i = 0; i < 6; i++) {
    const a = back ? Math.PI : 0;
    const slope = (i % 2 ? -1 : 1) * (0.28 - roll * 0.19);
    ribbon(p, C, x, -6 - 9 * up + i, 28 + i * 4, 7 + i * 0.66, a, a + Math.PI, 1.34 - i * 0.13,
      k * (0.43 + 0.25 * Math.cos(i * 4 - f)), slope);
  }
  for (let i = 0; i < 122; i++) {
    const u = (f - R.range(4, 17)) / R.range(9, 28), side = R.range(-1, 1);
    const r = R.range(32, 78), h = R.range(8, 80), size = R.range(1, 3);
    if ((i % 2 === 0) !== back || u <= 0 || u >= 1) continue;
    const xx = x + side * r * (1 - (1 - u) ** 2), yy = -h * u - 8 + side * side * u * 16;
    const light = Math.sin(u * Math.PI);
    if (i % 6) p.line(xx, yy, xx + side * 2, yy - 4 * (1 - u), C[4], light * 0.88);
    else {
      glint(p, C, xx, yy, 2 * size, light);
      p.disc(xx, yy, size * light, C[5], light);
      p.glow(xx, yy, size * 5, C[2], 0.81 * light);
    }
  }
}

export function drawBack(p, t, o) { flare(p, fit(o.palette, 7), o.targetX ?? X, frame(t), o.seed, true); }
export function draw(p, t, o) { flare(p, fit(o.palette, 7), o.targetX ?? X, frame(t), o.seed, false); }
