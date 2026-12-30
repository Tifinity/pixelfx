// Lotus spring: a clear teal ripple blooms on the floor, translucent crystal-blue lotus petals unfold tier
// by tier around a glowing pearl core, shedding gentle rising dew motes before dissolving into droplets.
import { Particles, Lights, P, Rng, fit, sparkle, clamp, smooth, seg, ease, TAU, WHITE } from "../../core/index.js";
import { WATER, Ripples, Mist } from "./_lib.js";

const LOTUS = ["#0a2130", "#134157", "#1e6e85", "#35a4b8", "#6ad8e6", "#b2f5ff", "#e8ffff", "#ffffff"];
const D = 3.0, OPEN = 0.55, HOLD = 2.0, SY = 0.26;

export const meta = {
  name: "Lotus spring",
  desc: "Translucent crystal-blue lotus petals unfold on a clear ripple round a pearl core, releasing glowing dew motes and mist before dissolving into light.",
  tags: ["water", "lotus", "spring", "heal", "bloom", "petal", "aoe", "ground", "one-shot"],
  size: [204, 132],
  origin: [102, 102],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: LOTUS, radius: 36, seed: 131 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), RAD = o.radius;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const ripples = new Ripples({ sy: SY });
  const mist = new Mist();

  // Outer tier (8 wide flat petals) + inner tier (6 steeper cupped petals)
  const outer = Array.from({ length: 8 }, (_, i) => ({ a: (i / 8) * TAU + 0.15, len: RAD * R.range(0.88, 1.04), w: R.range(7.5, 9.5) }));
  const inner = Array.from({ length: 6 }, (_, i) => ({ a: (i / 6) * TAU, len: RAD * 0.62, w: 6.8 }));

  let t = 0, lastRipple = -1;

  function drawPetal(p, pt, openK, fadeK, isInner) {
    const a = pt.a + t * 0.08;
    const len = pt.len * ease.outCubic(openK);
    const lift = isInner ? 16 * (1 - openK * 0.45) : 5 * (1 - openK * 0.7);
    const ca = Math.cos(a), sa = Math.sin(a);
    const steps = 16;
    for (let s = 1; s <= steps; s++) {
      const f = s / steps; // 0 center .. 1 pointed tip
      const px = ca * len * f;
      const py = sa * len * f * SY - lift * Math.sin(f * Math.PI * 0.75);
      const hw = pt.w * Math.sin(Math.pow(f, 0.75) * Math.PI) * 0.55;
      const nx = -sa, ny = ca * SY;
      for (let q = -hw; q <= hw; q += 0.9) {
        const edge = Math.abs(q) > hw - 1.1 || f > 0.9;
        const col = f > 0.88 ? WHITE : edge ? C[6] : isInner ? C[5] : C[4];
        p.blend(px + nx * q, py + ny * q, col, (edge ? 0.88 : 0.46) * fadeK);
      }
      if (f > 0.25 && f < 0.85) p.dot(px, py, C[6], 0.7 * fadeK);
    }
  }

  return {
    update(dt) {
      t += dt;
      if (t - lastRipple > 0.55 && t < HOLD + 0.1) {
        lastRipple = t;
        ripples.add(0, 0, 4, RAD * 1.45, 1.15, { n: 2, gap: 4, k: 0.85, hot: 0.1 });
      }
      if (t > 0.2 && t < HOLD + 0.2 && R.chance(0.45)) {
        const a = R.range(0, TAU), d = R.range(4, RAD * 0.85);
        ps.spawn(P.MOTE, Math.cos(a) * d, Math.sin(a) * d * SY - 2, R.range(-8, 8), -R.range(18, 46), R.range(0.5, 0.9), R.pick([WHITE, C[6], C[5]]), R.range(0.6, 1.1));
      }
      if (t > 0.3 && t < HOLD && R.chance(0.25)) {
        const a = R.range(0, TAU), d = R.range(6, RAD * 0.7);
        mist.add(Math.cos(a) * d, Math.sin(a) * d * SY - 3, R.range(-6, 6), -R.range(10, 22), 3, 9, R.range(0.65, 1.05), C[5], 0.16);
      }
      if (t > 0.4 && t < HOLD + 0.1 && R.chance(0.32)) {
        ps.spawn(P.STAR, R.range(-RAD * 0.7, RAD * 0.7), -R.range(4, 28), R.range(-6, 6), -R.range(14, 34), R.range(0.4, 0.72), R.pick([WHITE, C[6]]), R.range(0.7, 1.6));
      }
      ripples.update(dt);
      mist.update(dt);
      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      ripples.draw(p, C, -1);
      const openO = seg(t, 0.06, OPEN + 0.18);
      const openI = seg(t, 0.22, OPEN + 0.38);
      const fadeK = 1 - smooth(HOLD, D - 0.18, t);
      if (fadeK > 0.02) {
        p.glow(0, -2, RAD * 1.3, C[4], 0.28 * fadeK * openO);
        for (const pt of outer) if (Math.sin(pt.a + t * 0.08) < 0) drawPetal(p, pt, openO, fadeK * 0.88, false);
        for (const pt of inner) if (Math.sin(pt.a + t * 0.08) < 0) drawPetal(p, pt, openI, fadeK * 0.94, true);
      }
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      ripples.draw(p, C, 1);
      const openO = seg(t, 0.06, OPEN + 0.18);
      const openI = seg(t, 0.22, OPEN + 0.38);
      const fadeK = 1 - smooth(HOLD, D - 0.18, t);
      if (fadeK > 0.02) {
        for (const pt of inner) if (Math.sin(pt.a + t * 0.08) >= 0) drawPetal(p, pt, openI, fadeK, true);
        for (const pt of outer) if (Math.sin(pt.a + t * 0.08) >= 0) drawPetal(p, pt, openO, fadeK, false);
        // Floating luminous pearl water core above blossom center
        const bob = Math.sin(t * 4) * 2.2;
        const pk = ease.outBack(clamp(t / 0.35), 1.6) * fadeK;
        const py = -12 - 4 * openI + bob;
        p.circle(0, py, 5.2 * pk, C[5], pk);
        p.circle(-1, py - 1, 3.2 * pk, C[6], pk);
        p.circle(-1.5, py - 1.5, 1.8 * pk, WHITE, pk);
        p.glow(0, py, 24, C[5], 0.42 * pk);
        sparkle(p, 0, py, (6 + 2 * Math.sin(t * 7)) * pk, WHITE, C[6], 0.65 * pk);
      }
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },
  };
}
