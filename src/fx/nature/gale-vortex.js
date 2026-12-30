// Gale vortex: emerald-white whirling wind-blade cyclone with tapered crescent wind ribbons,
// smoothly fading-in orbiting leaves & dust spirals, finishing with an outward bursting gust.
import { Particles, Lights, P, Rng, fit, sparkle, band, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { drawLeaf } from "./_lib.js";

const GALE = ["#112826", "#1d4a44", "#2f7868", "#50a88c", "#86d6b0", "#c4f5dc", "#ecfff5", "#ffffff"];
const D = 2.35, HOLD_END = 1.55, BURST_T = 1.58;

export const meta = {
  name: "Gale vortex",
  desc: "Emerald-white wind blades whirl round a tightening cyclone column, lifting leaves and dust before bursting outward in dispersing gusts.",
  tags: ["nature", "wind", "gale", "vortex", "cyclone", "blade", "aoe", "ground", "one-shot"],
  size: [240, 160],
  origin: [120, 130],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: GALE, height: 84, seed: 47 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), H = o.height, SY = 0.24;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[4], C[3]] });
  const lights = new Lights();

  const leafPal = [C[0], C[2], C[3], C[5]];
  const leaves = Array.from({ length: 14 }, (_, i) => ({
    a0: (i / 14) * TAU + R.range(-0.2, 0.2),
    h0: R.range(4, H * 0.7),
    rMul: R.range(0.85, 1.3),
    speed: R.range(6.2, 9.4),
    climb: R.range(18, 34),
    len: R.range(5, 7),
    wid: R.range(1.6, 2.4),
    ph: R.range(0, TAU),
    bx: 0, by: 0, bvx: 0, bvy: 0,
    bursting: false,
  }));

  const blades = Array.from({ length: 8 }, (_, i) => ({
    hFrac: 0.1 + (i / 7) * 0.78,
    a0: (i * 2.1) + R.range(-0.2, 0.2),
    speed: R.range(9.5, 13.5),
    span: R.range(1.5, 2.3),
    rBase: 14 + (i / 7) * 20,
    thick: R.range(2.8, 4.4),
  }));

  let t = 0, burstDone = false;

  function drawCycloneBand(p, back) {
    const inK = ease.outCubic(clamp(t / 0.22));
    const outK = 1 - smooth(HOLD_END - 0.1, BURST_T + 0.18, t);
    const k = inK * outK;
    if (k <= 0.02) return;
    const layers = 9;
    for (let i = 0; i < layers; i++) {
      const f = i / (layers - 1);
      const y = -6 - f * (H * 0.86);
      const r = (12 + f * 22) * (0.7 + 0.3 * inK) * (t > HOLD_END ? 1 + (t - HOLD_END) * 1.15 : 1);
      const wobble = Math.sin(t * 7 + f * 4.5) * 2.0 * f;
      const keep = (g) => (Math.sin(g) < 0) === back;
      const spin = t * (10 - f * 2.5) + f * 3.8;
      band(p, wobble, y, r, SY, 2.6 + f * 1.4, 0.44 * k * (0.55 + 0.45 * (1 - f)), [C[2], C[3], C[4], C[5]], (g) => keep(g) && Math.sin(g * 2 + spin) > -0.25, false);
    }

    for (const b of blades) {
      const y = -6 - b.hFrac * (H * 0.88);
      const burstPush = t > HOLD_END ? (t - HOLD_END) * 88 : 0;
      const r = b.rBase * (0.75 + 0.25 * inK) + burstPush;
      const wobble = Math.sin(t * 7 + b.hFrac * 4.5) * 2.0 * b.hFrac;
      const headA = b.a0 + t * b.speed;
      const steps = 28;
      for (let s = 0; s < steps; s++) {
        const u = s / (steps - 1);
        const g = headA - b.span * (1 - u);
        if ((Math.sin(g) < 0) !== back) continue;
        const x = wobble + Math.cos(g) * r;
        const py = y + Math.sin(g) * r * SY;
        const col = u > 0.80 ? WHITE : u > 0.54 ? C[6] : u > 0.28 ? C[4] : C[3];
        const a = k * (0.28 + 0.72 * u);
        const hw = Math.sin(u * Math.PI) * b.thick * 0.45;
        p.dot(x, py, col, a);
        if (hw > 0.35) p.dot(x, py - 1, u > 0.7 ? C[6] : C[4], a * 0.88);
        if (hw > 0.85) p.dot(x, py + 1, C[3], a * 0.72);
        if (s === steps - 1 && !back) p.glow(x, py, 9, C[5], 0.42 * k);
      }
    }
  }

  return {
    update(dt) {
      t += dt;
      if (t < HOLD_END && R.chance(0.8)) {
        const a = R.range(0, TAU), r = R.range(10, 26);
        ps.spawn(P.DUST, Math.cos(a) * r, -1, -Math.sin(a) * 40, -R.range(12, 34), R.range(0.35, 0.7), C[4], R.range(1.6, 3.2));
      }
      if (t < HOLD_END && R.chance(0.55)) {
        const a = R.range(0, TAU), h = R.range(8, H * 0.8);
        const r = 12 + (h / H) * 20;
        ps.spawn(P.MOTE, Math.cos(a) * r, -h, -Math.sin(a) * 80, -R.range(10, 30), R.range(0.24, 0.45), R.pick([WHITE, C[6], C[4]]), 0.75);
      }

      if (!burstDone && t >= BURST_T) {
        burstDone = true;
        lights.add(0, -H * 0.42, 72, C[5], 0.9, 0.4);
        lights.add(0, -H * 0.4, 28, WHITE, 0.8, 0.1);
        for (const lf of leaves) {
          const a = lf.a0 + t * lf.speed;
          const h = Math.min(H * 0.92, lf.h0 + t * lf.climb);
          const r = (13 + (h / H) * 22) * lf.rMul;
          lf.bursting = true;
          lf.bx = Math.cos(a) * r;
          lf.by = -h + Math.sin(a) * r * SY;
          lf.bvx = Math.cos(a) * R.range(72, 145);
          lf.bvy = -R.range(10, 44) + Math.sin(a) * 28;
        }
        for (let i = 0; i < 24; i++) {
          const a = R.range(0, TAU), sp = R.range(60, 155);
          ps.spawn(P.SPARK, 0, -R.range(12, H * 0.7), Math.cos(a) * sp, Math.sin(a) * sp * 0.4 - 20, R.range(0.22, 0.5));
        }
        for (let i = 0; i < 12; i++) {
          const a = R.range(0, TAU), sp = R.range(45, 115);
          ps.spawn(P.VAPOUR, Math.cos(a) * 14, -R.range(6, 52), Math.cos(a) * sp, Math.sin(a) * 18 - 14, R.range(0.35, 0.65), C[5], R.range(2.6, 5.2));
        }
      }

      for (const lf of leaves) {
        if (!lf.bursting) continue;
        lf.bvx *= 1 - 2.8 * dt;
        lf.bvy += 65 * dt;
        lf.bx = clamp(lf.bx + lf.bvx * dt, -104, 104);
        lf.by = Math.min(-1, lf.by + lf.bvy * dt);
      }
      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      const inK = ease.outCubic(clamp(t / 0.22));
      const k = inK * (1 - smooth(BURST_T, D - 0.12, t));
      if (k > 0.02) {
        p.glow(0, -2, 34, C[4], 0.22 * k);
        p.glow(0, -H * 0.42, 42, C[5], 0.16 * k);
        if (t < BURST_T + 0.12) {
          band(p, 0, 0, 16 + 8 * Math.sin(t * 8), SY, 3, 0.75 * k, [C[2], C[4], C[5], WHITE], (g) => Math.sin(g) < 0, false);
        }
      }
      if (t >= BURST_T && t < BURST_T + 0.56) {
        const u = (t - BURST_T) / 0.56;
        band(p, 0, 0, 16 + 62 * ease.outQuart(u), SY, Math.max(1, 5.5 * (1 - u)), 1 - u, [C[2], C[4], C[6], WHITE], (g) => Math.sin(g) < 0, u < 0.14);
      }
      drawCycloneBand(p, true);
      if (inK > 0.08) {
        for (const lf of leaves) {
          if (lf.bursting) continue;
          const a = lf.a0 + t * lf.speed;
          if (Math.sin(a) >= 0) continue;
          const h = (lf.h0 + t * lf.climb) % (H * 0.92);
          const r = (13 + (h / H) * 22) * lf.rMul * (0.7 + 0.3 * inK);
          drawLeaf(p, Math.cos(a) * r, -h + Math.sin(a) * r * SY, lf.len, lf.wid, a * 0.7, t * 6 + lf.ph, leafPal, 0.82 * inK * (1 - smooth(BURST_T, D, t)));
        }
      }
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      const inK = ease.outCubic(clamp(t / 0.22));
      const k = inK * (1 - smooth(BURST_T, D - 0.12, t));
      if (t < BURST_T + 0.12 && k > 0.02) {
        band(p, 0, 0, 16 + 8 * Math.sin(t * 8), SY, 3, 0.85 * k, [C[2], C[4], C[5], WHITE], (g) => Math.sin(g) >= 0, false);
      }
      if (t >= BURST_T && t < BURST_T + 0.56) {
        const u = (t - BURST_T) / 0.56;
        band(p, 0, 0, 16 + 62 * ease.outQuart(u), SY, Math.max(1, 5.5 * (1 - u)), 1 - u, [C[2], C[4], C[6], WHITE], (g) => Math.sin(g) >= 0, u < 0.14);
      }
      if (t >= BURST_T && t < BURST_T + 0.2) {
        const u = (t - BURST_T) / 0.2;
        sparkle(p, 0, -H * 0.4, 18 * (1 - u), WHITE, C[5], 0.8 * (1 - u));
      }
      drawCycloneBand(p, false);
      if (inK > 0.08) {
        for (const lf of leaves) {
          if (!lf.bursting) {
            const a = lf.a0 + t * lf.speed;
            if (Math.sin(a) < 0) continue;
            const h = (lf.h0 + t * lf.climb) % (H * 0.92);
            const r = (13 + (h / H) * 22) * lf.rMul * (0.7 + 0.3 * inK);
            drawLeaf(p, Math.cos(a) * r, -h + Math.sin(a) * r * SY, lf.len, lf.wid, a * 0.7, t * 6 + lf.ph, leafPal, 0.96 * inK);
          } else {
            const u = (t - BURST_T) / (D - BURST_T);
            drawLeaf(p, lf.bx, lf.by, lf.len, lf.wid, lf.bvx * 0.02 + t * 5, t * 8 + lf.ph, leafPal, Math.max(0, 1 - u * u));
          }
        }
      }
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
