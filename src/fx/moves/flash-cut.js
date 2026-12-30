import { READY, fit, smooth, clamp, lerp } from "../../core/index.js";
import { chapter, frame, track, hit, echo, glint } from "../_chapter.js";
import { pressure, violet } from "../shadow/_pressure.js";
import { streak, impact } from "./_blade.js";
import { embers } from "../_plumes.js";

export const meta = {
  ...chapter(6461, "flash", "charge", "beam", "slash", "一闪", "管家", "全体", "one-shot"),
  name: "一闪",
  desc: "紫色蓄力焰收向刀身，一道尖细的橙线迅速撑开，斜贯一排目标。白金强光停留片刻，两处冲击环依次散尽。",
  size: [352, 188], origin: [79, 132], duration: 64 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#7d1a2a", "#dc3217", "#ff661d", "#ffad49", "#ffd98a", "#fff0b8", "#ffffff"], seed: 29, smoke: violet },
};

const A = 101, B = 164;
const ready = { ...READY, weapon: "dagger", fx: 6, fy: -20, bx: 12, by: -23, lean: 4, crouch: 4, sa: -0.5 };
const coil = { ...ready, lean: 1, crouch: 7, fx: -5, fy: -17, bx: 8, by: -26, sa: 2.45, ffx: 9, fbx: -9 };
const high = { ...ready, lean: -2, fx: -10, fy: -32, sa: -2.72, bx: 12, by: -28, crouch: 2 };
const low = { ...ready, fx: 18, fy: -21, sa: 0.28, bx: -4, lean: 7, toeB: true, crouch: 6, ffx: 10, fbx: -11 };
export const act = {
  targets: [{ x: A }, { x: B }],
  poses: track([[0, ready], [9, coil], [13, high, "snap"], [15, { ...low, fx: 14, fy: -31, sa: -0.19 }, "snap"],
    [17, low, "snap"], [35, low], [46, ready]]),
  hits: [{ ...hit(18, 3.32, 2.45), shake: 0.26, flash: 0.04 }],
};

export function drawBack(p, t, o) {
  const f = frame(t);
  pressure(p, fit(o.smoke, 7), f + 24, o.seed, true, 1 - smooth(12, 23, f), 1.34 - smooth(0, 18, f));
}

// A single orange thread, a long white spindle, then nothing but the two
// lit silhouettes. The flash outlasts the stroke by almost a second.
function blade(p, C, f) {
  if (f < 13 || f >= 21) return;
  const end = lerp(-33, 287, clamp((f - 13.35) / 3.92));
  const start = lerp(-21, 284, smooth(15.77, 21, f)), k = 1 - smooth(18, 21, f);
  const dx = 0.9615, dy = 0.2747, x = -45, y = -73;
  const swell = smooth(14, 16.7, f) * (1 - smooth(17, 20, f));
  for (const off of [-4, 3, 0]) {
    const r = off ? 0.92 : 1.16 + 10.2 * swell;
    const top = off ? start + 9 : start, tail = off ? end - 34 : end;
    if (tail <= top) continue;
    streak(p, C, x, y + off, dx, dy, top, tail, r, off ? 0.82 * k * swell : k);
  }
  if (end > start) {
    const x0 = x + dx * start, y0 = y + dy * start, x1 = x + dx * end, y1 = y + dy * end;
    p.glowLine(x0, y0, x1, y1, 7 + 17 * swell, C[2], 0.86 * k);
    glint(p, C, lerp(x0, x1, 0.52), lerp(y0, y1, 0.52), 14, swell, 0.72);
  }
}

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  pressure(p, fit(o.smoke, 7), f + 24, o.seed, false, 1 - smooth(12, 18, f), 1);
  blade(p, C, f);
  if (f < 17.5) return;
  const k = 1 - smooth(27, 56, f);
  p.glowLine(A - 12, -29, B + 18, -24, 80, C[2], k * 0.65);
  for (const [i, x] of [A, B].entries()) {
    const age = f - 18 - i * 0.62;
    p.glow(x, -26, 36, C[4], k * (1.18 - smooth(2, 23, age) * 0.75));
    glint(p, C, x, -25, 14, k, 1.24);
    impact(p, C, x, -24, (age - 7) * 0.84, o.seed + i * 14);
    embers(p, C, x, -19, age - 20, o.seed + i * 14, 24, 68, 19);
    echo(p, C, x, -28, (age - 21.5) * 0.86, 50, 1.68 * i);
  }
}
