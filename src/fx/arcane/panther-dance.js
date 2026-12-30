import { episode } from "../_therion.js";
import { spin, dance } from "./_dance.js";

export const meta = {
  ...episode(5399, null, null, "舞娘", "舞蹈", "速度", "音符", "dance", "buff", "one-shot"),
  name: "黑豹之舞",
  desc: "荧绿色的音符沿五线谱回旋，曲线在旋身时上扬。绿环沿地面飞开，星屑在同伴身旁飘起。",
  size: [308, 153], origin: [108, 116], duration: 64 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: ["#18481f", "#547c1a", "#89ed29", "#b7ff36", "#cdff80", "#eaffe4", "#ffffff"], seed: 88 },
};
export const act = spin;
export function drawBack(p, t, o) { dance(p, t, o, true, true); }
export function draw(p, t, o) { dance(p, t, o, false, true); }
