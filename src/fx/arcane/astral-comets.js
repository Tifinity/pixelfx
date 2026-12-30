// Astral comets: celestial compass reticle on the ground, staggered cyan-gold starlight comets plunging
// near-vertically with 8-point burst novas, culminating in a grand finale star impact with a tapering sky shaft.
import { Particles, Lights, P, Rng, fit, band, flare, sparkle, clamp, smooth, seg, ease, TAU, WHITE } from "../../core/index.js";
import { floorRing } from "./_lib.js";

const ASTRAL = ["#0d1433", "#1d2c68", "#2d55a6", "#3a8fd6", "#6cd6ff", "#ffe382", "#fff5c8", "#ffffff"];
const D = 2.75, FINALE_T = 1.45, SY = 0.24;

export const meta = {
  name: "Astral comets",
  desc: "A celestial star compass lights the floor while cyan-gold comets plunge in a quickening volley, ending in a giant starburst and expanding astral ring.",
  tags: ["arcane", "star", "astral", "comet", "meteor", "aoe", "gold", "cyan", "ground", "one-shot"],
  size: [300, 226],
  origin: [150, 190],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: ASTRAL, spread: 48, seed: 31 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), SP = o.spread;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[5], C[4], C[3]] });
  const lights = new Lights();

  const comets = [
    { x: -SP * 0.72, y: -2, t0: 0.14, T: 0.34, big: false, gold: false },
    { x:  SP * 0.64, y:  2, t0: 0.32, T: 0.32, big: false, gold: true },
    { x: -SP * 0.28, y:  3, t0: 0.48, T: 0.30, big: false, gold: true },
    { x:  SP * 0.36, y: -3, t0: 0.64, T: 0.29, big: false, gold: false },
    { x: -SP * 0.88, y:  1, t0: 0.80, T: 0.28, big: false, gold: false },
    { x:  SP * 0.82, y: -1, t0: 0.94, T: 0.27, big: false, gold: true },
    { x: 0,          y:  0, t0: FINALE_T - 0.38, T: 0.38, big: true, gold: true },
  ].map((c) => {
    const h = c.big ? 148 : R.range(118, 134);
    const slant = c.big ? 0.12 : R.range(0.14, 0.24);
    return { ...c, sx: c.x - h * slant, sy: c.y - h, landed: false, ph: R.range(0, TAU) };
  });

  const hits = [];
  let t = 0;

  const posAt = (c, tt) => {
    const q = clamp((tt - c.t0) / c.T);
    const e = q * (0.28 + 0.72 * q * q);
    return [c.sx + (c.x - c.sx) * e, c.sy + (c.y - c.sy) * e, q];
  };

  function drawComet(p, c) {
    const [x, y, q] = posAt(c, t);
    const trailSec = c.big ? 0.22 : 0.16;
    const steps = c.big ? 28 : 18;
    const bodyCol = c.gold ? C[5] : C[4];
    for (let k = steps; k >= 1; k--) {
      const tPrev = t - (k * trailSec) / steps, tCur = t - ((k - 1) * trailSec) / steps;
      if (tPrev < c.t0) continue;
      const [ax, ay] = posAt(c, tPrev), [bx, by] = posAt(c, tCur);
      const u = k / steps;
      const col = u < 0.14 ? WHITE : u < 0.36 ? C[6] : u < 0.66 ? bodyCol : C[2];
      p.line(ax, ay, bx, by, col, 1.35 - u);
      if (u < (c.big ? 0.72 : 0.42)) {
        p.line(ax + 1, ay, bx + 1, by, u < 0.2 ? C[5] : C[4], 1.15 - u * 1.3);
        if (c.big && u < 0.5) p.line(ax - 1, ay, bx - 1, by, C[4], 1.0 - u * 1.6);
      }
      if (k % 3 === 0) p.glow(ax, ay, (c.big ? 10 : 6) * (1 - u) + 2, bodyCol, 0.32 * (1 - u));
    }
    if (c.big) {
      flare(p, x, y, 12 + 2 * Math.sin(t * 48), 1.0, [C[2], C[3], C[4], C[5], C[6], WHITE]);
      p.circle(x, y, 3.2, WHITE);
      p.glow(x, y, 26, C[5], 0.68);
      p.glow(x, y, 11, WHITE, 0.48);
    } else {
      sparkle(p, x, y, 5 + Math.sin(t * 44 + c.ph), WHITE, bodyCol, 0.75);
      p.circle(x, y, 1.6, WHITE);
      p.glow(x, y, 14, bodyCol, 0.52);
    }
    return q;
  }

  function drawReticle(p, k, spin, r) {
    floorRing(p, 0, 0, r, SY, (g) => (Math.sin(g * 4 + spin) > 0.35 ? C[5] : C[4]), 0.88 * k);
    floorRing(p, 0, 0, r * 0.62, SY, C[6], 0.65 * k);
    for (let i = 0; i < 4; i++) {
      const a = spin + (i * TAU) / 4;
      const ca = Math.cos(a), sa = Math.sin(a);
      const ax = ca * r * 0.25, ay = sa * r * 0.25 * SY;
      const bx = ca * r * 1.12, by = sa * r * 1.12 * SY;
      p.line(ax, ay, bx, by, i % 2 ? C[4] : C[5], 0.85 * k);
      const c2 = Math.cos(a + Math.PI / 4), s2 = Math.sin(a + Math.PI / 4);
      p.line(bx, by, c2 * r * 0.58, s2 * r * 0.58 * SY, C[4], 0.5 * k);
    }
  }

  return {
    update(dt) {
      t += dt;
      for (const c of comets) {
        if (t < c.t0 || c.landed) continue;
        const [x, y, q] = posAt(c, t);
        if (R.chance(c.big ? 0.9 : 0.6)) {
          ps.spawn(P.STAR, x + R.range(-2.5, 2.5), y + R.range(-2.5, 2.5), R.range(-18, 18), R.range(-10, 6), R.range(0.32, 0.72), R.pick([WHITE, C[5], C[4]]), c.big ? R.range(1.0, 2.1) : R.range(0.5, 1.3));
        }
        if (q >= 1) {
          c.landed = true;
          hits.push({ x: c.x, y: c.y, t, big: c.big, gold: c.gold });
          lights.add(c.x, c.y - 10, c.big ? 74 : 40, c.gold ? C[5] : C[4], c.big ? 1.0 : 0.82, c.big ? 0.52 : 0.28);
          lights.add(c.x, c.y - 4, c.big ? 30 : 15, WHITE, c.big ? 0.95 : 0.78, c.big ? 0.14 : 0.08);
          const nSpark = c.big ? 36 : 10;
          for (let i = 0; i < nSpark; i++) {
            const a = -Math.PI / 2 + R.range(-1.42, 1.42), sp = c.big ? R.range(70, 220) : R.range(48, 130);
            ps.spawn(P.SPARK, c.x, Math.min(-1, c.y - 1), Math.cos(a) * sp, Math.sin(a) * sp, R.range(0.24, c.big ? 0.66 : 0.45));
          }
          const nStar = c.big ? 18 : 5;
          for (let i = 0; i < nStar; i++) {
            ps.spawn(P.STAR, c.x + R.range(-6, 6), c.y - R.range(2, 12), R.range(-36, 36), -R.range(16, c.big ? 78 : 42), R.range(0.45, c.big ? 1.05 : 0.72), R.pick([WHITE, C[5], C[4]]), R.range(0.8, c.big ? 2.1 : 1.5));
          }
        }
      }
      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      const rIn = ease.outCubic(clamp(t / 0.26));
      const rOut = 1 - smooth(FINALE_T + 0.15, D - 0.12, t);
      const rk = rIn * rOut;
      if (rk > 0.02) {
        const spin = t * 0.65;
        const rad = SP * 1.15 * (0.8 + 0.2 * ease.outCubic(clamp(t / 0.35)));
        p.glow(0, -1, rad * 0.95, C[4], 0.15 * rk);
        drawReticle(p, rk, spin, rad);
      }

      for (const h of hits) {
        const dur = h.big ? 0.82 : 0.44;
        const k = (t - h.t) / dur;
        if (k < 0 || k >= 1) continue;
        const maxR = h.big ? 76 : 22;
        const rampC = h.gold ? [C[2], C[4], C[5], C[6], WHITE] : [C[1], C[2], C[3], C[4], WHITE];
        band(p, h.x, h.y, 4 + maxR * ease.outQuart(k), SY, Math.max(1, (h.big ? 7 : 2.8) * (1 - k)), 1.2 - k, rampC, (g) => Math.sin(g) < 0, k < 0.16);
      }
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      const finale = comets[comets.length - 1];
      if (!finale.landed && t >= FINALE_T - 0.62) {
        const u = seg(t, FINALE_T - 0.62, FINALE_T);
        for (let y = 0; y >= -120; y -= 2) {
          const v = -y / 120;
          p.dot(0, y, v < 0.35 ? WHITE : C[5], 0.38 * u * (1 - v * 0.7));
        }
        floorRing(p, 0, 0, 12 + 30 * (1 - u), SY, C[5], 0.85 * u);
      }

      for (const c of comets) {
        if (t >= c.t0 && !c.landed) drawComet(p, c);
      }

      for (const h of hits) {
        const dur = h.big ? 0.82 : 0.44;
        const k = (t - h.t) / dur;
        if (k >= 0 && k < 1) {
          const maxR = h.big ? 76 : 22;
          const rampC = h.gold ? [C[2], C[4], C[5], C[6], WHITE] : [C[1], C[2], C[3], C[4], WHITE];
          band(p, h.x, h.y, 4 + maxR * ease.outQuart(k), SY, Math.max(1, (h.big ? 7 : 2.8) * (1 - k)), 1.2 - k, rampC, (g) => Math.sin(g) >= 0, k < 0.16);
        }
        const fdur = h.big ? 0.48 : 0.24;
        const fk = (t - h.t) / fdur;
        if (fk >= 0 && fk < 1) {
          if (h.big) {
            // Tapering feathered starlight pillar fading smoothly upward (zero "popsicle stick" top!)
            if (fk < 0.48) {
              const pk = 1 - fk / 0.48;
              const maxH = 148;
              p.shade(-12, -maxH, 12, 2, (x, y, out) => {
                if (y > 0) return;
                const v = -y / maxH;
                const half = (11 * Math.pow(1 - v, 1.35) + 0.5) * pk;
                const dx = Math.abs(x);
                if (dx > half) return;
                const q = dx / Math.max(0.5, half);
                const fadeTop = Math.pow(1 - v, 1.15);
                const col = q < 0.35 ? WHITE : q < 0.68 ? C[6] : C[4];
                p.blend(x, y, col, fadeTop * pk * 0.88);
                out.a = 0;
              });
              // Side accent light streaks flanking the impact
              for (const sx of [-1, 1]) {
                p.line(sx * (12 + fk * 28), 0, sx * (4 + fk * 18), -72 * pk, C[5], 0.72 * pk);
              }
            }
            if (fk < 0.28) p.circle(h.x, h.y - 6, 13 * (1 - fk / 0.28) + 2, WHITE);
            flare(p, h.x, h.y - 6, 38 * Math.pow(1 - fk, 1.25) + 2, 1 - fk, [C[2], C[4], C[5], C[6], WHITE]);
          } else {
            if (fk < 0.26) p.circle(h.x, h.y - 3, 5 * (1 - fk / 0.26) + 1.5, WHITE);
            flare(p, h.x, h.y - 2, 15 * Math.pow(1 - fk, 1.5) + 1.5, 1 - fk, [C[2], C[4], C[5], WHITE]);
          }
        }
      }

      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
