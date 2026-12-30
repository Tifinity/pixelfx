import { Rng, smooth, fit, TAU } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, hit, gold, echo, glint, ribbon } from "../_chapter.js";
import { trios, targets, invoke } from "../_therion.js";
import { rim } from "../_seal.js";
import { impact } from "../moves/_blade.js";

export const meta = {
  ...journey(1168, 9872, null, "神官", "圣光", "光明魔法", "光属性", "holy", "one-shot"),
  name: "光明魔法",
  desc: "白金细纹在敌阵脚下交织，三束光柱同时落地，收成发丝般的金线。命中后光环裂开，余烬纷纷飘落。",
  size: [383, 202], origin: [54, 149], duration: 72 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#98582c", "#d39646", "#f4c44e", "#fee583", "#fff2ae", "#fffada", "#ffffff"], seed: 168 },
};
const G = fit(gold, 7), strike = 25;
export const act = { poses: invoke(13, 15), targets: targets(trios), hits: [hit(strike, 2.5, 2)], follow: 0 };

function shaft(p, C, x, f, j, back) {
  const a = f - 15, fade = 1 - smooth(12, 21, a);
  if (a < 0 || fade <= 0) return;
  const width = (14 - 12.7 * smooth(2, 13, a)) * (1 - smooth(15, 22, a));
  const k = smooth(-0.8, 1, a) * fade;
  const h = 128, foot = -h * (1 - smooth(-0.6, 1.6, a));
  if (back) {
    p.glowLine(x, -109, x, Math.max(-109, foot - 6), 42, C[2], k * 0.67);
    p.glowLine(x, -126, x, foot, 14, C[4], k);
    p.glow(x, foot, 35, C[4], k * 0.76);
    for (let s = -1; s <= 1; s += 2) {
      const dx = x + s * (width + 2.7);
      for (let y = -h + 5; y < foot; y++) p.blend(dx, y, C[4], k * 0.55 * smooth(-h, -h + 25, y));
    }
  }
  for (let i = -Math.floor(width); i <= width; i++) {
    const u = Math.abs(i) / width, edge = 0.8 + 0.2 * Math.sin(1.69 * i + f * 0.61 + j);
    const v = (1 - 0.84 * u ** 3) * edge * k * (back ? 0.93 : 0.47);
    const top = -h + 5 * Math.cos(i + j * 5) + Math.sin(j * 3.8) * 7;
    for (let y = Math.ceil(top); y <= foot; y++) {
      const core = smooth(top, top + 14, y) * (0.93 + 0.07 * Math.cos(y * 0.23 + 1.4 * a + i));
      p.blend(x + i, y, C[u > 0.8 ? 3 : u > 0.43 ? 5 : 6], v * core);
    }
  }
}

function burst(p, C, x, f, seed, solo) {
  if (f < 0 || f >= 46) return;
  const R = new Rng(seed);
  for (let j = 0; j < 55; j++) {
    const a = R.range(0, TAU), d = R.range(12, 75), size = R.range(0.5, 3.3);
    const u = (f - R.range(0, 13)) / R.range(12, 32);
    if (u < 0 || u >= 1) continue;
    const k = smooth(0, 0.09, u) * (1 - smooth(0.4, 1, u));
    const px = x + d * Math.cos(a) * (1 - (1 - u) ** 3);
    const py = -9 - (31 + d * 0.96) * (1 - (1 - u) ** 2) + u * (24 * Math.sin(a) + 50 * u);
    if (j % 5 === 0) glint(p, C, px, py, 4.2, k);
    else {
      p.disc(px, py, size * k, C[j % 3 ? 5 : 4], k);
      p.glow(px, py, 2 + 3.5 * size, C[2], k * 0.65);
    }
  }
  if (!solo) {
    impact(p, G, x, -26, f, seed);
    if (f < 14) p.glow(x, -17, 33, C[2], 0.35 * (1 - smooth(4, 14, f)));
    echo(p, G, x, -22, (f - 9) * 0.81, 52, seed);
  }
}

function layer(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7), xs = o.solo ? [136] : trios;
  const wind = smooth(-1, 4, f) * (1 - smooth(17, 30, f));
  for (const [j, x] of xs.entries()) {
    if (wind > 0) {
      for (let i = 0; i < 3; i++) {
        const a = 0.29 * f + i * 2.26 + j;
        const r = 31 + 7 * Math.sin(i + f * 0.21 + j);
        const b = (back ? Math.PI : 0) + 0.32 + 0.45 * Math.sin(a);
        const height = -5 - (i + 1) * 2.6 - (4 + j) * Math.sin(a);
        ribbon(p, C, x, height, r, 6, b, b + 2.14, 0.96, wind * 0.86, 0.37 * Math.cos(a));
        ribbon(p, C, x, height - 2, r * 0.89, 6, b + 0.42, b + 2.3, 0.4, wind * 0.45, 0.37 * Math.cos(a));
      }
      if (back) p.glowLine(x - 20, 0, x + 20, 0, 10, C[3], wind * 0.64);
    }
    shaft(p, C, x, f, j, back);
    const age = f - strike;
    if (age >= 0) {
      rim(p, C, x, -1, 13 + 46 * smooth(1, 19, age), 0.18, 1 - smooth(15, 33, age), back, f * 0.4);
      if (!back) burst(p, C, x, age, o.seed + j, o.solo);
    }
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
export const solo = {
  meta: { ...meta, name: "圣光", sourceFrames: { alfyn3: 9872 }, desc: "白金旋纹锁住单个目标，一束圣光骤降，收成一根细线，光环扩开后只剩星屑。",
    size: [290, 202], options: { ...meta.options, solo: true } },
  act: { ...act, targets: targets([136]) }, draw, drawBack,
};
export const variants = [{ label: "光明魔法" }, { label: "圣光", exportName: "solo" }];
