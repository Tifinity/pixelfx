// Aqua prison: floor ripple erupts into a glossy levitating water sphere with swirling internal currents,
// specular window glint and orbiting bubbles, then pops violently into a spray of beads and rain.
import { Particles, Lights, P, Rng, fit, flare, sparkle, clamp, smooth, seg, ease, TAU, WHITE } from "../../core/index.js";
import { WATER, Drops, Ripples, Mist, billow } from "./_lib.js";

const D = 2.75, FORM = 0.38, HOLD_END = 1.82, POP = 1.86, SY = 0.24;

export const meta = {
  name: "Aqua prison",
  desc: "A ripple erupts into a shimmering sphere of swirling water that floats upward, holding its captive before bursting into a crown of droplets and mist.",
  tags: ["water", "prison", "bubble", "trap", "control", "sphere", "spell", "ground", "one-shot"],
  size: [224, 160],
  origin: [112, 128],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: WATER, radius: 22, seed: 113 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), RMAX = o.radius;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const ripples = new Ripples({ sy: SY });
  const mist = new Mist();
  const drops = new Drops({
    sy: SY, g: 780, drag: 0.35,
    onLand(d) {
      ripples.add(d.x, d.z, 1.5, 9 + d.s * 4, R.range(0.4, 0.68), { n: 2, gap: 3, k: 0.78, hot: 0.06 });
    },
  });

  const orbiters = Array.from({ length: 8 }, (_, i) => ({
    a0: (i / 8) * TAU,
    sp: R.range(2.6, 4.2) * (i % 2 ? 1 : -1),
    yOff: R.range(-12, 12),
    r: R.range(1.6, 3.0),
    ph: R.range(0, TAU),
  }));

  let t = 0, formed = false, popped = false;
  const cyAt = (tt) => -22 - 14 * ease.outCubic(seg(tt, FORM, HOLD_END)) + Math.sin(tt * 5.2) * 2 * seg(tt, FORM, FORM + 0.3);

  return {
    update(dt) {
      t += dt;
      if (!formed && t >= 0.05) {
        formed = true;
        ripples.add(0, 0, 4, 34, 0.85, { n: 3, gap: 4, k: 0.95, hot: 0.12 });
        lights.add(0, -18, 52, C[4], 0.7, 0.45);
      }
      if (t >= FORM && t < HOLD_END && R.chance(0.45)) {
        const a = R.range(0, TAU), r = RMAX * R.range(0.7, 1.1);
        ps.spawn(P.MOTE, Math.cos(a) * r, cyAt(t) + Math.sin(a) * r * 0.7, R.range(-12, 12), -R.range(12, 30), R.range(0.35, 0.65), R.pick([WHITE, C[6]]), 0.7);
      }
      if (!popped && t >= POP) {
        popped = true;
        const cy = cyAt(POP);
        lights.add(0, cy, 74, C[5], 1.0, 0.42);
        lights.add(0, cy, 30, WHITE, 0.9, 0.12);
        ripples.add(0, 0, 6, 52, 0.88, { n: 3, gap: 4, k: 1.0, hot: 0.14 });
        for (let i = 0; i < 42; i++) {
          const a = R.range(0, TAU), sp = R.range(70, 200);
          drops.add({
            x: Math.cos(a) * RMAX * 0.55, z: R.range(-14, 14), h: -cy - Math.sin(a) * RMAX * 0.45,
            vx: Math.cos(a) * sp, vz: R.range(-48, 48), vh: -Math.sin(a) * sp + 35,
            s: R.chance(0.26) ? 3 : R.chance(0.55) ? 2 : 1, life: 1.15,
          });
        }
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          mist.add(Math.cos(a) * 10, cy + Math.sin(a) * 8, Math.cos(a) * 45, Math.sin(a) * 28 - 10, 4, 13, R.range(0.5, 0.82), C[6], 0.24);
        }
        for (let i = 0; i < 14; i++) {
          ps.spawn(P.STAR, R.range(-12, 12), cy + R.range(-12, 12), R.range(-45, 45), -R.range(10, 52), R.range(0.32, 0.62), R.pick([WHITE, C[6]]), R.range(0.8, 1.8));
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
      // Orbiting mini bubbles (back half)
      if (t >= 0.14 && t < POP) {
        const cy = cyAt(t);
        const k = clamp(t / FORM);
        for (const ob of orbiters) {
          const a = ob.a0 + t * ob.sp;
          if (Math.sin(a) >= 0) continue;
          const x = Math.cos(a) * (RMAX + 5) * k;
          const y = cy + ob.yOff * k + Math.sin(a) * 5;
          p.circle(x, y, ob.r, C[3], 0.8 * k);
          p.px(x - 0.6, y - 0.6, C[6]);
        }
      }
      drops.draw(p, C, "back");
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      ripples.draw(p, C, 1);

      if (t < POP) {
        const grow = ease.outBack(clamp(t / FORM), 1.35);
        const jitter = t > HOLD_END - 0.28 ? Math.sin(t * 72) * 1.4 * seg(t, HOLD_END - 0.28, HOLD_END) : 0;
        const r = RMAX * grow + jitter;
        const cy = cyAt(t);
        // Glossy translucent liquid sphere with internal swirling caustic ribbons!
        p.shade(-r - 2, cy - r - 2, r + 2, cy + r + 2, (x, y, out) => {
          const dx = x, dy = y - cy;
          const wobble = Math.sin(Math.atan2(dy, dx) * 3 + t * 6.5) * 0.65;
          const d = Math.hypot(dx, dy);
          if (d > r + wobble) return;
          const q = d / Math.max(1, r);
          const ang = Math.atan2(dy, dx);
          // Rim shell bright cyan/white on upper-left, deep ocean blue on bottom-right
          if (q > 0.84) {
            const lit = (-dx * 0.7 - dy * 0.7) / Math.max(1, d);
            out.c = lit > 0.45 ? WHITE : lit > -0.15 ? C[6] : C[3];
            out.a = 0.94;
            return;
          }
          // Swirling internal current ribbons
          const swirl = Math.sin(q * 7.5 - t * 6.2 + ang * 2);
          if (swirl > 0.72) {
            p.blend(x, y, C[6], 0.48);
          } else {
            p.blend(x, y, q > 0.5 ? C[3] : C[2], 0.26 + 0.16 * q);
          }
          out.a = 0;
        });
        // Crisp curved specular highlight window on upper-left
        if (r > 6) {
          p.arc(0, cy, r * 0.72, 2.2, -2.55, -1.75, WHITE, 0.95);
          p.glow(-r * 0.35, cy - r * 0.35, 10, WHITE, 0.42);
        }
        p.glow(0, cy, r * 1.9, C[4], 0.34 * Math.min(1, t / FORM));
        // Soft water shadow / reflection pool directly under floating sphere
        p.glow(0, -1, r * 1.1, C[4], 0.24);
        // Connecting rising column during initial formation
        if (t < FORM) {
          const fk = 1 - t / FORM;
          for (let y = 0; y >= cy + r * 0.7; y -= 1) {
            const hw = (5 + 6 * fk) * (1 - (-y / Math.max(1, -cy)) * 0.35);
            p.line(-hw, y, hw, y, (v) => (Math.abs(v - 0.5) < 0.25 ? C[6] : C[3]), 0.65 * fk);
          }
          billow(p, 0, -2, 6 * fk, C, fk);
        }
        // Orbiting bubbles (front half)
        if (t >= 0.14) {
          const k = clamp(t / FORM);
          for (const ob of orbiters) {
            const a = ob.a0 + t * ob.sp;
            if (Math.sin(a) < 0) continue;
            const x = Math.cos(a) * (RMAX + 5) * k;
            const y = cy + ob.yOff * k + Math.sin(a) * 5;
            p.circle(x, y, ob.r + 0.3, C[4], 0.85 * k);
            p.circle(x - 0.3, y - 0.3, ob.r * 0.65, C[6], 0.9 * k);
            p.px(x - 0.8, y - 0.8, WHITE);
          }
        }
      } else {
        // Violent pop ring + flare!
        const u = (t - POP) / 0.26;
        if (u < 1) {
          const cy = cyAt(POP);
          const k = 1 - u;
          p.ring(0, cy, RMAX * (1 + u * 0.85), Math.max(1, 4.5 * k), (v) => (v > 0.5 ? WHITE : C[6]), k);
          flare(p, 0, cy, 24 * Math.pow(k, 1.3), k, C.slice(3));
          sparkle(p, 0, cy, 14 * k, WHITE, C[6], 0.8 * k);
        }
      }

      drops.draw(p, C, "front");
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
