// Ember nova: heat streaks rush into an incandescent heart, erupting into a roaring ring of 18 flame
// tongues, bouncing live cinders, soft soot scorch with glowing cracks, and dissipating ash smoke.
import { Particles, Lights, P, PF, Rng, fit, band, flare, sparkle, clamp, smooth, ease, rand, TAU, WHITE } from "../../core/index.js";
import { hotFirst, flameTongue, floorLight, noiseFor, simDraw } from "./_lib.js";

const EMBER_PAL = ["#240a0d", "#5e1514", "#a82914", "#e35418", "#ff8c24", "#ffc947", "#fff099", "#ffffff"];
const BLAST = 0.24, D = 2.4;

export const meta = {
  name: "Ember nova",
  desc: "Heat streaks collapse into a white-hot ember heart, then erupt in a sharp ring of flame tongues, bouncing burning cinders, ash smoke and a glowing scorch.",
  tags: ["fire", "ember", "nova", "ring", "burst", "aoe", "cinder", "ground", "one-shot"],
  size: [228, 144],
  origin: [114, 114],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: EMBER_PAL, reach: 76, seed: 53 },
};

export function create(o) {
  const C = fit(o.palette, 8), H = hotFirst(C), R = new Rng(o.seed), REACH = o.reach, SY = 0.24;
  const N = noiseFor(0);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[4], C[2]] });
  const lights = new Lights();

  // 18 wider overlapping roaring flame tongues racing out on the shock front
  const tongues = Array.from({ length: 18 }, (_, i) => ({
    a: (i / 18) * TAU + R.range(-0.08, 0.08),
    hMax: R.range(18, 34),
    w: R.range(3.8, 5.8),
    delay: R.range(0, 0.05),
    seed: 100 + i * 17,
    back: Math.sin((i / 18) * TAU) < 0,
  }));

  // Radial glowing ember cracks etched into the floor scorch
  const fissures = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * TAU + R.range(-0.22, 0.22);
    const len = REACH * R.range(0.4, 0.72);
    const pts = [[0, 0]];
    for (let s = 1; s <= 4; s++) {
      const f = s / 4;
      const jit = R.range(-0.18, 0.18);
      pts.push([Math.cos(a + jit) * len * f, Math.sin(a + jit) * len * f * SY]);
    }
    return pts;
  });

  let t = 0, erupted = false;

  function drawRingFlames(p, back) {
    if (t < BLAST) return;
    const u = clamp((t - BLAST) / 0.72);
    const r = 10 + REACH * ease.outQuart(u);
    for (const tg of tongues) {
      if (tg.back !== back) continue;
      const age = t - BLAST - tg.delay;
      if (age < 0 || age > 0.82) continue;
      const q = age / 0.82;
      const env = Math.pow(Math.sin(q * Math.PI), 0.65) * (1 - q * 0.22);
      const x = Math.cos(tg.a) * r;
      const y = Math.sin(tg.a) * r * SY;
      const h = tg.hMax * env * (back ? 0.72 : 1);
      flameTongue(p, x, y, h, tg.w * env, Math.cos(tg.a) * 5 * q, (rate, s, off) => N(t, rate, s, off), tg.seed, H);
    }
  }

  return {
    update(dt) {
      t += dt;
      if (t < BLAST - 0.02 && R.chance(0.9)) {
        const a = R.range(0, TAU), d = R.range(22, 54);
        const x = Math.cos(a) * d, y = -12 + Math.sin(a) * d * 0.42;
        const T = R.range(0.1, 0.18), l = Math.hypot(x, y + 12) || 1, v = (l * 3) / (Math.exp(3 * T) - 1);
        ps.spawn(P.STREAK, x, y, (-x / l) * v, ((-12 - y) / l) * v, T, R.chance(0.5) ? C[6] : C[4]);
      }

      if (!erupted && t >= BLAST) {
        erupted = true;
        lights.add(0, -14, 86, C[4], 1.1, 0.55);
        lights.add(0, -12, 36, WHITE, 0.95, 0.11);
        for (let i = 0; i < 36; i++) {
          const a = R.range(-Math.PI * 0.96, -Math.PI * 0.04), sp = R.range(90, 250);
          ps.spawn(P.SPARK, R.range(-3, 3), -10, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.28, 0.72));
        }
        for (let i = 0; i < 12; i++) {
          const a = R.range(-Math.PI * 0.88, -Math.PI * 0.12), sp = R.range(60, 165);
          ps.spawn(P.BRAND, 0, -12, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.55, 1.05));
        }
        for (let i = 0; i < 20; i++) {
          ps.spawn(P.EMBER, R.range(-16, 16), -R.range(4, 18), R.range(-48, 48), -R.range(24, 68), R.range(0.8, 1.65), 0, R.chance(0.2) ? 2 : 1);
        }
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU, sp = R.range(55, 120);
          ps.spawn(P.FIRE, Math.cos(a) * 6, -6, Math.cos(a) * sp, -R.range(10, 32), R.range(0.22, 0.36), 0, R.range(3.5, 6), 0, PF.SMOKES);
        }
      }

      if (t > BLAST + 0.12 && t < 1.1 && R.chance(0.45)) {
        const a = R.range(0, TAU), r = REACH * R.range(0.3, 0.9);
        ps.spawn(P.EMBER, Math.cos(a) * r, -2, R.range(-14, 14), -R.range(18, 44), R.range(0.5, 1.1), 0, 1);
      }

      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      if (t >= BLAST) {
        const k = clamp((t - BLAST) / 0.12) * (1 - smooth(0.85, 2.0, t));
        const rx = REACH * 0.78 * ease.outCubic(clamp((t - BLAST) / 0.55));
        if (k > 0.02) {
          floorLight(p, 0, 0, rx * 1.15, rx * SY * 1.35, C[4], 0.45 * k);
          // Organic translucent soot scorch (replaces hard checkerboard oval!)
          const ry = rx * SY;
          p.shade(-rx - 4, -ry - 3, rx + 4, ry + 3, (x, y, out) => {
            const ang = Math.atan2(y / SY, x);
            const wob = 0.8 + 0.2 * Math.sin(ang * 6 + 0.4) + 0.1 * Math.cos(ang * 11 - 0.9);
            const q = Math.hypot(x / Math.max(1, rx), y / Math.max(1, ry)) / wob;
            if (q >= 1) return;
            const n = rand(Math.floor(x / 2), Math.floor(y / 2), 29);
            const edge = 1 - smooth(0.45, 1.0, q);
            p.blend(x, y, q < 0.35 ? C[2] : C[0], (0.35 + 0.2 * n) * edge * k);
            out.a = 0;
          });
          // Cooling incandescent ground fissures inside the scorch
          const hk = 1 - smooth(0.5, 1.85, t);
          if (hk > 0.05) {
            const heatCol = hk > 0.65 ? C[6] : hk > 0.35 ? C[4] : C[2];
            for (const pts of fissures) {
              for (let i = 1; i < pts.length; i++) {
                p.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], heatCol, 0.82 * hk * (1 - i / (pts.length + 1)));
              }
            }
          }
        }
        const ru = (t - BLAST) / 0.66;
        if (ru < 1) {
          const r = 8 + REACH * ease.outQuart(ru);
          band(p, 0, 0, r, SY, Math.max(1.2, 6.5 * (1 - ru)), 1.2 - ru, [C[1], C[2], C[3], C[5], C[6], WHITE], (g) => Math.sin(g) < 0, ru < 0.12);
        }
      }
      drawRingFlames(p, true);
      simDraw(p, ps, H, "back");
    },

    draw(p) {
      if (t >= D) return;
      if (t < BLAST) {
        const u = t / BLAST;
        const r = 2 + 9 * ease.inCubic(u);
        p.circle(0, -12, r + 1.5, C[3]);
        p.circle(0, -12, r, u > 0.65 ? WHITE : C[5]);
        p.glow(0, -12, 12 + 28 * u, C[4], 0.4 + 0.5 * u);
        sparkle(p, 0, -12, 3 + 9 * u, WHITE, C[5], 0.65);
      } else {
        const u = (t - BLAST) / 0.24;
        if (u < 1) {
          const r = 8 + 26 * ease.outExpo(u);
          if (u < 0.28) {
            p.circle(0, -12, r * 0.9, WHITE);
          } else {
            p.ring(0, -12, r, Math.max(1, 5 * (1 - u)), (v) => (v > 0.5 ? C[6] : C[3]), 1 - u);
          }
          flare(p, 0, -12, 26 * Math.pow(1 - u, 1.4), 1 - u, C.slice(3));
        }
        const ru = (t - BLAST) / 0.66;
        if (ru < 1) {
          const r = 8 + REACH * ease.outQuart(ru);
          band(p, 0, 0, r, SY, Math.max(1.2, 6.5 * (1 - ru)), 1.25 - ru, [C[1], C[2], C[3], C[5], C[6], WHITE], (g) => Math.sin(g) >= 0, ru < 0.12);
        }
      }
      drawRingFlames(p, false);
      simDraw(p, ps, H, "front");
      lights.draw(p);
    },
  };
}
