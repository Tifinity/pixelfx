import { chapter, frame } from "../_chapter.js";
import { fruit, fruitAct } from "./_fruit.js";

export const meta = {
  ...chapter(4742, "BP", "恢复", "道具", "回复", "石榴", "橙色", "one-shot"),
  name: "BP恢复的石榴",
  desc: "橙色药光从脚边升起，光壁向外摊成波纹。琥珀色碎星缓缓上浮。",
  size: [146, 134], origin: [73, 99], duration: 43 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#73201a", "#d74621", "#ff613d", "#ff9963", "#ffcb97", "#ffead9", "#fffef2"], seed: 20 },
};

export const act = fruitAct;

export function drawBack(p, t, o) { fruit(p, frame(t), o, true); }
export function draw(p, t, o) { fruit(p, frame(t), o, false); }
