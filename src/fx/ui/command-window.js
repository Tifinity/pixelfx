import { fit, smooth } from "../../core/index.js";
import { alfyn } from "../_alfyn.js";
import { frame, frost } from "../_chapter.js";
import { callout } from "./_lettering.js";
import { silver, hatchet, readable, fade } from "./_encounter.js";

export const meta = {
  ...alfyn(73, "战斗", "选择", "调合", "菜单", "材料", "药师技能", "指令", "menu", "one-shot"),
  name: "指令选择与调合展开",
  desc: "指令、素材、药叶三层窗口依次滑入。手形光标切换选项，黑色说明框跟着移位。省去选单静止等待的时间。",
  size: [300, 210], origin: [150, 100], duration: 94 / 30, loop: false, bg: "dark",
  options: { palette: silver, seed: 13, skills: false },
};

export const variants = [{ label: "调合" }, { label: "药师技能", exportName: "abilities" }];
const rows = ["战斗", "调合", "药师的技能", "道具", "防御", "脱逃"];
const mixes = ["药的素材", "药的素材 扩散", "秘药的素材", "秘药的素材 扩散", "含毒的素材", "含毒的素材 扩散", "超含毒的素材"];
const leaves = ["毒利米树之叶", "混乱多之叶", "葡萄树液", "李子树液", "神秘之花"];
const skills = ["应急处理", "冰柱", "死里求生斩"];
const cursor = ["....ww.......", "...www.......", "..bwwwwwwwww.", ".bwwwwwwwwwww", "bwwwwwwwwwww.", "bwwwwwww.....", ".bwwwwww.....", "..bwwww......", "...bbbb......"];

function row(p, C, x, y, w, k, selected) {
  if (k <= 0.01) return;
  for (let j = 0; j < 20; j++) for (let i = 0; i < w; i++) {
    const edge = j === 0 || j === 19 || !i || i === w - 1;
    const corner = i + j === 5 || i + j === w + 12;
    const fill = selected ? C[j < 4 ? 3 : 2] : C[0];
    p.blend(x + i, y + j, edge || corner ? C[5] : fill, k * (edge ? 0.48 : 0.82));
  }
}
function hand(p, C, x, y, f, k) {
  p.sprite(cursor, { w: C[6], b: C[0] }, x - 13 + 2 * Math.sin(f * 0.4), y + 6, { a: k });
}
function tooltip(p, C, label, x, y, k) {
  if (k < 0.02) return;
  const w = label.length * 16 + 39;
  for (let i = 0; i < w; i++) {
    const a = k * (1 - smooth(w - 34, w, i));
    for (let j = 0; j < 22; j++) p.blend(x + i, y + j, j ? C[0] : C[4], a * (j ? 0.95 : 0.56));
  }
  p.polyline([[x + 6, y], [x + 12, y - 6], [x + 18, y]], C[4], k);
  callout(p, label, x + 3 + label.length * 8, y + 10, C, k, 0, true);
}
function panel(p, C, items, counts, x, y, f, k, sel, hint, pointer) {
  if (k < 0.02) return;
  const active = sel >= 0;
  for (let j = 0; j < items.length; j++) {
    const yy = y + j * 20, hot = sel === j;
    const [label, spread] = items[j].split(" ");
    row(p, C, x, yy, 220, k, hot);
    const b = k * (hot ? 1 : 0.71);
    callout(p, label, x + 8 + label.length * 8, yy + 9, C, b, 0, true);
    if (spread) callout(p, spread, x + 116, yy + 9, C, b, 0, true);
    const ability = items === skills;
    p.text((ability ? "" : "X") + counts[j], x + 193, yy + 6, C[6], { font: "big", align: "right", a: b });
    if (ability) {
      p.text("MAX", x + 149, yy + 6, C[5], { font: "big", a: b });
      if (j === 2) hatchet(p, C, x + 207, yy + 10, b);
      if (j === 1) {
        const ice = fit(frost, 7);
        for (const a of [0, 1.05, 2.09]) {
          const dx = Math.cos(a) * 6, dy = Math.sin(a) * 6;
          p.line(x + 207 - dx, yy + 10 - dy, x + 207 + dx, yy + 10 + dy, ice[4], b);
        }
      }
    }
  }
  if (active) {
    if (pointer) pointer.push(x, y + 20 * sel, k);
    else hand(p, C, x, y + 20 * sel, f, k);
    tooltip(p, C, hint, x + 5, y + 20 * sel + 29, k);
  }
}

