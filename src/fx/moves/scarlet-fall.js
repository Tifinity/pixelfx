import { READY, fit, clamp, smooth } from "../../core/index.js";
import { chapter, frame, track, hit, gold, glint } from "../_chapter.js";
import { streak, impact } from "./_blade.js";

export const meta = {
  ...chapter(1524, "sword", "slash", "斩击", "落刃", "红光", "one-shot"),
  name: "斩击",
  desc: "一点红光悬在远处敌人头上，瞬间向下拉出尖锥。红刃消失后，金色碎芒才从伤口向侧面飞出。",
  size: [270, 166], origin: [43, 125], duration: 34 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#71162b", "#c12627", "#ff4937", "#ff7955", "#ffb27a", "#ffede1", "#ffffff"], seed: 15 },
};

const rest = { ...READY, weapon: "sword", fx: 6, fy: -20, sa: -0.44, bx: 12, by: -24, lean: 4 };
const high = { ...rest, fx: 2, fy: -36, sa: -1.83, lean: -2, bx: 7 };
const low = { ...rest, fx: 15, fy: -20, lean: 6, sa: 0.53, bx: -4, by: -20, crouch: 5, toeB: true, ffx: 10 };
const X = 119;
export const act = {
  target: { x: X },
  poses: track([[-5, rest], [0, rest], [5, high], [7, { ...high, sa: -1.18 }, "snap"],
    [9, low, "snap"], [14, low], [21, rest]]),
  hits: [hit(9, 1.8, 1.4)],
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), [x, y] = o.contact ?? [X, -24];
  p.glow(1, -25, 27, C[5], (1 - smooth(0, 3.6, f)) * 0.9);
  if (f >= 5 && f < 14) {
    const u = clamp((f - 6.25) / 3.1), k = (1 - smooth(10, 13.8, f)) * smooth(5, 6.9, f);
    const tip = y - 58 + u * 101, start = y - 90 + 77 * smooth(9, 13, f);
    const w = 2 + 6 * Math.sin(Math.PI * u);
    streak(p, C, x, 0, 0, 1, start, tip, w * k, k);
    p.glowLine(x, start + 8, x, tip - 2, 19, C[1], k * 1.35);
    p.glow(x, tip - 17, 43, C[2], k * 1.24);
    glint(p, C, x, tip - 15, 10, k, 0.68);
  }
  impact(p, fit(gold, 7), x, y, f - 14.4, o.seed);
}
