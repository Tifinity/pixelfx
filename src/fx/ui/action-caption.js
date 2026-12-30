import { fit, smooth } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame } from "../_chapter.js";
import { silver, fade } from "./_encounter.js";
import { callout, hasGlyphs } from "./_lettering.js";

export const meta = {
  ...alfyn(105, "行动提示", "战斗", "防御", "毒息", "技能名", "banner", "one-shot"),
  name: "行动名提示",
  desc: "深色底板自中线展开，四角亮起白色纹饰，技能名淡入并停留在中央。可切换本章十种行动提示，底板宽度随字数变化。",
  size: [218, 70], origin: [109, 35], duration: 43 / 30, loop: false, bg: "dark",
  options: { palette: silver, seed: 38, label: "战斗" },
};

export const variants = [
  ["战斗", 105], ["毒息", 143], ["火粉×2", 452], ["横扫", 1025], ["死里求生斩", 1341],
  ["毒利米树之药", 2017], ["曼陀罗蛇盯着猎物扭动", 2783], ["勒紧", 3178], ["亚芬昏迷了。", 3294], ["防御", 3779],
].map(([label, at]) => ({ label, options: { label }, sourceFrames: { alfyn: at } }));

export function draw(p, t, o) {
  const f = frame(t), k = fade(f, 42), C = fit(o.palette, 7);
  const label = hasGlyphs(o.label) && o.label.length <= 12 ? o.label : "战斗";
  const r = Math.min(104, Math.round(18 + (3 + 8 * label.length) * smooth(-1, 3, f)));
  for (let j = -15; j <= 15; j++) for (let i = -r; i <= r; i++) {
    const dx = r - Math.abs(i), dy = 15 - Math.abs(j);
    if (dx + dy < 2) continue;
    const edge = Math.min(dx, dy) === 0 || dx + dy === 2;
    p.blend(i, j, edge ? C[4] : C[j < -9 ? 2 : 1], (edge ? 0.92 : 0.84) * k);
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    p.polyline([[a * (r - 3), b * 10], [a * (r - 3), b * 13], [a * (r - 6), b * 13]], C[5], k);
    p.blend(a * (r - 5), b * 11, C[5], k);
  }
  callout(p, label, 0, 0, C, smooth(0, 4, f) * k, 0, true);
}
