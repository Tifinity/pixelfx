import { smooth, hex } from "../../core/index.js";
import { offset } from "../_therion.js";

// Light and shadow follow the bent rear leg and the line of the shoulders.
// The pads stay on the floor while each of these groups breathes separately.
export const fur = ["#211d28", "#393341", "#574f52", "#766c62", "#9e9683", "#c0bba3", "#e3dfc8", "#fff9e9"];
const violet = hex("#aa568b"), pink = hex("#eb90bd"), eye = hex("#abca7c");

function tail(p, C, f, high) {
  const swing = 3.6 * Math.sin(f * 0.11) + 4 * high;
  const lift = 2 * Math.sin(f * 0.091 + 0.61);
  // Two cubic segments keep a round arch and a heavier, lazy tip.
  const points = [
    [[-22, -32], [-39, -51], [-19, -59 + lift], [-3, -54 + lift]],
    [[-3, -54 + lift], [7, -52 + lift], [11, -42 + swing], [23, -43 + swing]],
  ];
  const samples = [];
  for (const [j, [a, b, c, d]] of points.entries()) for (let i = 0; i < 45; i++) {
    const u = i / 44, v = 1 - u;
    const pos = k => v ** 3 * a[k] + 3 * u * v * (v * b[k] + u * c[k]) + u ** 3 * d[k];
    samples.push([pos(0), pos(1), 2.12 + j * u * 0.81, j + u]);
  }
  for (const [x, y, r] of samples) p.circle(x, y, r + 0.72, C[1]);
  for (const [i, [x, y, r, u]] of samples.entries()) {
    const band = u > 1.8 || (i % 7 < 3 && u < 1.63);
    p.circle(x, y, r, C[band ? 1 : 4]);
    p.circle(x + 0.4, y - 0.72, r - 0.72, C[band ? 2 : u < 1.42 ? 5 : 6]);
    if (i % 6 < 3) p.px(x - 0.5, y - 1.16, C[band ? 4 : 7]);
  }
  const [x, y] = samples[68], tip = x - 4 + 1.6 * Math.sin(f * 0.13);
  p.line(x, y, tip, y + 7, C[1]);
  p.line(tip, y + 6, tip + 4, y + 9, violet);
  p.line(tip + 1, y + 8, tip + 3, y + 10, pink);
}

function rosette(p, C, x, y, n) {
  const c = C[n === 1 ? 2 : 3];
  p.px(x - 1, y, c);
  p.px(x, y + 1, c);
  if (n !== 2) p.px(x + 1, y, C[2]);
  if (n === 1) p.px(x, y - 1, c);
}
function paw(p, C, x, y, dark) {
  const q = offset(p, x, y);
  q.poly([[-3, -4], [2, -4], [5, -2], [5, 0], [-4, 0]], C[1]);
  q.rect(-3, -3, 7, 3, C[dark ? 4 : 6]);
  q.line(-1, -3, 2, -3, C[dark ? 5 : 7]);
  for (const dx of [-1, 1, 3]) {
    q.px(dx, -1, C[2]);
    q.px(dx + 1, -1, C[7]);
  }
}

function muzzle(p, C, f) {
  p.poly([[-7, -4], [-5, -8], [-2, -5], [3, -5], [7, -8], [7, -2], [8, 1], [7, 4], [10, 5], [9, 7], [5, 8], [0, 6], [-5, 4]], C[0]);
  p.poly([[-6, -3], [-5, -6], [-2, -4], [4, -4], [6, -6], [6, -2], [8, 0], [6, 3], [9, 5], [7, 7], [0, 5], [-5, 3]], C[6]);
  p.tri(-5, -6, -2, -4, -4, -2, C[2]);
  p.tri(6, -6, 4, -4, 6, -2, C[3]);
  p.poly([[-5, -1], [1, 2], [5, 5], [1, 6], [-6, 3]], C[4]);
  p.poly([[1, -3], [4, -3], [6, 1], [5, 2], [3, 0]], C[7]);
  p.line(-2, -3, 0, -2, C[3]);
  p.line(1, -2, 2, -1, C[2]);
  p.line(4, -2, 5, -1, C[3]);
  p.line(-1, 0, 3, 2, C[1]);
  p.line(2, 2, 4, 2, C[0]);
  if (f < 65 || f >= 68) p.px(3, 2, eye);
  p.line(6, 1, 6, 2, C[0]);
  p.line(2, 3, 4, 4, C[7]);
  p.line(3, 5, 8, 5, C[7]);
  p.line(6, 4, 8, 4, C[1]);
  p.px(7, 5, C[0]);
  p.line(5, 6, 7, 6, C[2]);
  p.line(2, 4, -3, 5, C[6]);
  p.line(4, 5, 1, 7, C[5]);
  p.px(0, 2, C[2]);
}

