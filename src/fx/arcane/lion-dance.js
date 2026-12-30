import { episode } from "../_therion.js";
import { spin, dance } from "./_dance.js";

export const meta = {
  ...episode(2043, null, null, "舞娘", "舞蹈", "物攻", "音符", "dance", "buff", "one-shot"),
  name: "狮子之舞",
  desc: "红色五线谱从脚边卷起，音符随旋身散开。第二个光圈在同伴身下亮起，红光缓缓淡去。",
  size: [308, 153], origin: [108, 116], duration: 64 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#742236", "#e02832", "#ff3a35", "#ff6f58", "#ff9f90", "#ffe2c1", "#ffffff"], seed: 76 },
};
export const act = spin;
export function drawBack(p, t, o) { dance(p, t, o, true, false); }
export function draw(p, t, o) { dance(p, t, o, false, false); }
