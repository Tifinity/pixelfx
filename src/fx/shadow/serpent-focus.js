import { fit, Rng, smooth, TAU, READY } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame, track, frost } from "../_chapter.js";
import { rim } from "../_seal.js";
import { aura, meta as smoke } from "./serpent-aura.js";

export const meta = {
  ...alfyn(2793, "曼陀罗蛇盯着猎物扭动", "蓄力", "扭动", "紫雾", "蓝光", "charge", "one-shot"),
  name: "盯着猎物扭动",
  desc: "先是一圈冰蓝色地光扩散，白色碎光由内向外升起。蓝光消退时，身后已卷起成片的紫雾。",
  size: [314, 182], origin: [157, 133], duration: 54 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: frost, seed: 43, smoke: smoke.options.palette },
};

const low = { ...READY, crouch: 7, lean: 4, fx: 7, fy: -14, bx: 9, by: -18, ffx: 9, fbx: -8 };
const high = { ...low, crouch: 2, turn: 1, lean: -2, fx: -9, fy: -27, bx: 12, by: -33 };
export const act = { poses: track([[-4, READY], [1, low], [10, high], [21, high], [37, low], [54, READY]]) };

function burst(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7), R = new Rng(o.seed);
  const lift = smooth(10, 22, f) * (1 - smooth(38, 54, f));
  aura(p, fit(o.smoke, 7), f - 11, o.seed, back, lift);
  if (f >= 34) return;
  const k = smooth(-1, 4, f) * (1 - smooth(14, 23, f));
  if (back) {
    const reach = 19 + 74 * smooth(-2, 10, f);
    p.glowLine(-reach, 0, reach, 0, 36, C[2], 0.49 * k);
    p.glowLine(-reach * 0.73, 0, reach * 0.73, 0, 16, C[4], 0.32 * k);
  }
  rim(p, C, 0, 0, 20 + 116 * smooth(-2, 13, f), 0.165, 1 - smooth(8, 15, f), back, 0, true);
  for (let j = 0; j < 245; j++) {
    const a = R.range(0, TAU), r = R.range(23, 84);
    const u = (f - R.range(0, 9)) / R.range(10, 24), h = R.range(13, 97), bias = R.range(0.16, 0.67);
    if (u <= 0 || u >= 1 || (Math.sin(a) < 0) !== back) continue;
    const d = r * (0.57 + u * (0.44 + bias)), x = Math.cos(a) * d;
    const y = Math.sin(a) * d * 0.15 - u * h * (1 - 0.29 * u);
    const b = smooth(0, 0.18, u) * (1 - smooth(0.64, 1, u));
    const s = 1 + h * 0.036;
    p.line(x, y, x - s * Math.cos(a) * bias, y + s, C[5], b);
    p.glow(x, y, 3 + s, C[3], 0.56 * b);
    p.blend(x, y - 1, C[6], b);
  }
}
export function drawBack(p, t, o) { burst(p, t, o, true); }
export function draw(p, t, o) { burst(p, t, o, false); }
