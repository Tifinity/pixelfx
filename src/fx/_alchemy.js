import { READY, Rng, TAU, smooth, clamp, mix, fit } from "../core/index.js";
import { track, glint } from "./_chapter.js";
import { puff } from "./_plumes.js";
import { offset } from "./_therion.js";

export const powders = ["#9460ee", "#ec77ad", "#ffdd77", "#84ceff", "#d2ff98", "#ffedea", "#ffffff"];
const hand = { ...READY, fx: 8, fy: -19, bx: 8, by: -22, lean: 3 };
const uncork = { ...hand, fx: 12, fy: -25, bx: 11, by: -32, crouch: 4 };
const toss = { ...hand, fx: 14, fy: -30, bx: -4, by: -21, lean: 6, toeB: true, ffx: 9, fbx: -8 };
export const mixPoses = track([[-6, hand], [0, uncork], [6, uncork], [8, toss, "snap"], [16, toss], [23, hand]]);

// Vanessa's powder rises high over the caster. Keep the vial in her hand.
export function highMix(p, f, o, back) {
  const rise = smooth(7, 14, f);
  alchemy(back ? offset(p, -14 * rise, -24 * rise) : p, f, o, back);
}

// An open brown vial. Five coloured clouds from the same powder mix rise at
// independent rates. The bright centre gives way to a translucent fringe.
export function alchemy(p, f, o, back) {
  if (f < 0 || f > 52) return;
  const R = new Rng(o.seed + 1), C = fit(o.powder, 7);
  if (!back && f < 9) {
    p.sprite(["..ccc..", "..sbs..", "..dhd..", ".dsgbd.", "dshbbbD", "dgbbbbD", "dsbbbdD", "dbbbbdD", ".ddddd."],
      { c: "#f8ba67", d: "#572531", D: "#311930", b: "#97442d", g: "#da7d3c", s: "#d3b178", h: "#fff8cf" }, 11, -32);
  }
  const t = f - 7;
  if (t < 0) return;
  const spread = 1 - (1 - clamp(t / 23)) ** 3;
  const lift = 1 - (1 - clamp(t / 18)) ** 2.5;
  if (back) {
    for (let i = 0; i < 56; i++) {
      const a = i * TAU / 56 + R.range(-0.38, 0.38), d = R.range(0.25, 1);
      const u = (t - R.range(0, 3)) / R.range(26, 44);
      const r = R.range(6, 14), hue = C[Math.floor((a + 0.62) * 1.73 + R.next()) % 5];
      if (u < 0 || u >= 1) continue;
      const x = 19 + 12 * spread + Math.cos(a) * d * (18 + 28 * spread);
      const y = -38 - 22 * lift + Math.sin(a) * d * (15 + 14 * spread) - u * 8;
      const k = smooth(-0.03, 0.06, u) * (1 - smooth(0.3, 1, u));
      const c = mix(hue, C[6], 0.68 * (1 - d));
      puff(p, x, y, r * (0.62 + Math.sqrt(u)), c, mix(c, C[6], 0.62), k * 0.81);
    }
    p.glow(26, -53, 45, C[5], 0.64 * (1 - smooth(4, 25, t)));
    if (t < 4) {
      const flash = 1 - smooth(0, 4, t);
      puff(p, 19, -41, 13, C[0], C[2], flash);
      p.glow(19, -41, 20, C[6], flash * 1.54);
    }
    return;
  }
  for (let i = 0; i < 25; i++) {
    const u = t / R.range(20, 43), a = R.range(-2.87, -0.13), d = R.range(30, 72);
    if (u >= 1) continue;
    const k = Math.sin(Math.PI * u);
    const dx = 22 + Math.cos(a) * d * (1 - (1 - u) ** 2.7);
    const dy = -41 + Math.sin(a) * d * (1 - (1 - u) ** 2) + 32 * u * u;
    p.blend(dx, dy, C[i % 5], k);
    p.glow(dx, dy, 7, C[i % 5], k * 0.8);
    if (i % 6 === 1) glint(p, C, dx, dy, 3, k);
  }
}
