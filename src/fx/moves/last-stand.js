import { READY, Rng, TAU, fit, hex, clamp, smooth, lerp, mix } from "../../core/index.js";
import { chapter, frame, track, hit, glint, echo, ribbon, gold } from "../_chapter.js";
import { impact } from "./_blade.js";
import { dust, embers } from "../_plumes.js";

export const meta = {
  ...chapter(363, "axe", "overhead", "aoe", "earth", "药师", "巨斧", "死里求生斩", "群攻", "one-shot"),
  name: "死里求生斩",
  desc: "绿焰收成赤红穹顶。巨斧拖出多股白金弧光砸向敌阵，裂地、飞石和两处受击金芒随之出现。",
  size: [372, 236], origin: [94, 172], duration: 60 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 42, shell: ["#701128", "#c52419", "#ff5631", "#ff8763", "#ffd69d", "#fff4ce", "#ffffff"], stone: ["#251b24", "#493032", "#795344", "#b88155", "#efbb7b"] },
};

const A = 102, B = 169, LAND = 21;
const rest = { ...READY, weapon: "axe", two: true, fx: 8, fy: -23, sa: -0.8, lean: 1, wl: 0.92 };
const low = { ...rest, crouch: 8, fx: 6, fy: -14, sa: 0.32, ffx: 9, fbx: -9, lean: 5 };
const up = { ...rest, fx: -7, fy: -34, sa: -2.81, lean: -3, ffx: 9, fbx: -9, crouch: 2 };
const drive = { ...rest, fx: 17, fy: -21, lean: 6, ffx: 10, fbx: -9, crouch: 5, toeB: true, sa: 0.13 };
const strike = { ...drive, fx: 13, fy: -13, sa: 0.49, crouch: 9, lean: 7, x: 2 };
export const act = {
  targets: [{ x: A }, { x: B }],
  poses: track([[-7, rest], [1, low], [5, low], [12, up], [14, up], [15, { ...up, fx: 4, fy: -37, sa: -1.74 }, "snap"],
    [17, { ...drive, fy: -30, sa: -0.49 }, "snap"], [19, drive, "snap"], [LAND, strike, "snap"],
    [30, strike], [38, { ...low, fx: 11, fy: -16 }], [48, rest]]),
  hits: [{ ...hit(LAND, 3.8, 2.7), shake: 0.32 }],
};

const lime = hex("#d9fd74");
export function charge(p, f, C, seed) {
  if (f > 19) return;
  const R = new Rng(seed);
  const out = 1 - smooth(4, 15, f), t = smooth(0, 4.3, f);
  const col = mix(lime, C[2], t);
  p.glow(0, -20, 65, col, 0.59 * out);
  p.glow(0, -8, 23, C[3], out * t * 0.94);
  // The first few frames are fine green veins. Their outer tips meet and
  // turn into a hot shell, leaving three brighter segments along the rim.
  for (let i = 0; i < 26; i++) {
    const a = R.range(-3.14, -0.1), dx = Math.cos(a), dy = Math.sin(a);
    const d = R.range(19, 40) * (0.7 + 0.3 * t);
    let x = dx * 7, y = -13 + 7 * dy;
    for (let j = 1; j <= 9; j++) {
      const u = j / 9, v = 3.5 * (1 - t * 0.8) * Math.sin(3 * j + 2 * i + f * 1.93);
      const px = dx * (7 + d * u) + dy * v, py = -9 + dy * (7 + d * u) - dx * v;
      p.line(x, y, px, py, j % 3 === 0 ? C[5] : col, out * (0.87 - u * 0.5));
      if (j === 7) p.glow(px, py, 7, col, 0.48 * out);
      x = px; y = py;
    }
  }
  const k = smooth(1, 4, f) * (1 - smooth(9, 16, f)), r = 26 + 9 * smooth(1, 14, f);
  if (k > 0) {
    for (let i = 0; i < 43; i++) {
      const a = lerp(-3.4, 0.28, i / 42);
      p.glow(Math.cos(a) * r, -13 + Math.sin(a) * r, 10, C[1], 0.45 * k);
    }
    for (const [a, b] of [[-3.48, -2.56], [-2.58, -0.99], [-1.03, 0.32]])
      ribbon(p, C, 0, -13, r, r, a, b, 2.7 * k, k);
    glint(p, C, -6, -13 - r, 7, k, 1.2);
  }
  for (let i = 0; i < 16; i++) {
    const a = R.range(-3.08, -0.09), d = R.range(19, 46) + f * 0.48;
    const x = Math.cos(a) * d, y = -9 + Math.sin(a) * d;
    const v = smooth(4, 7, f) * (1 - smooth(9, 18, f));
    p.line(x, y, x * 0.88, y * 0.88, C[4], v);
    p.glow(x, y, 6, C[1], v * 0.9);
  }
}

// Independent strands have different lengths and widths. The gaps through
// the arch let the two targets read even at the peak of the swing.
const strands = [[-24, 0.8], [-19, 1.3], [-16, 2.7], [-10, 0.8], [-6, 4.6],
  [2, 2.2], [8, 4.1], [15, 0.9], [18, 1.4], [24, 0.65]];
