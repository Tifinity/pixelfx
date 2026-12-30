import { Rng, fit, smooth, clamp } from "../../core/index.js";
import { frame, hit, echo, gold } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";
import { dust } from "../_plumes.js";
import { impact } from "./_blade.js";
import { charge, overhead, fault, act as swing, meta as axe, draw as pair, drawBack as pairBack } from "./last-stand.js";

export const meta = {
  ...alfyn(1347, "死里求生斩", "巨斧", "裂地", "致命一击", "终结", "axe", "finisher", "one-shot"),
  name: "死里求生斩 · 巨蛇战",
  desc: "绿焰转成红色穹顶，巨斧拖出十道金弧砸地。碎岩、火雨和尘浪分层散开，最后一圈金光穿过尘雾。终结一击会延长碎石腾空的时间。",
  size: [416, 244], origin: [94, 182], duration: 63 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 87, shell: axe.options.shell, stone: ["#513e47", "#8b746a", "#bca798", "#dac7b4", "#fff1d5"] },
};

export const variants = [{ label: "常规" }, { label: "终结一击", exportName: "finisher" }];

const X = 143, LAND = 21, SLOW = 22, RELEASE = 31, EXTRA = 31;
export const act = {
  target: { x: X }, poses: swing.poses, hits: [{ ...hit(LAND, 4, 3), shake: 0.27 }],
};

// A hemispherical burst. The centre moves more slowly than the outer shell.
// Long round heads draw out, scatter radially and lose their tails under drag.
function spray(p, C, f, seed) {
  if (f < 0 || f > 29) return;
  const R = new Rng(seed + 9);
  for (let i = 0; i < 138; i++) {
    const a = R.range(-Math.PI - 0.07, 0.07), dx = Math.cos(a), dy = Math.sin(a);
    const u = (f - R.range(-1.3, 2.6)) / R.range(10, 26), radius = R.range(69, 145);
    const size = R.range(1.4, 3.83), ox = R.range(-17, 18), bright = R.range(0.1, 0.4);
    if (u < 0 || u >= 1) continue;
    const d = 16 + radius * (1 - (1 - u) ** 3.55);
    const x = X + ox + dx * d, y = -6 + dy * d - 6 * u + 15 * u * u;
    const k = smooth(0, 0.09, u) * (1 - smooth(0.62, 1, u));
    const w = size * k * (1.24 - 0.47 * u), len = 0.215 * radius * (1 - u) ** 1.65;
    const c = C[u < bright ? 6 : u < 0.58 ? 5 : 4];
    for (let j = 0; j < len; j += 0.87) {
      const v = j / len, half = w * (1 - v * 0.77);
      for (let s = -half; s <= half; s++) {
        const core = v < 0.4 && Math.abs(s) < half * 0.7;
        p.blend(x - dx * j + dy * s, y - dy * j - dx * s, C[core ? 5 : 3], 0.75 * k * (1 - v));
      }
    }
    p.disc(x, y, w, c, k);
    p.glow(x, y, 2 + 2.43 * w, C[2], k * (0.8 - 0.43 * u));
  }
}

