import { READY, TAU, smooth, fit, lerp } from "../../core/index.js";
import { frame, glint, track } from "../_chapter.js";
import { rim, ward } from "../_seal.js";
import { offset } from "../_therion.js";

const X = 111;
const sweep = { ...READY, fx: 13, fy: -30, bx: -12, by: -20, crouch: 3, lean: 2, ffx: 9, fbx: -8 };
const turn = { ...sweep, fx: 9, fy: -38, bx: 6, by: -34, crouch: 0, lean: -2, ffy: -5 };
const rest = { ...READY, yaw: TAU };
export const spin = {
  target: { x: X }, follow: 0,
  poses: track([[-5, READY], [0, sweep], [7, { ...turn, yaw: 1.4 }],
    [12, { ...turn, yaw: 3.16, fy: -36, by: -27 }], [18, { ...sweep, yaw: 5.26 }],
    [22, { ...sweep, yaw: TAU }], [30, rest]]),
};

// Stems keep their screen thickness as the five lines turn through the
// near and far halves of the staff. Free notes continue to rise off the rim.
function note(p, C, x, y, k, slant, size, double) {
  if (k < 0.03) return;
  const w = size * 6, h = size * 10, dx = Math.sin(slant), dy = Math.cos(slant);
  const colour = C[k > 0.77 ? 6 : 5];
  const stroke = (a, b, c, d) => {
    const n = Math.ceil(Math.hypot(c - a, d - b) * 1.16);
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = lerp(a, c, t), v = lerp(b, d, t);
      p.blend(x + u * dy + v * dx, y - u * dx + v * dy, colour, k);
    }
  };
  stroke(0, -h, double ? w : w * 0.64, double ? -h - 1 : -h + 2.5);
  stroke(0, 1 - h, double ? w : w * 0.64, double ? -h : -h + 3.5);
  for (const n of double ? [0, 1] : [0]) {
    const b = w * n, a = b - 1.4 * size, v = -n;
    stroke(b, v, b, v - h);
    const cx = x + a * dy + v * dx, cy = y - a * dx + v * dy;
    p.disc(cx, cy, 1.93 * size, colour, k);
    p.disc(cx - size, cy + 0.56, 1.36 * size, C[4], k);
    p.glow(cx, cy, 5 * size, C[2], k * 0.9);
  }
  p.glow(x + dx * -h, y + dy * -h, 8 * size, C[2], k * 0.48);
}

function staff(p, C, f, back, pace) {
  if (f < 0 || f > 38) return;
  const a = smooth(-1, 7, f), open = smooth(8, 23, f);
  const k = smooth(-1, 2, f) * (1 - smooth(17, 29, f));
  const r = 15 + 32 * a + open * 19;
  const rotation = f * pace, tilt = 0.18 * Math.cos(rotation * 0.84);
  function pos(t, line) {
    const dx = Math.cos(t), dy = Math.sin(t);
    const ring = r + line * (1.1 + 2.4 * (1 - a));
    const x = ring * dx, y = -5 - 12 * a - 7 * open + ring * dy * 0.155 - x * tilt - line * (1 + 3.5 * a);
    return [x, y];
  }
  if (k > 0) {
    for (let line = -2; line <= 2; line++) {
      for (let i = 0; i < 292; i++) {
        const theta = Math.PI * (i / 292 + (back ? 1 : 0));
        if (theta % Math.PI > 0.6 + a * 3.2) continue;
        const [x, y] = pos(theta, line);
        const alpha = k * (back ? 0.52 : 0.9) * (0.74 + 0.26 * Math.cos(theta * 5 - rotation * 5));
        p.blend(x, y, C[4], alpha);
        if (i % 10 === 0) p.glow(x, y, 4.6, C[2], alpha * 0.45);
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    const theta = rotation + i * TAU / 10;
    if ((Math.sin(theta) < 0) !== back) continue;
    const age = f - 13 - i * 0.66, v = smooth(-2, 15, age);
    const [x, y] = pos(theta, i % 3 - 2);
    const light = smooth(-0.5, 2.6, f) * (1 - smooth(3, 17, age));
    note(p, C, x * (1 + 0.26 * v), y - (22 + 15 * Math.sin(i * 4)) * v, light * (back ? 0.77 : 1),
      tilt - Math.cos(theta) * 0.47, back ? 0.82 : 1.22, i % 3 !== 0);
  }
}

export function dance(p, t, o, back, green) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  staff(p, C, f, back, green ? -0.107 : 0.141);
  const k = smooth(5, 10, f) * (1 - smooth(29, 49, f));
  if (back) {
    p.glow(0, -22, 54, C[2], k * 0.68);
    p.glowLine(x, -36, x, -6, 34, C[2], k * 0.84);
  }
  if (f >= 8 && f < 30) {
    const u = (f - 8) / 22, r = 11 + 60 * (1 - (1 - u) ** 2);
    rim(p, C, 0, -1, r, 0.19, 1 - u, back, f * 0.64);
    if (!back) glint(p, C, 0, -17, 14, (1 - u) ** 2, 1.9);
  }
  ward(offset(p, x), C, f - 19, o.seed, back, 62);
  if (!back) p.glow(x, -24, 22, C[3], k * 0.46);
}
