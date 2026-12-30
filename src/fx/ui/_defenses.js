import { fit, hex, mix } from "../../core/index.js";
import { frost } from "../_chapter.js";
import { offset } from "../_therion.js";

const blue = fit(frost, 7);
const ink = hex("#0b0a18"), silver = hex("#e1dfdc"), grey = hex("#433943"), line = hex("#89776f");
const dim = hex("#301810"), danger = hex("#d32b32");
const weapons = {
  staff: [".....##", "....#.#", "....##.", "...#...", "..#....", ".#.....", "#......"],
  knife: ["#......", ".#..#..", "..###..", ".###...", "...##..", ".....#.", "......#"],
  fire:  ["...#...", "..##.#.", "#.####.", ".####.#", "#######", ".#####.", "..###.."],
  axe:   ["....#..", "...###.", "..#.###", "...####", "..#..#.", ".#.....", "#......"],
  wind:  [".###...", "#...#..", "...##.#", "..####.", ".##....", "...#..#", "....##."],
};
const type = { staff: silver, knife: silver, fire: hex("#ff5745"), axe: silver, wind: hex("#9cd241") };

// Coordinates denote the centre of the attribute strip. Keep letters and
// shield numbers upright when the whole demonstration is facing left.
export function slots(p, x, y, items, locks, k, flash = 0) {
  const q = offset(p, x, y, p.fx < 0);
  for (let i = 0; i < items.length; i++) {
    const dx = (i - 2) * 13, item = items[i], red = locks?.[i] ?? 0;
    q.rect(dx - 6, -6, 13, 13, ink, k);
    q.rect(dx - 5, -5, 11, 11, red ? mix(line, danger, red) : line, k);
    q.rect(dx - 4, -4, 9, 9, red ? mix(ink, dim, red) : ink, k);
    if (item && weapons[item]) q.sprite(weapons[item], { "#": type[item] }, dx - 3, -3, { a: k });
    else q.text("?", dx, -3, silver, { font: "big", align: "center", a: k * 0.8 });
    if (red > 0) {
      for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++)
        q.blend(dx + a, b, danger, red * k * 0.57);
      if (flash > 0) q.glow(dx, 1, 10, danger, flash * red * k * 0.6);
    }
  }
  // Tiny two-character header.
  q.sprite([
    "###.###...#...#..", "..#...#...#####..", "###.###...#......",
    "#...#....######..", "###.###..#....#..", "..#...#..######..",
    "#.#.#.#..........", ".##..##..#.#.#.#.",
  ], { "#": silver }, -32, -16, { a: k });
}

export function shield(p, x, y, n, k, scale = 1, dark = 0, shine = 0) {
  if (k < 0.01 || scale <= 0) return;
  const q = offset(p, x, y, p.fx < 0);
  const shape = [[0,-11],[-5,-8],[-10,-7],[-8,2],[-5,7],[0,12],[5,7],[8,2],[10,-7],[5,-8],[0,-11]];
  const path = shape.map(([dx, dy]) => [dx * scale, dy * scale]);
  q.poly(path, mix(blue[0], ink, dark), k);
  q.polyline(path, blue[2], k);
  if (scale >= 1.5) q.polyline(path.map(([dx, dy]) => [dx * 0.96, dy * 0.96]), blue[4], k * 0.75);
  q.line(-9 * scale, -7 * scale, -1, -10 * scale, blue[5], k);
  if (shine > 0) q.glow(0, -1, 23 * scale, blue[2], k * shine * 0.7);
  if (n > 0) {
    const s = Math.max(1, Math.round(scale));
    q.text(String(n), 0, -4 * s, blue[5], { font: "big", scale: s, align: "center", a: k, shadow: grey });
  }
}
