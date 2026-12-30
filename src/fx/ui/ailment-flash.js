import { fit, smooth, star } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame, glint, frost } from "../_chapter.js";
import { readable } from "./_encounter.js";
import { offset } from "../_therion.js";

export const meta = {
  ...alfyn(225, "异常状态", "中毒", "昏迷", "剩余回合", "图标", "status", "one-shot"),
  name: "异常状态 · 图标点亮",
  desc: "蓝色星光旋开成一枚小圆印，收拢后留下异常状态与剩余回合。stun 开启时切换为昏迷标记。",
  size: [94, 76], origin: [47, 38], duration: 34 / 30, loop: false, bg: "dark",
  options: { palette: frost, seed: 19, stun: false },
};

export const variants = [
  { label: "中毒" },
  { label: "昏迷", sourceFrames: { alfyn: 3227 }, options: { stun: true } },
];

export function draw(painter, t, o) {
  const p = readable(painter), f = frame(t), C = fit(o.palette, 7);
  if (o.mark === "aim") {
    icon(offset(p, -16), f, C, "aim");
    icon(offset(p, 16), f, C, "crit");
  } else icon(p, f, C, o.mark ?? (o.stun ? "stun" : "poison"));
}

function icon(p, f, C, mark) {
  const a = smooth(-1, 4, f), k = a * (1 - smooth(5, 10, f)), r = a * 14;
  const b = smooth(4, 9, f) * (1 - smooth(28, 34, f));
  if (mark === "stun") {
    for (const x of [-8, 0]) p.poly(star(x, x * 0.38, 7, 3, 5, -1.57), C[5], b);
  } else if (mark === "poison") {
    for (const [x, y, size] of [[-9, -4, 5], [-4, 4, 3.5], [2, -2, 2.4]]) {
      p.disc(x, y, size, C[4], b);
      p.disc(x - 1, y - 1, size * 0.4, C[6], b);
    }
  } else if (mark === "bat" || mark === "armor") {
    const symbol = mark === "bat" ?
      ["..###...", ".#####..", ".#.###..", ".#####..", "..####..", "..###.#.", "...#...#"] :
      ["##...##", "#######", "#######", ".#####.", ".#####.", ".#####.", "..###.."];
    p.sprite(symbol, { "#": C[5] }, -7, -6, { scale: 2, a: b });
    p.poly([[-14,-3],[-11,-3],[-11,1],[-8,1],[-13,6],[-17,1],[-14,1]], C[4], b);
  } else {
    p.poly([[-15,3],[-15,-1],[-18,-1],[-13,-6],[-9,-1],[-12,-1],[-12,3]], C[4], b);
    if (mark === "aim") {
      p.ring(-2, -1, 5, 1.3, C[4], b);
      p.line(-9, -1, 5, -1, C[5], b);
      p.line(-2, -8, -2, 6, C[5], b);
    } else if (mark === "crit") {
      p.poly(star(-3, -1, 8, 4, 8, -1.57), C[4], b);
      p.line(-6, -5, 1, 3, C[6], b);
    } else {
      p.arc(-1, -1, 6, 2.9, 0.6, 5.4, C[4], b);
      p.line(1, -6, 4, 3, C[5], b);
    }
  }
  const count = mark === "stun" ? 2 : ["aim", "crit", "evasion"].includes(mark) ? 4 : 3;
  p.text(String(count), 7, 0, C[6], { font: "big", scale: mark === "aim" || mark === "crit" ? 1 : 2, a: b });
  if (k <= 0) return;
  p.disc(-3, -1, r, C[2], 0.54 * k);
  p.ring(-3, -1, r, 1, C[4], k * 0.78);
  p.poly(star(-3, -1, 1.17 * r, r * 0.2, 4, 0.103 * f), C[6], k);
  p.glow(-3, -1, 23, C[3], 0.58 * k);
  glint(p, C, -3, -1, 19, k);
}
