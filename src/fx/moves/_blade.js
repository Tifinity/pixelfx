import { Rng, clamp, lerp, smooth } from "../../core/index.js";

// The tips of the three strands converge while the middle stays open.
const angles = [
  [-2.51, -0.15], [-1.46, 0.94], [-1.23, 1.23], [-1.05, 1.39], [0.09, 1.42], [1.42, 1.42],
];
export function sweep(p, C, f, scale, offsetY = 0) {
  if (f < 0 || f >= 5) return;
  const i = Math.floor(f), u = f - i, a = angles[i], b = angles[i + 1];
  const start = lerp(a[0], b[0], u), end = lerp(a[1], b[1], u), fade = 1 - smooth(2.7, 4.9, f);
  for (let j = 0; j < 3; j++) {
    const steps = Math.ceil((end - start) * 54 * scale);
    for (let k = 0; k < steps; k++) {
      const v = k / steps, theta = lerp(start + j * 0.04, end - j * 0.035, v);
      const w = Math.sin(Math.PI * v), dx = Math.cos(theta), dy = Math.sin(theta);
      const spacing = scale > 1 ? 0.76 : 1;
      const x = (8 + (34 - j * spacing * (0.9 + 1.7 * w)) * dx) * scale;
      const y = (-30 + (17 - j * spacing * (0.5 + 1.4 * w)) * dy) * scale + offsetY;
      const hot = w * fade, middle = j === 1;
      const width = scale * hot * (middle ? 0.78 : 0.28);
      const c = C[hot > 0.42 ? (middle ? 6 : 5) : 4];
      p.blend(x, y, c, hot * (middle ? 1 : 0.74));
      for (let d = 0.8; d < width; d += 0.75) {
        p.blend(x + dx * d, y + dy * d, c, hot);
        p.blend(x - dx * d, y - dy * d, C[4], hot);
      }
      if (middle && k % 5 === 0) p.glow(x, y, 5 * scale, C[3], 0.24 * hot / scale);
    }
  }
}

// A tapered stroke along a unit vector, thickest just behind its leading edge.
export function streak(p, C, x, y, dx, dy, from, to, width, alpha) {
  if (to <= from || alpha <= 0) return;
  for (let d = from; d < to; d += 0.6) {
    const u = (d - from) / (to - from), r = width * Math.sin(Math.PI * u ** 1.36) ** 0.84;
    const px = x + d * dx, py = y + d * dy;
    p.blend(px, py, C[u < 0.2 ? 4 : 6], alpha);
    for (let k = 0.7; k <= r; k += 0.8) {
      const c = C[k < 0.64 * r ? 6 : k < 0.84 * r ? 4 : 2];
      p.blend(px + dy * k, py - dx * k, c, alpha);
      p.blend(px - dy * k, py + dx * k, c, alpha);
    }
  }
}

export function cut(p, C, x, y, f) {
  if (f < 0 || f >= 4) return;
  const start = -76 + 53 * smooth(2, 4, f), end = lerp(-4, 44, clamp(f));
  const k = 0.54 + 0.46 * smooth(-1, 1, f) - smooth(2.3, 4, f);
  const dx = 0.6, dy = 0.8;
  streak(p, C, x, y, dx, dy, start, end, 5.2 * k, k);
  for (const r of [6, 15]) p.glowLine(x + (start + 6) * dx, y + (start + 6) * dy, x + (end - 5) * dx, y + (end - 5) * dy, r, C[2], 0.44 * k);
  p.glow(x + (end - 21) * dx, y + (end - 21) * dy, 31, C[3], 0.5 * k);
  p.glow(x - 18, y - 24, 37, C[4], 0.3 * k);
}

