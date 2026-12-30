import { chapter, frame } from "../_chapter.js";
import { fruit, fruitAct } from "./_fruit.js";

export const meta = {
  ...chapter(8009, "SP", "恢复", "道具", "回复", "李子", "蓝色", "one-shot"),
  name: "SP恢复的李子",
  desc: "紫白色细纹绕成光筒，落到脚边化为一圈蓝色涟漪。冰紫色碎星从光圈中升起。",
  size: [146, 134], origin: [73, 99], duration: 43 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#372073", "#6d3cea", "#8464fa", "#8eaeff", "#c3deff", "#e8ebff", "#ffffff"], seed: 8 },
};

export const act = fruitAct;

export function drawBack(p, t, o) { fruit(p, frame(t), o, true); }
export function draw(p, t, o) { fruit(p, frame(t), o, false); }
