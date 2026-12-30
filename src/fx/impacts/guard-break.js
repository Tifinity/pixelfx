import { READY, fit, Rng, smooth, clamp, TAU, lerp } from "../../core/index.js";
import { chapter, frame, track, glint, echo, gold } from "../_chapter.js";
import { callout } from "../ui/_lettering.js";
import { impact } from "../moves/_blade.js";

export const meta = {
  ...chapter(1240, "shield", "shatter", "break", "破防", "破盾", "击破防御", "击破要害", "one-shot"),
  name: "击破要害",
  desc: "盾光骤亮，蓝色碎片和白星在击破提示周围悬住。字样化为白光后，残片加速散落，金环和火星从命中处迸出。",
  size: [222, 146], origin: [111, 104], duration: 65 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#25245a", "#485dba", "#5882fc", "#94b9ff", "#c0d4ff", "#e6f3ff", "#ffffff"], seed: 32 },
};

const ready = { ...READY, weapon: "sword", sa: -0.2, offWeapon: "shield", wl: 0.7, bx: 13, by: -22, sb: 0, fx: 4, fy: -20 };
const hurt = { ...ready, lean: -5, fx: -7, fy: -18, bx: 8, by: -24, sa: 0.36, hx: -1, crouch: 5, fbx: -9 };
const sag = { ...ready, lean: 6, crouch: 6, hy: 2, fx: 6, fy: -14, bx: 14, by: -17, sa: 0.49 };
export const act = {
  poses: track([[-4, ready], [0, hurt, "snap"], [37, hurt], [42, { ...hurt, hy: -1, lean: -7 }, "snap"], [51, sag]]),
  hits: [{ t: 0, shake: 0.16, amp: 2.3, target: false }],
};

// Limiting motion to the outer shards preserves the hit pause without
// freezing the callout. Everything takes off again when the white ink fades.
function splinters(p, C, f, seed) {
  if (f > 51) return;
  const R = new Rng(seed);
  for (let i = 0; i < 68; i++) {
    const a = (i + R.next()) * TAU / 68, dx = Math.cos(a), dy = Math.sin(a);
    const distance = R.range(26, 58), size = R.range(2, 6), phase = R.range(0, TAU);
    const u = clamp(f / 6), rush = smooth(36, 51, f), hold = smooth(4, 40, f);
    const k = smooth(-0.5, 2, f) * (1 - smooth(36 + R.range(0, 6), 51, f));
    const d = 7 + distance * (0.74 * (1 - (1 - u) ** 3) + 0.26 * hold + 0.66 * rush);
    const x = dx * d, y = -27 + dy * d * (dy > 0 ? 0.56 : 0.78) + 8 * rush;
    if (i % 3 !== 0) {
      const blink = 0.51 + 0.47 * Math.sin(phase + f * 0.35);
      glint(p, C, x, y, 1 + blink * 3.8, k * (0.44 + 0.56 * blink));
      continue;
    }
    const rot = phase + u * 0.81 + hold * 0.58 + rush * 2;
    const w = Math.cos(rot) * size, h = Math.sin(rot) * size;
    const tip = [x + w * 1.27, y + h * 1.27], L = [x - w - h * 0.86, y - h + w * 0.86];
    const B = [x - w * 0.58 + h * 0.7, y - h * 0.58 - w * 0.7];
    p.poly([L, tip, B], C[1], k);
    p.poly([L, tip, [x, y]], C[3], k);
    p.line(...L, ...tip, C[5], k);
    p.line(...B, ...tip, C[4], k * 0.83);
    p.glow(x, y, 8, C[2], k * 0.35);
  }
}

export function draw(p, t, o) {
  const C = fit(o.palette, 7), G = fit(gold, 7), f = frame(t);
  const icy = 1 - smooth(32, 43, f);
  if (f < 7) {
    const fade = 1 - smooth(0, 7, f), r = 12 + 24 * smooth(0, 6, f);
    p.glow(0, -24, 67, C[3], 1.55 * fade);
    p.glowRing(0, -23, r, 9, C[2], 0.78 * fade);
    p.ring(0, -23, r, 1.5, C[6], fade);
  }
  splinters(p, C, f, o.seed);
  p.glow(0, -20, 57, C[2], 0.26 * icy);
  p.glowLine(-17, -26, 17, -26, 13, C[2], icy * 0.09);
  if (f < 44) {
    const k = smooth(1, 5, f) * (1 - smooth(37, 43, f));
    const flash = 1 - smooth(6, 14, f) + smooth(33, 39, f);
    glint(p, C, lerp(-45, 42, smooth(0, 10, f)), -26, 10, k * flash, 2.6);
    callout(p, "击破要害", 0, -28, C, k, flash, false, smooth(37, 43, f) * 9);
  }
  if (f >= 41) {
    impact(p, G, 0, -22, f - 41, o.seed);
    echo(p, G, 0, -25, f - 49, 51, 0.61);
  }
}
