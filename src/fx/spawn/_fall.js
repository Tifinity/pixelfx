import { Rng, smooth, clamp, fit, mix } from "../../core/index.js";
import { glint } from "../_chapter.js";
import { puff } from "../_plumes.js";

// Retirements share a pixel mask and a drift field. The soldier leaves
// heavy blue smoke at floor level, the chief a white negative in mid-air.
export function fall(p, f, o, chief) {
  const a = o.actor, R = new Rng(o.seed), S = fit(o.smoke, 4), C = fit(o.palette, 7);
  if (f >= 36) return;
  if (f < 13) {
    const k = smooth(0, 3, f) * (1 - smooth(5, 13, f));
    for (let j = 0; j < a.h; j++) for (let i = 0; i < a.w; i++) if (a.mask.data[j * a.w + i]) {
      const lume = 0.41 + 0.4 * Math.sin(j * 0.67 + i * 0.21 - f * 0.35);
      p.blend(a.x + i, a.y + j, mix(S[1], S[3], lume), k);
    }
    if (chief) {
      p.outline(a.mask, a.x, a.y, C[6], k * 0.8);
      p.glow(0, -21, 32, S[3], k * 0.61);
    }
  }
  const n = chief ? 56 : 39;
  for (let j = 0; j < n; j++) {
    const u = (f - R.range(0.3, 5.8)) / R.range(14, chief ? 22 : 25);
    const dx = R.range(-1, 1), dy = R.range(0, 1), size = R.range(2.8, 8.6);
    if (u < 0 || u > 1) continue;
    const x = dx * (7 + (chief ? 27 : 21) * Math.sqrt(u)) + 3 * Math.sin(u * 5 + j);
    const y = -4 - dy * (chief ? 35 : 23) - (chief ? 16 : 8) * u;
    const k = smooth(0, 0.17, u) * (1 - smooth(0.37, 1, u));
    puff(p, x, y, size * (0.7 + 0.64 * u), S[0], S[j % 3 ? 2 : 3], k * 0.78);
  }
  for (let j = 0; j < (chief ? 267 : 48); j++) {
    const age = f - R.range(6, chief ? 15 : 11), life = R.range(11, 21);
    const d = R.range(-1, 1), h = R.range(0, 1), r = R.range(0.51, chief ? 1.53 : 1.04);
    const shimmer = R.range(0, 6), vy = R.range(13, 36);
    if (age <= 0 || age >= life) continue;
    const u = clamp(age / life), spread = 1 - (1 - u) ** 2.2;
    const k = smooth(0, 0.27, u) * (1 - smooth(0.54, 1, u));
    const x = d * (10 + spread * (chief ? 49 : 28)) + Math.sin(4 * u + shimmer) * 2;
    const y = -2 - h * (chief ? 35 : 23) - spread * vy + 12 * u * u;
    const light = k * (0.79 + 0.21 * Math.sin(shimmer + u * 9));
    p.disc(x, y, r * k, C[j % 5 === 0 ? 4 : 6], light);
    p.glow(x, y, r * 2.4 + 2, C[3], 0.57 * light);
    if (j % 39 === 0) glint(p, C, x, y, 4, light);
  }
}
