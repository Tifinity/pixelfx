import { fit, Rng, TAU, smooth, clamp } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, gold, echo, hit, glint, ribbon } from "../_chapter.js";
import { invoke, targets, trios } from "../_therion.js";
import { chip } from "../moves/_lance.js";
import { impact } from "../moves/_blade.js";
import { air, leaf, well, charge, helix } from "./_gale.js";

export const meta = {
  ...journey(null, 1636, null, "商人", "呼风", "大呼风", "风属性", "wind", "one-shot"),
  name: "呼风",
  desc: "脚边三道淡绿旋纹向内收拢，风柱从光池中升起，一次卷中目标。白色卷云散开，金色余环从中透出。",
  size: [332, 200], origin: [58, 150], duration: 70 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: leaf, seed: 636 },
};
const G = fit(gold, 7), X = 152;
export const act = { target: { x: X }, poses: invoke(15, 20), hits: [hit(34, 2.2, 1.86)] };

function squall(p, C, f, o, back) {
  const R = new Rng(o.seed);
  const k = smooth(16, 27, f) * (1 - smooth(48, 76, f));
  if (back && k > 0) {
    for (let i = 0; i < 17; i++) {
      const y = R.range(-100, -1), len = R.range(64, 177), sp = R.range(10, 22), h = R.range(2.4, 17);
      const x = ((sp * f + R.range(0, 470)) % 485) - 180;
      const a = Math.max(-24, x), b = Math.min(288, x + len);
      if (b <= a) continue;
      const strength = k * smooth(-22, 40, b) * (1 - smooth(224, 288, a));
      p.glowLine(a, y, b, y - 1, h + 2, C[i % 4 ? 4 : 2], strength * 0.27);
      for (let s = Math.round(a); s <= b; s++) {
        const v = (s - a) / (b - a), e = Math.max(0, Math.sin(Math.PI * v));
        const alpha = (i % 3 ? 0.105 : 0.63) * strength * e;
        p.blend(s, y - v, C[5], alpha);
        if (i % 3) for (let d = 1; d < h * e; d++) p.blend(s, y - v - d, C[4], alpha * (1 - d / h));
      }
    }
    p.glowLine(68, -27, 241, -27, 72, C[2], k * 0.33);
  }
  if (back) return;
  const u = clamp((f - 39) / 18), arc = smooth(0, 0.31, u) * (1 - smooth(0.78, 1, u));
  if (arc > 0) {
    const x = 41 + 197 * u;
    for (let j = 0; j < 4; j++) {
      const center = 1 + (0.65 - u) * 2.5, w = 1.7 - j * 0.24;
      ribbon(p, G, x, -39, 91 - j * 4, 25 - 1.7 * j, center - 1.26, center + 1.26, w, arc, -0.14);
    }
    p.glow(x + 26, -23, 52, G[3], arc * 0.61);
  }
  for (let j = 0; j < 84; j++) {
    const v = (f - R.range(43, 67)) / R.range(15, 34);
    const ox = R.range(0, 238), y = R.range(-113, 0), r = R.range(1.1, 4.1);
    if (v < 0 || v >= 1) continue;
    const B = j % 2 ? G : C, alpha = Math.sin(Math.PI * v);
    const px = ox + 56 * v, py = y - 11 * v + 3 * Math.sin(5 * v + j);
    if (j % 7) p.blend(px, py, B[4], alpha);
    else glint(p, B, px, py, r, alpha * 0.78);
    p.glow(px, py, 6 + r, B[j % 2 ? 1 : 2], alpha * 0.46);
  }
}
function layer(p, t, o, back) {
  const C = fit(o.palette, 7), f = frame(t), x = o.targetX ?? X;
  if (o.all) {
    for (const [j, px] of trios.entries()) {
      charge(p, C, px, f, back, j * 2.6);
      if (!back) chip(p, G, px, -23, f - 38 - j * 0.61, o.seed + j);
    }
    squall(p, C, f, o, back);
    return;
  }
  charge(p, C, x, f, back, 0);
  well(p, C, x, f - 18, 39, o.seed, back, 55);
  for (let i = 0; i < 4; i++) {
    helix(p, i % 2 ? C : air, x, (f - 18 - i * 3.3) / 36, 2.91 * i, back, true);
  }
  if (!back) {
    impact(p, G, x, -27, f - 34, o.seed);
    echo(p, G, x, -28, (f - 43) * 0.59, 65, 1.1);
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }

export const mass = {
  meta: { ...meta, name: "大呼风", sourceFrames: { alfyn2: 1983 }, duration: 102 / 30, size: [394, 200],
    desc: "三组青绿风纹同时盘起，长风横扫敌阵。金色风弧贴地追过，风带渐薄，只余橙绿两色的浮光。",
    options: { ...meta.options, all: true } },
  act: { poses: act.poses, targets: targets(trios), hits: [hit(38, 2.18, 1.8)], follow: 0 }, draw, drawBack,
};
export const variants = [{ label: "呼风" }, { label: "大呼风", exportName: "mass" }];
