import { fit } from "../../core/index.js";
import { chapter, frame } from "../_chapter.js";
import { digits } from "./_readout.js";

export const meta = {
  ...chapter(864, "ui", "damage", "普通伤害", "飘字", "数字", "one-shot"),
  name: "伤害跳字",
  desc: "白色伤害数字带细暗边。每一位先冲高，再依次弹回同一条基线，短暂停留后淡出。",
  size: [104, 86], origin: [52, 63], duration: 31 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#574967", "#927e8e", "#c3bbc3", "#e4dde2", "#eee9e3", "#fff8ef", "#ffffff"], seed: 15, amount: 62 },
};

// Two independent readouts in one cast. The second pops from a higher,
// offset origin while the first is still settling.
export const powder = {
  meta: { ...meta, duration: 40 / 30, options: { ...meta.options, amount: 5, second: 3 } },
  draw(p, t, o) {
    const C = fit(o.palette, 7), f = frame(t);
    digits(p, C, 12, -7, f, Math.round(o.amount), 2);
    digits(p, C, -12, -20, f - 9, Math.round(o.second), 2);
  },
};

export function draw(p, t, o) {
  digits(p, fit(o.palette, 7), 8, -7, frame(t), Math.round(o.amount), 2);
}
