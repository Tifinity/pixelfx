import { fit } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, gold, echo, hit } from "../_chapter.js";
import { pierce, thrusts } from "./_lance.js";
import { impact } from "./_blade.js";

export const meta = {
  ...journey(null, 340, null, "商人", "长枪", "普通枪刺", "千枝枪", "spear", "multi-hit", "one-shot"),
  name: "千枝枪",
  desc: "七簇枪芒依次攒成针尖穿过同一处。第一、第二和第六枪撞出扇形金火，余下四枪只留下细长的尾迹。",
  size: [315, 182], origin: [45, 126], duration: 88 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 340 },
};
const X = 153, beats = [3, 14, 25, 35, 46, 56, 67], landed = [0, 1, 5];
export const act = {
  target: { x: X }, poses: thrusts(beats),
  hits: landed.map(i => hit(beats[i], 1.45, 1.68)),
};

export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), x = o.targetX ?? X;
  for (const [i, n] of beats.entries()) {
    const a = f - n, y = [-24, -27, -23, -29, -22, -24, -26][i];
    pierce(p, C, x, y, a + 2.3, 134, 12.5, o.seed + i);
    if (landed.includes(i)) impact(p, C, x, y, a * 1.13, o.seed + i);
    if (i === 1 || i === 5) echo(p, C, x, y, (a - 6) * 0.62, 64, i);
  }
}

// The repeated boosted basic attack is represented by one thrust. Its
// release starts at the wielder, while the seven thrusts overlap in place.
export const single = {
  meta: { ...meta, name: "普通枪刺", sourceFrames: { alfyn2: 4419, alfyn3: 5399 }, duration: 32 / 30,
    desc: "一束金色枪芒从手边迅速刺到对面。枪尖张成一扇火花，身后的细线抽走，断环向外散开。" },
  act: { target: { x: X }, poses: thrusts([5]), hits: [hit(5, 1.8, 1.7)] },
  draw(p, t, o) {
    const f = frame(t), x = o.targetX ?? X, C = fit(o.palette, 7);
    const tip = 92 + (x - 92) * Math.min(1, f / 5.6);
    pierce(p, C, tip, -24, f * 0.73, 46 + 84 * Math.min(1, f / 5), 14, o.seed);
    impact(p, C, x, -24, f - 5, o.seed);
    echo(p, C, x, -24, (f - 11) * 0.72, 56, 0.6);
  },
};
export const variants = [{ label: "千枝枪" }, { label: "普通枪刺", exportName: "single" }];
