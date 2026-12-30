// Poison stack detonation: bubbling gathering core, jagged toxic crown burst, expanding venom ring,
// popping spore blisters, acid droplets and soft violet-green vapour clouds over an organic glowing pool.
import { Particles, Lights, P, Rng, fit, band, flare, sparkle, clamp, smooth, seg, ease, rand, TAU, WHITE } from "../../core/index.js";
import { Gas, Drops, bubble } from "./_lib.js";

const VENOM = ["#12091d", "#29143e", "#45225f", "#2d6134", "#5aa130", "#9be038", "#dcff78", "#faffc8"];
const BLAST = 0.28, D = 2.6;

export const meta = {
  name: "Venom detonation",
  desc: "Venom spores rush into a swelling blister on the floor, then detonate in a toxic shock ring, popping spore orbs, acid drops and rolling violet-green vapour.",
  tags: ["nature", "poison", "venom", "detonate", "explosion", "aoe", "toxic", "ground", "one-shot"],
  size: [224, 148],
  origin: [112, 118],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: VENOM, reach: 72, seed: 19 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), REACH = o.reach, SY = 0.24;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const gas = new Gas();
  const drops = new Drops(() => 0);

  const blisters = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * TAU + R.range(-0.25, 0.25), d = R.range(16, REACH * 0.62);
    return {
      x: Math.cos(a) * d,
      y: -R.range(4, 24) + Math.sin(a) * 5,
      t0: BLAST + 0.04 + R.range(0, 0.34),
      rMax: R.range(3.2, 6.2),
      popped: false,
      back: Math.sin(a) < -0.15,
    };
  });

  // Irregular toxic splatter crown rays on blast frame
  const crownRays = Array.from({ length: 12 }, (_, i) => ({
    a: (i / 12) * TAU + R.range(-0.18, 0.18),
    len: R.range(18, 34),
    w: R.range(2.2, 4.0),
  }));

  const stains = [];
  let t = 0, popped = false;

  return {
    update(dt) {
      t += dt;
      if (t < BLAST - 0.03 && R.chance(0.85)) {
        const a = R.range(0, TAU), d = R.range(24, 52), x = Math.cos(a) * d, y = -12 + Math.sin(a) * d * 0.45;
        const T = R.range(0.12, 0.2), l = Math.hypot(x, y + 12) || 1, v = (l * 2.8) / (Math.exp(2.8 * T) - 1);
        ps.spawn(P.STREAK, x, y, (-x / l) * v, ((-12 - y) / l) * v, T, R.chance(0.5) ? C[6] : C[5]);
      }

      if (!popped && t >= BLAST) {
        popped = true;
        lights.add(0, -14, 78, C[5], 0.95, 0.5);
        lights.add(0, -12, 30, WHITE, 0.85, 0.1);
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * TAU + R.range(-0.18, 0.18), sp = R.range(52, 132);
          gas.add(t, Math.cos(a) * 4, -8 + Math.sin(a) * 3, Math.cos(a) * sp, Math.sin(a) * sp * 0.34 - R.range(8, 22), R.range(4, 7), R.range(10, 17), t + R.range(0.85, 1.45), R.range(8, 20));
        }
        for (let i = 0; i < 6; i++) {
          gas.add(t + i * 0.04, R.range(-8, 8), -10 - i * 2, R.range(-18, 18), -R.range(24, 48), R.range(5, 8), R.range(12, 19), t + R.range(1.1, 1.65), R.range(16, 28));
        }
        for (let i = 0; i < 28; i++) {
          const a = R.range(-Math.PI * 0.94, -Math.PI * 0.06), sp = R.range(60, 195);
          drops.add(R.range(-4, 4), -12, Math.cos(a) * sp, Math.sin(a) * sp - 25, R.chance(0.35) ? 1.5 : 1, R.range(0, 0.05));
        }
        for (let i = 0; i < 30; i++) {
          const a = R.range(-Math.PI * 0.95, -Math.PI * 0.05), sp = R.range(80, 215);
          ps.spawn(P.SPARK, 0, -10, Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.22, 0.52));
        }
        for (let i = 0; i < 12; i++) {
          ps.spawn(P.STAR, R.range(-14, 14), -R.range(4, 26), R.range(-26, 26), -R.range(16, 52), R.range(0.4, 0.85), R.pick([C[7], C[6], C[5]]), R.range(0.6, 1.5));
        }
      }

      for (const b of blisters) {
        if (b.popped || t < b.t0 + 0.24) continue;
        b.popped = true;
        lights.add(b.x, b.y, 20, C[5], 0.55, 0.22);
        gas.add(t, b.x, b.y, R.range(-16, 16), -R.range(14, 28), 3.5, 8.5, t + R.range(0.65, 1.0), 12);
        for (let i = 0; i < 4; i++) {
          const a = R.range(0, TAU), sp = R.range(40, 100);
          drops.add(b.x, b.y, Math.cos(a) * sp, Math.sin(a) * sp - 40, 1);
        }
        for (let i = 0; i < 4; i++) {
          ps.spawn(P.MOTE, b.x, b.y, R.range(-36, 36), -R.range(20, 60), R.range(0.22, 0.44), C[6], 0.8);
        }
      }

      drops.update(dt, (d, gy) => {
        if (stains.length < 18 && Math.abs(d.x) < REACH * 1.1) {
          stains.push({ x: d.x, y: gy, r: d.s * R.range(1.6, 2.8), t0: t, life: R.range(0.65, 1.15) });
        }
        ps.spawn(P.MOTE, d.x, gy - 1, R.range(-18, 18), -R.range(16, 42), R.range(0.16, 0.3), C[5], 0.6);
      });

      gas.prune(t);
      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      // Soft translucent organic toxic stain pool (replaces hard checkerboard oval!)
      if (t >= BLAST) {
        const k = clamp((t - BLAST) / 0.14) * (1 - smooth(0.85, 2.05, t));
        if (k > 0.02) {
          const rx = REACH * 0.72 * ease.outCubic(clamp((t - BLAST) / 0.45));
          const ry = rx * SY;
          p.shade(-rx - 4, -ry - 3, rx + 4, ry + 3, (x, y, out) => {
            const ang = Math.atan2(y / SY, x);
            const wob = 0.8 + 0.22 * Math.sin(ang * 5 + 0.7) + 0.1 * Math.cos(ang * 9 - 1.2);
            const q = Math.hypot(x / Math.max(1, rx), y / Math.max(1, ry)) / wob;
            if (q >= 1) return;
            const n = rand(Math.floor(x / 2), Math.floor(y / 2), 17);
            const edge = 1 - smooth(0.55, 1.0, q);
            p.blend(x, y, q < 0.38 ? C[5] : q < 0.7 ? C[4] : C[2], (0.28 + 0.22 * n) * edge * k);
            out.a = 0;
          });
          p.glow(0, -2, rx * 0.9, C[4], 0.28 * k);
        }
      }
      // Organic acid splatters with bright wet glint
      for (const s of stains) {
        const k = 1 - (t - s.t0) / s.life;
        if (k <= 0) continue;
        p.shade(s.x - s.r - 1, s.y - 2, s.x + s.r + 1, s.y + 2, (x, y, out) => {
          const q = Math.hypot((x - s.x) / s.r, (y - s.y) / (s.r * 0.36));
          if (q < 1) {
            p.blend(x, y, q < 0.45 ? C[6] : C[4], 0.55 * (1 - q * 0.4) * k);
          }
          out.a = 0;
        });
      }
      if (t >= BLAST && t < BLAST + 0.68) {
        const u = (t - BLAST) / 0.68;
        const r = 8 + REACH * ease.outQuart(u);
        band(p, 0, 0, r, SY, Math.max(1.2, 6.5 * (1 - u)), (1 - u) * 1.15, [C[1], C[2], C[4], C[5], C[6], WHITE], (g) => Math.sin(g) < 0, u < 0.12);
      }
      for (const b of blisters) {
        if (!b.back || b.popped || t < b.t0) continue;
        const u = (t - b.t0) / 0.24;
        const r = b.rMax * ease.outBack(u, 1.8);
        bubble(p, b.x, b.y - u * 4, r, C[7], C[5], C[3], 0.95);
        p.glow(b.x, b.y - u * 4, r * 2.2, C[5], 0.24 * u);
      }
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      if (t < BLAST) {
        const u = t / BLAST;
        const r = 2 + 10.5 * ease.inCubic(u) + Math.sin(u * 26) * 0.8;
        const y = -12;
        bubble(p, 0, y, r, C[7], C[5], C[4], 0.92);
        p.circle(0, y, r * 0.48, u > 0.7 ? WHITE : C[6]);
        p.glow(0, y, 12 + 26 * u, C[5], 0.35 + 0.45 * u);
        if (u > 0.55) {
          sparkle(p, 0, y, 4 + 7 * seg(u, 0.55, 1), WHITE, C[6], 0.55);
        }
      } else {
        // Jagged acid crown burst instead of plain white ball
        const u = (t - BLAST) / 0.26;
        if (u < 1) {
          const k = 1 - u;
          const r = 8 + 22 * ease.outExpo(u);
          if (u < 0.22) {
            for (const cr of crownRays) {
              const ca = Math.cos(cr.a), sa = Math.sin(cr.a);
              const len = cr.len * (0.45 + 0.85 * ease.outExpo(u / 0.22));
              p.beam(ca * 3, -12 + sa * 3, ca * len, -12 + sa * len * 0.85, cr.w * (1 - u * 2.2), (v) => (v < 0.5 ? WHITE : C[6]), 0.95);
            }
            p.circle(0, -12, 11 * (1 - u * 2), WHITE);
          } else {
            p.ring(0, -12, r, Math.max(1, 4.5 * k), (v) => (v > 0.6 ? C[6] : C[4]), k);
          }
          flare(p, 0, -12, 24 * Math.pow(k, 1.4), k, C.slice(3));
        }
        const ru = (t - BLAST) / 0.68;
        if (ru < 1) {
          const r = 8 + REACH * ease.outQuart(ru);
          band(p, 0, 0, r, SY, Math.max(1.2, 6.5 * (1 - ru)), (1 - ru) * 1.25, [C[1], C[2], C[4], C[5], C[6], WHITE], (g) => Math.sin(g) >= 0, ru < 0.12);
          p.glow(0, -1, r * 0.85, C[5], 0.18 * (1 - ru));
        }
      }

      gas.draw(p, t, C[1], C[2], C[5], C[6], 0.92, C[5]);

      for (const b of blisters) {
        if (b.back || b.popped || t < b.t0) continue;
        const u = (t - b.t0) / 0.24;
        const r = b.rMax * ease.outBack(u, 1.8);
        bubble(p, b.x, b.y - u * 4, r, C[7], C[5], C[3], 0.98);
        p.glow(b.x, b.y - u * 4, r * 2.2, C[5], 0.28 * u);
      }

      drops.draw(p, C);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
