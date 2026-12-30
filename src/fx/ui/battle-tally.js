import { fit, smooth, clamp } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame, gold, glint } from "../_chapter.js";
import { callout } from "./_lettering.js";
import { strip, silver, readable } from "./_encounter.js";

export const meta = {
  ...alfyn(4265, "胜利", "战斗结果", "经验条", "结算", "JP", "EXP", "one-shot"),
  name: "战斗结果 · 计数",
  desc: "标题和三行奖励滑入。经验从 6 增至 28，金色进度条随之增长，JP 从 30 增至 45，最后停在结算值。",
  size: [266, 194], origin: [133, 99], duration: 104 / 30, loop: false, bg: "dark",
  options: { palette: silver, seed: 3 },
};

export function draw(painter, t, o) {
  const p = readable(painter), C = fit(o.palette, 7), G = fit(gold, 7), f = frame(t);
  const k = 1 - smooth(91, 104, f), title = smooth(-1, 5, f) * k;
  const left = -109 - 9 * (1 - smooth(0, 6, f));
  p.line(-114, -64, 110, -64, C[3], title);
  callout(p, "战斗结果", left + 38, -75, C, title, 0, true);
  const result = o.result;
  const number = n => String(n).replace(/(\d)(?=(\d{3})+$)/g, "$1,");
  const list = result ? [["G", number(result.gold)], ["EXP", number(result.exp)], ["JP", number(result.jp)]] :
    [["G", "000"], ["EXP", "20"], ["JP", "15"]];
  for (let i = 0; i < list.length; i++) {
    const b = smooth(2 + i * 0.48, 6 + i * 0.48, f) * k, y = i * 23 - 57, x = Math.round(left);
    strip(p, C, x, y, 224, 20, b, true);
    p.text(list[i][0], x + 17, y + 7, C[5], { font: "big", a: b });
    p.text(list[i][1], x + 116, y + 3, C[6], { font: "big", align: "right", scale: 2, a: b });
    if (!result && i === 0) {
      p.text("1", x + 77, y + 3, C[6], { font: "big", align: "right", scale: 2, a: b });
      p.line(x + 79, y + 14, x + 78, y + 17, C[6], b);
    }
    const bonus = result ? result.bonus : 2;
    if (i === 1 && bonus) p.text("+" + bonus, x + 121, y + 8, C[5], { font: "big", a: b });
  }
  const q = result ? clamp((f - 10) / 60) : clamp((f - 14) / 58);
  const xp = result ? result.start + Math.round((result.exp + result.bonus) * q) : 6 + Math.round(22 * q);
  const jp = result ? result.before + Math.round(result.jp * q) : 30 + Math.round(15 * q);
  const cap = result?.cap ?? 41;
  const b = smooth(5, 10, f) * k;
  strip(p, C, -108, 21, 181, 19, b);
  callout(p, result?.hero ?? "亚芬", -76, 30, C, b, 0, true);
  p.text("LV." + (result?.level ?? 5), 38, 27, C[5], { font: "big", a: b });
  for (const [y, label, amount] of [[44, "EXP", xp + "/" + cap], [67, "JP", String(jp)]]) {
    p.text(label, -95, y + 3, C[4], { font: "big", a: b });
    p.text(amount, 60, y + 3, C[6], { font: "big", align: "right", a: b });
  }
  const bar = Math.round(155 * xp / cap);
  p.rect(-95, 59, 155, 4, C[1], b);
  p.rect(-95, 59, bar, 4, G[3], b);
  p.line(-95, 59, -95 + bar, 59, G[5], b);
  glint(p, G, -95 + bar, 60, 4, Math.sin(Math.PI * q) * b);
}
