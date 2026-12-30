// All timings in this set are keyed on 30 Hz footage. Keep the source
// position on the card, independent from its own clock (e.g. a status loop).
import { TAU, clamp, smooth, lerp } from "../core/index.js";

export const gold = ["#8c3821", "#df622a", "#ffa348", "#ffcb6b", "#ffe6a2", "#fff5cc", "#ffffff"];
export const frost = ["#253072", "#385bd6", "#5997ff", "#8eceff", "#bfeeff", "#e7f9ff", "#ffffff"];
export const chapter = (chapterFrame, ...tags) => ({
  chapterFrame, fps: 30, tags: ["therion", "泰里翁", "八方旅人", ...tags],
});
export const frame = (t) => t * 30 + 1e-7;
export const track = (keys) => keys.map(([f, pose, how]) => [f / 30 + (f < 0 ? 1e-9 : 0), pose, how]);
export const hit = (f, amp = 1.5, push = 1.45) => ({
  t: f / 30, shake: 0.14, amp, push, flash: 0, straw: 0,
});

// Thin tipped strokes on an ellipse. Tilt slopes the entire blade down on
// its approach. The narrow centre line is still visible with light disabled.
export function ribbon(p, C, x, y, rx, ry, a0, a1, w, k, slope = 0) {
  if (k <= 0.01 || w <= 0 || a1 <= a0) return;
  const n = Math.ceil((a1 - a0) * Math.max(rx, ry) * 1.45);
  for (let i = 0; i < n; i++) {
    const u = i / n, a = lerp(a0, a1, u), dx = Math.cos(a), dy = Math.sin(a);
    const px = x + rx * dx, py = y + ry * dy + rx * dx * slope;
    const edge = Math.sin(u * Math.PI) ** 0.66, r = w * edge;
    const mag = Math.hypot(ry * dx, rx * dy) || 1;
    const nx = ry * dx / mag, ny = rx * dy / mag;
    const alpha = Math.min(1, edge * 3.4) * k;
    p.blend(px, py, C[edge > 0.32 ? 6 : 4], alpha);
    for (let v = 0.65; v <= r; v += 0.78) {
      const c = C[v < r * 0.62 ? 6 : v < r * 0.86 ? 4 : 2];
      p.blend(px - nx * v, py - ny * v, c, alpha);
      p.blend(px + nx * v, py + ny * v, c, alpha);
    }
    if (i % 5 === 0) p.glow(px, py, 4 + r * 1.5, C[2], edge * k * 0.37);
  }
}

// A hit leaves three separated pieces of a gilded circle. They grow thinner
// and move apart as the sparks overtake them.
export function echo(p, C, x, y, f, reach = 52, spin = 0) {
  if (f < 0 || f >= 14) return;
  const u = f / 14, k = 1 - smooth(0.46, 1, u), r = reach * (1 - 0.76 * (1 - u) ** 2.4);
  for (let i = 0; i < 3; i++) {
    const a = spin + (i * TAU) / 3 + 0.36 * u, w = (1 - u) * 2.5;
    ribbon(p, C, x, y, r, r, a, a + 1.9 - u * 0.68, w, k);
    if (u < 0.48) ribbon(p, C, x, y, r - 4, r - 4, a + 0.35, a + 1.56, w * 0.38, k * (0.62 - u));
  }
}

export function glint(p, C, x, y, r, k, aspect = 1) {
  if (k <= 0.01) return;
  const len = Math.max(r, r * aspect);
  for (let i = 1; i < len; i++) {
    const a = clamp(1 - i / r) * k, b = clamp(1 - i / (r * aspect)) * k;
    if (a > 0) { p.blend(x, y - i, C[5], a); p.blend(x, y + i, C[5], a); }
    if (b > 0) { p.blend(x - i, y, C[5], b); p.blend(x + i, y, C[5], b); }
  }
  p.blend(x, y, C[6], k);
  p.glow(x, y, 3 + r * 1.4, C[3], k * 0.7);
}
