import { Rng, smooth, fit } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, hit, glint, gold, echo } from "../_chapter.js";
import { invoke } from "../_therion.js";
import { impact } from "../moves/_blade.js";
import { floorLight, glass, spire, splinters, mist } from "./_glacier.js";

export const meta = {
  ...journey(null, null, 14624, "冰之精灵石", "精灵石", "特大", "冰晶", "冰属性", "ice", "one-shot"),
  name: "冰之精灵石（特大）",
  desc: "冷光落向地面，霜池亮起。数块半透明蓝冰错落拔高，主晶柱斜穿而出。侧面先崩解，最后一根巨晶碎成冰片和白雾。",
  size: [361, 226], origin: [54, 177], duration: 86 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: glass, seed: 624 },
};
const G = fit(gold, 7), X = 157;
export const act = { poses: invoke(17, 17), target: { x: X }, hits: [hit(26, 2.67, 2)] };
// Foot offset, height, horizontal lean, half width, birth and fracture.
const back = [[-53, 44, -13, 9, 27, 44], [31, 73, -12, 15, 23, 43], [-31, 103, -22, 21, 25, 43]];
const front = [[-4, 88, 3, 24, 27, 46], [17, 145, 41, 37, 29, 52], [-45, 49, 12, 13, 26, 45],
  [54, 36, 23, 11, 29, 47], [-3, 26, -15, 9, 32, 43]];

function ridge(p, C, x, f, seed, list, y) {
  for (const [i, [dx, h, lean, w, start, end]] of list.entries()) {
    spire(p, C, x + dx, y, h, lean, w, f - start, end - start, seed + i);
  }
}
export function drawBack(p, t, o) {
  const C = fit(o.palette, 7), x = o.targetX ?? X, f = frame(t);
  const R = new Rng(o.seed);
  floorLight(p, C, x, 97, smooth(7, 18, f) * (1 - smooth(59, 79, f)));
  p.glow(x, -33, 79, C[4], smooth(-1, 5, f) * (1 - smooth(26, 43, f)) * 0.85);
  for (let j = 0; j < 65; j++) {
    const u = (f - R.range(-2, 19)) / R.range(8, 23), px = x + R.range(-85, 86);
    const h = R.range(25, 111), r = R.range(0.75, 2.8);
    if (u <= 0 || u > 1) continue;
    const y = -h * (1 - u), k = Math.sin(u * Math.PI);
    p.disc(px, y, r, C[j % 4 ? 3 : 5], k * 0.82);
    p.glow(px, y, r * 3, C[2], k * 0.79);
    if (j % 11 === 0) glint(p, C, px, y, r * 2.4, k);
  }
  ridge(p, C, x, f, o.seed, back, -2);
}
export function draw(p, t, o) {
  const C = fit(o.palette, 7), x = o.targetX ?? X, f = frame(t);
  impact(p, G, x, -39, f - 26, o.seed);
  ridge(p, C, x, f, o.seed + 4, front, 2);
  echo(p, G, x, -42, (f - 33) * 0.65, 65, 0.63);
  mist(p, C, x, f - 41, o.seed, 1.13);
  splinters(p, C, x, f - 43, o.seed, true);
  splinters(p, C, x + 17, f - 49, o.seed + 12, true);
}
