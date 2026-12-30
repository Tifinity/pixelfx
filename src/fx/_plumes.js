// Small volumes of translucent vapour with a shaded lower edge. Draw the
// farther billows first so that their edges are still visible in the gaps.
import { Rng, clamp, smooth, mix, TAU, lerp } from "../core/index.js";

export function puff(p, x, y, r, dark, lit, k) {
  if (k < 0.012 || r < 0.5) return;
  // The inner lobe, lit rim and soft edge all share one sample. Avoid
  // plotting two overlapping discs and computing polar angles per pixel.
  const middle = mix(dark, lit, 0.48), mid = mix(dark, lit, 0.22), inv = 1 / r;
  p.each(x - r, y - r, x + r, y + r, (px, py, sx, sy) => {
    const dx = (px - x) * inv, dy = (py - y) * inv, d = dx * dx + dy * dy;
    if (d > 1) return;
    const inner = (dx + 0.16) ** 2 + (dy + 0.29) ** 2;
    const top = dy < -0.16 - 0.22 * Math.abs(dx) && dx > -0.78;
    const c = top ? d > 0.48 ? lit : middle : inner < 0.68 ? mid : dark;
    p.blendPx(sx, sy, c, k * Math.min(0.77 + 0.21 * Math.max(0, 1 - inner * 1.55), (1 - d) * 1.75));
  });
}

// Stretched embers travel fast at first. Their cool tails catch the heads
// while gravity peels them away from the expanding impact ring.
export function embers(p, C, x, y, f, seed, count, reach, span, spread = 1) {
  if (f < 0 || f >= span) return;
  const R = new Rng(seed);
  for (let i = 0; i < count; i++) {
    const u = (f / span - R.range(0, 0.19)) / R.range(0.46, 0.8);
    const a = (i + R.range(0.12, 0.94)) * TAU / count, dx = Math.cos(a), dy = Math.sin(a);
    const length = R.range(0.4, 1) * reach, rad = R.range(0.55, 1.88);
    if (u < 0 || u >= 1) continue;
    const d = 5 + length * (1 - (1 - u) ** 2.3), v = 1 - u, k = 1 - smooth(0.46, 1, u);
    const sx = dx * spread, sy = dy * (dy < 0 ? 0.86 : 0.26) - 0.08;
    const cx = x + sx * d, cy = y + sy * d + 14 * u * u;
    const tail = v * v * length * 0.17, c = C[u < 0.44 ? 6 : u < 0.7 ? 4 : 2];
    p.line(cx, cy, cx - sx * tail, cy - sy * tail, C[3], t => k * (1 - t));
    p.disc(cx, cy, rad * (0.48 + 0.85 * v), c, k);
    p.glow(cx, cy, 4 + 3.2 * rad, C[1], k * 0.96);
    p.glow(cx, cy, 2 + rad * 1.56, C[4], k * 0.72);
  }
}

export function dust(p, ramp, x, f, seed, reach, life, amount, height = 1) {
  if (f < 0 || f >= life) return;
  const R = new Rng(seed);
  for (let i = 0; i < amount; i++) {
    const u = clamp((f / life - R.range(0, 0.23)) / R.range(0.51, 0.77));
    const sign = i % 2 ? -1 : 1, d = reach * R.range(0.18, 0.98), vx = R.range(0.17, 0.62);
    const cx = x + sign * lerp(vx, 1, 1 - (1 - u) ** 3) * d;
    const r = R.range(5, 13) * (0.3 + 0.94 * Math.sqrt(u));
    const cy = -0.57 * r - R.range(4, 29) * height * u - R.range(-3, 4);
    const k = smooth(0, 0.09, u) * (1 - smooth(0.12, 1, u));
    puff(p, cx, cy, r, ramp[0], ramp[i % 4 === 0 ? 2 : 1], k * 0.77);
  }
}
