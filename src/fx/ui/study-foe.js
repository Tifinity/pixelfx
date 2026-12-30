import { fit, smooth } from "../../core/index.js";
import { frame, frost, glint } from "../_chapter.js";
import { episode } from "../_therion.js";

export const meta = {
  ...episode(null, 54, null, "预习", "学者", "闪光", "study", "flash", "one-shot"),
  name: "预习",
  desc: "蓝白十字星迅速亮起，横向星芒稍长，外围的柔光随星芒一起淡去。",
  size: [96, 96], origin: [50, 71], duration: 11 / 30, loop: false, bg: "dark",
  options: { palette: frost },
};

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7), flash = smooth(-1, 3, f) * (1 - smooth(5, 11, f));
  glint(p, C, -2, -23, 27, flash, 1.35);
  p.glow(-2, -23, 33, C[5], flash * 1.21);
}
