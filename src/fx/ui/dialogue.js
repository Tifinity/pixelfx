import { fit, mix, smooth } from "../../core/index.js";
import { frame } from "../_chapter.js";
import { episode } from "../_therion.js";
import { points } from "./_lettering.js";
import { readable } from "./_encounter.js";

export const meta = {
  ...episode(null, null, 20, "剧情", "对话", "打字", "气泡", "ui", "text", "one-shot"),
  name: "对白 · 逐字显现",
  desc: "羊皮纸气泡先展开，尖角向下延伸。说话人和两行字分拍显现，右下角菱形轻跳，气泡最后迅速淡出。",
  size: [294, 152], origin: [147, 138], duration: 141 / 30, loop: false, bg: "dark",
  options: { palette: ["#201818", "#39271d", "#644931", "#9c8162", "#c5b69d", "#d9cdbb", "#efe0c9"], seed: 10 },
};

function letters(p, text, x, y, f, k, C, name = false) {
  for (let i = 0; i < text.length; i++) {
    const a = k * smooth(-0.75, 0.65, f - (name ? 0 : i * 1.57));
    if (a < 0.005) break;
    const pix = points(text[i]), u = x + 15 * i;
    for (const [dx, dy] of pix) {
      p.blend(u + dx + 1, y + dy, name ? C[6] : C[3], a * 0.46);
      if (name) p.blend(u + dx, y + dy - 1, C[6], a);
    }
    for (const [dx, dy] of pix) p.blend(u + dx, y + dy, C[1], a);
  }
}

function paper(p, f, C, k) {
  const h = Math.round(smooth(0, 2.5, f) * 49);
  for (let y = -34; y <= 34; y++) {
    const edge = Math.abs(y + Math.sin(y * 0.12) * 0.95);
    const r = 119 - Math.floor(edge * (y < 0 ? 0.58 : 0.73));
    const s = Math.round(2 * Math.sin(y * 0.08));
    for (let x = -r; x <= r; x++) {
      const d = Math.min(r - Math.abs(x), 34 - edge);
      const paper = mix(C[4], C[5], smooth(0, 14, d) * (0.94 - 0.15 * Math.cos(x * 0.06 + y * 0.025)));
      p.blend(x + s, y - 84, d < 1 ? C[1] : mix(C[3], paper, smooth(0, 4, d)), k);
    }
  }
  for (let y = 0; y < h; y++) {
    const d = Math.round(3.1 * (1 - y / h));
    for (let x = -d; x <= d; x++) p.blend(x, -53 + y, Math.abs(x) === d ? C[1] : C[4], k);
  }
}

// Short concave curves join the spikes of the second balloon.
function spikedOutline() {
  const tips = [[-82,-41],[82,-41],[129,-21],[130,5],[117,28],[83,42],[-84,42],[-119,30],[-125,-3],[-129,-26]];
  const path = [];
  for (let i = 0; i < tips.length; i++) {
    const [x,y] = tips[i], [xx,yy] = tips[(i + 1) % tips.length];
    const w = i === 0 || i === 5 ? 6 : 16;
    for (let j = 0; j < 12; j++) {
      const u = j / 12, a = u * (1 - u) * 4;
      const dx = xx - x, dy = yy - y, r = Math.hypot(dx, dy);
      path.push([x + u * dx - w * a * dy / r, y + u * dy + w * a * dx / r - 84]);
    }
  }
  const bands = [];
  for (let y = -126; y < -41; y++) {
    const cuts = [], yc = y + 0.5;
    for (let i = 0; i < path.length; i++) {
      const [x0,y0] = path[i], [x1,y1] = path[(i + 1) % path.length];
      if ((y0 > yc) !== (y1 > yc)) cuts.push(Math.round(x0 + (x1 - x0) * (yc - y0) / (y1 - y0)));
    }
    cuts.sort((a,b) => a - b);
    for (let i = 0; i < cuts.length; i += 2) bands.push([y, cuts[i], cuts[i + 1]]);
  }
  return { bands, line: [...path, path[0]] };
}

const spiked = spikedOutline();
function burst(p, C, k) {
  for (const [y, left, right] of spiked.bands) {
    for (let x = left; x < right; x++) {
      const d = Math.min(x - left, right - 1 - x, 36 + 6 * (x / 85) ** 4 - Math.abs(y + 84));
      p.blend(x, y, C[d < 1 ? 3 : d < 3 ? 4 : 5], k);
    }
  }
  p.polyline(spiked.line, C[1], k);
}

function dialogue(painter, t, o, loud) {
  const p = readable(painter), C = fit(o.palette, 7), f = frame(t);
  const k = loud ? 1 - smooth(67, 70, f) : 1 - smooth(138, 140, f);
  if (k <= 0) return;
  if (loud) burst(p, C, k);
  else paper(p, f, C, k);
  letters(p, loud ? "达留斯" : "泰里翁", loud ? -83 : -100, -118, f - 1.5, k, C, true);
  letters(p, loud ? "……住嘴！" : "……找到了！", -91, -101, f - 6, k, C);
  letters(p, loud ? "我和你不一样！！" : "是绿龙石与黄龙石。", -91, -80, f - 16, k, C);
  const y = -73 + 1.27 * Math.sin(f * 0.24);
  p.poly([[86, y - 4], [90, y], [86, y + 4], [82, y]], C[1], k);
  p.polyline([[80, y], [86, y + 7], [92, y]], C[1], k);
}

export function draw(p, t, o) { dialogue(p, t, o, false); }
export const shout = {
  meta: { ...meta, duration: 71 / 30, sourceFrames: { therion4: 14845 },
    desc: "达留斯怒喝时，纸张边缘张成带尖刺的弧线。第一行停顿后，第二行迅速显现。" },
  draw(p, t, o) { dialogue(p, t, o, true); },
};
export const variants = [
  { label: "对白" }, { label: "怒喝", exportName: "shout", sourceFrames: { therion4: 14845 } },
];
