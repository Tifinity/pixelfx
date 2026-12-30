// Abyss anchor: a giant spectral sea-water anchor drops straight from above on a bubbling chain,
// slams into the floor with twin splash wings, heavy deep-teal mist and radial ripples, then dissolves to foam.
import { Particles, Lights, P, Rng, fit, flare, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { WATER, Drops, Ripples, Mist, billow, lace } from "./_lib.js";

const ABYSS = ["#061124", "#0c2345", "#153d6e", "#206496", "#3995bd", "#72c9e6", "#c4f1ff", "#ffffff"];
const D = 2.6, DROP_T = 0.28, SLAM_T = 0.56, HOLD_END = 1.68, SY = 0.24;

export const meta = {
  name: "Abyss anchor",
  desc: "A giant spectral anchor of deep-sea water plummets on a bubbling chain, slamming into twin splash wings, mist billows and booming ripples before melting into foam.",
  tags: ["water", "anchor", "abyss", "slam", "heavy", "aoe", "spell", "ground", "one-shot"],
  size: [264, 272],
  origin: [132, 198],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ABYSS, seed: 157 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const ripples = new Ripples({ sy: SY });
  const mist = new Mist();
  const drops = new Drops({
    sy: SY, g: 820, drag: 0.36,
    onLand(d) {
      ripples.add(d.x, d.z, 2, 12 + d.s * 4, 0.6, { n: 2, gap: 4, k: 0.8, hot: 0.08 });
    },
  });

  let t = 0, slammed = false;

  function drawAnchor(p, yBase, a) {
    // Bold readable pixel-art spectral water anchor standing/dropping from yBase upward (~44px tall)
    // Dark outline rim + sunlit cyan edge + deep abyssal core so silhouette hits hard!
    const x = 0, y = yBase;
    // Shank (central vertical shaft)
    p.beam(x, y - 4, x, y - 38, 6, C[0], a);
    p.beam(x, y - 5, x, y - 37, 4, (u, v) => (v < 0.45 ? C[6] : C[3]), a);
    // Cross stock bar near top
    p.beam(x - 12, y - 32, x + 12, y - 32, 5, C[0], a);
    p.beam(x - 11, y - 32, x + 11, y - 32, 3, C[5], a);
    p.circle(x - 12, y - 32, 2.8, C[6], a);
    p.circle(x + 12, y - 32, 2.8, C[4], a);
    // Top ring shackle
    p.ring(x, y - 42, 4.5, 1.8, (v) => (v > 0.5 ? C[6] : C[3]), a);
    // Sweeping twin curved flukes (left & right crescent arms)
    p.arc(x, y - 20, 17, 5.2, 0.35, Math.PI - 0.35, C[0], a);
    p.arc(x, y - 20, 17, 3.2, 0.4, Math.PI - 0.4, (u) => (u < 0.45 ? C[5] : C[3]), a);
    p.arc(x, y - 21, 16, 1.4, 0.45, Math.PI - 0.45, C[6], a * 0.9);
    // Fluke arrowheads pointing outward-up
    for (const s of [-1, 1]) {
      p.tri(x + s * 17, y - 16, x + s * 22, y - 22, x + s * 13, y - 22, s < 0 ? C[6] : C[4], a);
    }
    p.glow(x, y - 20, 28, C[4], 0.35 * a);
  }

  return {
    update(dt) {
      t += dt;
      if (!slammed && t >= SLAM_T) {
        slammed = true;
        lights.add(0, -14, 88, C[5], 1.15, 0.52);
        lights.add(0, -10, 38, WHITE, 1.0, 0.14);
        ripples.add(0, 0, 8, 86, 1.1, { n: 3, gap: 7, k: 1.1, hot: 0.18 });
        // Twin outward splash wings!
        for (let i = 0; i < 40; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const sp = R.range(65, 225);
          const ang = R.range(0.32, 1.15);
          drops.add({
            x: side * R.range(4, 14), z: R.range(-12, 12), h: 4,
            vx: side * Math.cos(ang) * sp, vz: R.range(-38, 38), vh: Math.sin(ang) * sp * 1.15,
            s: R.chance(0.3) ? 3 : R.chance(0.55) ? 2 : 1, life: 1.25,
          });
        }
        for (let i = 0; i < 16; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          mist.add(side * R.range(8, 28), -R.range(4, 16), side * R.range(35, 85), -R.range(12, 42), 5, 16, R.range(0.6, 1.1), C[5], 0.28);
        }
        for (let i = 0; i < 18; i++) {
          ps.spawn(P.STAR, R.range(-24, 24), -R.range(4, 34), R.range(-40, 40), -R.range(20, 65), R.range(0.35, 0.72), R.pick([WHITE, C[6]]), R.range(0.8, 1.8));
        }
      }
      if (t >= SLAM_T && t < HOLD_END && R.chance(0.4)) {
        ps.spawn(P.MOTE, R.range(-18, 18), -R.range(4, 38), R.range(-10, 10), -R.range(14, 34), R.range(0.35, 0.65), C[6], 0.8);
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
      // Warning shadow ripple on ground while anchor plummets
      if (t < SLAM_T) {
        const u = clamp(t / SLAM_T);
        p.ellipse(0, 0, 10 + 18 * u, (10 + 18 * u) * SY, C[4], 0.55 * u);
        p.glow(0, -1, 28 * u, C[4], 0.25 * u);
      } else {
        const fk = 1 - smooth(HOLD_END - 0.1, D - 0.15, t);
        if (fk > 0.02) lace(p, 0, 0, 54, 12, fk, C, t, 19);
      }
      drops.draw(p, C, "back");
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      ripples.draw(p, C, 1);

      const fade = 1 - smooth(HOLD_END, D - 0.35, t);
      if (fade > 0.02) {
        let yBase = 0;
        let a = fade;
        if (t < DROP_T) {
          // Spectral chain appears overhead before drop
          yBase = -112;
          a = clamp(t / DROP_T);
        } else if (t < SLAM_T) {
          const u = (t - DROP_T) / (SLAM_T - DROP_T);
          yBase = -112 * (1 - u * u * u);
          // Speed streak trails behind plummeting anchor
          p.line(-10, yBase - 34, -10, yBase - 84, C[5], 0.5 * u);
          p.line(10, yBase - 34, 10, yBase - 84, C[5], 0.5 * u);
        } else {
          // Subtle sink-in recoil right on impact
          const u = (t - SLAM_T) / 0.14;
          yBase = u < 1 ? Math.sin(u * Math.PI) * 2.5 : 0;
        }
        // Bubbling vertical chain links connecting upward
        const chainTop = Math.max(-140, yBase - 110);
        for (let cy = yBase - 48; cy >= chainTop; cy -= 7) {
          p.ring(0, cy, 2.2, 1.1, C[5], a * 0.72);
        }
        if (yBase > -110) {
          drawAnchor(p, yBase, a);
        }
      }

      // Twin splash wings & impact flash on slam!
      if (t >= SLAM_T && t < SLAM_T + 0.38) {
        const u = (t - SLAM_T) / 0.38;
        const k = 1 - u;
        for (const s of [-1, 1]) {
          const h = 42 * ease.outQuart(Math.min(1, u * 2.2)) * k;
          const xOut = s * (16 + 44 * ease.outCubic(u));
          p.beam(s * 6, -2, xOut, -h, 8 * k + 1, (uu, v) => (v < 0.4 ? WHITE : C[6]), k);
          billow(p, xOut, -h * 0.75, 7 * k + 1.5, C, k);
        }
        if (u < 0.35) p.circle(0, -6, 18 * (1 - u / 0.35) + 2, WHITE, k);
        flare(p, 0, -6, 32 * Math.pow(k, 1.3), k, C.slice(3));
      }

      drops.draw(p, C, "front");
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