export function snowcat(p, C, f) {
  const wind = smooth(13, 24, f) * (1 - smooth(27, 34, f));
  const breath = Math.sin(f * 0.15), up = Math.round(1.4 * breath + 1.7 * wind);
  const haunch = offset(p, 0, -up), chest = offset(p, -wind, -Math.round(breath * 0.81));
  tail(haunch, C, f, wind);

  // Far foreleg, folded hind leg, and the paws visible beneath the belly.
  p.poly([[-19, -24], [-10, -20], [-5, -11], [-14, -3], [-10, -1], [-18, -1], [-18, -5], [-13, -11]], C[2]);
  p.line(-8, -11, -15, -4, C[3]);
  paw(p, C, -14, 0, true);
  p.poly([[2, -17], [12, -16], [10, -6], [5, -1], [-1, -1], [0, -5]], C[2]);
  p.poly([[5, -14], [10, -11], [8, -6], [3, -2], [1, -3]], C[4]);
  paw(p, C, 5, 0, true);
  p.poly([[-22, -21], [-29, -13], [-28, -5], [-25, -1], [-30, -1], [-32, -14], [-27, -26]], C[1]);
  p.poly([[-23, -19], [-27, -11], [-26, -5], [-23, -2], [-29, -2], [-30, -12]], C[4]);
  p.line(-29, -11, -28, -5, C[5]);
  paw(p, C, -26, 0, true);

  // Belly in shadow, ivory saddle, and the spotted back thigh.
  const h = haunch;
  h.poly([[-28, -22], [-28, -31], [-23, -37], [-13, -38], [-7, -35], [-3, -29], [0, -26], [10, -24], [16, -18], [13, -9], [6, -7], [-4, -9], [-13, -11], [-20, -19]], C[2]);
  h.poly([[-27, -25], [-26, -32], [-21, -36], [-14, -37], [-8, -34], [-3, -27], [6, -24], [11, -20], [10, -9], [1, -10], [-9, -14]], C[5]);
  h.poly([[-24, -31], [-20, -36], [-14, -37], [-8, -33], [-3, -26], [3, -25], [5, -21], [-7, -23], [-12, -27]], C[6]);
  h.poly([[-15, -25], [-8, -18], [2, -15], [8, -9], [-4, -10], [-11, -13], [-17, -19]], C[3]);
  h.poly([[-15, -24], [-9, -21], [-4, -17], [5, -15], [0, -11], [-8, -14]], C[4]);
  h.poly([[-25, -32], [-31, -22], [-31, -13], [-27, -9], [-22, -10], [-14, -23], [-13, -30]], C[3]);
  h.poly([[-25, -32], [-20, -34], [-15, -28], [-20, -17], [-24, -14], [-29, -19]], C[5]);
  h.poly([[-25, -32], [-21, -33], [-17, -29], [-22, -21], [-27, -24]], C[6]);
  h.line(-25, -33, -20, -35, C[7]);
  h.line(-21, -17, -17, -24, C[4]);
  for (const [i, pt] of [[-26,-24],[-22,-29],[-17,-33],[-11,-32],[-23,-21],[-26,-17],
      [-28,-14],[-19,-25],[-14,-27],[-10,-22],[-8,-26],[-5,-21],[-2,-24],[-6,-17]].entries())
    rosette(h, C, ...pt, i % 3);

  const q = chest;
  q.poly([[-1, -22], [4, -27], [10, -26], [14, -22], [22, -16], [28, -10], [25, -7], [13, -7], [6, -11], [-1, -13]], C[4]);
  q.poly([[0, -23], [5, -26], [11, -24], [15, -20], [21, -17], [25, -12], [10, -10], [3, -15]], C[6]);
  q.poly([[6, -23], [12, -21], [17, -16], [16, -14], [11, -17]], C[7]);
  for (const [i, pt] of [[2,-22],[6,-24],[6,-18],[11,-21],[14,-18],[10,-15],[19,-15]].entries())
    rosette(q, C, ...pt, (i + 1) % 3);
  p.poly([[10, -11], [16, -13], [22, -8], [31, -4], [33, -1], [24, -2], [14, -5]], C[3]);
  p.poly([[12, -10], [16, -11], [25, -6], [33, -4], [30, -2], [22, -4]], C[6]);
  p.line(21, -7, 32, -4, C[7]);
  paw(p, C, 32, 0, false);
  muzzle(offset(q, 20 + wind * 3, -9 - wind * 3), C, f);
}
