import { Rng, TAU, fit, smooth, noise } from "../../core/index.js";
import { frame, hit, gold, echo, ribbon, glint } from "../_chapter.js";
import { episode, invoke, targets } from "../_therion.js";
import { rim } from "../_seal.js";
import { flameTongue } from "../fire/_lib.js";
import { impact } from "../moves/_blade.js";
import { puff } from "../_plumes.js";

export const meta = {
  ...episode(3907, null, null, "暗夜之诗", "舞娘", "暗属性", "全体", "dark", "one-shot"),
  name: "暗夜之诗",
  desc: "紫色旋纹在地面聚拢，空中撑开一层明亮的光盖。幽蓝黑焰从下往上围住敌阵，受击后坠成黑雾，留下摇曳的紫电和星点。",
  size: [338, 196], origin: [42, 144], duration: 87 / 30, loop: false, bg: "ground", actor: 2,
  options: {
    palette: ["#0c0820", "#170b37", "#4d1983", "#9849e6", "#df79ff", "#f7b9ff", "#ffffff"],
    flame: ["#100d24", "#161039", "#412973", "#644db7", "#7790ed", "#9ee0ff", "#ecffff"], seed: 108,
  },
};
const xs = [116, 193], mid = 154, G = fit(gold, 7);
export const act = { targets: targets(xs), poses: invoke(12, 19), hits: [hit(42, 2.5, 2.2)], follow: 0 };

function shadowWall(p, C, B, f, seed, back) {
  const open = smooth(24, 33, f), vanish = smooth(51, 64, f);
  const k = open * (1 - smooth(60, 76, f));
  if (k <= 0) return;
  const r = 88, R = new Rng(seed);
  const N = (hz, n, u = 0) => noise(f * hz / 30 + u, n);
  const fire = [B[0], B[1], B[3], B[5], B[6]];
  const layers = [[1, 1, 4], [0.9, 0.966, 3], [0.76, 0.9, 2], [0.63, 0.86, 1], [0.5, 0.78, 0]];
  const height = 17 + 61 * smooth(26, 41, f);
  if (back) {
    p.glowLine(mid - 83, -99, mid + 83, -99, 26, C[4], k * (1 - vanish * 0.91));
    p.glowLine(mid - 69, -101, mid + 69, -101, 8, C[5], k * (1 - vanish * 0.7));
    const spill = k * (1 - vanish);
    if (spill > 0) for (let i = -87; i <= 87; i++) {
      const z = 0.63 + 0.37 * Math.sin(0.32 * i + f * 0.19);
      for (let y = 0; y < 83; y++) p.blend(mid + i, -99 + y, C[3], z * spill * (1 - y / 83) ** 2);
    }
  }
  rim(p, C, mid, -99, r, 0.077, k, back, f * 0.24);
  rim(p, C, mid, -2, r, 0.14, k, back, -f * 0.38);
  for (let j = 0; j < 55; j++) {
    const a = TAU * j / 55 + 0.027 * f, dx = Math.cos(a), dy = Math.sin(a);
    const v = R.range(0.51, 1.16), size = R.range(3.7, 8.7);
    if ((dy < 0) !== back) continue;
    const x = mid + dx * r * 0.95, y = 8 * dy;
    const h = v * height * (1 - vanish) * open * (0.81 + N(6, j) * 0.23);
    if (h > 1) {
      flameTongue(p, x, y, h, size * 1.37, -dx * 6 + N(8, j + 28) * 7, N, seed + j, fire, layers, 1.28, 4);
      if (j % 2) p.glow(x, y - h * 0.94, 9, B[4], 0.63 * k);
    }
    const dark = smooth(32, 48, f) * (1 - smooth(63, 83, f));
    if (dark > 0) puff(p, x, y - size * 0.81, 2.2 * size, C[0], C[1], dark);
  }
}

function bolts(p, C, f, seed) {
  if (f < 48 || f >= 84) return;
  const R = new Rng(seed);
  for (let i = 0; i < 17; i++) {
    const age = f - R.range(50, 69), x = mid + R.range(-85, 85);
    const span = R.range(5, 13), length = R.range(30, 98);
    if (age < 0 || age >= span) continue;
    const flicker = Math.sin(Math.PI * age / span), a = Math.floor(age * 0.5);
    let px = x, py = -96;
    for (let n = 1; n <= 10; n++) {
      const xx = x + noise(n * 1.82 + a, i + seed) * 6, yy = -96 + length * n * 0.1;
      p.glowLine(px, py, xx, yy, 4, C[3], flicker * 0.62);
      p.line(px, py, xx, yy, C[n % 3 ? 4 : 6], flicker);
      px = xx; py = yy;
    }
    glint(p, C, px, py, 3, flicker);
  }
  for (let i = 0; i < 76; i++) {
    const u = (f - R.range(49, 62)) / R.range(11, 24);
    const x = mid + R.range(-94, 94), y = R.range(-86, -17);
    if (u < 0 || u >= 1) continue;
    const py = y - u * 13, k = Math.sin(u * Math.PI);
    p.glow(x, py, 5, C[4], k);
    p.disc(x, py, 1.1, C[6], k);
  }
}

function layer(p, t, o, back) {
  const C = fit(o.palette, 7), f = frame(t);
  const k = smooth(-1, 3, f) * (1 - smooth(19, 38, f));
  if (back) {
    p.glow(0, -22, 36, C[3], k);
    p.glowLine(xs[0], -25, xs[1], -25, 66, C[4], k * 0.65);
  }
  if (k > 0) for (let i = 0; i < 4; i++) {
    const a = (back ? Math.PI : 0) + 0.11 + i * 0.32;
    const r = 23 + (i + 1) * 12 + 5 * Math.cos(f * 0.32 + i);
    ribbon(p, C, mid, -1, r, 0.17 * r, a, a + 1.8, 1.21, k, 0.047 * Math.cos(i * 2 + f));
  }
  shadowWall(p, C, fit(o.flame, 7), f, o.seed, back);
  if (back) return;
  for (const [i, x] of xs.entries()) {
    const y = -24 - 7 * i;
    impact(p, G, x, y, f - 43, o.seed + i);
    echo(p, G, x, y, (f - 42) * 0.44, 58, i);
  }
  bolts(p, C, f, o.seed);
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
