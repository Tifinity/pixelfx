import { READY, fit, clamp, smooth, lerp } from "../../core/index.js";
import { track, hit, echo, glint, gold } from "../_chapter.js";
import { impact } from "./_blade.js";

const near = 93, far = 157, AGAIN = 15;
const ready = { ...READY, weapon: "sword", fx: 6, fy: -23, sa: -0.49, bx: 14, by: -24, lean: 3, wl: 0.86 };
const back = { ...ready, lean: -2, crouch: 6, fx: -12, fy: -17, bx: 10, by: -25, sa: 3.06, turn: 1.02, fbx: -10, ffx: 10 };
const close = { ...back, fx: -2, fy: -19, wl: 0.21, sa: 0.32, lean: 3, armsFront: true };
const through = { ...ready, lean: 7, crouch: 5, fx: 17, fy: -23, sa: -0.04, bx: -6, by: -18, toeB: true, ffx: 10, fbx: -10, wl: 1 };

export function sweepAct(twice) {
  const offset = twice ? AGAIN : 0;
  const keys = [[-9, ready], [-1, back], [0, close, "snap"], [2, through, "snap"], [7, through]];
  if (twice) keys.push([12, { ...back, fy: -24, sa: -2.95 }, "snap"], [15, close, "snap"], [17, through, "snap"], [22, through]);
  keys.push([offset + 12, { ...through, fx: 13, fy: -19, sa: 0.4 }], [offset + 18, ready]);
  return { targets: [{ x: near }, { x: far }], poses: track(keys), hits: twice ? [hit(3, 1.7, 1), hit(18, 2.2, 1.8)] : [hit(3, 2)] };
}

// The beam travels around a very wide, low ellipse. The leading edge
// passes both targets before the trailing end leaves the swordsman.
function scythe(p, C, f, high) {
  if (f < 0 || f >= 10) return;
  const start = -3.37 + 2.7 * smooth(2.2, 10, f), end = lerp(-2.39, -0.22, clamp(f / 6));
  const k = smooth(-1, 1.6, f) * (1 - smooth(6.4, 10, f)), cx = 106, cy = -4 - high;
  const count = Math.ceil((end - start) * 235);
  for (let i = 0; i < count; i++) {
    const a = lerp(start, end, i / count), u = Math.cos(a), v = Math.sin(a);
    const x = cx + 150 * u, y = cy + 22 * v + (high ? u * 2 : -u * 1.8);
    const w = Math.sin(i / count * Math.PI) ** 0.72, l = w * k;
    p.blend(x, y, C[l > 0.31 ? 6 : 3], k);
    p.blend(x, y - 1, C[3], l);
    p.blend(x, y + 1, C[2], 0.85 * l);
    p.blend(x + u * 3, y + v * 3, C[3], l * (0.44 + 0.35 * u));
    if (i % 6 === 0) p.glow(x, y, 3 + 7 * w, C[2], 0.54 * l);
  }
  glint(p, C, cx + 150 * Math.cos(end - 0.17), cy + 22 * Math.sin(end - 0.17), 4, k, 3);
}

export function drawSweep(p, f, o, twice) {
  const C = fit(o.palette, 7), G = fit(gold, 7), last = f - (twice ? AGAIN : 0);
  const [a, b] = o.contacts ?? [near, far];
  scythe(p, C, f, 0);
  if (twice) scythe(p, C, last, 4);
  for (const [i, x] of [a, b].entries()) {
    const age = f - 3 - i * 0.24;
    if (age < 0) continue;
    const k = smooth(-0.2, 2.3, age) * (1 - smooth(6, twice ? 21 : 11, age));
    p.glow(x, -24, 66, C[1], k * 0.94);
    p.glow(x, -24, 25, C[3], k * 0.74);
    if (twice && age < AGAIN) {
      // First contact stays compact. Only the second pass throws splinters.
      const r = 5 + 13 * smooth(0, 6, age), fade = 1 - smooth(9, 14, age);
      p.arc(x, -24, r, 1.8, 1.91, 4.28, G[5], fade);
      glint(p, G, x - 4, -23, 12, fade);
      p.glow(x - 7, -22, 23, C[4], 0.8 * fade);
    }
    impact(p, G, x, -24, (last - 7.85 - 0.38 * i) * 0.98, o.seed + i * 43);
  }
  if (twice) echo(p, G, a, -25, last - 18, 49, 0.92);
}
