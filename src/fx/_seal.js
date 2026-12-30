// Projected rings used by the item, defence and weakening effects.
// The far semicircle is painted before the character, the near one after.
import { Rng, TAU, lerp, smooth, clamp } from "../core/index.js";
import { glint } from "./_chapter.js";

export function rim(p, C, x, y, r, depth, k, back, phase = 0, wire = false) {
  if (k < 0.015 || r < 1) return;
  const n = Math.ceil(r * 4.2), base = back ? Math.PI : 0;
  for (let i = 0; i <= n; i++) {
    const a = base + i * Math.PI / n, u = Math.cos(a), v = Math.sin(a);
    const wave = Math.cos(a * 13 - phase), bright = Math.sin(a * 7 + phase * 0.6);
    const rad = wire ? r : r + wave * 1.1;
    const px = x + u * rad, py = y + v * rad * depth;
    const h = wire ? 0.82 : 0.74 + 0.23 * bright;
    p.blend(px, py, C[bright > -0.16 ? 6 : 4], k * h);
    if (!wire) {
      const inner = 3.7 + 3.1 * Math.sin(a * 9 + phase * 0.75);
      p.blend(px - u * inner, py - v * inner * depth, C[4], k * 0.8);
      if (wave > 0) p.blend(px - u * 2.5, py - v * 2.5 * depth, C[5], k);
    }
    if (!(i % 9)) p.glow(px, py, wire ? 3 : 7, C[2], (wire ? 0.14 : 0.32) * k * h);
  }
}

export function diamonds(p, C, x, f, seed, count, radius, height, life, back) {
  if (f < 0 || f >= life) return;
  const R = new Rng(seed);
  for (let i = 0; i < count; i++) {
    const a = R.range(0, TAU), d = R.range(0.31, 1.1) * radius;
    const u = (f / life - R.range(0, 0.4)) / R.range(0.38, 0.6);
    const h = R.range(0.5, 1.12) * height, size = R.range(0.9, 2.55), phase = R.range(0, 9);
    if (u <= 0 || u >= 1 || (Math.sin(a) < 0) !== back) continue;
    const k = smooth(0, 0.17, u) * (1 - smooth(0.5, 1, u));
    const r = size * (0.63 + 0.37 * Math.sin(phase + u * 10)) * k;
    const px = x + d * Math.cos(a) * (0.58 + 0.55 * u) + 1.8 * Math.sin(phase + u * 4);
    const py = d * 0.16 * Math.sin(a) - h * (1 - (1 - u) ** 1.47);
    if (r > 0.85) p.poly([[px, py - r], [px + r, py], [px, py + r], [px - r, py]], C[5], k);
    glint(p, C, px, py, 2.3 * r, k);
  }
}

// A column of two counter-rotating filaments falls open into a pool.
export function restore(p, C, x, f, seed, back) {
  if (f < 0 || f > 39) return;
  const drop = smooth(0.6, 16, f), r = 24 + drop * 24;
  const h = (1 - drop) * 38, k = smooth(-0.7, 1, f) * (1 - smooth(12, 22, f));
  if (k > 0.01) {
    rim(p, C, x, -1, r, 0.2, k, back, f * 0.36);
    rim(p, C, x, -2, r * 0.84, 0.19, k * 0.74, back, -f * 0.3);
    const n = Math.ceil(r * 4.5), lastX = [], lastY = [];
    for (let j = 0; j < n; j++) {
      const a = j / n * Math.PI + (back ? Math.PI : 0), dx = Math.cos(a), dy = Math.sin(a);
      const px = x + r * dx, y = -1 + 0.2 * r * dy;
      const curl = Math.cos(a * 13 - 0.34 * f), wave = Math.sin(a * 7 + 0.42 * f);
      const top = h * (0.88 + 0.09 * wave + 0.04 * curl);
      const intensity = k * (1 - smooth(9, 17, f));
      if (intensity < 0.01) continue;
      const glow = (0.27 + 0.73 * Math.abs(dx) ** 4) * intensity;
      for (let z = 0; z <= top; z += 1) {
        const u = z / Math.max(top, 1);
        p.blend(px, y - z, C[2], (1 - u ** 0.52) * 0.25 * glow);
      }
      for (let i = 0; i < 3; i++) {
        const z = (0.23 + 0.34 * i + wave * 0.056 + curl * (i % 2 ? -0.14 : 0.09)) * top;
        const tx = px + 1.58 * wave * Math.sin(2 * a + i) * dx, ty = y - z;
        const c = C[i === 1 ? 4 : 5];
        // The steep parts of the tracery move several pixels per sample.
        if (j > 0) {
          const steps = Math.ceil(Math.max(Math.abs(tx - lastX[i]), Math.abs(ty - lastY[i])));
          for (let s = 1; s < steps; s++)
            p.blend(lerp(lastX[i], tx, s / steps), lerp(lastY[i], ty, s / steps), c, intensity * 0.84);
        }
        lastX[i] = tx; lastY[i] = ty;
        p.blend(tx, ty, c, intensity * 0.87);
        if (curl > 0.63 && i < 2) p.blend(tx + 1, ty - 1, C[6], intensity);
      }
      if (!(j % 11)) p.glow(px, y - 4, 13, C[2], 0.48 * intensity);
    }
    if (back) {
      p.glowLine(x - r * 0.72, -3, x + r * 0.72, -3, 16, C[3], k * 0.58);
      p.glow(x, -21, 46, C[2], k * 0.64);
    }
  }
  diamonds(p, C, x, f - 4, seed, 22, 43, 74, 34, back);
}

// A smaller seal stays at the feet while an outer ring runs across the floor.
export function ward(p, C, f, seed, back, wide = 77) {
  if (f < 0 || f >= 44) return;
  const k = smooth(-0.5, 2, f) * (1 - smooth(17, 35, f));
  const r = lerp(10, 31, smooth(-2, 6, f));
  const wave = 1 - (1 - clamp((f - 2) / 12)) ** 1.6;
  rim(p, C, 0, 0, r, 0.22, k, back, f * 0.21);
  rim(p, C, 0, -1, r - 6, 0.23, k * 0.84, back, 1 - f * 0.2);
  rim(p, C, 0, -1, 12 + (wide - 12) * wave, 0.17, k * (1 - smooth(7, 15, f)), back, 0.56 * f);
  for (let i = 0; i < 12; i++) {
    const a = i * TAU / 12 + f * 0.065;
    if (back !== (Math.sin(a) < 0)) continue;
    const dx = Math.cos(a), dy = Math.sin(a) * 0.22;
    p.line(dx * (r - 10), dy * (r - 10) - 1, dx * (r - 3), dy * (r - 3) - 1, C[6], k);
  }
  if (back) p.glowLine(-19, -1, 19, -1, 18, C[2], k * 0.71);
  diamonds(p, C, 0, f - 6, seed, 20, 34, 48, 37, back);
}
