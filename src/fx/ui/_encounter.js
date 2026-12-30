import { smooth } from "../../core/index.js";

export const silver = ["#0d1220", "#1d3040", "#405766", "#728d9c", "#a4c8d8", "#def6ff", "#ffffff"];
export const fade = (f, end) => smooth(-1, 4, f) * (1 - smooth(end - 6, end, f));

// Mirroring an overlay mirrors its placement, never its captions.
export function readable(p) {
  return p.fx < 0 ? Object.assign(Object.create(Object.getPrototypeOf(p)), p, { fx: 1 }) : p;
}
export function strip(p, C, x, y, w, h, k, bright = false) {
  if (k < 0.01 || w < h) return;
  for (let i = 0; i < h; i++) {
    const a = Math.abs(i - h / 2), left = Math.ceil(a * 0.85);
    for (let j = left; j < w; j++) {
      const line = j === left || i === 0 || i === h - 1;
      const color = line ? C[4] : bright ? C[3] : C[1];
      p.blend(x + j, y + i, color, k * (line ? 0.52 : 0.89) * (1 - (j / w) ** 2));
    }
  }
}

export function diamond(p, C, x, y, s, k) {
  const shape = [[x - s, y], [x, y - s], [x + s, y], [x, y + s], [x - s, y]];
  p.poly(shape, C[0], k * 0.8);
  p.polyline(shape, C[4], k * 0.8);
  p.line(x - s, y, x, y + s, C[3], k);
  p.line(x, y - s, x + s, y, C[5], k * 0.65);
}

export function hatchet(p, C, x, y, k) {
  p.line(x - 4, y + 5, x + 4, y - 5, C[4], k);
  p.line(x - 3, y + 5, x + 4, y - 4, C[3], k);
  p.poly([[x - 4, y - 5], [x + 4, y - 3], [x + 5, y + 3], [x + 3, y + 1], [x - 2, y - 2]], C[5], k);
  p.line(x - 4, y - 5, x + 2, y - 4, C[6], k);
}
