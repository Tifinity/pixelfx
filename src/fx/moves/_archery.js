import { READY, fit, lerp, smooth, TAU } from "../../core/index.js";
import { track, glint, echo, hit } from "../_chapter.js";
import { targets } from "../_therion.js";
import { impact } from "./_blade.js";

export const shafts = ["#a64119", "#df6e13", "#ffa737", "#ffcf5a", "#ffed8d", "#fffcd2", "#ffffff"];
const rest = { ...READY, weapon: "bow", sa: -0.53, fx: 11, fy: -20, bx: 6, by: -17 };
const draw = { ...rest, sa: 0, crouch: 3, lean: -1, fx: 16, fy: -28, bx: -3, by: -29, pull: true, nocked: true, ffx: 11, fbx: -8 };
const release = { ...draw, lean: 3, fx: 19, bx: -9, by: -32, pull: false, nocked: false };

// [loose, arrival, target index, height, evaded]. Shots can overlap in flight
// and an evasion still plays both the bowstring and the arrow.
export function volley(xs, shots) {
  const poses = [[-8, rest]], hits = [];
  for (const [start, end, at, y, avoid] of shots) {
    const lift = (y + 25) * 0.4;
    poses.push([start - 3, { ...draw, fy: -28 + lift, by: -29 + lift }],
      [start - 1, { ...draw, fy: -28 + lift, by: -29 + lift }],
      [start, { ...release, fy: -28 + lift, by: -32 + lift }, "snap"], [start + 4, release]);
    if (!avoid) hits.push({ ...hit(end, 1.35, 1.7), at, y });
  }
  poses.push([shots.at(-1)[0] + 13, rest]);
  return { targets: targets(xs), poses: track(poses), hits, follow: 0 };
}

function bowWave(p, C, f) {
  if (f < 0 || f > 12) return;
  const x = 32 + f * 1.2;
  for (const [i, delay] of [0, 2.5].entries()) {
    const u = (f - delay) / 9.5;
    if (u <= 0 || u >= 1) continue;
    const ry = 8 + 28 * Math.sin(u * 1.49), v = Math.sin(Math.PI * u) ** 0.69;
    for (let j = 0; j < 172; j++) {
      const a = TAU * j / 172, dx = 0.24 * ry * Math.cos(a), dy = ry * Math.sin(a);
      const k = v * (0.55 + 0.45 * Math.cos(7 * a - 16 * u)) * (1 - 0.4 * i);
      const px = x + dx - i * 10, py = dy - 22;
      p.blend(px, py, C[5], k);
      if (k > 0.26 && j % 4 === 0) p.glow(px, py, 4, C[3], k * 0.47);
    }
    glint(p, C, x - i * 10, -22 - ry, 4.2, v * 0.8);
  }
}

function arrow(p, C, x, y, k) {
  // Long open barbs and two short fletchings remain visible against a bright hit.
  p.glowLine(x - 32, y, x - 3, y, 6, C[3], 0.76 * k);
  for (let j = -1; j <= 1; j++) p.line(x - 33, y + j, x - 4, y + j, C[j === 0 ? 6 : 4], k * (j ? 0.8 : 1));
  p.poly([[x, y], [x - 9, y - 4], [x - 7, y], [x - 9, y + 4]], C[6], k);
  for (const s of [-1, 1]) {
    p.line(x, y, x - 10, y + s * 4, C[5], k);
    for (const n of [0, 4]) p.poly([[x - 25 - n, y], [x - 29 - n, y + s * 3], [x - 33 - n, y + s * 3], [x - 30 - n, y]], C[5], k);
  }
  p.glow(x - 30, y, 9, C[4], k);
  p.glow(x - 4, y, 7, C[4], k * 0.7);
}

export function arrows(p, f, o, xs, shots) {
  const C = fit(o.palette, 7);
  for (const [start, end, at, y, avoid] of shots) {
    const a = f - start, b = f - end, x = (o.contacts ?? xs)[at];
    if (a < 0 || b >= 23) continue;
    bowWave(p, C, a);
    if (b < (avoid ? 4 : 1)) {
      const u = (a + 1) / (end - start + 1);
      arrow(p, C, lerp(34, x, Math.min(u, 1)) + (avoid ? Math.max(0, b) * 13 : 0), y,
        1 - smooth(0, avoid ? 4 : 1, b));
    }
    if (!avoid && b >= 0) {
      echo(p, C, x, y, b * 0.75, 53, at * 0.9 - 0.3);
      impact(p, C, x, y, b, o.seed + start);
    }
  }
}
