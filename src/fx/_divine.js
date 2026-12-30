import { fit, Rng, TAU, lerp, smooth, fract } from "../core/index.js";
import { glint, ribbon } from "./_chapter.js";
import { rim, diamonds } from "./_seal.js";
import { pressure } from "./shadow/_pressure.js";
import { streak } from "./moves/_blade.js";

// The spirit flame is shared by the three divine skills, after the BP flash.
export const spirit = ["#1d3562", "#225480", "#429fc9", "#78d9e8", "#a3e6ff", "#daeaff", "#ffffff"];
export function spiritFire(p, C, f, seed, back, end) {
  const k = smooth(-3, 3, f) * (1 - smooth(end - 11, end, f));
  if (k < 0.001) return;
  pressure(p, C, f + 10, seed, back, k * 0.43, 1.52);
  if (back) {
    p.glow(0, -24, 44, C[3], k * 0.56);
    return;
  }
  for (let j = 0; j < 3; j++) {
    const a = f * 0.19 + TAU * j / 3, x = 12 * Math.cos(a);
    const y = -34 - 7 * Math.sin(a) - 5 * Math.sin(f * 0.12 + j);
    const h = 6 + 3 * Math.sin(a * 2.5);
    p.glow(x, y, 14, C[3], k * 0.82);
    for (let i = 11; i >= 0; i--) {
      const u = i / 12, r = (1 - u) * 3.4;
      p.disc(x + u * 4 * Math.sin(a + u * 4), y - u * h, r, C[i > 6 ? 3 : i > 3 ? 5 : 6], k);
    }
    glint(p, C, x, y, 6, k);
  }
}

// The two support skills start with different gestures. Dohter's luminous
// dial turns; Aelfric's rays converge to the off-hand before rising.
function sign(p, C, f, seed, gold) {
  if (f < 0 || f >= 61) return;
  const R = new Rng(seed), x = 16, y = -25;
  const k = smooth(-1, 5, f) * (1 - smooth(gold ? 9 : 18, gold ? 19 : 32, f));
  const wave = smooth(0, 7, f), close = smooth(gold ? 7 : 16, gold ? 17 : 31, f);
  const r = 9 + 43 * wave;
  if (k > 0) {
    p.glow(x, y, 79, C[2], k * 0.75);
    p.glow(x, y, 52, C[4], k);
    p.glowLine(x - 78, y, x + 76, y, 9, C[4], k * 0.76);
    if (gold) {
      for (let i = 0; i < 43; i++) {
        const a = R.range(0, TAU), dx = Math.cos(a), dy = Math.sin(a);
        const d = R.range(43, 86) * (dy > 0 ? 0.56 : 1);
        const w = R.range(1, 5);
        streak(p, C, x, y, dx, dy, 2, d * (1 - close * 0.71) * wave, w * k, k);
      }
      p.glow(x, y, 35, C[5], 0.9 * k);
    } else {
      for (let j = 0; j < 4; j++) {
        const a = j * TAU / 4 + f * 0.02;
        ribbon(p, C, x, y, r, r, a, a + 1.54, 1.1, k);
      }
      for (let i = 0; i < 52; i++) {
        const a = TAU * i / 52 + f * 0.02, dx = Math.cos(a), dy = Math.sin(a);
        const start = r + R.range(4, 17), span = R.range(9, 34) * (dy > 0 ? 0.26 : 1);
        if (dy > 0.89) continue;
        streak(p, C, x, y, dx, dy, start, start + span, i % 3 ? 1.2 : 2.2, k * (i % 3 ? 0.66 : 1));
        if (i % 3 === 0) glint(p, C, x + dx * start, y + dy * start, 4, k);
      }
    }
  }
  const t = f - (gold ? 12 : 22), rise = smooth(0, 9, t), light = rise * (1 - smooth(23, 38, t));
  if (light <= 0) return;
  const ty = -31 - rise * 100;
  p.glowLine(x, -2, x, ty, 9, C[3], 1.2 * light);
  p.line(x, -2, x, ty, C[6], light);
  glint(p, C, x, -6 - 112 * smooth(-2, 22, t), 20, light, 1.7);
  diamonds(p, C, x, t, seed, 54, 23, 107, 37, false);
}

