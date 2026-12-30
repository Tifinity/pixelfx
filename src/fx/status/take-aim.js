import { READY, fit, smooth, lerp, TAU } from "../../core/index.js";
import { frame, track } from "../_chapter.js";
import { episode, targets, trios, pools, ivory } from "../_therion.js";

export const meta = {
  ...episode(675, null, null, "hunter", "reticle", "party", "命中", "猎人", "瞄准目标", "one-shot"),
  name: "瞄准目标",
  desc: "四道红标在敌阵中收拢，圆形准星套住每个目标。银白脚环在己方依次铺开，白星浮起，准星最后熄灭。",
  size: [358, 134], origin: [88, 100], duration: 65 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#541027", "#b51d31", "#fa3634", "#ff685e", "#ffb79f", "#ffe1bd", "#fffaf1"], seed: 13, ward: ivory },
};
const rest = { ...READY, weapon: "bow", sa: -0.5, fx: 11, fy: -20, bx: 6, by: -18 };
const aim = { ...rest, sa: 0, fx: 18, fy: -28, bx: -3, by: -28, crouch: 4, pull: true, ffx: 10, fbx: -10 };
export const act = {
  targets: targets(trios),
  hits: [
    { t: 7 / 30, push: 0, flash: 2 / 30, straw: 0, skin: "holy" },
    { t: 21 / 30, push: 0, flash: 0, straw: 0, skin: null },
  ],
  poses: track([[-6, rest], [1, aim], [16, aim], [21, { ...rest, fx: 17, sa: 0.2 }], [42, rest]]),
};

function crosshair(p, C, x, y, f) {
  if (f < 0 || f >= 63) return;
  const settle = smooth(5, 20, f), k = 1 - smooth(56, 63, f);
  const gap = lerp(14, 5, settle), reach = lerp(31, 14, settle);
  const r = 13 + 9 * (1 - settle);
  const ring = k * smooth(6, 9, f);
  if (ring > 0) {
    p.glowRing(x, y, r, 4.5, C[2], ring * 0.74);
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4;
      p.arc(x, y, r, 1.15, a + 0.14, a + 1.43, C[3], ring);
    }
  }
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const x0 = x + dx * gap, x1 = x + dx * reach, y0 = y + dy * gap, y1 = y + dy * reach;
    p.glowLine(x0, y0, x1, y1, 5, C[2], 0.86 * k);
    p.line(x0, y0, x1, y1, C[5], k);
    p.line(x0 + dy, y0 + dx, x1 + dy, y1 + dx, C[3], k * (1 - settle));
  }
}

const team = [-41, 0, 41];
export function drawBack(p, t, o) {
  pools(p, fit(o.ward, 7), team, frame(t) - 19, o.seed, true);
}
export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t);
  const shine = smooth(6, 8, f) * (1 - smooth(12, 23, f));
  for (const [i, x] of (o.contacts ?? trios).entries()) {
    const y = [-25, -19, -31][i] ?? -25;
    if (shine > 0) p.glow(x, y, 36, C[5], shine * 0.42);
    crosshair(p, C, x, y, f);
  }
  pools(p, fit(o.ward, 7), team, f - 19, o.seed, false);
}
