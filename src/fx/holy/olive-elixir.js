import { READY, fit, smooth } from "../../core/index.js";
import { frame, track } from "../_chapter.js";
import { episode, offset, prone } from "../_therion.js";
import { alchemy } from "../_alchemy.js";
import { restore } from "../_seal.js";
import { recipe } from "./_concoction.js";

export const meta = {
  ...episode(null, null, 6816, "revive", "药师", "复活", "调合", "HP", "one-shot"),
  name: "橄榄的秘药",
  desc: "药瓶冒出五色烟雾。碧色光筒裹住倒地的同伴，光环向外铺开，同伴重新站起。",
  size: [239, 170], origin: [158, 131], duration: 54 / 30, loop: false, bg: "ground", actor: 2,
  options: recipe("HP"),
};

const kneel = { ...READY, crouch: 12, lean: 7, fx: 9, fy: -6, bx: -4, by: -11 };
export const act = { poses: track([[0, kneel], [11, kneel], [18, READY]]), follow: 0, onBody: true };
export const actorAlpha = t => smooth(9, 12, frame(t));

export function drawBack(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), a = o.actor;
  alchemy(offset(p, -93), f, o, true);
  prone(p, a, C[4], smooth(6, 11, f), 1 - smooth(8, 12, f));
  restore(p, C, 0, f - 8, o.seed, true);
}

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  alchemy(offset(p, -93), f, o, false);
  restore(p, C, 0, f - 8, o.seed, false);
  const light = smooth(7, 9, f) * (1 - smooth(21, 47, f));
  p.glowLine(0, -34, 0, -4, 29, C[2], light * 0.69);
}
