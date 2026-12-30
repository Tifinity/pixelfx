import { READY, fit, Rng, smooth } from "../../core/index.js";
import { frame, gold, track, hit, ribbon } from "../_chapter.js";
import { journey } from "../_alfyn.js";
import { impact, streak } from "./_blade.js";
import { pierce } from "./_lance.js";

export const meta = {
  ...journey(null, null, 14326, "天狗鹫", "2连踢", "二连踢", "踢击", "kick", "multi-hit", "one-shot"),
  name: "2连踢",
  desc: "巨大的金色羽扇在目标身前合拢，化作短促的横向冲击。十帧后第二踢追上，火星向斜上方弹开。",
  size: [318, 184], origin: [48, 133], duration: 36 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 583 },
};
const X = 151, beats = [4, 14];
const coil = { ...READY, lean: 4, crouch: 5, fx: 8, fy: -28, bx: 12, by: -32, ffx: 6, fbx: -6 };
const kick = { ...coil, lean: -5, x: 4, fx: 7, fy: -25, bx: -8, by: -27, ffx: 18, ffy: -12, crouch: 1 };
export const act = {
  target: { x: X }, hits: beats.map(n => hit(n, 1.91, 1.85)),
  poses: track([[-5, READY], [0, coil], [2, kick, "snap"], [5, kick], [9, coil],
    [12, kick, "snap"], [15, kick], [23, READY]]),
};

function feather(p, C, x, y, f, seed) {
  if (f < 0 || f >= 5.5) return;
  const R = new Rng(seed);
  const k = smooth(-1, 0.7, f) * (1 - smooth(2.1, 5.5, f)), spread = 1 - smooth(0.8, 4, f);
  const tx = x - 40 + 39 * smooth(0, 4, f);
  for (let i = 0; i < 25; i++) {
    const a = (-0.14 + R.range(-1.42, 0.39)) * spread;
    const len = R.range(26, 81) * (0.66 + spread * 0.34);
    const dx = Math.cos(a), dy = -Math.sin(a), r = R.range(2.6, 8.1);
    streak(p, C, tx, y, dx, dy, -len, 2, k * r, k);
    p.glow(tx - len * dx * 0.56, y - len * dy * 0.56, r * 3.35, C[3], k * 0.44);
  }
  ribbon(p, C, tx - 20, y, 24, 40 * spread, -1.53, 0.47, 2.1, spread * k, -0.51);
}
export function draw(p, t, o) {
  const C = fit(o.palette, 7), f = frame(t), x = o.targetX ?? X;
  for (const [j, n] of beats.entries()) {
    const a = f - n, y = -21 - j * 4;
    feather(p, C, x, y, a + 4, o.seed + j);
    pierce(p, C, x + 18, y, a + 1.6, 74, 8.8, o.seed + j);
    impact(p, C, x, y, a, o.seed + j + 2);
  }
}
