// Mirror's tide: a curved vertical mirror-shield of rippling liquid glass rises before the caster,
// catches three incoming bolts in shimmering splash ripples, then liquefies smoothly into the floor.
import { Particles, Lights, P, Rng, fit, sparkle, clamp, smooth, seg, ease, TAU, WHITE } from "../../core/index.js";
import { WATER, Drops, Ripples, Mist } from "./_lib.js";

const D = 2.85, RISE = 0.24, HOLD_END = 1.9, SY = 0.22;

export const meta = {
  name: "Mirror's tide",
  desc: "A curved wall of rippling liquid glass rises in defense, deflecting incoming bolts in glinting water ripples before dissolving back onto the floor.",
  tags: ["water", "shield", "mirror", "ward", "deflect", "guard", "spell", "ground", "one-shot"],
  size: [204, 132],
  origin: [82, 102],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: WATER, seed: 137 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const ripples = new Ripples({ sy: SY });
  const mist = new Mist();
  const drops = new Drops({
    sy: SY, g: 760, drag: 0.4,
    onLand(d) {
      ripples.add(d.x, d.z, 1.5, 9 + d.s * 4, 0.55, { n: 2, gap: 3, k: 0.72, hot: 0.05 });
    },
  });

  // Three incoming strikes deflected off the liquid mirror!
  const strikes = [
    { tHit: 0.62, y: -32, hit: false },
    { tHit: 1.06, y: -18, hit: false },
    { tHit: 1.48, y: -38, hit: false },
  ];
  const shieldX = (y) => 20 + Math.sin(clamp(-y / 50) * Math.PI) * 10;

  let t = 0, dissolved = false;

  return {
    update(dt) {
      t += dt;
      for (const s of strikes) {
        if (s.hit || t < s.tHit) continue;
        s.hit = true;
        const hx = shieldX(s.y);
        lights.add(hx + 2, s.y, 44, C[6], 0.9, 0.28);
        lights.add(hx + 2, s.y, 18, WHITE, 0.9, 0.08);
        for (let i = 0; i < 14; i++) {
          const a = R.range(-1.2, 1.2), sp = R.range(55, 165);
          drops.add({
            x: hx + 2, z: R.range(-6, 6), h: -s.y,
            vx: Math.cos(a) * sp, vz: R.range(-24, 24), vh: -Math.sin(a) * sp + 40,
            s: R.chance(0.3) ? 2 : 1, life: 0.9,
          });
        }
        for (let i = 0; i < 8; i++) {
          ps.spawn(P.SPARK, hx + 2, s.y, R.range(40, 150), R.range(-70, 50), R.range(0.18, 0.36));
        }
        mist.add(hx + 3, s.y, 18, -10, 3, 9, 0.48, C[6], 0.22);
      }
      if (!dissolved && t >= HOLD_END) {
        dissolved = true;
        ripples.add(24, 0, 5, 42, 0.8, { n: 3, gap: 4, k: 0.9, hot: 0.1 });
        for (let i = 0; i < 20; i++) {
          const y = -R.range(8, 48);
          drops.add({
            x: shieldX(y) + R.range(-3, 3), z: R.range(-10, 10), h: -y,
            vx: R.range(-18, 28), vz: R.range(-16, 16), vh: R.range(-20, 18),
            s: R.chance(0.4) ? 2 : 1, life: 0.8,
          });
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

      // Incoming streaks approaching from right before impact
      for (const s of strikes) {
        const dtHit = s.tHit - t;
        if (dtHit > 0 && dtHit < 0.22) {
          const hx = shieldX(s.y);
          const x = hx + dtHit * 360;
          if (x < 118) {
            p.line(x, s.y, Math.min(118, x + 22), s.y, (u) => (u < 0.3 ? WHITE : C[6]), 0.95);
            p.glow(x, s.y, 10, C[5], 0.45);
          }
        }
      }

      // Curved rippling liquid-glass mirror barrier
      const riseK = ease.outBack(clamp(t / RISE), 1.15);
      const meltK = 1 - smooth(HOLD_END, HOLD_END + 0.42, t);
      const k = riseK * meltK;
      if (k > 0.02) {
        const H = 50 * Math.min(1, riseK) * (0.45 + 0.55 * meltK);
        const topY = -H;
        const sheenY = topY + ((t * 58) % (H + 22)) - 10;
        p.shade(12, topY - 2, 38, 1, (x, y, out) => {
          if (y > 0 || y < topY) return;
          const v = -y / Math.max(1, H);
          const cx = shieldX(y);
          const dx = x - cx;
          const half = (4.8 * Math.sin(Math.pow(v, 0.85) * Math.PI) + 1.8) * meltK;
          if (Math.abs(dx) > half) return;
          const wob = Math.sin(y * 0.45 + t * 9) * 0.5;
          const edge = Math.abs(dx) > half - 1.15 || v > 0.93 || v < 0.06;
          if (edge) {
            out.c = dx > 0 ? WHITE : C[6];
            out.a = 0.95 * meltK;
            return;
          }
          const inSheen = Math.abs(y - sheenY) < 4.5;
          let rippleHit = false;
          for (const s of strikes) {
            const age = t - s.tHit;
            if (age > 0 && age < 0.35 && Math.abs(Math.abs(y - s.y) - age * 52) < 2.8) rippleHit = true;
          }
          if (rippleHit) {
            out.c = WHITE;
            out.a = 0.92 * meltK;
          } else if (inSheen) {
            p.blend(x, y, C[6], 0.55 * meltK);
            out.a = 0;
          } else {
            p.blend(x, y, (dx + wob) > 0 ? C[5] : C[3], 0.38 * meltK);
            out.a = 0;
          }
        });
        p.glow(26, -H * 0.5, 28, C[4], 0.34 * k);
        // Active floor arc anchor under shield base
        p.glow(24, -1, 20, C[5], 0.3 * k);
        // Glints on impacts
        for (const s of strikes) {
          const age = t - s.tHit;
          if (age >= 0 && age < 0.24) {
            const kk = 1 - age / 0.24;
            sparkle(p, shieldX(s.y) + 2, s.y, 13 * kk, WHITE, C[6], 0.78 * kk);
          }
        }
      }

      drops.draw(p, C, "front");
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