export function overhead(p, C, f) {
  if (f < 15.5 || f >= 23.5) return;
  // The arch opens in one frame. Its trailing half stays up until the axe
  // is almost down, and the leading half is still visible on impact.
  const a0 = -2.82 + 0.35 * smooth(15, 18, f) + smooth(18.5, 21.8, f) + 1.5 * smooth(22, 23.5, f);
  const a1 = lerp(-0.42, 0.062, 1 - (1 - clamp((f - 16) / 5)) ** 1.85);
  const k = smooth(15.5, 16, f) * (1 - smooth(21.4, 23.4, f));
  for (const [i, [offset, w]] of strands.entries()) {
    const da = Math.sin(i * 11) * 0.058;
    ribbon(p, C, 50, 1, 114 + offset, 126 + offset, a0 + da, a1 + da * 0.8, w * (0.82 + 0.26 * k), k);
  }
  p.glow(50 + Math.cos(a1) * 114, 1 + Math.sin(a1) * 126, 46, C[3], k * 0.87);
}

export function fault(p, C, stone, f, seed) {
  if (f < 0 || f >= 34) return;
  const R = new Rng(seed);
  const glow = 1 - smooth(4, 18, f), k = 1 - smooth(12, 33, f);
  for (let i = 0; i < 14; i++) {
    const a = (i + R.next()) * TAU / 14, d = R.range(47, 97);
    let x = 145, y = 0;
    for (let j = 1; j < 8; j++) {
      const px = 145 + Math.cos(a) * d * j / 7 + R.range(-6, 6);
      const py = Math.sin(a) * j * 1.6 + R.range(-2, 2);
      if (j <= 1.9 + f * 2) {
        p.line(x, y + 1, px, py + 1, stone[0], k);
        p.line(x, y, px, py, j > 4 ? C[2] : C[5], glow);
        p.glow(px, py, 9, C[1], glow * 0.48);
      }
      x = px; y = py;
    }
  }
}

function stones(p, S, f, seed, back) {
  const R = new Rng(seed + 7);
  for (let i = 0; i < 52; i++) {
    const ox = R.range(89, 182), vx = R.range(-3.1, 3.1);
    const life = R.range(15, 30), v = R.range(24, 124), r = R.range(1.3, i % 5 ? 5.8 : 14.5);
    const time = f - R.range(0, 4.5), phase = R.range(0, TAU), spin = R.range(-0.56, 0.56);
    if (time < 0 || time >= life + 5 || (i % 3 !== 0) !== back) continue;
    const u = time / life, b = (time - life) / 5;
    const h = u <= 1 ? 4 * u * (1 - u) * v : b * (1 - b) * v * 0.32;
    const x = ox + vx * time * (1 - 0.18 * u), y = -r * 0.48 - h;
    // Late stones still have to settle before the final transparent frame.
    const k = (1 - smooth(0.72, 1.25, u)) * (1 - smooth(0, 0.88, b));
    const a = phase + spin * time;
    const pts = [];
    for (let j = 0; j < 6; j++) {
      const th = a + TAU * j / 6, radius = r * (0.85 + 0.22 * Math.sin(phase + j * 11));
      pts.push([x + Math.cos(th) * radius, y + Math.sin(th) * radius]);
    }
    p.poly(pts, S[1], k);
    p.poly([pts[0], pts[1], pts[2], [x, y]], S[2], k);
    p.poly([pts[2], pts[3], pts[4], [x, y]], S[0], k);
    p.line(...pts[0], ...pts[1], S[f < 10 ? 4 : 3], k);
    if (f < 12) p.glow(x, y, 4 + r, S[4], 0.3 * k);
  }
}

export function drawBack(p, t, o) {
  const f = frame(t) - LAND, S = fit(o.stone, 5), C = fit(o.palette, 7);
  if (f < 0) return;
  fault(p, C, S, f, o.seed);
  dust(p, [S[1], S[3], S[4]], 137, f, o.seed, 118, 39, 60, 2.9);
  stones(p, S, f, o.seed, true);
}

export function draw(p, t, o) {
  const f = frame(t), g = f - LAND, C = fit(o.palette, 7), S = fit(o.stone, 5);
  charge(p, f, fit(o.shell, 7), o.seed);
  overhead(p, C, f);
  if (g < 0) return;
  const light = 1 - smooth(3, 14, g);
  p.glowLine(A, -17, B, -17, 76, C[2], 1.23 * light);
  p.glow(142, -2, 58, C[4], 0.85 * light);
  embers(p, C, 138, -21, g, o.seed, 102, 118, 24);
  dust(p, [S[1], S[3], S[4]], 130, g, o.seed + 12, 102, 31, 34, 1.9);
  stones(p, S, g, o.seed, false);
  for (const [i, x] of [A, B].entries()) {
    impact(p, C, x, -25, g - 4.5, o.seed + 18 * i);
    echo(p, C, x, -27, g - 13, 48, 2.3 * i);
  }
}
