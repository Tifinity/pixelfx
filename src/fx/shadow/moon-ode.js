import { fit, Rng, smooth, TAU } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, gold, hit, ribbon, glint, echo } from "../_chapter.js";
import { invoke } from "../_therion.js";
import { streak } from "../moves/_blade.js";
import { charge } from "../arcane/_gale.js";
import { chip } from "../moves/_lance.js";
import { puff, embers } from "../_plumes.js";

export const meta = {
  ...journey(null, 1101, null, "舞娘", "月夜之诗", "暗属性", "dark", "one-shot"),
  name: "月夜之诗",
  desc: "紫色旋纹从脚边亮起。暗斑在半空汇成空心的月轮，再沿斜角裂成四簇墨痕，金色的余火穿过残留的紫光。",
  size: [331, 190], origin: [48, 139], duration: 64 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#080620", "#191239", "#462070", "#832ebe", "#d357ff", "#f7a3fe", "#fff4ff"], seed: 101 },
};
const G = fit(gold, 7), X = 151;
export const act = { target: { x: X }, poses: invoke(13, 19), hits: [hit(27, 2.3, 1.8)] };

function eclipse(p, C, x, f, seed) {
  if (f < 20 || f > 49) return;
  const R = new Rng(seed), open = smooth(20, 28, f), tear = smooth(27, 44, f);
  const y = -34, fade = 1 - smooth(31, 47, f);
  for (let i = 0; i < 41; i++) {
    const a = i * TAU / 41 + 0.13 * f, d = R.range(16, 23) * open;
    const sz = R.range(4.7, 9.7) * open, r = d + 17 * tear;
    const px = x + r * Math.cos(a), py = y + r * Math.sin(a);
    puff(p, px, py, sz, C[0], C[i % 5 ? 2 : 4], fade);
    p.disc(px, py, sz * 0.6, C[0], fade * 0.96);
  }
  if (f < 26) glint(p, C, x, y, 9 * open, 1 - open);
  for (let i = 0; i < 53; i++) {
    const a = Math.PI * (0.25 + (i % 4) * 0.5) + R.range(-0.22, 0.22);
    const u = (f - R.range(24, 30)) / R.range(11, 19), len = R.range(34, 83);
    const w = R.range(0.7, 3.55);
    if (u < 0 || u >= 1) continue;
    const dx = Math.cos(a), dy = Math.sin(a), k = 1 - smooth(0.54, 1, u);
    const tip = 8 + len * (1 - (1 - u) ** 2) * (dy < 0 ? 1 : 0.78), start = Math.max(5, tip - (1 - u) * len);
    const steps = Math.ceil((tip - start) * 1.3);
    for (let j = 0; j < steps; j++) {
      const v = j / steps, d = start + (tip - start) * v;
      const px = x + dx * d, py = y + dy * d + 2 * Math.sin(i + 0.34 * d);
      const h = (1 - v) * w;
      p.blend(px, py, C[i % 8 ? 0 : 2], k);
      if (h > 0.8) {
        p.blend(px + dy, py - dx, C[1], k);
        p.blend(px - dy * h, py + dx * h, C[i % 3 ? 1 : 3], k);
      }
    }
    p.blend(x + dx * tip, y + dy * tip, C[2], k);
  }
}
export function drawBack(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  charge(p, C, x, f, true, 0.35);
  const k = smooth(8, 17, f) * (1 - smooth(32, 58, f));
  if (k > 0) {
    const flash = 1 - smooth(16, 24, f);
    p.glowLine(x, -51, x, -10, 59, C[4], k * (0.109 + 0.6 * flash));
    p.glow(x, -35, 80, C[3], k * (0.14 + 0.45 * flash));
    for (let i = 0; i < 27; i++) {
      const a = i * TAU / 27;
      p.glow(x + 43 * Math.cos(a), -33 + 38 * Math.sin(a), 23, C[3], k * 0.15);
    }
    const r = 12 + 42 * smooth(11, 27, f);
    ribbon(p, C, x, -32, r, r, 0, TAU, 0.46, k * 0.39);
  }
}
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  charge(p, C, x, f, false, 0.35);
  eclipse(p, C, x, f, o.seed);
  const R = new Rng(o.seed);
  for (let j = 0; j < 36; j++) {
    const u = (f - R.range(12, 36)) / R.range(8, 17), px = x + R.range(-29, 29);
    if (u > 0 && u < 1) streak(p, C, px, -2, 0, -1, 17 * u, 17 * u + 3.7, 0.8, Math.sin(Math.PI * u));
  }
  chip(p, G, x, -25, f - 30, o.seed);
  echo(p, C, x, -31, (f - 33) * 0.78, 61);
  embers(p, G, x, -30, f - 36, o.seed, 19, 66, 27);
}