// Between slides only the hand moves. Reuse the assembled rows on an
// empty gallery layer. A game drawing over a scene still blends each row.
const held = new WeakMap();
export function draw(painter, t, o) {
  const p = readable(painter), C = fit(o.palette, 7), f = frame(t);
  const still = (f >= 6 && f < 20) || (f >= 27 && f < 58) || (f >= 65 && f <= 88);
  if (!o.formula || o.skills || !still || p.fade !== 1 || p.sn || p.cs !== 1 || p.C.length > 180000)
    return menu(p, C, f, o);
  for (let i = 0; i < p.C.length; i++) if (p.C[i]) return menu(p, C, f, o);
  const phase = f < 20 ? (f < 13 ? 5 : 13) : f < 58 ? (f < 40 ? 27 : Math.min(48, Math.floor(f))) :
    Math.min(72, Math.floor(f));
  const key = [phase, p.tx, p.ty, p.w, p.h, p.ox, p.oy, ...C, JSON.stringify(o.formula)].join("/");
  let page = held.get(o);
  if (!page || page.key !== key) {
    const pointer = [];
    menu(p, C, f, o, pointer);
    held.set(o, page = { key, color: p.C.slice(), pointer });
  } else p.C.set(page.color);
  const [x, y, k] = page.pointer;
  if (x !== undefined) hand(p, C, x, y, f, k);
}

function menu(p, C, f, o, pointer) {
  const branch = o.skills;
  const k = fade(f, branch ? 43 : 94);
  const a = branch ? smooth(18, 25, f) : smooth(20, 27, f), b = branch ? 0 : smooth(58, 65, f);
  const x = Math.round(-67 - 50 * a + (1 - k) * 14), y = -55;
  const main = branch && f >= 4 ? ["战斗", "药师的技能"] : rows;
  const sel = f < 13 ? 0 : 1;
  const top = k * (1 - 0.54 * a);
  row(p, C, x + 41, y - 20, 98, k, true);
  callout(p, "增幅", x + 92, y - 10, C, k, 0, true);
  p.text(branch ? "LB" : "RB", x + 119, y - 14, C[6], { font: "big", a: k });
  for (let i = 0; i < main.length; i++) {
    const yy = y + 20 * i, on = sel === i && a < 0.5, alpha = top * smooth(i * 0.4 - 1, 3 + i * 0.4, f);
    row(p, C, x, yy, 139, alpha, on);
    callout(p, main[i], x + 13 + main[i].length * 8, yy + 9, C, alpha * (on ? 1 : i === 5 ? 0.34 : 0.78), 0, true);
    if (!i) {
      hatchet(p, C, x + 123, yy + 10, alpha);
      if (branch && f > 4) p.text("X4", x + 89, yy + 6, C[5], { font: "big", a: alpha });
    }
    if (on) {
      if (pointer) pointer.push(x, yy, alpha);
      else hand(p, C, x, yy, f, alpha);
    }
  }
  tooltip(p, C, sel ? (branch ? "使用药师的技能" : "组合两种素材") : "敌方单体伤害",
    x + 6, y + 28 + sel * 20, k * (1 - a) * smooth(2, 6, f));
  const slide = Math.round(32 * (1 - a));
  if (branch) {
    panel(p, C, skills, [4, 7, 16], -104 + slide, y + 10, f, k * a, 2, "敌方全体伤害");
    return;
  }
  const plan = o.formula, index = plan?.base ?? 4;
  const pick = f < 40 ? 0 : Math.min(index, 1 + Math.floor((f - 40) / 2));
  const hint = pick === 4 ? "单体伤害的调和材料" : plan && pick % 2 ? "全体恢复的调和材料" : "单体恢复的调和材料";
  panel(p, C, mixes, plan?.counts ?? [20, 6, 1, 1, 22, 1, 1], -108 + slide, y + 9, f, k * a * (1 - 0.46 * b),
    b > 0.12 ? -1 : pick, hint, pointer);
  const ingredients = plan ? ["混乱多之叶", "葡萄树液", "李子树液", "石榴树液", "神秘之花"] : leaves;
  panel(p, C, ingredients, plan?.ingredients ?? [23, 4, 21, 6, 1], -98 + Math.round(27 * (1 - b)), y + 18, f, k * b,
    plan ? Math.min(plan.leaf, Math.max(0, Math.floor((f - 64) / 2))) : 0, plan ? "恢复的调和材料" : "毒的调和材料", pointer);
}

export const abilities = { draw, meta: { ...meta, sourceFrames: { alfyn: 1297 }, duration: 44 / 30,
  desc: "增幅后指令收为两行，三个药师技能接着展开，光标移到死里求生斩。", options: { ...meta.options, skills: true } } };
