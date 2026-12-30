import { READY, fit, smooth, Rng, clamp, TAU, fract } from "../../core/index.js";
import { chapter, frame, track, glint } from "../_chapter.js";
import { rim } from "../_seal.js";
import { puff } from "../_plumes.js";

export const meta = {
  ...chapter(1568, "buff", "power", "bp", "boost", "增幅", "三级", "蓄力", "强化", "one-shot"),
  name: "增幅",
  desc: "红、金、青白三次增幅接力，升腾的气流和明亮的火种留在身边。stage 可设为 1、2 或 3，决定停在哪一级。",
  size: [184, 156], origin: [92, 109], duration: 47 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#153991", "#3767d5", "#499bfd", "#67ecef", "#b9fff8", "#edf9ff", "#ffffff"], seed: 21, stage: 3, red: ["#6a1b25", "#c5301d", "#ff611f", "#ff9e4a", "#ffd998", "#ffefcf", "#ffffff"], amber: ["#87601b", "#c79014", "#ffbd10", "#ffea59", "#fff595", "#fffdc4", "#ffffff"] },
};

const set = { ...READY, crouch: 6, fx: 12, fy: -24, bx: 7, by: -26, lean: 4, ffx: 8, fbx: -8 };
const rise = { ...set, crouch: 1, lean: -2, fx: 9, fy: -22, bx: -8, by: -19 };
export const act = {
  poses: track([[-4, READY], [0, set], [4, rise], [10, set], [13, rise, "snap"], [24, rise], [37, READY]]),
};

const times = [0, 6, 11];
function layer(p, f, o, back) {
  if (f >= 46) return;
  const ramps = [o.red, o.amber, o.palette], level = Math.round(clamp(o.stage, 1, 3));
  const current = Math.min(level - 1, f < 6 ? 0 : f < 11 ? 1 : 2);
  const R = new Rng(o.seed), C = fit(ramps[current], 7);
  const fade = 1 - smooth(31, 46, f), heat = f - times[current];
  // Separate coloured ripples survive the change to the next level.
  for (let i = 0; i <= current; i++) {
    const t = f - times[i], W = fit(ramps[i], 7);
    if (t >= 14) continue;
    const r = 7 + 59 * (1 - (1 - t / 14) ** 2.1), k = 1 - smooth(2, 14, t);
    rim(p, W, 0, -2, r, 0.2, k * 0.76, back, i + t * 0.08, true);
    if (back) p.glow(0, -23, 53 + i * 10, W[3], (1 - smooth(0, 10, t)) * 1.25);
  }
  if (back) {
    p.glow(0, -18, 53, C[2], 0.63 * fade);
    for (let i = 0; i < 19; i++) {
      const u = fract(f / 18 + R.next()), x = R.range(-25, 25), r = R.range(3, 7);
      const k = Math.sin(Math.PI * u) * fade;
      puff(p, x + x * u, -2 - 18 * u, r, C[0], C[3], 0.41 * k);
    }
  }
  for (let i = 0; i < 26; i++) {
    const u = fract(f / (15 + i % 8) + R.next()), a = R.range(0, TAU);
    const d = R.range(11, 29), h = R.range(20, 72), drift = R.range(0.4, 2);
    if ((Math.sin(a) < 0) !== back) continue;
    const x = Math.cos(a) * d * (0.6 + u * 0.57) + 3 * Math.sin(u * 5 * drift);
    const y = -u * h + Math.sin(a) * 4, k = Math.sin(Math.PI * u) * fade;
    const length = k * (1 - smooth(0, 15, heat)) * h * 0.4;
    p.line(x, y, x - x * 0.15, y + length, C[4], v => k * (1 - v));
    p.blend(x, y, C[6], k);
    p.glow(x, y, 6, C[3], k * 0.62);
  }
  // White-hot motes coalesce into one flame beside the raised fist.
  for (let i = 0; i < 4; i++) {
    const a = f * 0.27 + i * TAU / 4, u = fract(f / 24 + i * 0.25);
    if ((Math.sin(a) < 0) !== back) continue;
    const k = Math.sin(Math.PI * u) * fade, x = Math.cos(a) * 17;
    const y = -3 - u * 42, r = k * (2.55 + 1.22 * Math.cos(a));
    for (let j = 8; j >= 0; j--) {
      const v = j / 9, dx = 4 * Math.sin(v * 3 + a);
      p.disc(x + dx * v, y - v * 9, r * (1 - v), C[j > 4 ? 3 : j > 2 ? 4 : 6], k);
    }
    glint(p, C, x, y, 8, k);
    p.glow(x, y, 14, C[2], k * 0.78);
  }
}
export function drawBack(p, t, o) { layer(p, frame(t), o, true); }
export function draw(p, t, o) { layer(p, frame(t), o, false); }
