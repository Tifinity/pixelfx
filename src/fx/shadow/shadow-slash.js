// Shadow slash: fast obsidian void crescent with a blazing violet-magenta leading edge that tears open a
// brief dimensional seam in the air, then dissolves into dark-matter wisps and sparks. Includes a clean act!
import { Particles, Lights, P, Rng, fit, sparkle, flare, clamp, smooth, ease, rand, WHITE, READY } from "../../core/index.js";
import { swing, onSwing, smear, glowAlong } from "../melee/_lib.js";
import { unlight } from "./_lib.js";

const SHADOW_CUT = ["#06030a", "#140822", "#2b1048", "#501c88", "#8d35e6", "#d16dff", "#ffbeff", "#ffffff"];
const D = 1.45;

export const meta = {
  name: "Shadow slash",
  desc: "A fast obsidian void crescent cuts across with a blazing violet-magenta edge; space splits along the arc in a glowing seam before shattering into rising shadow wisps.",
  tags: ["shadow", "slash", "void", "dark", "melee", "cut", "rift", "combat", "one-shot"],
  size: [196, 120],
  origin: [84, 96],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: { palette: SHADOW_CUT, seed: 23 },
};

const GUARD = { ...READY, weapon: "sword", fx: 10, fy: -20, sa: -0.7 };
const COIL = { ...GUARD, crouch: 5, lean: -5, fx: -10, fy: -30, sa: -2.6, bx: 10, by: -20, armsFront: true };
// Body stepped forward to x: 9 and hand at fx: 21 so arm reaches cleanly with zero warning!
const STRIKE = { ...GUARD, x: 9, crouch: 5, lean: 6, fx: 21, fy: -19, sa: 0.45, ffx: 14, fbx: -11, ghost: 1 };

export const act = {
  target: { x: 64 },
  poses: [
    [-0.42, GUARD],
    [-0.16, COIL],
    [0.05, STRIKE, "snap"],
    [0.48, { ...STRIKE, crouch: 3, lean: 4 }],
    [0.86, GUARD],
  ],
  hits: [{ t: 0.06, stop: 0.13, shake: 0.2, amp: 2.2, push: 3.0, straw: 18, skin: "shadow" }],
  dust: [{ t: 0.06, x: 14, n: 6, dir: 1 }],
};

