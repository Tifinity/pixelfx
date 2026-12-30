import { fit, lerp, smooth, clamp, hex, mix, TAU } from "../../core/index.js";
import { rasterText } from "../../core/font.js";
import { chapter, frame } from "../_chapter.js";
import { callout } from "./_lettering.js";

export const meta = {
  ...chapter(8388, "ui", "level-up", "升级", "等级上升", "经验", "结算", "one-shot"),
  name: "等级上升",
  desc: "升级时四个字依次跳入，金星转到末字拖出一线光。红箭头从等级旁升起，渐渐缩成一点。",
  size: [214, 92], origin: [107, 46], duration: 46 / 30, loop: false, bg: "dark",
  options: { palette: ["#6c4429", "#c18d54", "#ffdc80", "#ffe791", "#fff0ae", "#fff7d6", "#ffffff"], seed: 6, level: 6 },
};

const red = hex("#e8332e"), hot = hex("#ff7750");
const word = "等级上升";
export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), dir = p.fx;
  const k = 1 - smooth(37, 46, f);
  if (k < 0.001) return;
  // A staggered entrance is independent of the shine passing over the text.
  for (let i = 0; i < 4; i++) {
    const age = f - i;
    if (age < 0) break;
    const y = -4 - 9 * Math.sin(Math.PI * clamp(age / 4.7));
    callout(p, word[i], dir * (16 * i - 19), y, C, k * smooth(-0.4, 1, age), 0, true);
  }
  const level = Math.round(clamp(o.level, 1, 99));
  rasterText("LV." + level, "big", (x, y) => p.blend(dir * (9 + x), 9 + y, C[6], k * 0.88));

  if (f >= 5 && f < 25) {
    const a = smooth(5, 10, f) * (1 - smooth(19, 25, f));
    const u = smooth(6, 20, f), flare = smooth(10, 20, f) * (1 - smooth(19, 25, f));
    const x = dir * lerp(13, 32, u), y = -10, theta = -TAU * (1 - smooth(6, 15, f)) * 0.25;
    for (let i = 0; i < 4; i++) {
      const r = theta + i * TAU / 4, w = (i % 2 === 0 ? 7 + 56 * flare ** 2 : 8 - 5 * flare) * a;
      for (let d = 0; d < w; d++) {
        const z = (1 - d / w) * a;
        p.blend(x + Math.cos(r) * d, y + Math.sin(r) * d, C[5], z);
      }
    }
    p.disc(x, y, 2.3 * a, C[6], a);
    p.glow(x, y, 11, C[3], a);
    p.glowLine(x - 43 * flare ** 2, y, x + 43 * flare ** 2, y, 4, C[3], flare * 0.52);
  }

  // Only the arrow moves after the gold flare. Its shaft thins at the top.
  if (f >= 20 && f < 35) {
    const u = (f - 20) / 15, a = Math.sin(Math.PI * u);
    const x = -38 * dir, y = 2 - 22 * u, w = 6 * a ** 0.75;
    const c = mix(red, hot, u * 0.32);
    for (let i = 0; i < 17; i++) {
      const r = i < 8 ? i * w / 8 : w * (17 - i) * 0.039;
      for (let j = -Math.floor(r); j <= r; j++)
        p.blend(x + j, y + i, c, a * (1 - smooth(11, 17, i)));
    }
    p.glow(x, y + 7, 10, red, 0.47 * a);
  }
}
