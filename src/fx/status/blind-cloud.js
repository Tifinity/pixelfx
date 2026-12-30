import { READY, Rng, fit, fract, smooth, TAU } from "../../core/index.js";
import { journey, cycle } from "../_alfyn.js";
import { track } from "../_chapter.js";

export const meta = {
  ...journey(null, 5424, 20810, "黑暗", "致盲", "墨雾", "blind", "status", "loop"),
  name: "黑暗 · 墨雾",
  desc: "几团藏蓝色浓墨遮住双眼，边缘不断鼓起和散开。小墨滴从上方逸出，逐渐缩成细点。",
  size: [85, 100], origin: [42, 83], duration: 48 / 30, loop: true, bg: "ground", actor: 2,
  options: { palette: ["#050924", "#0a112c", "#101a3a", "#293959", "#394e70"], seed: 424 },
};
const low = { ...READY, crouch: 2, lean: 2, fx: 7, fy: -24 };
export const act = { poses: track([[0, low], [24, { ...low, lean: 3, crouch: 3 }], [48, low]]) };

export function draw(p, t, o) {
  const C = fit(o.palette, 5), R = new Rng(o.seed);
  const u = cycle(t, meta.duration), a = u * TAU;
  const x = 3 + 1.3 * Math.cos(2 * a), y = -34.5 + 1.42 * Math.sin(a);
  p.disc(x, y, 7.3, C[1], 0.98);
  for (let i = 0; i < 14; i++) {
    const b = i * TAU / 14 + a, d = 7.2 + 1.6 * Math.sin(3 * a + i * 1.8);
    const r = 3.8 + 1.5 * Math.cos(3.2 * i + 2 * a);
    const cx = x + d * Math.cos(b), cy = y + d * Math.sin(b) * 0.67;
    p.disc(cx, cy, r + 0.7, C[3], 0.69);
    p.disc(cx, cy, r, C[i % 3 ? 1 : 2], 1);
  }
  for (let i = 0; i < 10; i++) {
    const z = fract(u * 2 + R.next()), dx = R.range(-12, 12), h = R.range(7, 19);
    const r = R.range(1.72, 3.6) * (1 - z * 0.7), k = 1 - smooth(0.72, 1, z);
    p.disc(x + dx + 2 * Math.cos(i + z * 4), y - 4 - z * h, r, C[i % 3], k);
  }
}
