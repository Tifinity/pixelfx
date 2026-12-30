import { fit, smooth, Rng } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, gold, hit, glint } from "../_chapter.js";
import { streak, impact } from "./_blade.js";
import { thrusts, filings } from "./_lance.js";

export const meta = {
  ...journey(null, 2476, null, "枪士", "长枪", "二连枪", "spear", "multi-hit", "one-shot"),
  name: "二连枪",
  desc: "短金锋先探出，接连两道殷红枪芒贯穿敌身。枪身从耀眼的宽白光收成红线，飞散的铜色星火在上方交叠。",
  size: [376, 181], origin: [66, 120], duration: 36 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#751428", "#dd233c", "#ff4f6a", "#ff9e59", "#ffd477", "#fff3c6", "#ffffff"], seed: 276 },
};
const X = 180, beats = [2, 12], G = fit(gold, 7);
export const act = { target: { x: X }, poses: thrusts(beats), hits: beats.map(n => hit(n, 2.2, 2)) };

function shot(p, C, x, y, f, seed) {
  if (f < -2 || f >= 10) return;
  if (f < -0.7) {
    const tip = x - 20 + 19 * (f + 2);
    streak(p, G, tip, y, 1, 0, -31, 0, 2, 1);
    for (const sign of [-1, 1]) p.line(tip - 7, y + 4 * sign, tip, y, G[3], 1);
    glint(p, G, tip, y, 4, 1);
    return;
  }
  const k = 1 - smooth(5, 10, f), flare = 1 - smooth(-0.5, 3.5, f);
  const R = new Rng(seed), width = (1 + 18 * flare + 6 * (1 - smooth(2, 6, f))) * k;
  const end = x + 92 - 68 * smooth(3, 10, f), root = -15 + 40 * smooth(0, 7, f);
  for (let i = -11; i <= 11; i++) {
    const dy = i / 11 * width * R.range(0.7, 1.15), start = root + R.range(-15, 47);
    const len = Math.hypot(end - start, dy);
    streak(p, C, start, y + dy, (end - start) / len, -dy / len, 0, len, 0.36 + 3.2 * flare, k);
  }
  p.glowLine(root + 12, y, end - 36, y, 13 + 45 * flare, C[2], k * (0.64 + flare));
  p.glowLine(root + 41, y, end - 12, y, 5 + width, C[3], k);
}
export function draw(p, t, o) {
  const C = fit(o.palette, 7), x = o.targetX ?? X, f = frame(t);
  for (const [i, n] of beats.entries()) {
    const y = -23 - i * 3, a = f - n;
    shot(p, C, x, y, a, o.seed + i);
    impact(p, G, x, y, a, o.seed + i);
    filings(p, G, x, y, a, o.seed + i);
  }
}
