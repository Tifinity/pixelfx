import { fit, smooth, clamp } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, gold, hit } from "../_chapter.js";
import { targets } from "../_therion.js";
import { streak } from "./_blade.js";
import { thrusts, chip } from "./_lance.js";

export const meta = {
  ...journey(null, 856, null, "枪士", "十字枪", "spear", "multi-hit", "全体", "one-shot"),
  name: "十字枪",
  desc: "一道橙红枪光斜落，第二道从对侧挑起。两线一粗一细交叉而过，金色火星依次掠过四个目标。",
  size: [403, 210], origin: [43, 134], duration: 31 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#8a271c", "#d93b19", "#ff622b", "#ffb443", "#ffe999", "#fff6c1", "#ffffff"], seed: 856 },
};
const xs = [114, 159, 204, 249], G = fit(gold, 7);
export const act = {
  targets: targets(xs), poses: thrusts([3]), follow: 0,
  hits: [hit(3, 1.6), hit(7, 1.8)],
};

function stroke(p, C, f, sign) {
  if (f < 0 || f >= 9) return;
  const u = clamp(f / 2), k = 1 - smooth(4, 9, f);
  const dx = 0.9029 * sign, dy = 0.43, x = 182, y = -25;
  const head = -79 + u * 242, tail = -163 + smooth(2, 9, f) * 115;
  const w = (1.1 + 1.9 * smooth(0, 2, f)) * k;
  streak(p, C, x, y, dx, dy, tail, head, w * 1.32, k);
  const a = tail + 15, b = head - 10;
  for (const r of [6, 20]) p.glowLine(x + a * dx, y + a * dy, x + b * dx, y + b * dy, r, C[2], k * 0.79);
  p.glow(x + (head - 53) * dx, y + (head - 53) * dy, 29, C[3], k * 0.86);
}
export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t);
  for (const [i, x] of xs.entries()) {
    chip(p, G, x, -25, (f - 2 - 0.53 * i) * 1.8, o.seed + i);
    chip(p, G, x, -24, f - 6 - (3 - i) * 1.08, o.seed + i + 4);
  }
  stroke(p, C, f, 1);
  stroke(p, C, f - 4, -1);
}
