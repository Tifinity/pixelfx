import { READY, fit, smooth, clamp, lerp } from "../../core/index.js";
import { frame, hit, track, gold } from "../_chapter.js";
import { alfyn, lime } from "../_alfyn.js";
import { gas } from "../_vapour.js";
import { impact } from "../moves/_blade.js";
import { bubbles } from "../status/venom-beads.js";

export const meta = {
  ...alfyn(168, "曼陀罗蛇", "毒息", "毒雾", "中毒", "breath", "poison", "one-shot"),
  name: "毒息",
  desc: "一股黄绿毒雾从高处喷下，目标脚边同时涌出第二团。两股毒雾接合后喷出金色火花，余毒冒成气泡。",
  size: [332, 182], origin: [46, 131], duration: 54 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: lime, seed: 89 },
};

const X = 168, HIT = 14;
const coil = { ...READY, lean: -3, crouch: 6, fx: -6, fy: -23, bx: 7, by: -25 };
const spit = { ...READY, lean: 5, fx: 17, fy: -32, bx: 8, by: -28, toeB: true, ffx: 10, fbx: -9 };
export const act = {
  target: { x: X },
  poses: track([[-11, READY], [-3, coil], [0, { ...coil, fy: -31 }], [2, spit, "snap"], [17, spit],
    [24, { ...spit, lean: 7, fy: -22, crouch: 5 }], [39, READY]]),
  hits: [hit(HIT, 1.4, 1.2)],
};

export function drawBack(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), k = smooth(-1, 4, f) * (1 - smooth(23, 39, f));
  p.glow(7, -26, 42, C[4], k * 0.77);
  p.glowLine(24, -1, X, -1, 24, C[2], k * 0.25);
  p.glow(95, -36, 87, C[3], smooth(9, 18, f) * (1 - smooth(20, 37, f)) * 0.32);
  p.glow(X, -8, 44, C[3], k * 0.58);
}

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), late = smooth(18, 38, f);
  // Reference F169 mouth, F172 ground, F182 HP change, F185 damage label, F197 sparks, F202 bubbles.
  const out = 1 - smooth(30, 43, f), rise = 1 - (1 - clamp((f - 1) / 21)) ** 2;
  const x = lerp(18, 89, rise) + 14 * late, y = -34 - 22 * rise + 29 * late;
  gas(p, C, x, y, 3 + 54 * rise, 3 + 53 * rise, f, o.seed, rise > 0 ? out : 0, 1 - late);
  const mouth = smooth(0, 5, f) * (1 - smooth(13, 24, f));
  gas(p, C, 27 + 11 * rise, -32, 10 + 21 * rise, 11 + 12 * rise, f, o.seed + 9, mouth, 1);
  const swell = 1 - (1 - clamp((f - 3) / 15)) ** 2;
  const fade = smooth(22, 37, f);
  const bridge = smooth(12, 21, f) * (1 - smooth(23, 36, f));
  gas(p, C, 107 + f, -27 + 0.31 * f, 35, 24, f, o.seed + 6, bridge * 0.72, 0.38);
  // The impact is seen through the fog, only the escaping sparks clear it.
  impact(p, fit(gold, 7), X, -20, f - HIT - 3, o.seed);
  gas(p, C, X, -13, 45 * swell, 42 * swell, f, o.seed + 23, 1 - fade, 1 - fade);
  if (f > 29) bubbles(p, C, X, -31, f, o.seed, smooth(29, 35, f) * (1 - smooth(45, 53, f)));
}
