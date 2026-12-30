import { fit, smooth, clamp, rand } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";

export const meta = {
  ...alfyn(115, "色散", "地面", "命中", "冲击", "场景", "照明", "screen", "hit", "one-shot"),
  name: "命中 · 反光与色散",
  desc: "命中瞬间光沿地面铺开，画面边缘分出红绿两道色边。可切换不同招式的反光。色散由背景像素实时生成，透明精灵图只含光层。",
  size: [320, 180], origin: [160, 117], duration: 21 / 30, loop: false, bg: "ground",
  options: { palette: ["#c75533", "#e8994a", "#ffc96f", "#ffe496", "#fff2c7", "#fff9da", "#fffef4"], seed: 10 },
};

const pulses = {
  // [source frame, length, floor centre, width, palette, amplitude keys]
  axe: [115, 21, -65, 204, meta.options.palette, [[-1, 0], [1, 1], [7, 0.93], [10, 0.57], [19, 0]]],
  breath: [168, 43, -55, 183, ["#204a14", "#469222", "#7ac650", "#91e769", "#caf880", "#effca8", "#ffffeb"],
    [[0, 0], [8, 0.78], [16, 0.98], [29, 0.66], [43, 0]]],
  powder: [480, 46, -73, 210, ["#983416", "#ea6327", "#fa9333", "#ffb251", "#ffde8f", "#fff3bd", "#fffce1"],
    [[0, 0], [8, 1], [13, 0.78], [17, 1], [28, 0.75], [44, 0]]],
  sweep: [1054, 22, 3, 228, ["#762a22", "#e03b16", "#fe5231", "#ff7641", "#ffb376", "#ffdaad", "#fff6d3"],
    [[0, 0], [2, 1], [7, 0.93], [13, 0.52], [22, 0]]],
  shatter: [1195, 47, -62, 222, ["#141f5b", "#3b6bbc", "#6098ea", "#8ebfff", "#d2e5ff", "#effcff", "#ffffff"],
    [[-1, 0], [1, 1], [13, 0.93], [34, 0.84], [43, 0]]],
  boost: [1297, 45, 14, 214, ["#0066bc", "#1ca5d0", "#62cde0", "#9bf5f4", "#befcf3", "#e1fffe", "#ffffff"],
    [[0, 0], [4, 0.72], [8, 1], [11, 0.98], [17, 0.92], [27, 0.44], [40, 0.34], [45, 0]]],
};
export const variants = ["斧击", "毒息", "火粉×2", "横扫", "击破", "增幅"].map((label, i) => {
  const mode = Object.keys(pulses)[i], [at] = pulses[mode];
  return { label, options: { mode }, sourceFrames: { alfyn: at }, exportName: mode };
});

function level(keys, f) {
  for (let j = 1; j < keys.length; j++) {
    const [t, a] = keys[j - 1], [end, b] = keys[j];
    if (f <= end) return a + (b - a) * smooth(t, end, f);
  }
  return 0;
}
export function draw(p, t, o) {
  const f = frame(t), mode = o.mode ?? "axe", [, , cx, width, , keys] = pulses[mode] ?? pulses.axe;
  const k = level(keys, f);
  if (k <= 0) return;
  const ramp = mode === "boost" && f < 11 ? (f < 6 ? pulses.sweep[4] : pulses.axe[4]) : o.palette;
  const C = fit(ramp, 7), low = mode === "breath", broad = mode === "boost";
  const peak = (low ? 0.24 : broad ? 0.88 : 0.53) * k;
  for (let y = -117; y < 63; y++) {
    const floor = smooth(-13, 19, y), rim = 1 - smooth(32, 79, y) * 0.45;
    const v = (y + 28) / 105, h = Math.max(0, 1 - v * v);
    for (let x = -160; x < 160; x++) {
      const d = (x - cx) / width, fall = Math.max(0, 1 - d * d);
      const shadow = smooth(cx + 8, cx + 104, x) * (1 - smooth(2, 10, Math.abs(y + 0.11 * (x - cx))));
      const wall = (broad ? 1 : 0.27) * h * h * fall + (low ? 0.89 : 0.34) * smooth(116, 162, Math.abs(x)) * h;
      const glint = y < -13 ? 1 : 0.74 + 0.24 * rand(x, y * 2, o.seed) + 0.12 * Math.sin(y * 1.6 + Math.sin(0.47 * x));
      const pool = floor * rim * fall * glint * (1 - 0.85 * shadow);
      p.light(x, y, C[3], peak * (wall + pool * 1.67));
    }
  }
  p.glow(cx, -26, 72, C[5], k * 0.74);
  p.glow(cx, 1, 60, C[4], k * (low ? 0.35 : 0.85));
}

// Composite the light first. Sample the actual surroundings for the brief
// radial colour split, so a scene never gets baked into a transparent atlas.
export function afterComposite(rgba, w, h, t, o) {
  const mode = o.mode ?? "axe", f = frame(t);
  const g = mode === "powder" ? Math.min(Math.abs(f - 8), Math.abs(f - 17)) : f;
  const k = (mode === "boost" || mode === "shatter" ? 0 : 1 - smooth(3, 10, g)) * 3.15;
  if (k < 0.35) return;
  const src = rgba.slice();
  for (let y = 0; y < h; y++) {
    const v = y * 2 / h - 1;
    for (let x = 0; x < w; x++) {
      const u = x * 2 / w - 1, r = k * clamp((u * u + v * v) * 0.76);
      const dx = Math.round(u * r), dy = Math.round(v * r);
      if (!dx && !dy) continue;
      const i = 4 * (y * w + x);
      const out = 4 * (clamp(y + dy, 0, h - 1) * w + clamp(x + dx, 0, w - 1));
      const inner = 4 * (clamp(y - dy, 0, h - 1) * w + clamp(x - dx, 0, w - 1));
      rgba[i] = src[out];
      rgba[i + 1] = src[inner + 1];
    }
  }
}

function pulse(mode) {
  const [at, length, , , palette] = pulses[mode];
  return { draw, afterComposite, meta: { ...meta, sourceFrames: { alfyn: at }, duration: length / 30,
    options: { ...meta.options, mode, palette } } };
}
export const axe = pulse("axe"), breath = pulse("breath"), powder = pulse("powder");
export const sweep = pulse("sweep"), shatter = pulse("shatter"), boost = pulse("boost");
