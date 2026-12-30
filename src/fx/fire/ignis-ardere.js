import { Rng, fit, smooth, TAU, noise } from "../../core/index.js";
import { flameTongue, hotFirst, LAYERS, BACK_LAYERS } from "./_lib.js";
import { episode, targets, invoke, offset } from "../_therion.js";
import { frame, hit, glint } from "../_chapter.js";
import { crown, flame, flareHit } from "./_ignition.js";
import { puff, embers } from "../_plumes.js";

export const meta = {
  ...episode(null, 331, null, "特大火焰魔法", "魔术师", "火焰", "三段", "全体", "ignis", "multi-hit", "one-shot"),
  name: "特大火焰魔法",
  desc: "火墙先在敌阵脚下合围。掌前的金光被几道光丝缠紧，烈焰接连爆发三轮，每轮相隔九帧，最后只留下余烬。",
  size: [418, 202], origin: [85, 144], duration: 110 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: flame, seed: 246 },
};

const xs = [110, 169, 228], beats = [45, 54, 63];
export const act = {
  targets: targets(xs), follow: 0, poses: invoke(26, 36),
  hits: beats.map((n, i) => ({ ...hit(n, 1.7 + i * 0.42, 1.81), shake: 0.19 })),
};

function kernel(p, C, f) {
  if (f < 9 || f >= 36) return;
  const hot = smooth(9, 16, f) * (1 - smooth(24, 34, f));
  const x = 24, y = -22;
  const close = 1 - smooth(19, 33, f);
  for (let j = 0; j < 5; j++) {
    const phi = TAU * j / 5 + f * 0.026, angle = phi - 0.31 + 0.42 * Math.sin(j * 3 + f * 0.092);
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const r = (34 + 33 * close) * (0.76 + 0.25 * Math.cos(j * 4.6));
    for (let i = 0; i < 162; i++) {
      const u = i / 162, a = TAU * u + phi + f * 0.14;
      const tx = Math.cos(a) * r * 0.95, ty = Math.sin(a * 2 + 1.2 * j) * 12 * close;
      const px = x + tx * dx - ty * dy, py = y + tx * dy * (tx * dy < 0 ? 0.94 : 0.5) + ty * dx;
      const light = hot * (0.3 + 0.64 * (1 - u) ** 2);
      p.blend(px, py, C[5], light);
      if (i % 11 === 0) p.glow(px, py, 5, C[4], light * 0.36);
      if (i === 0) glint(p, C, px, py, 4, hot);
    }
  }
  p.glow(x, y, 44, C[4], hot);
  p.glow(x, y, 25, C[6], hot);
  p.disc(x, y, 10 * hot, C[8], hot);
  glint(p, C, x, y, 16, hot, 1.5);
}

// A single bed of coals is shared across targets. Its brightness surges
// before the separate radial impacts; its rear edge dies after the third.
function blaze(p, F, f, seed, back) {
  const R = new Rng(seed);
  if (f < 0 || f >= 109) return;
  const swell = smooth(24, 35, f), recede = smooth(73, 103, f);
  const k = smooth(-1, 3, f) * (1 - recede);
  const pulse = 0.58 + 0.42 * Math.cos((f - beats[0]) * TAU / 9);
  const height = 15 + 61 * swell * (0.69 + 0.31 * pulse);
  const H = hotFirst(F), N = (hz, n, u = 0) => noise(f * hz / 30 + u, n);
  if (back) {
    const glow = smooth(23, 28, f) * (1 - smooth(63, 96, f));
    p.glowLine(86, -18, 252, -18, 39, F[4], glow * (0.21 + 0.43 * pulse));
  }
  for (let i = 0; i < 131; i++) {
    const phase = R.next(), duration = R.range(9, 27);
    const x = R.range(76, 264), h = R.range(0.43, 1.3), w = R.range(3, 9);
    const depth = R.range(-1, 1), side = Math.cos(x * 0.13) * 15;
    if ((depth < 0) !== back) continue;
    const u = (f / duration + phase) % 1, light = Math.sin(Math.PI * u) * k;
    const px = x + side * Math.sin(u * Math.PI), py = 7 * depth - 4 - u * height * h * (1 - 0.82 * recede);
    const r = w * light * (0.72 + 0.96 * swell);
    if (r <= 0.45) continue;
    const core = 1 - smooth(0.32, 0.95, u);
    if (core < 0.54 || i % 4 === 0)
      puff(p, px, py, r, F[core > 0.45 ? 2 : 0], F[core > 0.5 ? 6 : 3], light * (back ? 0.72 : 0.36));
    if (core > 0.1) {
      const len = r * (1.02 + pulse * 0.84 + core * 1.24);
      flameTongue(p, px, py + 7, len, r * 0.85, side + N(8, i) * 9, N, i, H, back ? BACK_LAYERS : LAYERS, 1.4, 3.4);
      p.glow(px, py, r * 1.7, F[3], light * core * 0.48);
    }
  }
}
export function drawBack(p, t, o) {
  const F = fit(o.palette, 9), f = frame(t);
  blaze(p, F, f, o.seed, true);
  crown(p, F, xs[1], f, o.seed, true);
}
export function draw(p, t, o) {
  const F = fit(o.palette, 9), C = fit(o.palette, 7), f = frame(t);
  blaze(p, F, f, o.seed, false);
  crown(p, F, xs[1], f, o.seed, false);
  kernel(p, F, f);
  for (const [i, n] of beats.entries()) {
    const age = f - n;
    if (age < 0 || age >= 37) continue;
    for (const [j, x] of (o.contacts ?? xs).entries()) {
      const y = -18 - 9 * i + 4 * Math.cos(j * 3);
      const burst = offset(p, 0);
      burst.lightK *= 0.78 - 0.27 * smooth(5, 9, age);
      flareHit(burst, C, x, y, age * (i === 2 ? 1 : 1.59), o.seed + i * 19 + j, 0.73 + 0.09 * i);
    }
  }
  embers(p, C, xs[1], -24, f - 74, o.seed, 48, 99, 32, 1.12);
}
