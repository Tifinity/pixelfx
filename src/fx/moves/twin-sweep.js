import { chapter, frame } from "../_chapter.js";
import { sweepAct, drawSweep } from "./_sweep.js";

export const meta = {
  ...chapter(999, "二连扫", "两段", "double", "sword", "sweep", "aoe", "全体", "管家", "one-shot"),
  name: "二连扫",
  desc: "两道长弧相隔半秒，各扫过整排。第一段保留两处火芯，第二段再撞出扇形碎芒和金环。",
  size: [316, 150], origin: [52, 110], duration: 48 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#78151e", "#f5291b", "#ff5330", "#ff9652", "#ffcc98", "#ffe7c8", "#ffffff"], seed: 32 },
};

export const act = sweepAct(true);

export function draw(p, t, o) {
  drawSweep(p, frame(t), o, true);
}
