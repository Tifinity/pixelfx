import { READY, fit, smooth, hex } from "../../core/index.js";
import { frame, track } from "../_chapter.js";
import { episode, prone } from "../_therion.js";
import { readable } from "../ui/_encounter.js";
import { digits } from "../ui/_readout.js";
import { meta as damage } from "../ui/hit-digits.js";

export const meta = {
  ...episode(null, null, 6420, "体力归零", "倒地", "战斗不能", "HP", "盗贼", "knockout", "one-shot"),
  name: "战斗不能 · 倒地",
  desc: "命中时 HP 归零，伤害白字依次跳起。受击闪白结束后，人物短暂站定，再倒在原地，保持到复活。",
  size: [154, 146], origin: [77, 115], duration: 79 / 30, loop: false, bg: "ground", actor: 2,
  options: { ...damage.options, amount: 1776, seed: 275 },
};
const stagger = { ...READY, weapon: "dagger", crouch: 4, lean: -5, fx: 4, fy: -24, bx: -10, by: -14, hx: -2 };
const green = hex("#9ac88d"), red = hex("#f23b39");
export const act = { onBody: true, follow: 0,
  poses: track([[0, READY], [3, stagger, "snap"], [15, stagger], [23, READY], [54, READY]]),
  hits: [{ t: 3 / 30 - 1e-9, target: false, shake: 0.12, amp: 1.5 }],
};
export const actorAlpha = t => frame(t) < 55 ? 1 : 0;

export function drawBack(p, t, o) {
  const f = frame(t), k = 1 - smooth(72, 79, f);
  if (f >= 55) prone(p, o.actor, 0, 0, k);
}

export function draw(p, t, o) {
  const f = frame(t), q = readable(p), C = fit(o.palette, 7), k = 1 - smooth(72, 79, f);
  if (k <= 0) return;
  const g = f - 3;
  const hurt = g >= 0, a = smooth(-1, 2, g) * (1 - smooth(4, 13, g));
  q.text("HP", -44, -83, C[5], { font: "big", a: k });
  q.text(hurt ? "0" : "1736", 5, -83, hurt ? red : C[6], { font: "big", align: "right", a: k });
  q.text("/3932", 8, -83, C[5], { font: "big", a: k });
  q.rect(-43, -73, 86, 3, C[0], k);
  if (!hurt) q.rect(-43, -73, 38, 3, green, k);
  else q.glow(2, -79, 11, red, a);
  if (a > 0) {
    const actor = o.actor;
    for (let j = 0; j < actor.h; j++) for (let i = 0; i < actor.w; i++)
      if (actor.mask.data[j * actor.w + i]) p.blend(actor.x + i, actor.y + j, C[6], a);
    p.glow(0, -21, 33, C[5], 0.88 * a);
  }
  digits(p, C, 18, -4, g, o.amount, 2);
}
