import { fit, smooth, clamp, lerp, mix } from "../../core/index.js";
import { frame, glint } from "../_chapter.js";
import { episode, offset } from "../_therion.js";
import { slots, shield } from "./_defenses.js";

export const meta = {
  ...episode(14, null, 6990, "奥立克被部下保护着", "奥立克毫无防备", "达留斯调整了姿势", "weakness", "shield", "封锁", "one-shot"),
  name: "弱点封锁",
  desc: "红锁浮起，两条链子在锁后交叉。锁芯亮白后缩小，分落在受保护的弱点上。姿势变化时，蓝盾同时翻到新的护盾值。",
  size: [186, 138], origin: [96, 99], duration: 49 / 30, loop: false, bg: "dark",
  options: { palette: ["#3c0c22", "#83101f", "#ef2527", "#ff564a", "#ff8178", "#ffbdb0", "#fff8ef"], seed: 4, phase: 0 },
};

const locks = [
  [1, 1, 1, 1, 1], [1, 0, 1, 1, 0], [0, 0, 1, 1, 1], [1, 0, 0, 1, 1], [0, 0, 0, 0, 0],
];
const covers = [[7,7], [4,6], [6,8], [8,8], [7,7]];
const items = [
  [null, null, null, null, null], [null, "knife", "axe", null, null], [null, "knife", "axe", null, "wind"],
  [null, "knife", "axe", null, "wind"], ["staff", "knife", null, null, null],
];

function padlock(p, C, x, y, r, k, hot) {
  if (k <= 0 || r < 1) return;
  const q = offset(p, x, y);
  const c = mix(C[2], C[6], hot);
  q.arc(0, -r * 0.61, r * 0.66, Math.max(1, 0.23 * r), -Math.PI, 0, c, k);
  for (const sign of [-1, 1]) q.line(sign * r * 0.67, -r * 0.63, sign * r * 0.67, 0, c, k);
  q.poly([[-r, -r * 0.33], [-0.61 * r, -0.6 * r], [0.61 * r, -0.6 * r], [r, -r * 0.36],
    [r, r * 0.63], [0.64 * r, r], [-0.64 * r, r], [-r, r * 0.63]], c, k);
  q.disc(0, 0.04 * r, Math.max(0.71, r * 0.23), C[0], k);
  q.line(0, 0, 0, 0.49 * r, C[0], k);
  q.glow(0, 0, r * 2, C[2], k * (0.36 + 0.63 * hot));
}

export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), n = Math.round(clamp(o.phase, 0, 4));
  const k = 1 - smooth(43, 49, f);
  const change = n === 1 || n === 2, clear = n === 4;
  const active = clear ? 1 - smooth(4, 13, f) : smooth(27, 33, f);
  const previous = change || n === 3 ? locks[n - 1] : locks[4];
  const mask = clear ? locks[0].map(() => active) : locks[n].map((v, i) =>
    v * active + (n > 1 ? previous[i] * (1 - smooth(2, 8, f)) : 0));
  slots(p, 4, 10, items[n], mask, k, 1 - smooth(29, 38, f));
  if (change) {
    shield(p, -44, 5, covers[n][0], 1 - smooth(0, 7, f), 1 + smooth(0, 6, f));
    const enlarge = 1 - smooth(13, 33, f);
    shield(p, -44, 5, f >= 17 ? covers[n][1] : 0, k * smooth(6, 12, f), 1 + 0.91 * enlarge,
      1 - smooth(17, 37, f), smooth(10, 15, f) * (1 - smooth(18, 27, f)));
  } else shield(p, -44, 5, covers[n][0], k * (n === 0 ? smooth(19, 27, f) : 1));
  if (clear || f >= 35) return;

  const rise = smooth(-1, 6, f), light = smooth(12, 17, f) * (1 - smooth(18, 22, f));
  const y = lerp(-21, -42, rise), open = 1 - smooth(23, 29, f);
  const chain = smooth(8, 15, f) * open;
  if (chain > 0) for (const sign of [-1, 1]) {
    for (let i = -4; i <= 4; i++) {
      const d = i * 6 * chain, x = d + 4, ty = y + sign * d * 0.82;
      p.ring(x, ty, 3, 1.41, C[2], chain);
      p.line(x - 2, ty - sign * 1.65, x + 2, ty + sign * 1.65, C[1], chain);
    }
  }
  padlock(p, C, 4, y, (10 + 6 * (1 - rise)) * open, rise, light);
  if (light > 0) glint(p, C, 4, y, 19, light);
  const u = smooth(23, 33, f);
  if (u <= 0) return;
  for (let i = 0; i < 5; i++) if (locks[n][i]) {
    padlock(p, C, 4 + p.fx * 13 * (i - 2) * u, lerp(y, 10, u), 6 - 2 * u, 1 - smooth(30, 35, f), 0);
  }
}
