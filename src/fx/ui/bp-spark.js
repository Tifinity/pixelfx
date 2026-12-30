import { fit, smooth, star } from "../../core/index.js";
import { chapter, frame, glint, gold } from "../_chapter.js";

export const meta = {
  ...chapter(813, "ui", "bp", "charge", "BP", "增加", "恢复", "回合", "星点", "one-shot"),
  name: "BP 增加",
  desc: "第三枚 BP 亮起，橙色圆晕向外扩散。四角星在亮点上转过一小段，缩回一粒琥珀光。",
  size: [130, 62], origin: [65, 31], duration: 23 / 30, loop: false, bg: "dark",
  options: { palette: gold, seed: 19, slot: 3, count: 1 },
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), fade = 1 - smooth(18, 23, f);
  const u = smooth(0, 12, f), k = smooth(0, 4, f) * (1 - smooth(6, 16, f));
  const slot = Math.max(1, Math.min(5, Math.round(o.slot))) - 3;
  const end = Math.min(3, slot + Math.max(1, Math.round(o.count)));
  for (let i = -2; i <= 2; i++) {
    const x = i * 14, lit = i < slot || (i < end && f >= 4);
    p.disc(x, 0, 3.4, lit ? C[1] : C[0], (lit ? 1 : 0.46) * fade);
    p.disc(x, 0, 2.28, lit ? C[4] : C[5], (lit ? 1 : 0.31) * fade);
    if (lit) {
      p.blend(x - 1, -1, C[6], fade);
      p.glow(x, 0, 7, C[2], fade * 0.61);
    }
  }
  for (let n = slot; n < end; n++) spark(p, C, n * 14, u, k);
}

function spark(p, C, x, u, k) {
  const r = 4 + u * 17;
  p.glowRing(x, 0, r, 6, C[1], 0.54 * k);
  p.ring(x, 0, r, 1, C[3], k * 0.52);
  p.glow(x, 0, r + 6, C[2], k * 0.87);
  p.poly(star(x, 0, 2.7 * k, 13 * k, 4, u * 1.38), C[5], k);
  glint(p, C, x, 0, 9, k);
}
