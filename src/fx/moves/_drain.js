import { READY, Rng, fit, smooth, TAU, lerp } from "../../core/index.js";
import { gold, hit, track, echo, glint } from "../_chapter.js";
import { streak, impact } from "./_blade.js";
import { charge, meta as axe } from "./last-stand.js";
import { restore } from "../_seal.js";
import { meta as plum } from "../holy/sp-fruit.js";
import { meta as grape } from "../holy/mixed-remedy.js";

export const mana = plum.options.palette;
export const health = grape.options.palette;
export const shell = axe.options.shell;
const G = fit(gold, 7), X = 142;
const rest = { ...READY, weapon: "dagger", lean: 3, fx: 8, fy: -25, sa: -0.53, bx: -5, by: -22 };
const coil = { ...rest, lean: -2, crouch: 6, fx: -8, fy: -23, sa: -2.83, bx: 12, by: -23 };
const jab = { ...rest, lean: 6, fx: 16, fy: -24, sa: 0, ffx: 11, fbx: -9, crouch: 5, toeB: true };

export function siphonAct(times) {
  const double = times.length === 2, start = double ? 14 : 0;
  const poses = [[-6, rest], [start - 2, coil], [start, jab, "snap"]];
  if (double) poses.push([18, jab], [21, { ...coil, sa: 2.68 }], [23, { ...jab, fy: -28 }, "snap"]);
  poses.push([times.at(-1) + 3, jab], [times.at(-1) + 11, rest]);
  return { target: { x: X }, poses: track(poses), follow: 0, hits: times.map(t => hit(t, 1.78, 1.7)) };
}

function stab(p, C, x, y, f, hot) {
  if (f < 0 || f > 8) return;
  const k = 1 - smooth(4.5, 8, f), w = k * (1.48 + 3.9 * (1 - smooth(0.25, 4, f)));
  const near = lerp(13, x - 9, smooth(3, 7.7, f)), far = lerp(63, x + 48, smooth(-0.48, 2.4, f));
  streak(p, C, 0, y, 1, 0, near, far, w, k);
  p.glowLine(near + 3, y, far - 4, y, w * 2.55, C[3], k * 0.88);
  p.glowLine(near + 3, y, far - 4, y, w + 1, C[5], k * 0.92);
  if (hot) p.glow((near + far) * 0.5, y, 61, C[2], 0.63 * k);
}

// The return is a shower of small lights peeling off the victim. Only
// the innermost part contracts into the caster's recovery pool.
function siphon(p, C, x, y, f, seed) {
  if (f < 0 || f >= 26) return;
  const R = new Rng(seed);
  const flash = smooth(0, 4, f) * (1 - smooth(5, 14, f));
  p.glow(x, y, 70, C[2], flash * 0.91);
  for (let i = 0; i < 137; i++) {
    const a = TAU * R.next(), r = R.range(29, 69);
    const u = (f - R.range(0, 4.2)) / R.range(12, 21), z = R.range(0.66, 2.1);
    if (u < 0 || u >= 1) continue;
    const v = 1 - (1 - u) ** 3, fly = i % 4 === 0 ? smooth(0.23, 1, u) : 0;
    const xx = lerp(x + Math.cos(a) * r * v, 0, fly);
    const yy = lerp(y - 16 * v + Math.sin(a) * r * v * 0.69, -5, fly) - Math.sin(fly * Math.PI) * 7;
    const k = smooth(0, 0.12, u) * (1 - smooth(0.55, 1, u));
    p.disc(xx, yy, z * k, C[i % 3 ? 4 : 6], k);
    p.glow(xx, yy, 2.8 * z, C[2], k);
    if (i % 9 === 0) glint(p, C, xx, yy, z * 2, k * 0.8);
    if (fly > 0.06) p.line(xx, yy, xx + 11 * k, yy - fly * 2, C[5], v => (1 - v) * k);
  }
}

export function drain(p, f, o, times, returnAt, sp, back) {
  const C = fit(o.palette, 7), [x, y] = o.contact ?? [X, -26];
  const double = times.length > 1, age = f - returnAt;
  restore(p, C, 0, age, o.seed, back);
  if (back) return;
  if (double) charge(p, f, fit(o.shell, 7), o.seed);
  for (const [j, t] of times.entries()) {
    const ty = y - j * 2;
    stab(p, C, x, ty, f - (double ? 14 + j * 9 : 0), !sp);
    echo(p, G, x, ty, f - t, 52, j);
    impact(p, G, x, ty, f - t - 1.2, o.seed + j);
  }
  siphon(p, C, x, y, f - returnAt + (double ? 20 : 15), o.seed);
}
