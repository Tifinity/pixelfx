import { chapter, frame } from "../_chapter.js";
import { sweepAct, drawSweep } from "./_sweep.js";

export const meta = {
  ...chapter(1752, "横扫", "sword", "sweep", "aoe", "全体", "管家", "one-shot"),
  name: "横扫",
  desc: "一条扁平弧光从身后绕到身前，扫过整排目标。红光褪去，两处金白冲击同时迸开。",
  size: [316, 150], origin: [52, 110], duration: 30 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#78151e", "#f5291b", "#ff5330", "#ff9652", "#ffcc98", "#ffe7c8", "#ffffff"], seed: 7 },
};

export const act = sweepAct(false);

export function draw(p, t, o) {
  drawSweep(p, frame(t), o, false);
}
