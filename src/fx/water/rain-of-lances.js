// Rain of lances: a swirling mist halo opens overhead and unleashes 9 slender cerulean water spears
// plunging diagonally into the floor, each bursting into a tight white crown splash & intersecting ripples.
import { Particles, Lights, P, Rng, fit, flare, clamp, smooth, ease, WHITE } from "../../core/index.js";
import { WATER, Drops, Ripples, Mist } from "./_lib.js";

const D = 2.55, SPREAD = 58, H = 104, SLANT = 0.34, SY = 0.22;

export const meta = {
  name: "Rain of lances",
  desc: "A misty water halo forms overhead and rains slender cerulean spears across the floor, each bursting into a crown splash and intersecting ripples.",
  tags: ["water", "lance", "spear", "rain", "aoe", "barrage", "spell", "ground", "one-shot"],
  size: [248, 168],
  origin: [124, 138],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: WATER, seed: 149 },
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
      ripples.add(d.x, d.z, 1.5, 9 + d.s * 3.5, 0.5, { n: 2, gap: 3, k: 0.72, hot: 0.05 });
    },
  });

  const lances = Array.from({ length: 9 }, (_, i) => {
    const x = -SPREAD + ((i + R.range(0.18, 0.82)) * 2 * SPREAD) / 9;
    return {
      x, z: R.range(-10, 10),
      t0: 0.24 + i * 0.125 + R.range(0, 0.04),
      T: R.range(0.24, 0.3),
      len: R.range(26, 34),
      landed: false,
    };
  });

  const impacts = [];
  let t = 0;

  const at = (lc, tt) => {
    const q = clamp((tt - lc.t0) / lc.T);
    const y0 = -H, y1 = lc.z * SY;
    const x0 = lc.x - H * SLANT, x1 = lc.x;
    return [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, q];
  };

  return {
    update(dt) {
      t += dt;
      if (t > 0.1 && t < 1.35 && R.chance(0.4)) {
        mist.add(R.range(-SPREAD * 0.85, SPREAD * 0.85), -H + R.range(-6, 6), R.range(-14, 14), R.range(-4, 6), 6, 13, 0.55, C[5], 0.2);
      }
      for (const lc of lances) {
        if (t < lc.t0 || lc.landed) continue;
        const [x, y, q] = at(lc, t);
        if (R.chance(0.6)) ps.spawn(P.MOTE, x, y, -12, -16, 0.22, C[6], 0.6);
        if (q >= 1) {
          lc.landed = true;
          impacts.push({ x: lc.x, y: lc.z * SY, t });
          lights.add(lc.x, lc.z * SY - 6, 32, C[5], 0.72, 0.24);
          ripples.add(lc.x, lc.z, 3, 24, 0.72, { n: 2, gap: 4, k: 0.95, hot: 0.12 });
          for (let i = 0; i < 10; i++) {
            const a = R.range(-Math.PI * 0.9, -Math.PI * 0.1), sp = R.range(48, 135);
            drops.add({
              x: lc.x, z: lc.z, h: 2,
              vx: Math.cos(a) * sp, vz: R.range(-24, 24), vh: -Math.sin(a) * sp,
              s: R.chance(0.3) ? 2 : 1, life: 0.85,
            });
          }
          mist.add(lc.x, lc.z * SY - 4, R.range(-14, 14), -R.range(10, 22), 3, 8, 0.45, C[6], 0.22);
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
      // Soft translucent overlapping cloud halo (replaces dithered checkerboard oval!)
      const haloK = ease.outCubic(clamp(t / 0.25)) * (1 - smooth(1.45, 1.95, t));
      if (haloK > 0.02) {
        const cx = -H * SLANT * 0.65;
        p.glow(cx, -H, 58, C[4], 0.26 * haloK);
        for (let i = -3; i <= 3; i++) {
          const ox = i * 16;
          const oy = Math.sin(i * 1.7 + t * 2.4) * 2.2 - (Math.abs(i) % 2) * 3;
          const r = 16 - Math.abs(i) * 1.6;
          p.disc(cx + ox, -H + oy, r, C[3], (d) => 0.34 * haloK * (1 - d * d));
          p.disc(cx + ox - 2, -H + oy - 3, r * 0.62, C[5], (d) => 0.24 * haloK * (1 - d * d));
        }
        p.disc(cx, -H - 1, 22, C[6], (d) => 0.16 * haloK * (1 - d * d));
      }
      drops.draw(p, C, "back");
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      ripples.draw(p, C, 1);

      // Plunging slender water spears
      const ang = Math.atan2(H, H * SLANT);
      const ux = Math.cos(ang), uy = Math.sin(ang);
      for (const lc of lances) {
        if (t < lc.t0 || lc.landed) continue;
        const [hx, hy] = at(lc, t);
        const tx = hx - ux * lc.len, ty = hy - uy * lc.len;
        p.beam(tx, ty, hx, hy, 2.2, (u, v) => (v > 0.6 ? WHITE : u < 0.35 ? C[4] : C[5]), 0.92);
        p.line(hx - ux * 10, hy - uy * 10, hx + ux * 2, hy + uy * 2, WHITE, 0.96);
        p.glow(hx, hy, 10, C[5], 0.42);
      }

      // Tight white splash crowns on landing
      for (const im of impacts) {
        const u = (t - im.t) / 0.24;
        if (u < 0 || u >= 1) continue;
        const k = 1 - u;
        const h = 16 * ease.outCubic(Math.min(1, u * 2.2)) * k;
        p.beam(im.x, im.y, im.x - 1, im.y - h, 4.5 * k + 1, WHITE, k);
        p.line(im.x, im.y, im.x - 8 * u - 3, im.y - h * 0.7, C[6], k);
        p.line(im.x, im.y, im.x + 8 * u + 3, im.y - h * 0.7, C[6], k);
        flare(p, im.x, im.y - 3, 12 * k, k, C.slice(3));
      }

      drops.draw(p, C, "front");
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
