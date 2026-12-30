import { fbm, noise2, rand, hex, lerp } from "../../core/index.js";
import { episode } from "../_therion.js";
import { frame } from "../_chapter.js";
import { W, H, pixels, rect } from "./_lib.js";

export const meta = {
  ...episode(null, null, 5052, "转场", "开战", "墨迹", "达留斯", "transition", "screen", "one-shot"),
  name: "开战 · 墨痕",
  desc: "黑色短笔触从几处同时洇开，连成斜向的干刷纹。完全遮住画面十三帧，墨块裂开后，战场从缝隙间显现。",
  size: [W, H], origin: [0, 0], duration: 25 / 30, loop: false, bg: "light",
  options: { color: "#030305", seed: 48 },
};

// Rank the brush marks once. The dry bristles run diagonally within each
// wet patch. Using the same field on both sides keeps their silhouettes.
let cached;
function brush(seed) {
  if (cached?.seed === seed) return cached.order;
  const density = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const along = x - y, across = x + y + 1.35 * noise2(x / 7, y / 7, seed + 5);
    const wet = fbm(x / 61, y / 58, seed) + 0.23 * noise2(x / 18, y / 18, seed + 3);
    const tooth = 0.34 * noise2(along / 13, across / 1.65, seed + 13) + 0.22 * rand(x, y, seed);
    density[y * W + x] = wet + tooth - 0.13 * Math.abs(y / H - 0.5);
  }
  const order = Uint32Array.from(density, (_, i) => i).sort((a, b) => density[b] - density[a]);
  cached = { seed, order };
  return order;
}

const cover = [0.012, 0.038, 0.092, 0.289, 0.794, 0.945, 1];
const clear = [0.316, 0.103, 0.049, 0.022, 0.006, 0];
export function create(o) {
  const order = brush(o.seed), ink = hex(o.color);
  return { draw(p, t) {
    const f = frame(t);
    if (f >= 24) return;
    if (f >= 6 && f < 19) return rect(p, 0, 0, W, H, ink);
    const values = f < 6 ? cover : clear;
    const q = f < 6 ? f : f - 19, i = Math.floor(q);
    const count = Math.round(W * H * lerp(values[i], values[i + 1], q - i));
    const pen = pixels(p);
    for (let n = 0; n < count; n++) {
      pen.at(order[n]);
      pen.put(ink);
    }
  } };
}
