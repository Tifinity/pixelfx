// Bubble barrage: a rising curving stream of iridescent water bubbles that wobble, stretch with sheen
// highlights, and pop one by one in crisp white rings, sparkles and splashing droplets.
import { Particles, Lights, P, Rng, fit, sparkle, clamp, ease, WHITE } from "../../core/index.js";
import { WATER, Drops, Ripples, Mist } from "./_lib.js";

const IRID = ["#14385c", "#1d5d8c", "#2d8fc2", "#5ec4eb", "#9ee8ff", "#f2b8ff", "#e8ffff", "#ffffff"];
const D = 2.65, SY = 0.22;

export const meta = {
  name: "Bubble barrage",
  desc: "A curving volley of iridescent water bubbles floats outward, wobbling and shining before popping one by one into glinting rings, stars and beads.",
  tags: ["water", "bubble", "barrage", "projectile", "directional", "rainbow", "spell", "one-shot"],
  size: [248, 128],
  origin: [40, 102],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: IRID, seed: 163 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[4]] });
  const lights = new Lights();
  const ripples = new Ripples({ sy: SY });
  const mist = new Mist();
  const drops = new Drops({
    sy: SY, g: 760, drag: 0.4,
    onLand(d) {
      ripples.add(d.x, d.z, 1.2, 8 + d.s * 3.5, 0.48, { n: 2, gap: 3, k: 0.72, hot: 0.05 });
    },
  });

  const bubbles = Array.from({ length: 10 }, (_, i) => {
    const t0 = 0.04 + i * 0.095;
    const life = R.range(0.55, 0.85);
    return {
      t0, life,
      vx: R.range(115, 195),
      vy: -R.range(24, 58),
      y0: -18 + R.range(-8, 6),
      rMax: R.range(4.2, 8.2),
      ph: R.range(0, 6.28),
      pink: i % 3 === 1,
      popped: false,
      x: 0, y: 0,
    };
  });

  const pops = [];
  let t = 0;

  return {
    update(dt) {
      t += dt;
      for (const b of bubbles) {
        const age = t - b.t0;
        if (age < 0 || b.popped) continue;
        // Slow down smoothly as they swell and wobble
        const e = 1 - Math.exp(-age * 2.2);
        b.x = 6 + (b.vx / 2.2) * e;
        b.y = b.y0 + b.vy * age * 0.45 + Math.sin(age * 9 + b.ph) * 4.5;
        if (age >= b.life) {
          b.popped = true;
          pops.push({ x: b.x, y: b.y, r: b.rMax, t, pink: b.pink });
          lights.add(b.x, b.y, 26, b.pink ? C[5] : C[4], 0.65, 0.22);
          for (let i = 0; i < 6; i++) {
            const a = R.range(0, 6.28), sp = R.range(35, 95);
            drops.add({
              x: b.x, z: R.range(-5, 5), h: Math.max(2, -b.y),
              vx: Math.cos(a) * sp, vz: R.range(-16, 16), vh: -Math.sin(a) * sp + 28,
              s: 1, life: 0.72,
            });
          }
          for (let i = 0; i < 3; i++) {
            ps.spawn(P.STAR, b.x, b.y, R.range(-18, 22), -R.range(10, 32), R.range(0.28, 0.55), b.pink ? C[5] : WHITE, R.range(0.7, 1.5));
          }
          mist.add(b.x, b.y, 10, -8, 2, 7, 0.38, C[6], 0.16);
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
      drops.draw(p, C, "back");
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      ripples.draw(p, C, 1);

      // Launch shimmer at cast origin
      if (t < 0.95) {
        const lk = (1 - t / 0.95) * (0.75 + 0.25 * Math.sin(t * 24));
        sparkle(p, 4, -18, 8 * lk, WHITE, C[4], 0.55 * lk);
        p.glow(4, -18, 18, C[4], 0.28 * lk);
      }

      // Iridescent floating bubbles
      for (const b of bubbles) {
        const age = t - b.t0;
        if (age < 0 || b.popped) continue;
        const grow = ease.outBack(clamp(age / 0.16), 1.4);
        const swell = 1 + 0.16 * (age / b.life);
        const r = b.rMax * grow * swell;
        const rx = r * (1 + 0.08 * Math.sin(age * 14 + b.ph));
        const ry = r * (1 - 0.08 * Math.sin(age * 14 + b.ph));
        p.shade(b.x - rx - 1, b.y - ry - 1, b.x + rx + 1, b.y + ry + 1, (x, y, out) => {
          const dx = (x - b.x) / rx, dy = (y - b.y) / ry;
          const d = Math.hypot(dx, dy);
          if (d > 1) return;
          if (d > 0.78) {
            const topLeft = (-dx - dy) > 0.2;
            out.c = topLeft ? WHITE : b.pink ? C[5] : C[4];
            out.a = 0.92;
            return;
          }
          p.blend(x, y, b.pink ? C[5] : C[3], 0.18 + 0.12 * d);
          out.a = 0;
        });
        if (r > 2.5) p.px(b.x - r * 0.42, b.y - r * 0.45, WHITE);
        p.glow(b.x, b.y, r * 1.9, b.pink ? C[5] : C[4], 0.26);
      }

      // Crisp pop rings
      for (const po of pops) {
        const u = (t - po.t) / 0.22;
        if (u < 0 || u >= 1) continue;
        const k = 1 - u;
        p.ring(po.x, po.y, po.r * (1 + u * 1.35), Math.max(0.8, 1.8 * k), po.pink ? C[5] : WHITE, k);
        if (u < 0.45) sparkle(p, po.x, po.y, (po.r + 3) * (1 - u * 2), WHITE, C[6], 0.7 * k);
      }

      drops.draw(p, C, "front");
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
