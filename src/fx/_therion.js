// Positions in P13, P24 and P37, counted from frame zero at 30 fps.
// A reused move has one drawing function, even if it occurs in several films.
import { Painter, READY, smooth, mix } from "../core/index.js";
import { track } from "./_chapter.js";
import { rim, diamonds } from "./_seal.js";

export const episode = (p13, p24, p37, ...tags) => ({
  sourceFrames: {
    ...(p13 != null && { therion2: p13 }),
    ...(p24 != null && { therion3: p24 }),
    ...(p37 != null && { therion4: p37 }),
  },
  fps: 30,
  tags: ["therion", "泰里翁", "八方旅人", ...(p13 != null ? ["P13", "第二章"] : []),
    ...(p24 != null ? ["P24", "第三章"] : []), ...(p37 != null ? ["P37", "第四章"] : []), ...tags],
});

export const trios = [97, 154, 211];
export const targets = xs => xs.map(x => ({ x }));

// Reuse an emitter at a second contact without moving the parent's painter.
export function offset(p, x, y = 0, reverse = false) {
  const q = new Painter(p.frame);
  q.tx = p.toX(x, y);
  q.ty = p.toY(x, y);
  q.fx = reverse ? -p.fx : p.fx;
  q.cs = p.cs; q.sn = p.sn;
  q.fade = p.fade; q.lightK = p.lightK; q.layer = p.layer;
  return q;
}
export const ivory = ["#444165", "#817d96", "#a4b3d2", "#dddecf", "#fff6d6", "#fffdec", "#ffffff"];

// The revive starts with the exact silhouette left by the knockout.
export function prone(p, actor, tint, amount, k) {
  if (!actor?.pixels || k <= 0) return;
  for (let i = 0; i < actor.pixels.length; i++) {
    const pixel = actor.pixels[i];
    if (!pixel) continue;
    const x = Math.floor(i / actor.w) - actor.h * 0.5, y = -1 - Math.round((i % actor.w) * 0.72);
    p.blend(x, y, mix(pixel, tint, amount), k);
  }
}

export function invoke(release = 14, hold = 21) {
  const low = { ...READY, lean: 2, crouch: 3, fx: 8, fy: -18, bx: 9, by: -22 };
  const high = { ...low, fx: 9, fy: -36, bx: -6, by: -18, crouch: 1, lean: -1 };
  const cast = { ...low, lean: 5, fx: 17, fy: -27, bx: 11, by: -24, ffx: 9, fbx: -8 };
  return track([[-5, READY], [0, low], [Math.min(release * 0.56, release - 1.5), high], [release - 1, high],
    [release, cast, "snap"], [release + hold, cast], [release + hold + 8, READY]]);
}

// A group receives a buff at the same beat. Keep the three pools distinct
// as the near rims pass the far ones. No target damage events are emitted.
export function pools(p, C, xs, f, seed, back, reach = 33) {
  if (f < 0 || f >= 42) return;
  for (const [j, x] of xs.entries()) {
    const t = f - j * 0.55;
    const k = smooth(-1, 3, t) * (1 - smooth(19, 38, t));
    if (k < 0.005) continue;
    const r = 10 + (reach - 10) * (1 - (1 - smooth(0, 12, t)) ** 2);
    const y = Math.sin(j * 2.9) * 4 - 1;
    rim(p, C, x, y, r, 0.2, k, back, j + t * 0.24);
    rim(p, C, x, y, r * 0.77, 0.21, k * 0.82, back, -t * 0.26);
    if (back) {
      p.glow(x, -14, 38, C[2], (1 - smooth(6, 32, t)) * k * 0.64);
      p.glowLine(x - r * 0.68, y, x + r * 0.68, y, 12, C[4], k * (0.64 - 0.5 * smooth(7, 21, t)));
    }
    diamonds(p, C, x, t + 1, seed + j, 19, reach, 47, 38, back);
  }
}
