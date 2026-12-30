import { Rng, fit, smooth, lerp, TAU } from "../../core/index.js";
import { frame, glint, hit } from "../_chapter.js";
import { episode, invoke } from "../_therion.js";
import { streak } from "../moves/_blade.js";

export const meta = {
  ...episode(3225, null, null, "奥立克", "魔导弹", "magic", "projectile", "one-shot"),
  name: "魔导弹",
  desc: "紫色光束在上方聚拢。蓝边黑环包着亮粉弹芯，沿斜线坠落，先炸成一圈尖刺，再向斜上方散作一蓬紫晶。",
  size: [300, 194], origin: [59, 144], duration: 58 / 30, loop: false, bg: "ground", actor: 2,
  options: {
    palette: ["#160928", "#46228a", "#9c36d3", "#fa65e1", "#ff98ed", "#ffcdfe", "#fff9ff"],
    trail: ["#1b144b", "#1f33a5", "#405abe", "#5982fb", "#72ccfb", "#a0eaff", "#f4fcff"], seed: 52,
  },
};
const X = 136;
export const act = { target: { x: X }, follow: 0, poses: invoke(17, 11), hits: [hit(23, 2.2)] };

function orb(p, C, B, x, y, f) {
  if (f < 0 || f >= 9) return;
  const u = Math.min(1, f / 5.5);
  const px = lerp(-8, x, u), py = lerp(-102, y, u);
  const k = 1 - smooth(5.1, 9, f), dx = x + 8, dy = y + 102;
  for (let j = 0; j < 3; j++) {
    let xx = px, yy = py;
    const length = Math.min(0.62, 0.12 + u);
    for (let i = 1; i <= 34; i++) {
      const a = i / 34, v = Math.sin(a * 12 - f * 1.6 + j * 2.09) * (1 + 4 * Math.sin(a * Math.PI));
      const tx = px - a * length * dx + v * 0.43, ty = py - a * length * dy - v;
      p.line(xx, yy, tx, ty, B[3 + j], k * (1 - a) * 0.88);
      if (i % 3 === 0) p.glow(tx, ty, 7, B[2], (1 - a) * k * 0.5);
      xx = tx; yy = ty;
    }
  }
  p.glow(px, py, 35, B[1], k * 0.9);
  p.disc(px, py, 14, C[0], k);
  p.ring(px, py, 14, 1.25, B[5], k);
  p.disc(px, py, 8.25, d => C[d < 0.68 ? 5 : 3], k);
  p.glow(px, py, 13, C[4], k * 0.92);
  glint(p, C, px + 2, py, 5, k);
}

function shower(p, C, x, y, f, seed) {
  if (f < 0 || f > 27) return;
  const R = new Rng(seed), k = 1 - smooth(5, 10, f);
  if (k > 0) {
    p.glow(x, y, 50, C[3], k);
    p.glow(x, y, 31, C[5], k);
    const radius = 9 + 30 * smooth(-1, 7, f);
    for (let i = 0; i < 94; i++) {
      const a = TAU * (i + R.next()) / 94;
      const r = radius * R.range(0.77, 1.32);
      const dx = Math.cos(a), dy = Math.sin(a);
      streak(p, C, x, y, dx, dy, r * 0.44, r, R.range(0.64, 2.6) * k, k);
      if (i % 5 === 0) p.glow(x + dx * r, y + dy * r, 9, C[4], k * 0.54);
    }
  }
  const D = new Rng(seed + 186);
  for (let i = 0; i < 184; i++) {
    const u = (f - D.range(1.9, 7.2)) / D.range(9, 19.5);
    const a = D.range(-2.86, -0.08), d = D.range(18, 71), size = D.range(0.6, 1.92);
    if (u < 0 || u >= 1) continue;
    const v = 1 - (1 - u) ** 2.5, h = 1 - smooth(0.39, 1, u);
    const tx = x + (Math.cos(a) * d + 23) * v, ty = y + Math.sin(a) * d * v + 20 * u * u + 10;
    p.line(tx - 2 * (1 - u), ty + 2.6 * (1 - u), tx, ty, C[4], h);
    p.disc(tx, ty, size * h, C[i % 3 ? 4 : 6], h);
    p.glow(tx, ty, size * 3, C[i % 4 ? 2 : 4], h);
    if (i % 13 === 0) glint(p, C, tx, ty, size * 2, h);
  }
}

export function drawBack(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), [x, y] = o.contact ?? [X, -19];
  const k = smooth(12, 22, f) * (1 - smooth(33, 56, f));
  p.glow(0, -24, 46, C[2], k);
  p.glow(x, y, 92, C[1], k);
  const wind = smooth(-1, 8, f) * (1 - smooth(13, 20, f));
  if (wind > 0) {
    for (let i = 0; i < 13; i++) {
      const a = 0.3 + 0.97 * i / 12 + 0.15 * Math.cos(i * 17 - f * 0.14);
      streak(p, C, -8, -102, Math.cos(a), Math.sin(a), 3, 20 + 36 * Math.abs(Math.sin(i * 6.8)), 2.6, wind * 0.39);
    }
    p.glow(-8, -102, 38, C[2], wind);
    glint(p, C, -8, -102, 10, wind);
  }
}
export function draw(p, t, o) {
  const C = fit(o.palette, 7), [x, y] = o.contact ?? [X, -19], f = frame(t);
  orb(p, C, fit(o.trail, 7), x, y, f - 17);
  shower(p, C, x, y, f - 23, o.seed);
}
