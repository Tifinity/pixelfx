// Radiant wave: a forward-sweeping crescent wall of golden-white light with soft translucent veil trails,
// curved golden streaming ribbons, floating sacred feathers and a warm glowing floor wake.
import { Particles, Lights, P, Rng, fit, sparkle, flare, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { GOLD, Feathers } from "./_lib.js";

const D = 1.85, RUN = 0.76, DIST = 126;

export const meta = {
  name: "Radiant wave",
  desc: "A sweeping crescent wall of golden-white light rushes forward across the floor, shedding curved light trails, gold feathers and a warm blessed wake.",
  tags: ["holy", "wave", "radiant", "beam", "sweep", "directional", "light", "ground", "one-shot"],
  size: [224, 128],
  origin: [44, 102],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: GOLD, dist: DIST, seed: 41 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), MAX_X = o.dist;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] });
  const lights = new Lights();
  const feathers = new Feathers(R, 0);
  const gusts = [];
  let t = 0, released = false, lastX = 0;

  const frontX = (tt) => MAX_X * ease.outCubic(clamp(tt / RUN));

  return {
    update(dt) {
      t += dt;
      if (!released) {
        released = true;
        lights.add(8, -22, 46, C[5], 0.85, 0.25);
        for (let i = 0; i < 12; i++) {
          ps.spawn(P.SPARK, 4, -22 + R.range(-12, 12), R.range(50, 145), R.range(-40, 40), R.range(0.2, 0.42));
        }
      }
      if (t <= RUN) {
        const x = frontX(t);
        if (x - lastX > 7) {
          lastX = x;
          // Horizontal sweeping light streaks instead of vertical dotted fence!
          gusts.push({
            x, y: -R.range(6, 46),
            len: R.range(18, 36),
            t0: t, life: R.range(0.32, 0.56),
          });
          if (R.chance(0.45)) {
            feathers.add({
              x: x - R.range(4, 12), y: -R.range(10, 42),
              vx: R.range(10, 40), vy: -R.range(14, 34),
              a: R.range(-0.6, 0.6), len: R.range(6, 9), wid: 2, life: R.range(0.75, 1.05),
            });
          }
        }
        if (R.chance(0.85)) {
          ps.spawn(P.MOTE, x - R.range(2, 14), -R.range(2, 46), R.range(-24, 18), -R.range(18, 52), R.range(0.32, 0.68), R.pick([WHITE, C[6], C[5]]), R.range(0.7, 1.3));
        }
        if (R.chance(0.55)) {
          ps.spawn(P.STAR, x - R.range(0, 10), -R.range(4, 42), R.range(-12, 18), -R.range(12, 34), R.range(0.35, 0.65), R.pick([WHITE, C[5]]), R.range(0.8, 1.8));
        }
        if (R.chance(0.5)) {
          ps.spawn(P.SPARK, x, -1, R.range(-30, 50), -R.range(24, 64), R.range(0.18, 0.36));
        }
      }
      feathers.update(dt);
      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      const fx = frontX(Math.min(t, RUN));
      const wakeK = 1 - smooth(RUN - 0.1, D - 0.15, t);
      if (fx > 4 && wakeK > 0.02) {
        // Soft golden floor glow wash + trailing translucent veil
        for (let x = 0; x <= fx; x += 4) {
          const u = x / Math.max(1, fx);
          const k = (0.3 + 0.7 * u) * wakeK;
          p.glow(x, -1, 14, C[4], 0.18 * k);
          p.blend(x, 0, u > 0.85 ? WHITE : C[5], 0.58 * k);
          p.blend(x + 2, -1, C[4], 0.4 * k);
        }
      }
      // Horizontal streaming light ribbons sweeping backward from crest
      for (const g of gusts) {
        const u = (t - g.t0) / g.life;
        if (u < 0 || u >= 1) continue;
        const k = (1 - u) * (1 - u);
        const x1 = g.x - u * 10;
        const x0 = Math.max(0, x1 - g.len * (1 - u * 0.4));
        p.line(x0, g.y, x1, g.y, (v) => (v > 0.7 ? WHITE : v > 0.35 ? C[5] : C[4]), 0.72 * k);
        p.glowLine(x0, g.y, x1, g.y, 4, C[4], 0.18 * k);
      }
      feathers.draw(p, GOLD, "back");
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      const u = clamp(t / RUN);
      const fade = t <= RUN ? 1 : 1 - smooth(RUN, RUN + 0.42, t);
      if (fade > 0.02) {
        const fx = frontX(Math.min(t, RUN));
        const H = 60 * (0.85 + 0.2 * Math.sin(u * Math.PI * 0.85)) * (0.72 + 0.28 * fade);
        const curve = 20 * (0.8 + 0.2 * u);
        const thick = (24 * (1 - 0.28 * u)) * fade;
        // Soft outer golden trailing veil behind the crescent
        p.shade(fx - thick * 1.9 - curve - 6, -H - 6, fx + 8, 2, (x, y, out) => {
          if (y > 0 || y < -H) return;
          const v = -y / H;
          const arch = Math.sin(Math.pow(v, 0.82) * Math.PI);
          const lead = fx - curve * Math.pow((v - 0.42) * 1.55, 2);
          const distBack = lead - x;
          const w = thick * arch;
          if (distBack < 0 || distBack > w * 1.85 || w < 0.7) return;
          if (distBack > w) {
            const tv = 1 - (distBack - w) / (w * 0.85);
            p.blend(x, y, C[4], tv * tv * 0.32 * fade * arch);
            out.a = 0;
            return;
          }
          const q = distBack / w;
          if (q < 0.14) out.c = WHITE;
          else if (q < 0.32) out.c = C[6];
          else if (q < 0.56) out.c = C[5];
          else if (q < 0.78) out.c = C[4];
          else out.c = C[3];
          out.a = fade * Math.min(1, arch * 1.6) * (q < 0.5 ? 1 : 1 - (q - 0.5) / 0.5);
        });
        const midY = -H * 0.42;
        p.glow(fx - 5, midY, 36, C[5], 0.46 * fade);
        p.glow(fx - 1, -4, 24, C[6], 0.38 * fade);
        if (t < RUN + 0.1) {
          sparkle(p, fx, midY, 9 * fade, WHITE, C[6], 0.65 * fade);
        }
        if (t < 0.14) {
          flare(p, fx, -22, 22 * (1 - t / 0.14), 1 - t / 0.14, C.slice(3));
        }
      }
      feathers.draw(p, GOLD, "front");
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
