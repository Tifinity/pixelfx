import { READY, smooth, fit } from "../../core/index.js";
import { echo, ribbon, track, hit } from "../_chapter.js";
import { sweep, cut, impact } from "./_blade.js";

// The axe adds a second arc at the target to the shared opening hooks.
export const reach = 127;
export function chop(weapon) {
  const two = weapon === "axe", sa = two ? -0.9 : -0.37;
  const rest = { ...READY, weapon, two, fx: 7, bx: -5, by: -18, sa, wl: 0.81, lean: 2 };
  const coil = { ...rest, lean: -3, fx: -7, fy: -34, bx: 8, by: -22, sa: -2.67 };
  const high = { ...rest, lean: 1, fx: 11, fy: -32, sa: -0.67, wl: 0.92 };
  const cut = { ...rest, lean: 6, fx: 17, fy: -23, sa: 0.19, bx: -3, ffx: 10, fbx: -9, toeB: true, wl: 0.95 };
  const low = { ...cut, fx: 15, fy: -17, sa: 0.49, crouch: 5, wl: 0.75 };
  return {
    target: { x: reach },
    poses: track([[-8, rest], [-2, coil, "in"], [0, high, "snap"], [1, cut, "snap"],
      [2, low, "snap"], [7, low], [13, { ...rest, sa: 0.2, fy: -18 }], [18, rest]]),
    hits: [hit(two ? 4 : 5, two ? 2.3 : 1.7, two ? 1.9 : 1.4)],
  };
}

export function chopFx(p, f, o, axe) {
  const C = fit(o.palette, 7), [x, y] = o.contact ?? [reach, -24], age = f - (axe ? 4 : 5);
  sweep(p, C, f, 1.03);
  cut(p, C, x, y, age + 1);
  if (axe && age >= -0.1 && age < 5) {
    const r = 52 + 6 * age;
    ribbon(p, C, x, y, r, r, 2.86, 4.72, 1.6, 1 - smooth(0, 5, age));
  }
  if (age >= 0) {
    p.glow(x, y, 60, C[2], (1 - smooth(1, 10, age)) * 0.99);
    p.glowLine(x - 33, y - 3, x + 33, y - 3, 24, C[3], (1 - smooth(0, 8, age)) * 0.52);
    impact(p, C, x, y, age + 0.3, o.seed);
    echo(p, C, x, y - 3, age - 10.5, 48, 0.42);
  }
}
