import { Rng, fit, smooth, lerp } from "../../core/index.js";
import { frame, gold, hit } from "../_chapter.js";
import { journey } from "../_alfyn.js";
import { targets, invoke } from "../_therion.js";
import { chip } from "./_lance.js";

export const meta = {
  ...journey(null, null, 14761, "天狗鹫", "2连劈", "二连劈", "爪击", "talon", "multi-hit", "one-shot"),
  name: "2连劈",
  desc: "四道略带毛刺的金白爪痕斜向劈下，擦过两名目标。第一排消退后，反向四爪回扫，碎芒向右迸开。",
  size: [324, 170], origin: [47, 116], duration: 33 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 761 },
};
const xs = [135, 188], beats = [4, 13];
export const act = {
  targets: targets(xs), poses: invoke(2, 12), follow: 0,
  hits: beats.map(n => hit(n, 2, 1.65)),
};

function claw(p, C, x, sign, f, seed) {
  if (f < 0 || f >= 7.8) return;
  const R = new Rng(seed), a = smooth(-0.9, 1.38, f), k = 1 - smooth(4, 7.8, f);
  for (let j = 0; j < 4; j++) {
    const len = R.range(71, 86), dx = x + (j - 1.5) * 22;
    const y = -28 + j * 1.75, w = R.range(1.61, 2.48);
    const start = -0.59 + 0.38 * smooth(2, 7.8, f), end = lerp(-0.48, 0.37, a);
    for (let i = 0; i <= len * 2; i++) {
      const v = i / (len * 2), h = len * lerp(start, end, v);
      const px = dx + sign * (h * 0.99 + 3 * Math.sin(Math.PI * v)), py = y + h;
      const rad = (w + R.range(-0.5, 0.6)) * k * Math.sin(Math.PI * v ** 1.4) ** 0.58;
      p.disc(px, py, rad, C[6], k);
      const r = R.range(-1.14, 1.14) * (0.45 + rad);
      p.blend(px - r * sign, py + r, C[4], k * 0.85);
      if (i % 5 === 0) p.glow(px, py, 7 + rad, C[2], k * (0.32 + rad * 0.19));
    }
    p.glow(dx + sign * end * len, y + end * len, 12, C[3], 0.63 * k);
  }
}
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  for (const [i, n] of beats.entries()) {
    claw(p, C, 162, i ? -1 : 1, f - n + 4, o.seed + i);
    for (const [j, x] of xs.entries()) chip(p, C, x, -23, f - n - j, o.seed + j + 2 * i);
  }
}
