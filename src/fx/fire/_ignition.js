import { TAU, Rng, smooth, clamp, lerp, noise } from "../../core/index.js";
import { flameTongue, LAYERS, BACK_LAYERS, hotFirst } from "./_lib.js";
import { echo, glint, ribbon } from "../_chapter.js";
import { embers, puff } from "../_plumes.js";
import { streak } from "../moves/_blade.js";

export const flame = ["#391122", "#771619", "#ba231a", "#ee441c", "#ff8135", "#ffb250", "#ffd484", "#fff0bd", "#ffffff"];

// Two different volumes: a low crown inverting into its own centre, then
// a hollow ball opening at the top. Its cooler far rim sits behind the foe.
export function crown(p, F, x, f, seed, back) {
  if (f < 0 || f >= 40) return;
  const R = new Rng(seed), H = hotFirst(F), N = (hz, n, u = 0) => noise(f * hz / 30 + u, n);
  const tighten = smooth(8, 17, f), rise = smooth(15, 22, f);
  const radius = 3 + 39 * (1 - tighten) + 31 * rise;
  const y = -3 - 19 * rise, k = smooth(-1, 0, f) * (1 - smooth(31, 40, f));
  const width = 1.2 + 2.1 * k;
  // A live bed of coals holds the footprint together as the fire curls
  // inward. The far side burns low and remains behind the silhouette.
  if (rise < 1) {
    const bed = new Rng(seed + 101);
    for (let i = 0; i < 48; i++) {
      const a = (i + bed.next()) * Math.PI / 48, d = 0.77 + bed.next() * 0.26;
      const px = x + radius * d * Math.cos(a);
      const py = y + (back ? -1 : 1) * radius * d * 0.15 * Math.sin(a) + N(11, i) * 1.7;
      const b = 0.62 + N(15, seed + i) * 0.35, l = k * (1 - rise);
      puff(p, px, py - 2, 2 + 3.8 * b, F[1], F[4], l * 0.87);
      p.disc(px, py - b * 2, b * 1.45, F[back ? 4 : 7], l * b);
      if (i % 4 === 2) {
        const u = (f / 8 + d * 7) % 1, r = 2.7 * Math.sin(u * Math.PI);
        p.glow(px + u * 6, py - u * 21, 3.3 * r, F[3], l * r * 0.42);
        p.disc(px + u * 6, py - u * 21, r * 0.64, F[8], l);
      }
    }
  }
  for (let i = 0; i < 29; i++) {
    const a = (i + R.next()) * TAU / 29 + f * 0.052, dx = Math.cos(a), dy = Math.sin(a);
    const h = R.range(5, 17), n = R.int(1, 40000), off = R.range(-1.65, 1.65);
    if ((dy < 0) !== back) continue;
    const xx = x + dx * (radius + off), yy = y + dy * radius * (0.16 + 0.31 * rise);
    const height = h * k * (0.89 + N(8, n) * 0.43) * (1 + 0.73 * rise * (0.4 + Math.abs(dx)));
    flameTongue(p, xx, yy, height, width, dx * (tighten > 0.7 ? 3 : -6) + N(10, n) * 4, N, n, H, back ? BACK_LAYERS : LAYERS);
    p.glow(xx, yy - 3, 9, F[3], k * 0.37);
  }
  // Flames climb both sides before the base collapses. The little cavities
  // between curling lobes expose the target, even in a bright scene.
  const wrap = smooth(1, 5, f) * (1 - smooth(11, 16, f)) + smooth(16, 21, f) * (1 - smooth(32, 39, f));
  if (wrap < 0.01) return;
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 18; i++) {
      const u = (i + R.next()) / 18, a = u * (1.54 + 0.49 * rise) * wrap;
      const dx = Math.cos(a), dy = Math.sin(a), phase = R.range(0, TAU);
      const d = radius * (1 + 0.1 * Math.sin(f * 0.48 + phase)) + 3;
      const cx = x + sign * dx * d + N(5, seed + i) * 2.5;
      const cy = -5 - dy * (32 + 18 * rise) + Math.cos(phase + f * 0.44) * 4;
      const r = R.range(1.7, 5.6) * (0.6 + 0.5 * wrap);
      if ((i % 3 === 0) !== back) continue;
      const c = i % 4 < 2 ? F[2] : F[4];
      const lit = wrap * (0.65 + 0.34 * N(10, i + seed)) * (sign < 0 && rise < 0.2 && u < 0.6 ? 0.33 : 1);
      puff(p, cx, cy, r, F[0], c, 0.91 * wrap);
      if (i % 3 === 1) flameTongue(p, cx, cy + 1.5, (8 + 6 * rise) * lit, 2, -sign * 4, N, i, H);
      p.disc(cx + sign * r / 2, cy, r * 0.49, F[i % 2 ? 5 : 7], lit);
      p.glow(cx, cy, 10, F[3], lit * 0.63);
    }
  }
}

// A flare holds motion briefly, then its rays lengthen into round cinders.
// Reused for each detonation of the powder. Each pulse has its own age.
export function flareHit(p, C, x, y, f, seed, scale = 1) {
  if (f < 0 || f >= 37) return;
  const R = new Rng(seed), a = smooth(-0.3, 2, f), fan = smooth(8, 14, f), k = a * (1 - smooth(11, 17, f));
  const r = (11 + 9 * a + 13 * fan) * scale;
  p.glow(x, y, 74 * scale, C[2], 0.87 * k);
  p.glow(x, y + 13, 34 * scale, C[4], k * 0.78);
  if (f < 16) {
    for (let i = 0; i < 17; i++) {
      const angle = (i + R.next()) * TAU / 17, dx = Math.cos(angle), dy = Math.sin(angle);
      const len = R.range(0.8, 1.32) * r * (dy > 0.42 ? 0.76 : 1);
      const w = R.range(0.9, 3.2);
      streak(p, C, x, y, dx, dy, 4 + fan * 16, len, w * (0.45 + fan), k);
    }
    ribbon(p, C, x, y, r, r, -2.82, -0.85, 1.72, k);
    glint(p, C, x, y, r * 0.7, k);
  }
  embers(p, C, x, y, f - 10, seed + 4, 46, 78 * scale, 27);
  echo(p, C, x, y - 1, f - 10.5, 49 * scale, 0.46);
  // A few long-lived lights fall from the warm silhouette after the ring.
  for (let i = 0; i < 14; i++) {
    const u = clamp((f - 9 - R.range(0, 5)) / R.range(13, 22));
    const vx = R.range(-47, 47), vy = R.range(-65, -11);
    if (!u || u >= 1) continue;
    const px = x + vx * (1 - (1 - u) ** 2), py = y + vy * u + 37 * u * u;
    const l = Math.sin(Math.PI * u);
    p.disc(px, py, l * 1.44, C[lerp(2, 6, l) | 0], l);
    p.glow(px, py, 7, C[2], 0.8 * l);
  }
}
