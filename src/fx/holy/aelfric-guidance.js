import { episode, invoke } from "../_therion.js";
import { frame } from "../_chapter.js";
import { benediction, spirit } from "../_divine.js";

export const meta = {
  ...episode(null, 2894, null, "divine", "buff", "奥义", "神官", "连续化", "one-shot"),
  name: "圣火神爱尔福林克的指引",
  desc: "圣火在手边炸成放射星芒，金线直通上空。数束暖光斜洒，脚下金环扩散，留下飘落的金星。",
  size: [242, 210], origin: [108, 150], duration: 152 / 30, loop: false, bg: "ground", actor: 2,
  options: {
    palette: ["#894c12", "#ca7819", "#e3a833", "#ffd969", "#ffe7a2", "#fff8d9", "#ffffff"],
    seal: ["#7a561a", "#c08c41", "#f6c559", "#ffdc6c", "#fff4ac", "#fffadd", "#ffffff"],
    flame: spirit, seed: 372,
  },
};
export const act = { poses: invoke(22, 57), follow: 0 };
export function drawBack(p, t, o) { benediction(p, frame(t), o, true, true); }
export function draw(p, t, o) { benediction(p, frame(t), o, true, false); }