// A shaft of light opens into a cone or a straight silver column, hits
// the floor, and leaves a low, widening pool with slow descending stars.
function blessing(p, C, f, seed, gold, back) {
  if (f < 0 || f >= 76) return;
  const R = new Rng(seed), rise = smooth(0, 7, f), lower = smooth(4, 24, f);
  const k = rise * (1 - smooth(31, 48, f)), v = smooth(12, 26, f) * (1 - smooth(50, 73, f));
  const rad = lerp(15, 81, smooth(14, 61, f));
  if (k > 0 && back) {
    const bottom = gold ? lerp(-71, -4, lower) : -1;
    if (!gold) {
      p.glowLine(0, -126, 0, -1, 25, C[3], k);
      p.glowLine(0, -130, 0, -1, 14, C[4], k);
      p.rect(-6, -129, 13, 128, C[6], k);
    }
    for (let j = 0; j < 13; j++) {
      const edge = (j + R.next()) / 6.5 - 1, w = R.range(1.6, 6.5);
      const x = edge * (gold ? 52 : 16) * (0.32 + 0.68 * lower);
      const top = x * (gold ? 0.25 : 1), y = -128 + 2 * Math.cos(j + f * 0.21);
      const a = k * (0.65 + 0.25 * Math.sin(f * 0.13 + j * 3.7));
      for (let row = Math.ceil(y); row <= bottom; row++) {
        const u = (row - y) / (bottom - y), cx = lerp(top, x, u), span = w * lerp(0.61, 1, u);
        const fade = smooth(0, 0.16, u) * (1 - smooth(0.72, 1.03, u) * (1 - lower));
        for (let col = Math.ceil(cx - span); col <= cx + span; col++) {
          const side = Math.abs(col - cx) / span;
          p.blend(col, row, C[5], a * (0.42 - 0.18 * side) * fade);
        }
      }
      p.glowLine(top, y + 4, x, bottom - 4, w * 2.8, C[3], a * 0.4);
    }
  }
  if (v > 0) {
    const h = 18 * (1 - smooth(30, 56, f));
    for (let i = 0; i < 90; i++) {
      const a = (back ? Math.PI : 0) + i * Math.PI / 89, ds = rad * Math.cos(a), y = Math.sin(a) * rad * 0.16;
      const height = h * (0.1 + fract(13.87 * i - f * 0.057) ** 3);
      p.line(ds, y, ds, y - height, C[5], u => (1 - u) * v * 0.8);
      if (i % 5 === 0) p.glow(ds, y, 9, C[3], v * 0.6);
    }
    rim(p, C, 0, -1, rad, 0.16, v, back, 0, true);
    rim(p, C, 0, -1, rad * 0.94, 0.156, v * 0.74, back, 0, true);
    if (back) {
      p.glowLine(-rad * 0.84, -5, rad * 0.84, -5, 18, C[3], v * 1.3);
      p.glow(0, -25, 67, C[2], v * 0.72);
    }
  }
  const D = new Rng(seed + 104);
  for (let i = 0; i < 91; i++) {
    const u = (f - D.range(1, 36)) / D.range(22, 40), side = D.next();
    const dx = D.range(-71, 71), y = D.range(-123, -41), w = D.range(1.6, 4.4);
    if (u <= 0 || u >= 1 || (side < 0.58) !== back) continue;
    const x = dx * (gold ? 0.38 + u * 0.74 : 0.17 + 0.86 * lower) + 3 * Math.sin(i * 9 + u * 7);
    const py = y + u * Math.min(44, -y), hot = Math.sin(u * Math.PI) * (0.65 + 0.35 * Math.sin(f * 0.49 + i));
    glint(p, C, x, py, w * (0.5 + hot * 0.8), hot);
  }
}

export function benediction(p, f, o, gold, back) {
  spiritFire(p, fit(o.flame, 7), f, o.seed, back, 106);
  if (back) sign(p, fit(o.seal, 7), f - 19, o.seed, gold);
  blessing(p, fit(o.palette, 7), f - (gold ? 75 : 72), o.seed, gold, back);
}
