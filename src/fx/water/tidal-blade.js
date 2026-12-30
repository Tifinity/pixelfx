// Tidal blade: a sweeping wave-edged crescent slash (with full act) that throws glossy water droplets,
// churning foam tips, soft mist and expanding ripples along the floor where the wave breaks.
import { Particles, Lights, P, Rng, fit, sparkle, flare, clamp, smooth, ease, rand, WHITE, READY } from "../../core/index.js";
import { swing, onSwing, smear, glowAlong } from "../melee/_lib.js";
import { WATER, Drops, Ripples, Mist, billow } from "./_lib.js";

const D = 1.65, SWEEP = 0.14, HANG = 0.12, BREAK = 0.56;
const T1 = SWEEP, T2 = T1 + HANG, T3 = T2 + BREAK;

export const meta = {
  name: "Tidal blade",
  desc: "A curving wave crescent slashes forward, its crest foaming white before breaking into arcing water beads, mist and spreading ripples on the floor.",
  tags: ["water", "slash", "blade", "wave", "melee", "combat", "tide", "one-shot"],
  size: [216, 128],
  origin: [80, 98],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: WATER, seed: 101 },
};

const GUARD = { ...READY, weapon: "sword", fx: 10, fy: -20, sa: -0.7 };
const WIND = { ...GUARD, crouch: 4, lean: -5, fx: -9, fy: -31, sa: -2.5, bx: 10, by: -20, armsFront: true };
const CUT = { ...GUARD, x: 8, crouch: 4, lean: 5, fx: 21, fy: -19, sa: 0.42, ffx: 13, fbx: -10, ghost: 1 };

export const act = {
  target: { x: 64 },
  poses: [
    [-0.4, GUARD],
    [-0.16, WIND],
    [0.05, CUT, "snap"],
    [0.45, { ...CUT, crouch: 2, lean: 3 }],
    [0.88, GUARD],
  ],
  hits: [{ t: 0.06, stop: 0.11, shake: 0.16, amp: 1.8, push: 2.8, straw: 16, skin: "ice" }],
  dust: [{ t: 0.06, x: 14, n: 5, dir: 1 }],
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), SY = 0.22;
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const ripples = new Ripples({ sy: SY });
  const mist = new Mist();
  const drops = new Drops({
    sy: SY, g: 760, drag: 0.45,
    onLand(d) {
      ripples.add(d.x, d.z, 1.5, 10 + d.s * 5, R.range(0.45, 0.72), { n: 2, gap: 3, k: 0.85, hot: 0.08 });
      mist.add(d.x, d.z * SY - 1, R.range(-8, 8), -R.range(4, 10), 2, 5, 0.45, C[5], 0.18);
    },
  });

  const A = swing({ cx: 10, cy: -21, R: 46, sy: 0.72, k: 0.06, rot: -0.18, a0: -1.55, dir: 1, span: 2.55 });
  const W = 18;
  let t = 0, splashed = false, broke = false;

  return {
    update(dt) {
      t += dt;
      if (!splashed && t >= 0.04) {
        splashed = true;
        lights.add(34, -22, 60, C[4], 0.85, 0.36);
        lights.add(40, -18, 22, WHITE, 0.8, 0.1);
        for (let i = 0; i < 26; i++) {
          const u = A.span * R.range(0.2, 1.0);
          const [px, py] = onSwing(A, A.R - R.range(0, 6), u);
          drops.add({
            x: px, z: R.range(-10, 10), h: Math.max(2, -py),
            vx: R.range(40, 155), vz: R.range(-24, 24), vh: R.range(40, 145),
            s: R.chance(0.25) ? 3 : R.chance(0.55) ? 2 : 1, life: 1.15,
          });
        }
        ripples.add(38, 0, 4, 42, 0.85, { n: 3, gap: 4, k: 1.0, hot: 0.14 });
      }
      if (!broke && t >= T1 + 0.06) {
        broke = true;
        for (let i = 0; i < 12; i++) {
          const u = A.span * (i / 11);
          const [px, py] = onSwing(A, A.R - 3, u);
          mist.add(px, py, R.range(8, 34), -R.range(10, 28), 3, 9, R.range(0.45, 0.78), C[5], 0.24);
          if (R.chance(0.7)) {
            ps.spawn(P.STAR, px, py, R.range(-14, 26), -R.range(8, 26), R.range(0.28, 0.55), R.pick([WHITE, C[6]]), R.range(0.6, 1.4));
          }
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
      this.wave(p, -1);
      drops.draw(p, C, "back");
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      ripples.draw(p, C, 1);
      this.wave(p, 1);
      // Foam curl billows dancing along the breaking rim
      const tk = smooth(T2, T3, t);
      if (t >= 0.04 && tk < 0.92) {
        const U = A.span * ease.outExpo(clamp(t / SWEEP));
        for (let i = 0; i < 9; i++) {
          const u = (i / 8) * U;
          if (u / A.span < tk * 1.1) continue;
          const [px, py] = onSwing(A, A.R - 1, u);
          const r = (1.6 + 2.6 * Math.sin((i / 8) * Math.PI)) * (1 - tk * 0.85);
          billow(p, px + Math.sin(t * 20 + i) * 0.8, py - 0.6, r, C, 1 - tk);
        }
      }
      if (t >= 0.04 && t < 0.22) {
        const k = 1 - (t - 0.04) / 0.18;
        const [ix, iy] = onSwing(A, A.R - 2, A.span * 0.72);
        flare(p, ix, iy, 18 * k, k, C.slice(3));
        sparkle(p, ix, iy, 10 * k, WHITE, C[6], 0.7 * k);
      }
      drops.draw(p, C, "front");
      mist.draw(p, C[5]);
      ps.draw(p, "front");
      lights.draw(p);
    },

    wave(p, half) {
      const U = A.span * ease.outExpo(clamp(t / SWEEP));
      const tk = smooth(T2, T3, t);
      if (U < 0.04 || tk >= 1) return;
      const rampC = half < 0 ? [C[0], C[0], C[1], C[2], C[3], C[4], C[5], C[6]] : C;
      smear(p, A, 0, U, W, (u, r, out) => {
        const v = u / U;
        const w = W * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.7)), 0.65);
        if (w < 0.45) return;
        const q = (A.R - r) / w;
        if (q < 0 || q > 1) return;
        const n = rand(Math.floor(u * 32), Math.floor(r), 41);
        if (tk > 0 && u / A.span < tk * 1.25 - n * 0.28) return;
        let ci;
        if (q < 0.14) ci = 7;
        else if (q < 0.28) ci = 6;
        else if (q < 0.48) ci = 5;
        else if (q < 0.72) ci = 3;
        else ci = 2;
        out.c = rampC[ci];
        out.a = Math.min(1, v / 0.2) * (1 - tk * 0.35);
      }, half);
      glowAlong(p, A, A.R - 2, Math.max(0, tk * 1.15 * A.span - 0.2), U, 12, C[5], (u) => 0.28 * (u / U) * (1 - tk * 0.75), half, 0.32);
    },
  };
}
