import { fit, smooth, TAU } from "../../core/index.js";
import { frame, glint } from "../_chapter.js";
import { episode } from "../_therion.js";
import { rim } from "../_seal.js";
import { act as stance } from "./shackle-foe.js";
import { red, drop } from "./_bind.js";

export const meta = {
  ...episode(null, null, 7217, "盗贼", "蝙蝠", "bat", "debuff", "降低物攻", "降攻", "one-shot"),
  name: "蝙蝠",
  desc: "玫紫色细环在目标身侧依次浮现，环上微光向外飞散。紫光染亮全身，几层红色光环随之沉到脚边。",
  size: [217, 130], origin: [48, 93], duration: 62 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#64105e", "#aa1ba0", "#ec3ee7", "#ff65f7", "#ff99fa", "#ffd9ff", "#ffffff"], fall: red, seed: 74 },
};

export const act = stance;
function layer(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? act.target.x;
  const wash = smooth(5, 10, f) * (1 - smooth(33, 51, f));
  if (back && wash > 0) {
    p.glow(x, -24, 67, C[2], wash * 0.68);
    p.glowLine(x - 33, -1, x + 33, -1, 22, C[2], wash * 0.66);
  }
  for (let i = 0; i < 4; i++) {
    const u = (f - i * 3.4) / 12.4;
    if (u < 0 || u >= 1) continue;
    const k = Math.sin(u * Math.PI) ** 0.64;
    const r = 13 + 24 * u, y = -26 + 8 * i - 4 * u;
    rim(p, C, x, y, r, 0.14, k, back, f * 0.46, true);
    for (let j = 0; j < 15; j++) {
      const a = TAU * j / 15 + f * 0.08 + i;
      if ((Math.sin(a) < 0) !== back) continue;
      const dx = Math.cos(a), dy = Math.sin(a);
      const xx = x + dx * r, yy = y + dy * r * 0.14;
      p.line(xx - dx * 6, yy - dy * 2, xx, yy, C[4], 0.85 * k);
      if (j % 4 === 0) glint(p, C, xx, yy, 3, k);
    }
  }
  if (!back) p.glowLine(x, -45, x, -7, 23, C[3], wash * 0.57);
  drop(p, t, o, back, 20, [x]);
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