// Large angular slabs leave the crack first. Each stone carries its own
// light and dark planes, and rolls about its own centre as it falls.
function rubble(p, S, f, seed, back) {
  if (f <= 0 || f >= 39) return;
  const R = new Rng(seed + 7);
  for (let i = 0; i < 66; i++) {
    const x0 = X + R.range(-40, 44), vx = R.range(-3.4, 3.6), high = R.range(41, 138);
    const r = R.range(2, i % 4 ? 7.6 : 14.7), age = f - R.range(0, 3.1), life = R.range(14.5, 28.5);
    const th = R.range(0, 6.28) + R.range(-0.36, 0.34) * age;
    if (age < 0 || age >= life + 5 || back !== (i % 3 === 0)) continue;
    const u = age / life, b = (age - life) / 5;
    const h = u < 1 ? 4 * u * (1 - u) * high : b * (1 - b) * high * 0.32;
    const x = x0 + vx * age * (1 - 0.17 * u), y = -h - r * 0.68;
    const k = smooth(-0.3, 1.1, age) * (1 - smooth(0.74, 1.24, u)) * (1 - smooth(0, 0.93, b));
    const cs = Math.cos(th) / r, sn = Math.sin(th) / r, edge = r * 1.12;
    const light = 1 - smooth(7, 14, f);
    p.each(x - edge, y - edge, x + edge, y + edge, (px, py, sx, sy) => {
      const a = (px - x) * cs + (py - y) * sn, d = (py - y) * cs - (px - x) * sn;
      const bevel = Math.max(a - d * 0.36, -a - d * 0.16, d + a * 0.26, -d - a * 0.31);
      if (bevel > 0.84 || a * a + 1.14 * d * d > 0.99) return;
      const grit = ((Math.floor(a * 11) * 53 ^ Math.floor(d * 8) * 29 ^ i) & 7) * 0.036;
      const facet = a + 0.38 * d > 0.41 ? 0.29 : a - d < -0.53 ? -0.25 : 0;
      const tone = clamp(0.30 + light * 0.24 + (py - y) / r * 0.21 + facet + grit);
      p.put(sx, sy, S[Math.round(tone * 4)], k);
    });
    if (f < 10) p.glow(x, y, 3 + r, S[4], light * k * 0.25);
  }
}

export function drawBack(p, t, o) {
  const g = frame(t) - LAND + 1, S = fit(o.stone, 5), C = fit(o.palette, 7);
  if (g < 0) return;
  fault(p, C, S, g, o.seed);
  dust(p, [S[1], S[3], S[4]], X, g, o.seed, 117, 39, 64, 3.55);
  rubble(p, S, g, o.seed, true);
  const fire = 1 - smooth(4, 22, g);
  p.glowLine(76, 0, 209, 0, 29, C[3], fire * 0.63);
  p.glow(X, -34, 78, C[2], fire * 0.37);
}

export function draw(p, t, o) {
  const f = frame(t), g = f - LAND, C = fit(o.palette, 7), S = fit(o.stone, 5);
  charge(p, f - 1.64 * smooth(0, 4, f) * (1 - smooth(8, 16, f)), fit(o.shell, 7), o.seed);
  overhead(p, C, f + 0.98 * (1 - smooth(16, 21, f)));
  eruption(p, C, S, g, o);
}

export function eruption(p, C, S, g, o) {
  if (g < 0) return;
  spray(p, C, g + 1, o.seed);
  dust(p, [S[1], S[3], S[4]], X, g, o.seed + 12, 113, 34, 46, 1.95);
  rubble(p, S, g + 1, o.seed, false);
  impact(p, C, X, -43, g - 2.7, o.seed);
  echo(p, C, X, -45, g - 11, 77, 1.22);
}

// F4061 repeats the same swing as F1347. F4083–4123 stretches only the
// eruption. Retiming the poses as well keeps both hands planted on the axe.
function remap(t) {
  const f = t * 30;
  if (f <= SLOW) return t;
  if (f >= RELEASE + EXTRA) return t - EXTRA / 30;
  const u = (f - SLOW) / (RELEASE + EXTRA - SLOW);
  return (SLOW + (RELEASE - SLOW) * u ** 0.36) / 30;
}
export const finisher = {
  meta: { ...meta, sourceFrames: { alfyn: 4061 }, duration: meta.duration + EXTRA / 30 },
  act: { ...act, poses: act.poses.map(([t, pose, how]) =>
    [t * 30 <= SLOW ? t : t * 30 >= RELEASE ? t + EXTRA / 30 :
      (SLOW + (RELEASE + EXTRA - SLOW) * ((t * 30 - SLOW) / (RELEASE - SLOW)) ** (1 / 0.36)) / 30, pose, how]) },
  drawBack(p, t, o) { drawBack(p, remap(t), o); },
  draw(p, t, o) { draw(p, remap(t), o); },
};

// In the mansion the same attack catches both the boss and the automaton.
export const pairFinisher = {
  meta: { ...axe, duration: axe.duration + EXTRA / 30, sourceFrames: { therion2: 6695 } },
  act: { ...swing, poses: finisher.act.poses },
  drawBack(p, t, o) { pairBack(p, remap(t), o); },
  draw(p, t, o) { pair(p, remap(t), o); },
};
