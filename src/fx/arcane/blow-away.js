import { fit, smooth, clamp, TAU } from "../../core/index.js";
import { journey } from "../_alfyn.js";
import { frame, hit, ribbon } from "../_chapter.js";
import { invoke } from "../_therion.js";

export const meta = {
  ...journey(null, null, 17711, "天狗鹫", "刮飞", "吹飞", "龙卷风", "风属性", "wind", "tornado", "one-shot"),
  name: "刮飞",
  desc: "黄白风丝织成上宽下窄的漏斗，贴地横穿战场。风眼卷过目标时抬升，拖在身后的几圈大弧线依次脱开。",
  size: [413, 233], origin: [85, 190], duration: 41 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#344732", "#66784b", "#989f61", "#c4d788", "#e7f6b6", "#fffcda", "#fffff2"], seed: 711 },
};
export const act = { target: { x: 148 }, poses: invoke(3, 13), hits: [hit(16, 0.86, 4.6)], follow: 0 };

function twist(p, C, x, f, j, back, k) {
  const spin = j * 1.64 + f * (0.36 + j * 0.027), n = 731;
  const lift = 57 * smooth(19, 39, f);
  for (let i = 0; i < n; i++) {
    const u = i / n, a = spin + u * (14.8 + 2.11 * Math.sin(j * 7)) + 0.76 * Math.sin(6 * u + j);
    const dx = Math.cos(a), dy = Math.sin(a);
    if ((dy < 0) !== back) continue;
    const radius = 20 + u * 48 + 9 * Math.sin(4 * u + j * 1.72);
    const px = x + radius * dx + 29 * u + 9 * Math.sin(7.5 * u + f * 0.3);
    const py = -143 * u + dy * radius * 0.24 - lift * (1 - u * 0.57);
    const edge = smooth(-0.01, 0.1, u) * (1 - smooth(0.83, 1, u));
    const alpha = k * edge * (0.63 + 0.26 * Math.sin(2.36 * a + j * 4.68));
    const width = 1.2 + (6 + u * 3) * (1 - Math.sin(a * 1.24)) * 0.5;
    for (let h = 0; h < width; h++) {
      const bright = !h || h > width - 1;
      p.blend(px + h * dx * 0.6, py + h, C[bright ? 6 : 4], (bright ? 0.94 : 0.37) * alpha);
    }
    p.blend(px - 2.4 * dx, py - 2.5, C[5], alpha * 0.77);
    if (i % 15 === 0) p.glow(px, py, width + 3, C[4], alpha * 0.29);
  }
}

function layer(p, t, o, back) {
  const f = frame(t), C = fit(o.palette, 7);
  const k = smooth(-1, 6, f) * (1 - smooth(18, 39, f));
  if (k <= 0) return;
  const x = 13 + 196 * clamp(f / 31), phase = (o.seed % 7) * 0.3;
  for (let j = 0; j < 4; j++) twist(p, C, x, f, j + phase, back, k);
  if (back) {
    p.glowLine(x - 10, -24, x + 19, -113, 46, C[4], k * 0.63);
    return;
  }
  for (let j = 0; j < 3; j++) {
    const u = clamp((f - 5 - j * 3) / 22), alpha = Math.sin(Math.PI * u);
    const r = 54 + 14 * j, a = u * TAU + 1.13 * j;
    for (let b = 0; b < 3; b++) {
      ribbon(p, C, x - 52, -35 - 8 * u, r - b * 3, 37, a, a + 3.64, b ? 0.45 : 1.1, alpha * k * 0.84, -0.45);
    }
  }
}
export function drawBack(p, t, o) { layer(p, t, o, true); }
export function draw(p, t, o) { layer(p, t, o, false); }
