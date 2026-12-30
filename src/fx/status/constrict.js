import { fit, smooth, TAU, Rng, lerp, READY } from "../../core/index.js";
import { frame, track, glint, gold } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";
import { impact } from "../moves/_blade.js";
import { orbit } from "./swoon.js";
import { rim } from "../_seal.js";

export const meta = {
  ...alfyn(3199, "曼陀罗蛇", "勒紧", "缠绕", "昏迷", "金环", "bind", "stun", "one-shot"),
  name: "勒紧",
  desc: "两轮金色光壁先后收窄，缠成三匝细线。第一次收紧后判定一次伤害。第二轮挤紧时金芒迸开，脚下的光圈渐隐，头顶留下昏迷的星星。",
  size: [262, 144], origin: [131, 104], duration: 54 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#8a4017", "#be7020", "#efae49", "#f7cd77", "#ffe8a4", "#fff4d3", "#ffffff"], seed: 6 },
};

const HIT = 9, SECOND = 12;
const caught = { ...READY, crouch: 5, lean: 4, fx: 6, fy: -20, bx: 8, by: -23, hx: 1, hy: 2 };
const squeeze = { ...caught, crouch: 9, fx: 2, fy: -18, lean: -3, hy: 3 };
const stunned = { ...caught, lean: 7, fx: 6, fy: -12, bx: 9, by: -15 };
export const act = {
  poses: track([[-3, READY], [4, caught], [HIT, squeeze, "snap"], [14, caught], [18, squeeze, "snap"],
    [27, stunned], [41, { ...stunned, crouch: 7, lean: 4 }], [54, stunned]]),
  hits: [{ t: HIT / 30, shake: 0.15, amp: 1.7, target: false }],
};

// Both walls collapse from outside in. Their two halves pass behind and
// in front of the victim, leaving the narrower helix visible between beats.
function bind(p, C, age, back) {
  if (age < 0 || age >= 8) return;
  const u = smooth(1, 6, age), r = lerp(age < 1 ? 95 : 93, 15, u), k = 1 - smooth(4, 7, age);
  const h = 29 - 10 * u, depth = r * 0.18 + 1;
  for (let i = -Math.floor(r); i <= r; i++) {
    const dx = i / r, dy = (back ? -1 : 1) * Math.sqrt(1 - dx * dx);
    const bottom = -3 + dy * depth, edge = dx ** 6;
    for (let j = 0; j < h; j++) {
      const v = j / h;
      const band = (v * 2 + 0.08 * dx + 1) % 1;
      const c = C[band < 0.12 ? 3 : band < 0.55 ? 5 : 4];
      p.blend(i, bottom - j, c, k * (0.74 - 0.46 * band) * (0.84 + 0.16 * edge) * (1 - smooth(0.68, 1, v)));
    }
    p.blend(i, bottom, C[3], k * 0.71);
    if (!(i % 6)) p.glow(i, bottom - h * 0.56, 19, C[3], k * (0.14 + 0.12 * edge));
  }
}

function coils(p, C, f, back) {
  const floor = (39 + 2 * Math.sin(f * 0.5)) * lerp(0.37, 1, smooth(0, 3, f));
  const light = 1 - smooth(33, 43, f);
  rim(p, C, 0, 0, floor, 0.17, light, back, f * 0.32);
  if (back) p.glowLine(-floor * 0.7, -2, floor * 0.7, -2, 16, C[3], 0.47 * light);
  const k = smooth(3.5, 5.7, f) * (1 - smooth(32, 37, f));
  if (!k) return;
  const pinch = 1 - smooth(4, 8, f) + smooth(11, 14, f) * (1 - smooth(14, 21, f));
  const r = 14 + 6 * pinch, turn = f * 0.32;
  for (let i = 0; i < 360; i++) {
    const u = i / 360, a = 2.76 * u * TAU + turn, d = Math.sin(a);
    if ((d < 0) !== back) continue;
    const x = Math.cos(a) * r, y = -3 - 29 * u + 3.9 * d;
    const b = Math.min(1, 21 * u, 21 * (1 - u)) * k;
    p.blend(x, y, C[6], b);
    p.blend(x, y - 1, C[4], b * 0.56);
    if (!(i % 6)) p.glow(x, y, 4, C[3], b * 0.46);
  }
}

function layer(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7);
  bind(p, C, f, back);
  bind(p, C, f - SECOND, back);
  coils(p, C, f, back);
  if (!back) {
    const flash = smooth(HIT, HIT + 3, f) * (1 - smooth(15, 21, f));
    p.glow(-11, -17, 18, C[4], 0.8 * flash);
    p.glowLine(-12, -25, -9, -10, 8, C[5], 0.54 * flash);
    if (f > 17) impact(p, fit(gold, 7), 14, -20, 2 * (f - 17), o.seed);
  }
  const k = smooth(17, 21, f) * (1 - smooth(45, 54, f));
  const R = new Rng(o.seed);
  if (k > 0) orbit(p, C, f - 19, o.seed, back, k, -37);
  if (!back) for (let i = 0; i < 26; i++) {
    const u = (f - R.range(13, 21)) / R.range(6, 17), x = R.range(-24, 24), h = R.range(16, 44);
    if (u > 0 && u < 1) glint(p, C, x * u, -9 - h * u, 2.25, Math.sin(u * Math.PI));
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
