import { READY, fit, smooth, clamp, TAU, Rng, hex, lerp } from "../../core/index.js";
import { chapter, frame, track, ribbon, glint } from "../_chapter.js";
import { rim } from "../_seal.js";

export const meta = {
  ...chapter(1411, "debuff", "owl", "weaken", "盗贼", "猫头鹰", "降防", "降低防御", "one-shot"),
  name: "猫头鹰",
  desc: "金色双眼在头顶睁开，虹膜和瞳孔在强光中分开。四道淡蓝光环依次下落，在脚边摊成一道光幕。",
  size: [210, 134], origin: [47, 99], duration: 62 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#7b3621", "#ca7122", "#ffb128", "#ffdd43", "#fff798", "#fffdd5", "#ffffff"], seed: 13, fall: ["#213889", "#3964cd", "#729df8", "#94cfff", "#c8e4ff", "#e7f8ff", "#ffffff"] },
};

const X = 99;
const rest = { ...READY, weapon: "dagger", sa: 0.3, bx: 10, by: -25 };
const raise = { ...rest, fx: -5, fy: -16, lean: -2, bx: 12, by: -35, sa: 2.4 };
export const act = {
  target: { x: X },
  poses: track([[-6, rest], [0, raise], [8, raise], [10, { ...raise, bx: 17, by: -28, lean: 5 }, "snap"],
    [17, { ...raise, bx: 13, by: -26, lean: 3 }], [24, rest]]),
};

const iris = hex("#513314");
function eyes(p, C, x, f) {
  if (f >= 32) return;
  const k = smooth(-1, 1.4, f) * (1 - smooth(20, 32, f));
  const open = smooth(1, 8, f), close = smooth(19, 30, f);
  for (const sign of [-1, 1]) {
    const cx = x + sign * (11.8 - close * 1.6), cy = -59 + close * 8, r = 11.6 * (1 - close * 0.45);
    const pupil = 3.12 * open;
    p.disc(cx, cy, r, d => C[d < 0.67 ? 6 : d < 0.89 ? 4 : 3], d => k * (1 - smooth(0.91, 1, d)));
    p.glowRing(cx, cy, r * 0.8, 10, C[3], 0.87 * k);
    if (pupil > 0.35) {
      p.disc(cx - sign * 0.88, cy, pupil, iris, k);
      if (pupil > 1.7) p.blend(cx - sign * 0.88 - 1, cy - 1, C[5], k * 0.86);
    }
    const orbit = smooth(3, 6, f) * (1 - smooth(8, 14, f)), radius = 11 + 9 * smooth(4, 12, f);
    if (orbit > 0) {
      p.ring(cx, cy, radius, 1.4, C[3], orbit);
      p.glowRing(cx, cy, radius, 4, C[2], orbit * 0.8);
    }
    const a = sign < 0 ? Math.PI : 0;
    ribbon(p, C, cx, cy, r * 1.24, r * 1.11, a - 0.74, a + 0.74, 1, k * 0.61);
    glint(p, C, cx + sign * 6, cy - 7, 5, orbit);
  }
}

export function descent(p, C, x, f, seed, back) {
  if (f < 22 || f >= 61) return;
  const R = new Rng(seed);
  for (let i = 0; i < 4; i++) {
    const q = (f - 22 - i * 5.6) / 18.5;
    if (q <= 0 || q >= 1) continue;
    const y = lerp(-69, -1, q), r = 12 + q * 18, k = Math.sin(q * Math.PI) ** 0.44;
    rim(p, C, x, y, r, 0.124, k, back, 0, true);
    glint(p, C, x + r * Math.cos(7 * q + i * 2), y + (back ? -2 : 2), 3, k);
  }
  const l = smooth(30, 42, f) * (1 - smooth(48, 61, f)), r = 19 + 29 * smooth(34, 59, f);
  if (l <= 0) return;
  const h = 32 * l;
  for (let i = 0; i <= 176; i++) {
    const a = (i / 352 + (back ? 0.5 : 0)) * TAU;
    const dx = Math.cos(a), dy = Math.sin(a), xx = x + dx * r, yy = dy * r * 0.2;
    const v = (0.16 + Math.abs(dx) ** 9 * 0.8) * l;
    for (let j = 0; j < h; j++) p.blend(xx, yy - j, C[3], v * (1 - j / h) ** 1.5);
  }
  for (let i = 0; i < 17; i++) {
    const a = R.range(0, TAU), t = (f / 14 + R.next()) % 1;
    if ((Math.sin(a) < 0) !== back) continue;
    const xx = x + r * 0.68 * Math.cos(a), y = -58 * (1 - t);
    p.line(xx, y - 8, xx, y, C[5], u => u * l * Math.sin(t * Math.PI) * 0.78);
  }
  rim(p, C, x, 0, r, 0.2, l, back, 0, true);
  p.glow(x + (back ? 1 : -1) * r, -2, 17, C[2], l * 0.72);
}

export function drawBack(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  const k = smooth(7, 11, f) * (1 - smooth(26, 55, f));
  p.glowLine(x, -37, x, -5, 38, C[3], 0.93 * k);
  p.glow(x, -24, 58, C[4], 0.48 * k);
  descent(p, fit(o.fall, 7), x, f, o.seed, true);
}

export function draw(p, t, o) {
  const f = frame(t), x = o.targetX ?? X;
  eyes(p, fit(o.palette, 7), x, f);
  descent(p, fit(o.fall, 7), x, f, o.seed, false);
}
