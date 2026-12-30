import { READY, Rng, smooth, clamp } from "../../core/index.js";
import { track, ribbon } from "../_chapter.js";
import { streak } from "./_blade.js";

const ready = { ...READY, weapon: "spear", sa: -0.4, fx: 10, fy: -23, bx: -3, by: -20, ffx: 9, fbx: -8 };
const cock = { ...ready, lean: -2, crouch: 3, fx: -2, fy: -24, sa: -0.12 };
const drive = { ...ready, lean: 7, crouch: 5, x: 3, fx: 18, fy: -22, sa: 0, ffx: 11, fbx: -10 };
export function thrusts(beats) {
  const keys = [[-8, ready]];
  for (const [i, n] of beats.entries()) {
    keys.push([n - 4, cock], [n - 1, { ...drive, sa: i % 2 ? -0.04 : 0.01 }, "snap"], [n + 3, drive]);
  }
  keys.push([beats.at(-1) + 11, ready]);
  return track(keys);
}

// The fine edges flare out behind a narrow point, then close into a thread.
export function pierce(p, C, x, y, age, length, width, seed) {
  if (age < 0 || age >= 8) return;
  const R = new Rng(seed), z = smooth(0, 2.3, age), k = 1 - smooth(4.5, 8, age);
  const tip = x + (z - 0.56) * 67, root = tip - length * (0.6 + 0.4 * z);
  const w = width * (1 - 0.92 * smooth(1.7, 6, age));
  for (let j = -8; j <= 8; j++) {
    const dy = j / 8 * w * R.range(0.8, 1.5), from = root + R.range(0, 0.51) * length;
    const to = tip - Math.abs(j) * R.range(0.15, 1.1);
    const len = Math.hypot(to - from, dy);
    streak(p, C, from, y + dy, (to - from) / len, -dy / len, 0, len, (j ? 0.95 : 2.6) * k, k);
  }
  p.glowLine(root + 22, y, tip - 9, y, 10 + w * 0.63, C[2], k * 0.73);
  p.glow(tip - 19, y, w * 2.6 + 9, C[4], k * 0.74);
}

// Small contacts leave space for the crossing strokes on either side.
export function chip(p, C, x, y, f, seed) {
  if (f < 0 || f >= 16) return;
  const R = new Rng(seed), grow = smooth(-1, 3, f), fade = 1 - smooth(6, 11, f);
  ribbon(p, C, x + 6, y, 15, grow * 16, 1.9, 4.24, 1.68 * fade, grow * fade);
  p.glow(x, y, 21, C[3], grow * fade * 0.79);
  for (let j = 0; j < 13; j++) {
    const a = R.range(-1.36, 0.71), size = R.range(7, 22), dist = R.range(28, 62);
    const u = clamp((f - R.range(5, 8)) / 8);
    const end = size * grow + dist * (1 - (1 - u) ** 2);
    const width = (1 - u) * (2.4 - 1.8 * u);
    streak(p, C, x - 6, y, Math.cos(a), Math.sin(a), Math.max(0, end - size), end, width, grow * (1 - u));
  }
}

// Contact fragments can fly back against the thrust or out along the floor.
export function filings(p, C, x, y, a, seed, vertical = false) {
  if (a < 0 || a >= 23) return;
  const R = new Rng(seed);
  for (let j = 0; j < (vertical ? 103 : 67); j++) {
    const u = (a - R.range(0, 4)) / R.range(7, 19);
    const vx = vertical ? R.range(-71, 62) : R.range(-126, 29);
    const vy = R.range(5, vertical ? 112 : 62), w = R.range(0.4, 1.45);
    if (u < 0 || u > 1) continue;
    const d = 1 - (1 - u) ** 2.7, k = clamp((1 - u) * 2.5);
    const px = x + vx * d, py = y - vy * (1 - (1 - u) ** 2) + 18 * u * u;
    p.disc(px, py, w * k, C[j % 4 ? 5 : 3], k);
    p.line(px, py, px - 0.07 * vx * k, py + 0.052 * vy * k, C[4], v => (1 - v) * k);
    p.glow(px, py, 4 + 3 * w, C[2], 0.72 * k);
  }
}