// The curved front holds while its jagged back breaks to the right.
export function impact(p, C, x, y, f, seed) {
  if (f < 0 || f >= 19) return;
  const R = new Rng(seed);
  const grow = 0.25 + 0.75 * smooth(-1, 4, f), burst = smooth(8, 12, f), hold = 1 - smooth(9, 12, f);
  if (hold > 0) {
    const h = (22 + 8 * burst) * grow, left = x - 15 - burst * 5;
    p.glow(x, y, 40, C[2], 0.65 * grow * hold);
    for (let i = -Math.floor(h); i <= h; i++) {
      const v = i / h, bow = left + v * v * 8 * grow, length = (1 - v * v) * 10 * grow;
      p.blend(bow, y + i, C[6], hold);
      if (i % 3 === 0) p.glow(bow, y + i, 8, C[3], 0.4 * hold);
      const gap = 2 + (1 - v * v) * (1 + smooth(3, 9, f) * 3);
      const inner = bow + gap + 8 * burst;
      for (let k = 0; k < length; k++) p.blend(inner + k, y + i, C[k < 2 ? 4 : 6], hold);
      if (i % 4 === 0) p.glow(inner, y + i, 9, C[4], 0.32 * hold);
    }
  }
  for (let i = 0; i < 17; i++) {
    const a = lerp(-1.37, 1.39, i / 16) + R.range(-0.08, 0.08);
    const dx = Math.cos(a), dy = Math.sin(a), delay = R.range(0, 1.3);
    const z = smooth(8 + delay, 12.5 + delay, f), k = (1 - smooth(9 + delay, 12 + delay, f)) * grow;
    const tooth = i === 0 || i === 6 || i === 9 || i === 15;
    const d = (R.range(12, 18) + (tooth ? 10 : 0) + 3 * smooth(4, 8, f)) * grow;
    const ox = x - 10 + 5 * grow + z * 11, oy = y + dy * 2 * grow, width = R.range(2.2, 4.3);
    if (k > 0) {
      const start = d * (z + smooth(3, 8, f) * 0.32);
      // The lower teeth skim the floor while the top peels away freely.
      const end = d + (38 - 20 * Math.max(0, dy)) * z;
      streak(p, C, ox, oy, dx, dy, start, end, width * k * (1 + 1.5 * z), k);
      p.glow(ox + dx * end * 0.7, oy + dy * end * 0.7, 13, C[z > 0.15 ? 2 : 3], k * 0.42);
    }
  }
  for (let i = 0; i < 26; i++) {
    const t = f - R.range(8.5, 11.6), life = R.range(4, 7.2);
    const a = lerp(-1.25, 0.42, i / 25) + R.range(-0.1, 0.1), dx = Math.cos(a), dy = Math.sin(a);
    // Keep the fan wide, shortening steep trajectories near the top edge.
    const range = R.range(38, 91) * (1 - 0.16 * dy * dy), len = R.range(9, 25);
    if (t <= 0 || t >= life) continue;
    const u = t / life, d = 10 + range * (1 - (1 - u) ** 2), k = 1 - u * u;
    const py = y + 6 * u * u, px = x + dx * d;
    streak(p, C, x, py, dx, dy, Math.max(3, d - len * k), d, 1.15 * k, k);
    p.glowLine(px - dx * len * k, py + dy * (d - len * k), px, py + dy * d, 4, C[2], k * 0.43);
  }
}

// A few longer splinters break out of the fan.
// [travel x, travel y, start frame, length]
const splinters = [
  [78, -84, 11.2, 24], [89, -81, 11.5, 27], [127, -79, 11, 31], [136, -76, 11.1, 28],
  [149, -49, 10.8, 19], [158, -9, 11.5, 23], [161, 19, 11.1, 28],
];
export function scatter(p, C, x, y, f) {
  for (const [vx, vy, start, len] of splinters) {
    const u = (f - start) / 4.3;
    if (u <= 0 || u >= 1) continue;
    const r = Math.hypot(vx, vy), dx = vx / r, dy = vy / r;
    const d = r * (1 - 0.84 * (1 - u) ** 5), k = Math.sin(Math.PI * u ** 0.62);
    const tail = d - len * k;
    p.glowLine(x + dx * tail, y + dy * tail, x + dx * d, y + dy * d, 4, C[1], 0.64 * k);
    streak(p, C, x, y, dx, dy, tail, d, 1.65 * k, 0.9 * k);
  }
}