const SWEEP = 0.11, HANG = 0.22, TEAR = 0.56;
const T1 = SWEEP, T2 = T1 + HANG, T3 = T2 + TEAR;

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed);
  const ps = new Particles({ rng: R, ground: () => 0, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const A = swing({ cx: 6, cy: -22, R: 46, sy: 0.72, k: 0.05, rot: -0.26, a0: -1.65, dir: 1, span: 2.65 });
  const W = 19;
  const seam = [];
  for (let i = 0; i <= 16; i++) {
    const u = (i / 16) * A.span;
    const [px, py] = onSwing(A, A.R - 1, u);
    const j = (i === 0 || i === 16) ? 0 : R.range(-2.2, 2.2);
    seam.push([px + j * 0.4, py + j]);
  }
  const wisps = [];
  let t = 0, flashed = false, ripped = false;

  return {
    update(dt) {
      t += dt;
      if (!flashed && t >= 0.04) {
        flashed = true;
        lights.add(28, -22, 66, C[4], 0.95, 0.36);
        lights.add(36, -20, 26, C[6], 0.85, 0.1);
        for (let i = 0; i < 28; i++) {
          const u = A.span * R.range(0.25, 1.0);
          const [px, py] = onSwing(A, A.R - R.range(0, 6), u);
          const sp = R.range(75, 200), a = R.range(-0.9, 0.7);
          ps.spawn(P.SPARK, px, py, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.18, 0.45));
        }
      }
      if (!ripped && t >= T2) {
        ripped = true;
        lights.add(30, -22, 52, C[5], 0.75, 0.32);
        for (let i = 0; i < seam.length; i++) {
          const [px, py] = seam[i];
          wisps.push({
            x: px, y: py,
            vx: R.range(-18, 22), vy: -R.range(16, 48),
            r: R.range(1.6, 3.4), life: R.range(0.32, 0.56), age: 0,
            seed: R.range(0, 100),
          });
          if (R.chance(0.75)) {
            ps.spawn(P.MOTE, px, py, R.range(-36, 48), -R.range(14, 54), R.range(0.28, 0.58), R.pick([C[6], C[5], C[3]]), R.range(0.7, 1.2));
          }
          if (R.chance(0.4)) {
            ps.spawn(P.STAR, px, py, R.range(-20, 24), -R.range(10, 42), R.range(0.32, 0.62), R.pick([WHITE, C[6]]), R.range(0.7, 1.5));
          }
        }
      }
      for (let i = wisps.length - 1; i >= 0; i--) {
        const w = wisps[i];
        w.age += dt;
        if (w.age >= w.life) { wisps.splice(i, 1); continue; }
        w.vx += Math.sin(w.age * 16 + w.seed) * 65 * dt;
        w.vx *= 1 - 2.2 * dt;
        w.x += w.vx * dt;
        w.y += w.vy * dt;
      }
      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      this.drawCrescent(p, -1);
      ps.draw(p, "back");
    },

    draw(p) {
      if (t >= D) return;
      this.drawCrescent(p, 1);

      // Punchy impact crossing flare at strike contact
      if (t >= 0.04 && t < 0.22) {
        const fk = 1 - (t - 0.04) / 0.18;
        const [ix, iy] = onSwing(A, A.R - 2, A.span * 0.72);
        flare(p, ix, iy, 19 * fk, fk, [C[3], C[5], C[6], WHITE]);
      }

      if (t >= 0.05 && t < T3 + 0.08) {
        const inK = ease.outExpo(clamp((t - 0.05) / 0.06));
        const outK = 1 - smooth(T2, T3 + 0.05, t);
        const k = inK * outK;
        if (k > 0.04) {
          for (let i = 1; i < seam.length; i++) {
            const [ax, ay] = seam[i - 1], [bx, by] = seam[i];
            const mid = 1 - Math.abs(i / (seam.length - 1) - 0.5) * 1.8;
            const w = Math.max(0.5, (3.2 * mid + 0.8) * k);
            p.beam(ax, ay, bx, by, w, (u, v) => (v < 0.36 ? C[0] : v < 0.72 ? C[5] : C[6]), k);
            p.line(ax, ay, bx, by, k > 0.45 ? WHITE : C[6], k);
          }
          if (t < T2 + 0.1) {
            const [tx, ty] = onSwing(A, A.R - 2, A.span * 0.78);
            sparkle(p, tx, ty, 11 * k, WHITE, C[5], 0.7 * k);
          }
        }
      }

      for (const w of wisps) {
        const k = 1 - w.age / w.life;
        const r = w.r * (0.4 + 0.6 * k);
        p.circle(w.x, w.y, r + 0.7, C[4], 0.75 * k);
        p.circle(w.x, w.y, r, C[0], 0.9 * k);
        p.glow(w.x, w.y, r * 3.0, C[5], 0.25 * k);
      }

      if (t < T2 + 0.16) {
        const tk = smooth(T2, T3, t);
        if (tk < 0.9) {
          unlight(p, -44, -68, 72, 20, (x, y) => p.get(x, y) === C[0], 0.08);
        }
      }

      ps.draw(p, "front");
      lights.draw(p);
    },

    drawCrescent(p, half) {
      const U = A.span * ease.outExpo(clamp(t / SWEEP));
      const tk = smooth(T2, T3, t);
      if (U < 0.04 || tk >= 1) return;
      const hot = t < 0.09 ? 1 - (t / 0.09) : 0;
      const rampC = half < 0 ? [C[0], C[0], C[1], C[2], C[3], C[4], C[5], C[6]] : C;
      smear(p, A, 0, U, W, (u, r, out) => {
        const v = u / U;
        const w = W * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.85)), 0.62);
        if (w < 0.45) return;
        const q = (A.R - r) / w;
        if (q < 0 || q > 1) return;
        const n = rand(Math.floor(u * 38), Math.floor(r), 13);
        if (tk > 0 && u / A.span < tk * 1.25 - n * 0.26) return;
        let ci;
        if (q < 0.09) ci = 7;
        else if (q < 0.19) ci = 6;
        else if (q < 0.30) ci = 5;
        else if (q < 0.44) ci = 4;
        else if (q < 0.60) ci = 2;
        else ci = 0;
        if (hot > 0.35 && q < 0.26) ci = 7;
        out.c = rampC[ci];
        out.a = Math.min(1, v / 0.2);
      }, half);
      glowAlong(p, A, A.R - 2, Math.max(0, tk * 1.2 * A.span - 0.2), U, 14, C[5], (u) => 0.34 * (u / U) * (1 - tk * 0.7), half, 0.3);
    },
  };
}
