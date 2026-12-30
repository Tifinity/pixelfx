import { fit, smooth, Rng, TAU } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { alfyn } from "../_alfyn.js";

export const meta = {
  ...alfyn(143, "暗角", "聚焦", "施法", "压暗", "景深", "场景", "screen", "one-shot"),
  name: "施法 · 场景压暗",
  desc: "施法时地面先沉入阴影，深蓝暗角向内收拢。薄雾沿地面飘过，细小光点浮出。招式结束后地面和边缘依次复明。",
  size: [320, 180], origin: [160, 111], duration: 99 / 30, loop: false, bg: "ground",
  options: { palette: ["#010206", "#030a10", "#122534", "#2b4950", "#688487", "#b5c8bd", "#ffffec"], seed: 12 },
};

// The open centre leaves room for the combatants on a layer above this one.
// Floor mist is stretched across the vanishing line, never over the HUD.
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), R = new Rng(o.seed);
  const shut = smooth(0, 6, f) * (1 - smooth(83, 96, f));
  const k = smooth(0, 7, f) * (1 - smooth(85, 99, f));
  if (k <= 0 && shut <= 0) return;
  for (let y = -111; y < 69; y++) {
    const v = (y + 28) / 103, a = v * v, ground = smooth(-13, 22, y) * shut;
    for (let x = -160; x < 160; x++) {
      const u = x / 165, vignette = smooth(0.25, 1.46, a + u * u) * 0.85 * k;
      const dim = 1 - (1 - vignette) * (1 - 0.92 * ground);
      if (dim > 0.004) p.blend(x, y, C[y > 5 ? 0 : 1], dim);
    }
  }
  for (let i = 0; i < 19; i++) {
    const ph = R.range(0, TAU), x = R.range(-101, 101) + Math.sin(ph + f * 0.022) * 19;
    const y = R.range(-12, 33) + Math.cos(ph + f * 0.049) * 3;
    p.glowLine(x, y, x - 11, y + 4, R.range(14, 32), C[3], k * (0.103 + 0.056 * Math.sin(ph + f * 0.04)));
  }
  p.glow(-29, -14, 79, C[4], k * 0.34);
  p.glow(36, -28, 80, C[4], k * 0.21);
  p.glowLine(-71, -7, 63, -8, 30, C[3], k * 0.28);
  for (let i = 0; i < 13; i++) {
    const ph = R.range(0, TAU), u = f / 99, twinkle = (0.5 + 0.5 * Math.sin(11 * u + ph)) ** 2;
    const x = R.range(-118, 118) + 6 * Math.sin(u * 3 + ph), y = R.range(17, 50) - u * 44;
    p.blend(x, y, C[6], k * twinkle);
    p.glow(x, y, 3, C[5], k * twinkle * 0.38);
  }
}
