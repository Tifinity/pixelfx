import { fit, Rng, smooth, clamp, lerp } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, hit, gold, ribbon } from "../_chapter.js";
import { targets } from "../_therion.js";
import { powders, highMix, mixPoses } from "../_alchemy.js";
import { flow } from "../_vapour.js";
import { chip } from "../moves/_lance.js";
import { embers } from "../_plumes.js";

export const meta = {
  ...journey(6057, null, null, "凡妮莎", "炸裂爆药", "调合", "爆炸", "火属性", "alchemy", "explosion", "one-shot"),
  name: "炸裂爆药",
  desc: "五色药烟升起，琥珀色引线从远端滑入，铺满四人脚下。火团连成一片，金色火纹沿黑烟的边缘向上翻卷，几点余烬穿出浓烟。",
  size: [432, 221], origin: [64, 181], duration: 89 / 30, loop: false, bg: "ground", actor: 2,
  options: { powder: powders, seed: 657,
    palette: ["#0b0a1b", "#1a1426", "#45232c", "#852f1d", "#c6531d", "#ff8b2d", "#ffc957", "#ffe391", "#fff8cf", "#fffef4"] },
};
const xs = [104, 152, 200, 248], G = fit(gold, 7);
export const act = { poses: mixPoses, targets: targets(xs), follow: 0, hits: [{ ...hit(30, 3.3, 2.08), shake: 0.23 }] };

function fuse(p, C, f, seed) {
  const k = smooth(14, 22, f) * (1 - smooth(33, 42, f));
  if (k <= 0) return;
  const R = new Rng(seed), front = 262 - 188 * smooth(15, 31, f);
  p.glowLine(front, 0, 282, 0, 18, C[6], 0.65 * k);
  for (let j = 0; j < 42; j++) {
    const x = lerp(front - 2, 273, R.next()), y = R.range(-5, 6);
    const l = R.range(18, 45), phase = f * 0.45 + j;
    ribbon(p, G, x, y, l, 3.8, phase, phase + 2.42, 0.84, k * 0.6);
  }
}

// A moving noise field forms the same scalloped edge on the bright front
// and on the dark smoke it leaves in place. The hot seams cool last.
function cloud(p, C, a, seed) {
  if (a < 0 || a >= 44) return;
  const spread = smooth(-1, 9, a), rise = smooth(0, 28, a);
  const height = 23 + 95 * spread + 26 * rise, width = 75 + 66 * spread;
  const y0 = -height * 0.36 - 30 * smooth(10, 41, a);
  const cool = smooth(3, 18, a), edge = 1 - smooth(12, 22, a);
  const fade = 1 - smooth(19, 44, a), s = seed % 61;
  const k = smooth(-0.4, 2, a);
  const x0 = 176 - width, x1 = 176 + width;
  const top = Math.max(-174, y0 - height * 0.8);
  // Cold smoke no longer has one-pixel incandescent seams. Sample one
  // density per two-pixel block and keep the projected coverage intact.
  if (edge <= 0 && !p.sn && p.cs === 1) {
    for (let py = Math.floor(top); py < 8; py += 2) {
      const y = (py + 1 - y0) / (height * 0.78), base = fade * smooth(-174, -147, py) * (1 - smooth(1, 9, py));
      if (Math.abs(y) > 1.02) continue;
      const w = Math.floor(width * Math.sqrt(1.04 - y * y)), v = y * 5.8 + a * 0.136;
      for (let px = 176 - w; px < 176 + w; px += 2) {
        const x = (px + 1 - 176) / width, d = x * x + y * y, u = x * 8 + s;
        const warp = flow(u, v), wave = flow(v * 1.37 - s, u * 1.48 + warp * 0.64);
        const alpha = clamp((0.87 - d - 0.22 * warp - 0.12 * wave) * 3.8) * clamp((1.04 - d) * 7) * base;
        if (alpha < 0.02) continue;
        const c = C[wave > 0.16 ? 1 : 0], sx = p.cellX(px, py), sy = p.cellY(px, py);
        p.blendPx(sx, sy, c, alpha);
        p.blendPx(sx + p.fx, sy, c, alpha);
        p.blendPx(sx, sy + 1, c, alpha);
        p.blendPx(sx + p.fx, sy + 1, c, alpha);
      }
    }
    return;
  }
  p.each(x0, top, x1, 9, (px, py, sx, sy) => {
    const x = (px - 176) / width, y = (py - y0) / (height * 0.78);
    const d = x * x + y * y;
    if (d > 1.04) return;
    const u = x * 8 + s, v = y * 5.8 + a * 0.136;
    const warp = flow(u, v), wave = flow(v * 1.37 - s, u * 1.48 + warp * 0.64);
    const n = edge > 0 ? flow(u * 2.36 + wave, v * 2.61 - warp) : 0;
    const r = d + 0.22 * warp + 0.12 * wave + 0.1 * n;
    const alpha = clamp((0.87 - r) * 3.8) * clamp((1.04 - d) * 7) * fade * k *
      smooth(-174, -147, py) * (1 - smooth(1, 9, py));
    if (alpha < 0.02) return;
    if (edge <= 0) {
      p.blendPx(sx, sy, C[wave > 0.16 ? 1 : 0], alpha);
      return;
    }
    const seam = 1 - clamp(Math.abs(warp + 0.5 * wave + 0.3 * n) * (3.55 + cool * 1.9));
    const temp = clamp((0.77 - r * 0.69 + 0.4 * n) * (1 - cool) + seam * edge * 0.78 + 0.13 * (wave + 1));
    const c = C[Math.min(9, Math.floor(10 * temp))];
    p.blendPx(sx, sy, c, alpha);
    if (temp > 0.24) p.add(sx, sy, C[temp < 0.64 ? 4 : 7], temp * temp * alpha * 0.42);
  });
  const flash = k * (1 - smooth(4, 14, a));
  if (flash > 0) for (const [i, x] of xs.entries()) {
    p.glow(x, -32 - 13 * Math.sin(i * 4 + a * 0.6), 54, C[6], flash * 0.53);
  }
}
function cinders(p, C, seed, f) {
  const R = new Rng(seed);
  for (let j = 0; j < 21; j++) {
    const u = (f - R.range(38, 52)) / R.range(18, 36), y = R.range(-21, 7);
    const x = R.range(58, 288), h = R.range(36, 139), r = R.range(1.5, 4.9);
    if (u <= 0 || u >= 1) continue;
    const k = Math.sin(Math.PI * u), px = x + 19 * Math.sin(u * 2.9 + j), py = y - u * h;
    p.glow(px, py, r * 5.9, C[4], 0.82 * k);
    p.glow(px, py, r * 2.2, C[6], k);
    p.disc(px, py, 0.5 * r, C[8], k);
  }
}
export function drawBack(p, t, o) {
  const f = frame(t);
  highMix(p, f, o, true);
  fuse(p, fit(o.palette, 10), f, o.seed);
}
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 10);
  highMix(p, f, o, false);
  for (const [i, x] of xs.entries()) chip(p, G, x, -21, f - 30, o.seed + i);
  cloud(p, C, f - 35, o.seed);
  embers(p, G, 176, -54, f - 35, o.seed, 92, 118, 16, 1.21);
  cinders(p, C, o.seed, f);
}
