import { fit, smooth, TAU } from "../../core/index.js";
import { frame, glint } from "../_chapter.js";
import { episode, invoke } from "../_therion.js";
import { drop } from "./_bind.js";

export const meta = {
  ...episode(5655, null, null, "猎人", "黏着捕网", "粘着捕网", "蛛丝", "行动顺序", "web", "slow", "one-shot"),
  name: "黏着捕网",
  desc: "多股白线在目标上方交错打结，白光沿网眼收紧。丝线消失后绿色圆环分层落下，光壁在脚边张开。",
  size: [240, 167], origin: [50, 132], duration: 81 / 30, loop: false, bg: "ground", actor: 2,
  options: {
    palette: ["#625271", "#a69399", "#d3b9ae", "#ffe9d1", "#fff3e6", "#fffbe9", "#ffffff"],
    fall: ["#156830", "#3b9b53", "#64d66a", "#9bfa8e", "#c4ffa7", "#f0ffd4", "#ffffff"], seed: 15,
  },
};
const X = 109;
export const act = { target: { x: X }, poses: invoke(2, 22), follow: 0 };
function strands(p, C, x, f, back) {
  if (f < 0 || f > 27) return;
  const u = smooth(0, 25, f), k = 1 - smooth(8, 26, f);
  for (let j = 0; j < 6; j++) {
    const phase = (j % 3) * TAU / 3 + 0.05 * f, twist = j < 3 ? 1 : -1;
    const tilt = twist * (j % 3 === 0 ? 1.23 : 0.39), cs = Math.cos(tilt), sn = Math.sin(tilt);
    const rx = (57 - 18 * u) * (j % 3 === 0 ? 0.82 : 1), ry = 13 + j * 0.84;
    for (let i = 0; i < 386; i++) {
      const a = TAU * i / 386 + phase, dx = Math.cos(a) * rx, dy = Math.sin(a * 2 + phase) * ry;
      if ((Math.sin(a) < 0) !== back) continue;
      const px = x + dx * cs - dy * sn;
      const py = -66 + u * 23 + dx * sn + dy * cs + (j % 3 - 1) * 5;
      p.blend(px, py, C[6], k * 0.91);
      p.blend(px + sn * 2, py - cs * 2, C[5], k * 0.76);
      p.blend(px - sn, py + cs, C[4], k * 0.54);
      if (i % 9 === 0) p.glow(px, py, 5, C[3], k * 0.26);
      if (i === 50) glint(p, C, px, py, 5, k);
    }
  }
}
function layer(p, t, o, back) {
  const f = frame(t), x = o.targetX ?? X, C = fit(o.palette, 7);
  strands(p, C, x, f, back);
  const k = smooth(5, 8, f) * (1 - smooth(24, 44, f));
  if (back) p.glow(x, -27, 53, C[3], k);
  else p.glowLine(x, -43, x, -8, 22, C[5], k * 0.67);
  drop(p, t, o, back, 39, [x]);
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
