// Maelstrom pull: spiraling deep-ocean suction arms draw droplets and mist violently inward into a
// churning dark vortex eye on the floor, ending in an explosive upward water spout recoil.
import { Particles, Lights, P, Rng, fit, flare, clamp, smooth, ease, TAU, WHITE } from "../../core/index.js";
import { WATER, Drops, Ripples, Mist, billow } from "./_lib.js";

const D = 2.45, POP_T = 1.62, SY = 0.25;

export const meta = {
  name: "Maelstrom pull",
  desc: "Spiraling foam arms whirl inward across the floor dragging water drops and mist into a dark vortex eye, ending in a sharp upward spout pop.",
  tags: ["water", "maelstrom", "vortex", "pull", "whirlpool", "aoe", "spell", "ground", "one-shot"],
  size: [240, 144],
  origin: [120, 114],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: WATER, radius: 74, seed: 127 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), RMAX = o.radius;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const ripples = new Ripples({ sy: SY });
  const mist = new Mist();
  const drops = new Drops({
    sy: SY, g: 820, drag: 0.35,
    onLand(d) {
      ripples.add(d.x, d.z, 1.5, 9 + d.s * 4, R.range(0.4, 0.65), { n: 2, gap: 3, k: 0.72, hot: 0.05 });
    },
  });

  // Inward-rushing surface beads
  const specks = Array.from({ length: 28 }, (_, i) => ({
    a0: (i / 28) * TAU + R.range(-0.2, 0.2),
    r0: R.range(0.45, 1.0) * RMAX,
    sp: R.range(3.2, 5.4),
    ph: R.range(0, 1),
  }));

  let t = 0, popped = false;

  return {
    update(dt) {
      t += dt;
      if (t < POP_T && R.chance(0.75)) {
        const a = R.range(0, TAU), d = R.range(30, RMAX);
        const x = Math.cos(a) * d, y = Math.sin(a) * d * SY - R.range(2, 16);
        const T = R.range(0.18, 0.32), l = Math.hypot(x, y + 3) || 1, v = (l * 2.5) / (Math.exp(2.5 * T) - 1);
        ps.spawn(P.STREAK, x, y, (-x / l) * v, ((-3 - y) / l) * v, T, R.chance(0.5) ? C[6] : C[5]);
      }
      if (!popped && t >= POP_T) {
        popped = true;
        lights.add(0, -18, 72, C[5], 1.0, 0.45);
        lights.add(0, -12, 28, WHITE, 0.9, 0.12);
        ripples.add(0, 0, 5, 62, 0.8, { n: 3, gap: 5, k: 1.0, hot: 0.14 });
        for (let i = 0; i < 36; i++) {
          const a = R.range(-Math.PI * 0.88, -Math.PI * 0.12), sp = R.range(90, 250);
          drops.add({
            x: R.range(-6, 6), z: R.range(-8, 8), h: 4,
            vx: Math.cos(a) * sp * 0.55, vz: R.range(-36, 36), vh: -Math.sin(a) * sp,
            s: R.chance(0.26) ? 3 : R.chance(0.55) ? 2 : 1, life: 1.05,
          });
        }
        for (let i = 0; i < 10; i++) {
          mist.add(R.range(-8, 8), -R.range(4, 24), R.range(-30, 30), -R.range(24, 58), 4, 12, R.range(0.45, 0.78), C[6], 0.25);
        }
      }
      drops.update(dt);
      ripples.update(dt);
      mist.update(dt);
      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      ripples.draw(p, C, -1);
      const inK = ease.outCubic(clamp(t / 0.25));
      const outK = 1 - smooth(POP_T - 0.06, POP_T + 0.18, t);
      const k = inK * outK;
      if (k > 0.02) {
        // Dark deep-ocean vortex basin with 4 spiraling foam arms
        const spin = t * (4.5 + 3.2 * (t / POP_T));
        const rNow = RMAX * (0.45 + 0.55 * inK) * (1 - 0.18 * smooth(POP_T - 0.4, POP_T, t));
        p.shade(-rNow - 2, -rNow * SY - 2, rNow + 2, rNow * SY + 2, (x, y, out) => {
          const d = Math.hypot(x, y / SY);
          if (d > rNow) return;
          const q = d / rNow;
          const a = Math.atan2(y / SY, x);
          const arm = Math.sin(a * 4 + q * 6.5 - spin);
          const edge = 1 - smooth(0.75, 1.0, q);
          if (q < 0.18) {
            out.c = C[0];
            out.a = 0.92 * k;
          } else if (arm > 0.62) {
            out.c = q < 0.45 ? WHITE : C[6];
            out.a = 0.9 * edge * k;
          } else if (arm > 0.2) {
            out.c = C[4];
            out.a = 0.72 * edge * k;
          } else {
            p.blend(x, y, q < 0.5 ? C[1] : C[2], 0.58 * edge * k);
            out.a = 0;
          }
        });
        // Spiraling pulled droplets on surface
        for (const s of specks) {
          const p0 = (s.ph + t * 0.95) % 1;
          const rr = s.r0 * (1 - p0 * p0) * (rNow / RMAX);
          const aa = s.a0 + spin * 0.9 + (1 - p0) * 2.2;
          p.dot(Math.cos(aa) * rr, Math.sin(aa) * rr * SY, p0 > 0.6 ? WHITE : C[6], k * (1 - p0 * 0.4));
        }
        p.glow(0, -1, rNow * 0.85, C[3], 0.24 * k);
      }
      drops.draw(p, C, "back");
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      ripples.draw(p, C, 1);
      // Sculpted organic tapering geyser plume on pop (replaces rigid vertical tube)!
      if (t >= POP_T && t < POP_T + 0.46) {
        const u = (t - POP_T) / 0.46;
        const k = 1 - u;
        const h = 72 * ease.outQuart(Math.min(1, u * 1.9)) * (1 - u * 0.22);
        p.shade(-16, -h - 8, 16, 2, (x, y, out) => {
          if (y > 0 || y < -h) return;
          const v = -y / Math.max(1, h);
          const wob = Math.sin(v * 11 - t * 22) * 1.6 * (0.4 + 0.6 * v);
          const hw = (12 * (1 - v * 0.62) + 2.5 * Math.sin(v * Math.PI)) * k + 0.8;
          const dx = Math.abs(x - wob);
          if (dx > hw) return;
          const q = dx / hw;
          if (q < 0.35) {
            out.c = WHITE;
            out.a = 0.96 * k;
          } else if (q < 0.72) {
            p.blend(x, y, C[6], 0.82 * k);
            out.a = 0;
          } else {
            p.blend(x, y, C[4], 0.7 * k);
            out.a = 0;
          }
        });
        billow(p, 0, -h, 9 * k + 2, C, k);
        billow(p, -5 * k, -h * 0.88, 5 * k + 1, C, k * 0.9);
        billow(p, 5 * k, -h * 0.85, 4.5 * k + 1, C, k * 0.9);
        flare(p, 0, -6, 26 * Math.pow(k, 1.4), k, C.slice(3));
        p.glow(0, -h * 0.5, 24, C[5], 0.38 * k);
      }
      drops.draw(p, C, "front");
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
