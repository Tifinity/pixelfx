import { episode, trios } from "../_therion.js";
import { frame } from "../_chapter.js";
import { shafts, arrows, volley } from "./_archery.js";

export const meta = {
  ...episode(1725, null, null, "hunter", "bow", "multi-hit", "猎人", "乱射", "八箭", "五月雨箭", "one-shot"),
  name: "五月雨箭",
  desc: "连换三个靶位，高低八次放箭，上一箭的碎金还没散，下一箭已经离弦。按这次施放保留第四、第七箭落空。",
  size: [352, 160], origin: [36, 116], duration: 99 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: shafts, seed: 137 },
};
// P13 1725, 1736, 1746, 1758, 1767, 1778, 1788, 1799.
const shots = [
  [0, 4, 2, -35], [11, 16, 1, -15], [21, 26, 1, -19], [33, 36, 2, -34, true],
  [42, 47, 1, -14], [53, 56, 0, -22], [63, 68, 1, -17, true], [74, 78, 2, -34],
];
export const act = volley(trios, shots);
export function draw(p, t, o) {
  arrows(p, frame(t), o, trios, shots);
}

// P16: the first shaft passes through, then three low contacts and one
// high contact overlap. Keep the same bow, draw, and impact particles.
const shortShots = [
  [0, 5, 1, -17, true], [10, 15, 1, -17], [21, 25, 1, -20],
  [31, 36, 2, -39], [42, 46, 1, -16],
];
export const five = {
  meta: { ...meta, sourceFrames: { alfyn2: 568 }, duration: 69 / 30,
    tags: ["alfyn", "亚芬", "药师", "八方旅人", "P16", "猎人", "乱射", "五箭", "五月雨箭", "bow", "multi-hit", "one-shot"],
    desc: "五支金箭先后离弦。第一支擦身而过，随后两箭贴地连中，第四箭抬高，最后一箭落回低处。" },
  act: volley(trios, shortShots),
  draw(p, t, o) { arrows(p, frame(t), o, trios, shortShots); },
};
