import { READY, fit, smooth } from "../../core/index.js";
import { frame, track } from "../_chapter.js";
import { alfyn, lime } from "../_alfyn.js";
import { bubbles } from "./venom-beads.js";

export const meta = {
  ...alfyn(565, "中毒", "毒伤", "持续伤害", "回合", "poison", "damage", "one-shot"),
  name: "中毒 · 回合扣血",
  desc: "回合结束时，角色受创蜷身，肩头的绿泡继续上浮，随后渐隐。",
  size: [98, 106], origin: [49, 84], duration: 41 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: lime, seed: 44 },
};

const hurt = { ...READY, crouch: 7, lean: 5, hx: 1, hy: 2, fx: 7, fy: -14, bx: 6, by: -18 };
export const act = { poses: track([[0, READY], [3, hurt, "snap"], [8, hurt], [17, { ...hurt, crouch: 3 }], [33, READY]]) };

export function draw(p, t, o) {
  const f = frame(t), k = smooth(-3, 2, f) * (1 - smooth(32, 40, f));
  bubbles(p, fit(o.palette, 7), -2, -32, f + 17, o.seed, k);
}
