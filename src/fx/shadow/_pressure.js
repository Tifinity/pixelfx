import { Rng, TAU, fract, smooth, clamp } from "../../core/index.js";
import { puff } from "../_plumes.js";

// A dark, tumbling bank on the floor. Faster billows peel off it in the
// updraft, with hot white kernels winding in front of and behind the boots.
export const violet = ["#150e25", "#301046", "#5c1578", "#9524b5", "#dc5be1", "#ffadb0", "#fff6ec"];
export function pressure(p, C, f, seed, back, power, lift) {
  if (power <= 0.005) return;
  const R = new Rng(seed), ph = f / 72, turn = ph * TAU;
  if (back) {
    p.glowLine(-21, -6, 26, -6, 33, C[3], 0.36 * power);
    for (let i = 0; i < 63; i++) {
      const u = fract(ph * (2 + (i % 2)) + R.next());
      const dx = R.range(-26, 26), h = R.range(24, 48) * lift, wobble = R.range(0, TAU);
      const r = R.range(5, 12) * (0.78 + 0.5 * u), dark = R.range(0.35, 0.96);
      const x = dx * (0.53 + u * 0.84) + Math.sin(wobble + 9 * u) * 5;
      const y = 1 - h * (u ** 1.45) - 0.59 * r;
      const k = smooth(0, 0.12, u) * (1 - smooth(0.38, 1, u)) * power;
      const c = i % 4 === 0 ? C[0] : C[1], lit = i % 3 ? C[3] : C[2];
      puff(p, x, y, r, c, lit, k * dark);
      if (i % 4 === 2) p.glow(x, y - r * 0.5, r * 1.95, C[3], k * 0.35);
    }
    // Thin violet wisps curl toward the crest of the pressure wave.
    for (let i = 0; i < 11; i++) {
      const u = fract(3 * ph + R.next()), side = i % 2 ? 1 : -1, off = R.range(8, 23);
      const h = R.range(20, 44) * lift, a = R.range(-3, 3);
      for (let j = 0; j < 20; j++) {
        const age = u - j * 0.012;
        if (age < 0) break;
        const x = side * (off + Math.cos(age * 13 + a) * 5 + age * 10), y = -2 - age * h;
        const k = Math.sin(Math.PI * age) * Math.sin(Math.PI * j / 20) * power;
        p.disc(x, y, 1 + k * 1.4, C[3], 0.36 * k);
        p.glow(x, y, 5, C[3], 0.075 * k);
      }
    }
  }
  for (let i = 0; i < 6; i++) {
    const a = turn * (i < 3 ? 2 : -2) + 2.28 * i, dx = Math.cos(a), dy = Math.sin(a);
    const u = fract(4 * ph + i / 6);
    if ((dy < 0) !== back) continue;
    const x = dx * (13 + i * 1.28), y = -5 + dy * 3 - u * (12 + 7 * Math.sin(i));
    const k = Math.sin(Math.PI * u) * power, w = (2 + (i % 3) * 1.1) * k;
    p.glow(x, y, 12, C[4], k * 0.94);
    for (let j = 10; j >= 0; j--) {
      const v = j / 11, px = x + 8 * Math.sin(a + v) * v, py = y - v * 7;
      p.disc(px, py, w * (1 - v), C[j > 3 ? 5 : 6], k * (1 - 0.8 * v));
    }
  }
  if (!back) {
    for (let i = 0; i < 15; i++) {
      const u = fract(ph * 3 + R.next()), x = R.range(-29, 29) + 5 * Math.sin(turn + i);
      const k = clamp(Math.sin(Math.PI * u) * power);
      puff(p, x, -u * 8 - 1, 6, C[0], C[3], 0.6 * k);
    }
  }
}
