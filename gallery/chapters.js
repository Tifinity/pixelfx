// One gallery entry (and one review) per effect. Source clocks and preview
// options belong to each appearance, so sharing a move never retimes it.
const red = ["#80213a", "#bf293b", "#ec3b3f", "#ff6071", "#ffabab", "#ffe4d9", "#fffaf7"];
const appearance = (label, alfyn, options, exportName) => ({ label, sourceFrames: { alfyn }, options, exportName });
import { alfynChapters } from "./alfyn-chapters.js";
import { therionChapters } from "./therion-chapters.js";

export const chapters = {
  alfyn: {
    title: "亚芬第一章", tags: ["alfyn", "亚芬", "药师", "P01"],
    shared: {
      "ui/bp-spark": 20, "ui/mark-target": 96, "impacts/weak-point": 115,
      "ui/hit-digits": 185, "status/venom-beads": 201, "ui/turn-change": 259,
      "fire/fire-powder": 470, "impacts/guard-break": 1195,
      "status/battle-boost": 1297, "ui/break-bonus": 4271,
    },
    variants: {
      "ui/bp-spark": [
        appearance("开场", 20, { slot: 1 }), appearance("两枚同时点亮", 1343, { slot: 1, count: 2 }),
      ],
      "ui/hit-digits": [
        appearance("普通", 185, { amount: 19 }), appearance("火粉两段", 488, { amount: 5 }, "powder"),
        appearance("击破", 1195, { amount: 44, palette: red }),
        appearance("死里求生斩", 1369, { amount: 498, palette: red }),
        appearance("终结一击", 4082, { amount: 676, palette: red }),
      ],
      "status/battle-boost": [
        appearance("三级增幅", 1297, { stage: 3 }), appearance("一级增幅", 1870, { stage: 1 }),
      ],
    },
    descriptions: {
      "ui/hit-digits": "白字、击破红字和火粉双段分别展示。火粉的 5 和 3 错开九帧，两组数字各自弹起，再先后淡出。",
      "status/battle-boost": "三级增幅按红、金、青白依次亮起。选择一级增幅可以单独看红色气流。",
      "ui/bp-spark": "BP 亮起，橙色圆晕向外扩散。四角星转过一小段，缩回一粒琥珀光。",
      "ui/break-bonus": "经验奖励 +2 亮起，青白星点沿着击破要害字样滑行。亮线先擦过上方的字，再向两端收散。",
    },
    presets: {
      "ui/bp-spark": { slot: 1 },
      "impacts/weak-point": { amount: 56 },
      "ui/hit-digits": { amount: 19 },
      "ui/break-bonus": { amount: 2 },
      "moves/apothecary-chop": { flip: true },
      "moves/last-stand-cleave": { flip: true },
      "fire/fire-powder": { flip: true },
    },
  },
  ...alfynChapters,
  therion: { title: "泰里翁第一章", tags: ["therion", "泰里翁", "盗贼", "P02"] },
  ...therionChapters,
};

export function sourceFrames(id, meta) {
  const frames = { ...meta.sourceFrames };
  if (Number.isInteger(meta.chapterFrame)) frames.therion = meta.chapterFrame;
  for (const [key, chapter] of Object.entries(chapters)) {
    if (Number.isInteger(chapter.shared?.[id])) frames[key] = chapter.shared[id];
  }
  return frames;
}

export function previewOptions(fx, chapter) {
  const { flip = false, ...opts } = chapters[chapter]?.presets?.[fx.id] ?? {};
  return { flip, opts: { ...opts, ...fx.variant?.options } };
}

// Both casts share one card outside the chapter timelines. Include the
// mansion's two-target finisher alongside the serpent's single-target one.
const libraryVariants = {
  "moves/arrowstorm": [{ label: "八箭" }, ...alfynChapters.alfyn2.variants["moves/arrowstorm"]],
  "holy/sp-fruit": [
    { label: "SP恢复的李子" }, { ...alfynChapters.alfyn3.variants["holy/sp-fruit"][1], displayName: "应急处理",
      description: alfynChapters.alfyn3.descriptions["holy/sp-fruit"] },
  ],
  "holy/healing-mist": [
    { label: "双人" }, { ...alfynChapters.alfyn2.variants["holy/healing-mist"][0], label: "神秘之烟",
      displayName: "神秘之烟", aliases: ["葡萄之烟", "橄榄喷雾", "葡萄喷雾"] },
  ],
  "water/cave-falls": [
    { label: "洞窟 · 远瀑" }, { ...alfynChapters.alfyn4.variants["water/cave-falls"][0], label: "断崖 · 暮光瀑布" },
  ],
  "moves/last-stand": [{ label: "双目标" }],
  "moves/last-stand-cleave": [
    { label: "单目标" }, { label: "单目标终结", exportName: "finisher" },
    ...therionChapters.therion2.variants["moves/last-stand-cleave"].filter(v => v.exportName === "pairFinisher"),
  ],
};

export function variantsFor(item, chapter) {
  const versions = chapters[chapter] ? chapters[chapter].variants : libraryVariants;
  return versions?.[item.id] ?? item.mod.variants ?? [];
}

export function pickVariant(item, index, chapter) {
  const variant = variantsFor(item, chapter)[index];
  if (!variant) return item;
  const mod = variant.exportName ? item.mod[variant.exportName] : item.mod;
  const meta = { ...mod.meta };
  if (variant.displayName) meta.name = variant.displayName;
  if (variant.description) meta.desc = variant.description;
  if (variant.sourceFrames) meta.sourceFrames = { ...meta.sourceFrames, ...variant.sourceFrames };
  return { ...item, mod, meta, variant };
}
