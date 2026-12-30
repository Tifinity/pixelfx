import { fit, smooth, Rng, TAU, lerp } from "../../core/index.js";
import { frame, hit, gold, echo, glint } from "../_chapter.js";
import { episode } from "../_therion.js";
import { alchemy, mixPoses, powders } from "../_alchemy.js";
import { rim } from "../_seal.js";
import { impact } from "../moves/_blade.js";
import { embers } from "../_plumes.js";

export const meta = {
  ...episode(null, null, 8166, "调合", "药师", "风粉", "wind", "三段", "风粉×3", "multi-hit", "one-shot"),
  name: "风粉×3",
  desc: "彩烟散开，浅绿风柱贴地升起。三重风刃沿同一螺旋先后卷上去，每八帧独立命中一次，第三段收成金色残环。",
  size: [337, 185], origin: [67, 140], duration: 69 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#116147", "#29915a", "#64d559", "#91fa65", "#c7ffa0", "#edfff1", "#ffffff"], powder: powders, seed: 31 },
};
const X = 156, steps = [24, 32, 40], G = fit(gold, 7);
export const act = { target: { x: X }, poses: mixPoses, hits: steps.map((n, i) => hit(n, 1.2 + i * 0.4, 1.53)) };

function blade(p, C, x, u, phi, back) {
  if (u < 0 || u > 1) return;
  const k = smooth(0, 0.14, u) * (1 - smooth(0.68, 1, u));
  const r = 21 + 20 * Math.sin(u * Math.PI), y = 5 - u * 97;
  for (let j = 0; j < 302; j++) {
    const v = j / 302, a = phi + 12.4 * u + v * 4.68;
    const dx = Math.cos(a), dy = Math.sin(a);
    if ((dy < 0) !== back) continue;
    const rr = r + v * 5, px = x + dx * rr, py = y + dy * rr * 0.19 - 15 * (v - 0.5);
    const w = Math.sin(Math.PI * v ** 1.56), b = k * w ** 0.65;
    const thick = 3.7 * b;
    p.blend(px, py, C[6], b);
    for (let h = 0.7; h < thick; h += 0.75) {
      p.blend(px + dx * h * 0.55, py + h, C[h > thick * 0.74 ? 3 : 5], b);
      p.blend(px - dx * h * 0.55, py - h, C[h > thick * 0.63 ? 4 : 6], b);
    }
    p.blend(px + dx * 3, py + 2 + thick, C[5], b);
    p.blend(px + dx * 6, py + 3 + thick, C[3], b * 0.88);
    if (j % 11 === 0) p.glow(px, py, 8, C[3], b * 0.41);
  }
}

function swirl(p, f, o, back) {
  const C = fit(o.palette, 7), x = o.targetX ?? X, a = f - 10;
  if (a < 0 || a >= 46) return;
  const k = smooth(0, 4, a) * (1 - smooth(31, 44, a)), R = new Rng(o.seed);
  const r = 29 + 19 * smooth(0, 4, a);
  rim(p, C, x, 0, r, 0.15, k, back, f * 0.35);
  for (let j = 0; j < 60; j++) {
    const th = j / 60 * TAU, dx = Math.cos(th), dy = Math.sin(th);
    const z = R.range(28, 98) * (0.82 + 0.18 * Math.sin(f * 0.14 + j));
    if ((dy < 0) !== back) continue;
    const px = x + r * dx, py = 7 * dy;
    for (let n = 0; n < z; n++) p.blend(px, py - n, C[4], (1 - n / z) * k * 0.47);
    if (j % 4 === 0) glint(p, C, px, py - ((f + j) % 21) * 3.1, 2, k);
  }
  if (back) {
    p.glowLine(x - 39, 0, x + 39, 0, 19, C[2], k);
    p.glowLine(x, -53, x, 0, 49, C[2], k * 0.36);
  }
  for (const [i, n] of steps.entries()) {
    const u = (f - n + 13) / 24;
    blade(p, C, x, u, i * 1.87, back);
    blade(p, C, x, u - 0.13, i * 1.87 + 3.12, back);
  }
}
export function drawBack(p, t, o) {
  alchemy(p, frame(t), o, true);
  swirl(p, frame(t), o, true);
}
export function draw(p, t, o) {
  const f = frame(t), x = o.targetX ?? X;
  alchemy(p, f, o, false);
  swirl(p, f, o, false);
  for (const [i, n] of steps.entries()) {
    const d = f - n, y = lerp(-23, -41, i / 2);
    echo(p, G, x, y, d * 0.62, 52 + 5 * i, 1.3 * i);
    impact(p, G, x, y, (d - 1) * (i === 2 ? 1 : 1.19), o.seed + i);
    embers(p, G, x, y, d - 6, o.seed + i, 32, 79, 20);
  }
}
