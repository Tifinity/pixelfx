import { fit, smooth } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { alchemy, mixPoses, powders } from "../_alchemy.js";
import { offset, targets } from "../_therion.js";
import { restore, ward } from "../_seal.js";
import { meta as bp } from "./bp-fruit.js";
import { meta as sp } from "./sp-fruit.js";
import { meta as green } from "./mixed-remedy.js";

export const single = [104], all = [0, 67, 134, 201], pair = [0, 86], self = [0];
export const medicine = (xs) => ({ poses: mixPoses, targets: targets(xs.filter(x => x !== 0)), follow: 0 });
const leaf = ["#285e22", "#538b33", "#89cb50", "#c2ec7d", "#d0ff97", "#ebffc8", "#fcffff"];

export function recipe(type) {
  const base = (type === "BP" ? bp : type === "SP" ? sp : green).options;
  return { palette: base.palette, powder: powders, seed: 63,
    ...(type !== "HP" && { after: type === "BP" ? leaf : sp.options.palette }) };
}

// Smoke, spray and essence share the five-colour mixture. A restorative
// essence leaves a second, flatter wave after the first iris has opened.
export function brew(p, t, o, xs, back) {
  const f = frame(t), C = fit(o.palette, 7);
  const after = o.after && fit(o.after, 7);
  const cloud = back ? offset(p, -21 * smooth(7, 15, f), -12 * smooth(7, 17, f)) : p;
  alchemy(cloud, f, o, back);
  for (const [j, x] of xs.entries()) {
    const age = f - 8 - 0.22 * j;
    restore(p, C, x, age, o.seed + j, back);
    if (back) {
      const k = smooth(0, 4, age) * (1 - smooth(15, 39, age));
      if (k > 0) p.glowLine(x, -31, x, -6, 24, C[2], 0.49 * k);
    }
    if (after) ward(offset(p, x), after, age - 19, o.seed + 13 + j, back, xs.length > 2 ? 48 : 75);
  }
}
