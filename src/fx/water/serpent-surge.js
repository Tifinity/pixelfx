// Serpent surge: a sinuously lunging water serpent/dragon arcs rightward with a foaming crest mane,
// glowing cyan eyes, shedding droplets and mist wake, crashing headfirst into a splash crown and seafoam.
import { Particles, Lights, P, Rng, fit, flare, sparkle, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { WATER, Drops, Ripples, Mist, billow, lace } from "./_lib.js";

const D = 2.0, LUNGE = 0.78, DIST = 148, SY = 0.22;

export const meta = {
  name: "Serpent surge",
  desc: "A sinuous water serpent lunges forward in a rising wave arc with a foaming mane and glowing eyes, slamming into a crown splash and receding seafoam.",
  tags: ["water", "dragon", "serpent", "surge", "wave", "directional", "spell", "ground", "one-shot"],
  size: [288, 152],
  origin: [52, 120],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: WATER, dist: DIST, seed: 109 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), MAX_X = o.dist;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const ripples = new Ripples({ sy: SY });
  const mist = new Mist();
  const drops = new Drops({
    sy: SY, g: 760, drag: 0.42,
    onLand(d) {
      ripples.add(d.x, d.z, 1.5, 11 + d.s * 5, R.range(0.45, 0.75), { n: 2, gap: 3, k: 0.85, hot: 0.08 });
    },
  });

  // Path of the serpent's head: rises smoothly from floor, crests high mid-flight, dives into target floor
  const path = (u) => {
    const x = MAX_X * ease.inOutSine(clamp(u));
    const y = -6 - Math.sin(u * Math.PI) * 44 - Math.sin(u * Math.PI * 2.2) * 8 * (1 - u * 0.5);
    return [x, y];
  };

  let t = 0, slammed = false;

  return {
    update(dt) {
      t += dt;
      const u = clamp(t / LUNGE);
      if (t <= LUNGE) {
        const [hx, hy] = path(u);
        if (R.chance(0.8)) {
          drops.add({
            x: hx - R.range(4, 24), z: R.range(-8, 8), h: Math.max(2, -hy + R.range(-4, 6)),
            vx: R.range(-30, 50), vz: R.range(-24, 24), vh: R.range(20, 85),
            s: R.chance(0.3) ? 3 : R.chance(0.55) ? 2 : 1, life: 0.95,
          });
        }
        if (R.chance(0.5)) {
          mist.add(hx - R.range(6, 20), hy + R.range(-4, 6), -R.range(10, 30), -R.range(6, 18), 3, 9, R.range(0.45, 0.75), C[5], 0.2);
        }
      }
      if (!slammed && t >= LUNGE) {
        slammed = true;
        lights.add(MAX_X, -14, 72, C[5], 0.95, 0.48);
        lights.add(MAX_X, -10, 28, WHITE, 0.9, 0.12);
        ripples.add(MAX_X, 0, 6, 56, 0.95, { n: 3, gap: 5, k: 1.05, hot: 0.18 });
        for (let i = 0; i < 34; i++) {
          const a = R.range(-Math.PI * 0.94, -Math.PI * 0.06), sp = R.range(70, 220);
          drops.add({
            x: MAX_X + R.range(-4, 4), z: R.range(-12, 12), h: 4,
            vx: Math.cos(a) * sp, vz: R.range(-45, 45), vh: -Math.sin(a) * sp,
            s: R.chance(0.28) ? 3 : R.chance(0.55) ? 2 : 1, life: 1.25,
          });
        }
        for (let i = 0; i < 12; i++) {
          mist.add(MAX_X + R.range(-14, 14), -R.range(4, 18), R.range(-55, 55), -R.range(20, 55), 4, 13, R.range(0.6, 1.0), C[6], 0.28);
        }
        for (let i = 0; i < 16; i++) {
          ps.spawn(P.STAR, MAX_X + R.range(-8, 8), -R.range(4, 24), R.range(-36, 36), -R.range(20, 65), R.range(0.35, 0.7), R.pick([WHITE, C[6]]), R.range(0.8, 1.7));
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
      // Lacy seafoam left on the floor where the serpent launched & slammed
      const lk = t >= LUNGE ? 1 - smooth(LUNGE + 0.1, D - 0.18, t) : 0;
      if (lk > 0.02) {
        lace(p, MAX_X, 0, 38, 9, lk, C, t, 7);
      }
      const startK = 1 - smooth(0.1, 1.0, t);
      if (startK > 0.02) lace(p, 4, 0, 20, 5, startK * 0.85, C, t, 3);
      drops.draw(p, C, "back");
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      ripples.draw(p, C, 1);

      // Serpent sinuous body: series of tapering translucent water coils from tail to foaming head
      const bodyFade = t <= LUNGE ? 1 : 1 - smooth(LUNGE, LUNGE + 0.36, t);
      if (bodyFade > 0.02) {
        const headU = Math.min(1, t / LUNGE);
        const tailU = Math.max(0, headU - 0.52);
        const segs = 40;
        for (let i = 0; i <= segs; i++) {
          const f = i / segs;
          const su = tailU + (headU - tailU) * f;
          const [bx, by] = path(su);
          const coil = Math.sin(su * 16 - t * 14) * 2.5 * (1 - f * 0.5);
          const r = (1.6 + 6.8 * Math.pow(Math.sin(f * Math.PI * 0.72), 0.72)) * bodyFade;
          p.circle(bx, by + coil, r + 0.9, C[2], 0.92 * bodyFade);
          p.circle(bx - 0.4, by + coil - 0.6, r * 0.84, C[4], 0.94 * bodyFade);
          if (r > 2.8) p.circle(bx - 0.8, by + coil - 1.2, r * 0.55, C[6], 0.88 * bodyFade);
          if (i % 4 === 0 && f > 0.2 && f < 0.94) {
            billow(p, bx - 1.5, by + coil - r * 0.95, 1.8 + f * 1.9, C, 0.92 * bodyFade);
          }
          if (i % 7 === 0) p.glow(bx, by + coil, r * 2.4, C[4], 0.2 * bodyFade);
        }

        // Sculpted dragon-serpent head with snout, foaming mane & bright glowing eye
        const [hx, hy] = path(headU);
        const [px0, py0] = path(Math.max(0, headU - 0.03));
        const ang = Math.atan2(hy - py0, hx - px0);
        const ca = Math.cos(ang), sa = Math.sin(ang);
        // Swept horns / foam mane crests trailing behind the head
        billow(p, hx - ca * 7 - sa * 6, hy - sa * 7 + ca * 6, 4.2 * bodyFade, C, bodyFade);
        billow(p, hx - ca * 10 + sa * 5, hy - sa * 10 - ca * 5, 3.2 * bodyFade, C, bodyFade);
        p.line(hx - ca * 2, hy - sa * 2 - 4, hx - ca * 14, hy - sa * 14 - 11, C[6], 0.9 * bodyFade);
        p.line(hx - ca * 4, hy - sa * 4 + 2, hx - ca * 13, hy - sa * 13 + 7, C[5], 0.8 * bodyFade);
        // Main head mass + snout
        p.circle(hx, hy, 6.2 * bodyFade, C[3], bodyFade);
        p.circle(hx + ca * 4, hy + sa * 4, 4.2 * bodyFade, C[5], bodyFade);
        p.circle(hx + ca * 7, hy + sa * 7, 2.4 * bodyFade, WHITE, bodyFade);
        // Glowing eye
        p.px(hx + ca * 1.5 - sa * 2.2, hy + sa * 1.5 + ca * 2.2, WHITE);
        p.glow(hx + ca * 2, hy + sa * 2, 18, C[5], 0.55 * bodyFade);
      }

      // Impact splash crown & flash
      if (t >= LUNGE && t < LUNGE + 0.34) {
        const k = 1 - (t - LUNGE) / 0.34;
        const r = 10 + 28 * (1 - k);
        p.circle(MAX_X, -8, 12 * k, WHITE, k);
        for (let i = 0; i < 7; i++) {
          const a = -Math.PI * (0.12 + (i / 6) * 0.76);
          const len = r * (0.85 + 0.3 * (i % 2));
          p.line(MAX_X, -2, MAX_X + Math.cos(a) * len, Math.sin(a) * len, (v) => (v > 0.65 ? WHITE : C[5]), k);
        }
        flare(p, MAX_X, -8, 24 * k, k, C.slice(3));
      }

      // Launch flare at origin
      if (t < 0.2) {
        const k = 1 - t / 0.2;
        sparkle(p, 4, -8, 10 * k, WHITE, C[6], 0.65 * k);
      }

      drops.draw(p, C, "front");
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
