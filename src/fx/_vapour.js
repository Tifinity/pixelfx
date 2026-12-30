import { Rng, lerp, clamp } from "../core/index.js";

// A periodic field sampled along two moving axes. The broad flow bends
// smaller veins. Sample once per pixel, including through the thinning edge.
const rng = new Rng(152), field = Float32Array.from({ length: 4096 }, () => rng.range(-1, 1));
export function flow(x, y) {
  const i = Math.floor(x), j = Math.floor(y), a = i & 63, b = (i + 1) & 63;
  const lo = (j & 63) << 6, hi = ((j + 1) & 63) << 6, u = x - i, v = y - j;
  const h = u * u * (3 - 2 * u);
  return lerp(lerp(field[lo + a], field[lo + b], h), lerp(field[hi + a], field[hi + b], h), v * v * (3 - 2 * v));
}

export function gas(p, C, x, y, w, h, t, seed, k, heat, floor = 0) {
  if (k < 0.01 || w < 1 || h < 1) return;
  const W = w * 1.22, H = h * 1.22;
  p.each(x - W, y - H, x + W, Math.min(y + H, floor), (px, py, sx, sy) => {
    const dx = (px - x) / W, dy = (py - y) / H, r = dx * dx + dy * dy;
    if (r > 1 || py > floor) return;
    const u = (px - x) * 0.127 + (seed & 63), v = (py - y) * 0.126 + 0.134 * t;
    const drift = flow(u, v), twist = flow(v * 1.51, u * 1.17 + 0.043 * t);
    const curl = flow(2.92 * u + twist * 1.05 - t * 0.081, 2.68 * v + drift * 0.89);
    const lace = 1 - Math.min(1, Math.abs(twist + 0.69 * curl + drift * 0.71) * 2.2);
    const d = 0.77 - r + 0.26 * drift + 0.18 * curl + 0.19 * lace - 0.32 * (1 - heat);
    if (d <= 0) return;
    const a = clamp(d * 1.48) * k * clamp((1 - r) * 6);
    const bright = clamp(0.31 * d + 0.21 * lace + 0.22 * heat + 0.1 * twist + 0.1 * curl);
    p.blendPx(sx, sy, C[Math.floor(1 + 5 * bright)], a * 0.76);
    p.add(sx, sy, C[4], a * (bright * bright * 0.38 + heat * 0.13 + 0.05));
  });
  p.glow(x, y, Math.max(w, h) * 1.46, C[2], k * (0.13 + 0.22 * heat));
}

// Tile in the direction of rising smoke. The two samples trade places
// every period, so advection continues across the end of a looping aura.
export function plume(p, C, phase, seed, width, height, k) {
  if (k < 0.005) return;
  const ph = phase - Math.floor(phase);
  const a = ph * Math.PI * 2, vx = Math.cos(a) * 1.1, vy = Math.sin(a);
  const ox = seed & 63, oy = (seed * 7) & 63;
  p.each(-width, -height, width, 0, (x, y, sx, sy) => {
    const u = x / width, v = -y / height;
    const q = 1 - u * u * 1.24 - (v - 0.28) ** 2 * 2.48;
    if (q < -0.28 || v <= 0 || v >= 1 || Math.abs(u) >= 1) return;
    const X = 3.61 * u + ox, Y = -4.2 * v + oy;
    const broad = flow(X + vx, Y + vy);
    const U = X * 1.67 + 0.96 * broad, V = Y * 1.84;
    const lift = lerp(flow(U, V + 8 * ph), flow(U, V + 8 * (ph - 1)), ph);
    const curl = flow(2.19 * U + 1.54 * lift - vx, V + 1.35 * broad - vy);
    const d = q * 0.73 + broad * 0.52 + lift * 0.43 + curl * 0.23;
    if (d < 0.04) return;
    const edge = clamp((1 - Math.abs(u)) * 10) * clamp((1 - v) * 11) * clamp(v * 48);
    const opacity = clamp((d - 0.04) * 1.24) * k * edge;
    const heat = clamp(0.28 + d * 0.33 + 0.16 * curl + 0.15 * u - v * 0.19);
    p.blendPx(sx, sy, C[Math.floor(heat * 5)], 0.81 * opacity);
    p.add(sx, sy, C[3], heat * opacity * 0.57);
  });
}
