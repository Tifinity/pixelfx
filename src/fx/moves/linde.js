import { READY, fit, Rng, smooth, lerp } from "../../core/index.js";
import { frame, track, hit, glint, gold, ribbon } from "../_chapter.js";
import { episode, offset } from "../_therion.js";
import { dust } from "../_plumes.js";
import { streak, impact } from "./_blade.js";
import { snowcat, fur } from "./_snowcat.js";

export const meta = {
  ...episode(3663, null, null, "猎人", "林德", "魔物", "召唤", "雪豹", "beast", "summon", "one-shot"),
  name: "林德",
  desc: "灰白烟尘中现出伏地的雪豹，尾尖轻摆。金弧从爪前展开，赤白光束骤然迸射。余光和受击火花先散，林德随后隐回烟尘中。",
  size: [366, 164], origin: [38, 116], duration: 141 / 30, loop: false, bg: "ground", actor: 2,
  options: {
    palette: ["#75102c", "#cc1a2c", "#ff393b", "#ff7a72", "#ffbbab", "#fff0ea", "#ffffff"],
    coat: fur, dust: ["#716369", "#d4ccc0", "#fffbf2"], seed: 184,
  },
};

const X = 215, G = fit(gold, 7);
const crouch = { ...READY, lean: 3, crouch: 6, fx: 7, fy: -17, bx: -4, by: -20, ffx: 9, fbx: -9 };
const command = { ...crouch, lean: 5, crouch: 3, fx: 17, fy: -30, bx: 4, by: -27 };
export const act = {
  target: { x: X }, follow: 0,
  poses: track([[-6, READY], [0, crouch], [12, crouch], [16, command], [33, command], [41, READY]]),
  hits: [hit(49, 2.4, 2.1)],
};

function sweep(p, C, x, f, seed) {
  const R = new Rng(seed), a = f - 19;
  if (a >= 0 && a < 12) {
    const open = smooth(-1, 4, a), k = 1 - smooth(6, 12, a);
    for (let j = 0; j < 31; j++) {
      const t = lerp(-1.37, 1.37, j / 30), dx = Math.cos(t), dy = Math.sin(t);
      const r = R.range(13, 32) * open, w = R.range(0.7, 2.3);
      const d = 18 + 14 * open, px = 76 + dx * d, py = -27 + dy * d;
      streak(p, G, px, py, dx, dy, 0, r, w, k * 0.91);
      p.glow(px + dx * r * 0.6, py + dy * r * 0.6, 10, G[3], k * 0.5);
    }
    ribbon(p, G, 76, -27, 16 + open * 15, 18 + open * 19, -1.37, 1.37, 2.1, k);
  }
  const age = f - 31;
  if (age < 0 || age > 18) return;
  const k = smooth(-1, 2, age) * (1 - smooth(5, 11, age));
  const R2 = new Rng(seed + 1);
  if (k > 0) {
    const d = (x - 88) * smooth(-1, 2, age), end = 89 + d;
    p.glowLine(95, -24, end, -24, 44, C[2], k);
    for (let i = 0; i < 55; i++) {
      const y0 = -25 + R2.range(-33, 34), v = R2.range(0.23, 1.12);
      const x0 = 69 + R2.range(0, 40), y1 = -23 + R2.range(-14, 14);
      const length = Math.hypot(end - x0, y1 - y0) || 1;
      streak(p, C, x0, y0, (end - x0) / length, (y1 - y0) / length, 0, length * v, R2.range(0.85, 3.2), k * 0.7);
    }
    for (let j = 0; j < 3; j++) {
      const y = -26 + (j - 1) * 8;
      p.glowLine(90, y, end + 15, y, 9, C[4], k * 0.87);
      streak(p, C, 50, y, 1, 0, 32, d + 72, 3.46, k);
    }
    glint(p, C, end, -23, 24, k, 1.87);
  }
  const flecks = new Rng(seed + 36);
  for (let i = 0; i < 98; i++) {
    const u = (age - flecks.range(3, 9)) / flecks.range(4, 9);
    const tx = flecks.range(72, x + 16), ty = flecks.range(-55, -6), size = flecks.range(1, 2.57);
    if (u <= 0 || u >= 1) continue;
    const px = tx + 32 * u, py = ty + (ty + 25) * u * 0.29, light = Math.sin(Math.PI * u);
    p.disc(px, py, size, C[i % 2 ? 2 : 6], light);
    p.glow(px, py, 8, C[2], light * 0.72);
  }
}

function haze(p, f, o, back) {
  const S = fit(o.dust, 3);
  dust(p, S, 89, f, o.seed + Number(back), 41, 34, back ? 24 : 17, 1.33);
  dust(p, S, 60, f - 4, o.seed + 18 + Number(back), 62, 36, back ? 18 : 11, 0.58);
  dust(p, S, 60, f - 108, o.seed + 33 + Number(back), 58, 32, back ? 31 : 26, 1.16);
}
export function drawBack(p, t, o) {
  const f = frame(t);
  haze(p, f, o, true);
  const flash = smooth(1, 6, f) * (1 - smooth(13, 26, f));
  if (flash > 0) p.glow(92, -9, 31, G[5], flash * 0.65);
}
export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), x = o.targetX ?? X;
  if (f < 121) {
    const q = offset(p, 57 + 4 * smooth(-1, 5, f));
    q.fade *= smooth(-1, 2, f) * (1 - smooth(111, 120, f));
    snowcat(q, fit(o.coat, 8), f);
  }
  haze(p, f, o, false);
  sweep(p, C, x, f, o.seed);
  impact(p, G, x, -26, f - 49, o.seed + 5);
}
