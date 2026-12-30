import { fit } from "../../core/index.js";
import { episode } from "../_therion.js";
import { frame, track, hit, gold } from "../_chapter.js";
import { sweep, cut, impact } from "./_blade.js";
import { act as guard } from "./guard-slash.js";

export const meta = {
  ...episode(2882, null, null, "guard", "切碎", "三连击", "multi-hit", "sword", "one-shot"),
  name: "切碎",
  desc: "盾兵先无接触地连挥三刀，收剑后，另一侧才以相同的间隔落下三道斜斩。三次受击独立起爆。",
  size: [304, 150], origin: [39, 110], duration: 70 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 46 },
};

const X = 157, swings = [0, 9, 18], cuts = [32, 40, 49];
const [rest, lift, high, reach, low] = guard.poses.map(k => k[1]);
export const act = {
  target: { x: X }, follow: 0,
  poses: track([[-8, rest], ...swings.flatMap(f => [[f - 3, lift], [f, high, "snap"], [f + 1, reach, "snap"],
    [f + 2, low, "snap"], [f + 4, low]]), [28, rest]]),
  hits: cuts.map(n => hit(n, 1.25, 1.44)),
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), [x, y] = o.contact ?? [X, -24];
  for (const n of swings) sweep(p, C, f - n, 1.21, 6);
  for (const [i, n] of cuts.entries()) {
    cut(p, C, x, y, f - n + 1);
    impact(p, C, x, y - i * 2, f - n - 0.75, o.seed + i);
  }
}
