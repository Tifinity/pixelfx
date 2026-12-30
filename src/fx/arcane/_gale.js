import { fit, Rng, smooth, TAU, lerp, clamp } from "../../core/index.js";
import { glint, ribbon } from "../_chapter.js";

export const leaf = ["#20704d", "#46ab53", "#76db61", "#b3f484", "#d1ffb1", "#edffdc", "#ffffff"];
export const air = fit(["#246284", "#4496c6", "#77cbec", "#a6ecff", "#d4f8ff", "#ecffff", "#ffffff"], 7);
export const sun = fit(["#7b6533", "#d3a943", "#f4d741", "#f6ef80", "#fff797", "#fffacb", "#ffffff"], 7);

// Three short strokes wind around the ankles, keeping the two halves
// of each coil on the correct side of the target.
export function charge(p, C, x, f, back, phase) {
  if (f < 0 || f > 27) return;
  const k = smooth(-1, 3, f) * (1 - smooth(16, 27, f));
  for (let j = 0; j < 3; j++) {
    const a = phase + j * 2.31 + f * 0.34;
    const b = (back ? Math.PI : 0) + 0.37 + Math.sin(a) * 0.72;
    const r = 36 + 7 * Math.sin(1.15 * a), y = -11 - j * 1.8 - 6 * Math.sin(a);
    const slope = 0.37 * Math.cos(a + 0.45);
    ribbon(p, C, x, y, r, 7, b, b + 2.24, 1.31, k, slope);
    ribbon(p, C, x, y - 2, r * 0.92, 7, b + 0.4, b + 2.1, 0.47, k * 0.67, slope);
  }
  if (back) p.glowLine(x - 23, 0, x + 23, 0, 9, C[4], k * 0.58);
}

// Vertical hairs around a flattened luminous disc. The outer flecks skim
// the ground before the updraft catches them and turns them edge-on.
export function well(p, C, x, f, end, seed, back, r) {
  if (f < 0 || f >= end + 7) return;
  const R = new Rng(seed), k = smooth(-1, 3, f) * (1 - smooth(end - 9, end + 5, f));
  const rad = r * (0.53 + 0.47 * smooth(-1, 5, f)) * (1 - 0.42 * smooth(end - 10, end + 5, f));
  if (back && k > 0) {
    p.glowLine(x - rad * 0.7, 0, x + rad * 0.7, 0, 20, C[2], 0.85 * k);
    for (let i = -Math.floor(rad); i <= rad; i++) {
      const edge = Math.sqrt(1 - (i / rad) ** 2), h = edge * rad * 0.15;
      for (let dy = -Math.floor(h); dy <= h; dy++) {
        const center = (1 - Math.abs(dy) / (1 + h)) * edge;
        p.blend(x + i, dy, C[center < 0.4 ? 4 : 6], k * Math.min(1, center * 2.7));
      }
    }
  }
  for (let j = 0; j < 52; j++) {
    const a = j / 52 * TAU + seed * 0.121, side = Math.sin(a);
    const h = R.range(39, 102) * (0.8 + 0.2 * Math.sin(0.21 * f + j));
    if ((side < 0) !== back || k <= 0) continue;
    const px = x + rad * Math.cos(a), py = side * rad * 0.136;
    const b = (0.47 + 0.11 * Math.cos(a * 16 - f * 0.42)) * k * (1 - smooth(end - 19, end - 9, f));
    if (b > 0.01) {
      for (let n = 0; n < h; n++) p.blend(px, py - n, C[j % 3 ? 4 : 2], b * (1 - n / h));
      if (!(j % 6)) glint(p, C, px, py - h * 0.5, 3.5, b);
    }
  }
  for (let i = 0; i < 83; i++) {
    const a = R.range(0, TAU), d = R.range(0.86, 1.49) * r, size = R.range(1, 3.35);
    const rise = R.range(0.3, 1) * 106, delay = R.range(0, end * 0.48);
    const u = (f - delay) / (end + 3 - delay);
    if (u < 0 || u > 1 || (Math.sin(a) < 0) !== back) continue;
    const up = smooth(0.31, 1, u), q = a + u * (2.6 + up * 3.8);
    const px = x + Math.cos(q) * d * (1 - up * 0.51);
    const py = Math.sin(q) * d * 0.16 - rise * up;
    const b = smooth(0, 0.08, u) * (1 - smooth(0.76, 1, u)) * (0.7 + Math.sin(i + u * 22) * 0.3);
    const w = size * lerp(1.7, 0.42, up), h = size * lerp(0.5, 2.1, up);
    p.poly([[px - w, py], [px, py - h], [px + w, py], [px, py + h]], C[6], b);
    p.glow(px, py, size * 2.5, C[4], b * 0.62);
  }
}

// The orbit is a sloping helix, with a leader, two separated hairlines
// and a wider coloured outer edge. The cut and vortex use different pitch.
export function helix(p, C, x, u, phase, back, tight) {
  if (u <= 0 || u >= 1) return;
  const k = smooth(0, 0.14, u) * (1 - smooth(0.64, 1, u));
  const turns = tight ? 9.15 : 5.21, n = tight ? 470 : 584;
  const spin = phase + (tight ? 16 + 2.4 * Math.sin(phase) : 12) * u;
  for (let j = 0; j < n; j++) {
    const v = j / n, a = spin + v * turns, dx = Math.cos(a), dy = Math.sin(a);
    if ((dy < 0) !== back) continue;
    const rise = (tight ? 0.92 : 0.85) * u + (v - 0.4) * (tight ? 0.58 : 0.4);
    const envelope = smooth(-0.18, 0.08, rise) * (1 - smooth(0.96, 1.24, rise));
    const rr = tight ? 28 + 10 * Math.sin(rise * 4 + phase) + 4 * Math.cos(a * 1.35)
      : 52 + 32 * Math.sin(Math.PI * u) + 5 * Math.cos(a * 0.75 + phase);
    const wander = tight ? 14 * Math.sin(phase + rise * 7) : 0;
    const px = x + dx * rr + wander;
    const slope = tight ? 0.092 * Math.sin(phase) : 0.27 * Math.cos(phase * 1.27);
    const py = -3 - rise * (tight ? 97 : 88) + dy * rr * 0.138 + dx * rr * slope * k;
    const edge = Math.sin(Math.PI * v ** 1.42), b = clamp(edge * 2.1) * k * envelope;
    if (b <= 0.02) continue;
    const w = edge * k * (tight ? 2 : 2.82);
    p.blend(px, py, C[6], b);
    for (let h = 0.76; h <= w; h += 0.78) {
      p.blend(px + dx * h, py + h, C[h < w * 0.62 ? 5 : 3], b);
      p.blend(px - dx * h, py - h, C[h < w * 0.8 ? 6 : 4], b);
    }
    p.blend(px + dx * (2 + w), py + 1.8 + w, C[4], b);
    p.blend(px - dx * (3 + w), py - 2.4 - w, C[5], b * 0.67);
    if (j % 10 === 0) p.glow(px, py, 5 + w * 2, C[2], b * (tight ? 0.4 : 0.49));
  }
}
