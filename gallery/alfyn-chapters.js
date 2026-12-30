// Source positions refer to the first cast in each 30 Hz film. Shared IDs
// keep one implementation and one review across the different timelines.
const left = { flip: true };
const green = ["#125039", "#378843", "#6cde48", "#a4fc53", "#cfff87", "#ecffce", "#ffffff"];
const amber = ["#73201a", "#d74621", "#ff613d", "#ff9963", "#ffcb97", "#ffead9", "#fffef2"];
const version = (chapter, label, at, exportName, options) => ({
  label, sourceFrames: { [chapter]: at }, exportName, options,
});
const a2 = (...args) => version("alfyn2", ...args);
const a3 = (...args) => version("alfyn3", ...args);
const a4 = (...args) => version("alfyn4", ...args);
const stages = (cast, one, two, three) => [
  cast("三级增幅", three, undefined, { stage: 3 }), cast("一级增幅", one, undefined, { stage: 1 }),
  cast("二级增幅", two, undefined, { stage: 2 }),
].sort((a, b) => Object.values(a.sourceFrames)[0] - Object.values(b.sourceFrames)[0]);
const common = {
  "moves/apothecary-chop": left, "moves/amputate": left, "moves/aeber-claw": left,
  "moves/hp-thief": left, "arcane/shackle-foe": left,
};
const stars = "三粒金星在头顶绕行，近处的星光放大，远处的逐渐隐去。";
const axe = "战斗 · 斧";
const slash = "白光沿出手方向扫过，三道短弧合拢，远处的金色切痕随即散成火星。";
const claw = "青焰升腾，三道平行爪痕横贯战场，金色冲击在目标身边迸开。";

export const alfynChapters = {
  alfyn2: {
    title: "亚芬第二章", tags: ["alfyn", "亚芬", "药师", "P16", "第二章"],
    shared: {
      "weather/cavern-motes": 0, "transitions/battle-focus": 235, "moves/hp-thief": 236,
      "moves/arrowstorm": 568, "moves/guard-slash": 731, "holy/pomegranate-mist": 963,
      "moves/scarlet-fall": 1294, "status/venom-beads": 1399, "moves/apothecary-chop": 1568,
      "holy/healing-mist": 1705, "arcane/gale": 1983, "status/battle-boost": 2274,
      "arcane/lion-dance": 2340, "moves/amputate": 3262, "status/dazed-stars": 2784,
      "moves/aeber-claw": 2906, "spawn/guard-fall": 3314, "arcane/share-sp": 3583,
      "status/guard-flash": 3983, "moves/steward-cut": 4234, "moves/thousand-spears": 4419,
      "holy/dohter-bounty": 4846, "arcane/shackle-foe": 5341, "holy/sp-fruit": 5648,
      "moves/sword-cleave": 6755, "moves/dagger-thrust": 7041, "spawn/steward-fall": 7278,
    },
    aliases: {
      "weather/cavern-motes": "洞窟 · 浮光", "moves/guard-slash": "手下普攻",
      "holy/pomegranate-mist": "石榴喷雾", "moves/apothecary-chop": axe,
      "holy/healing-mist": "神秘之烟", "arcane/gale": "大呼风", "status/dazed-stars": "眩晕 · 星光",
      "spawn/guard-fall": "手下退场", "arcane/share-sp": "BP传递", "moves/steward-cut": "手忙脚乱",
      "moves/thousand-spears": "普通枪刺", "moves/sword-cleave": "战斗 · 杖",
      "spawn/steward-fall": "凡妮莎退场",
    },
    descriptions: {
      "moves/guard-slash": slash, "moves/steward-cut": slash, "moves/sword-cleave": slash,
      "status/dazed-stars": stars, "moves/aeber-claw": claw,
      "holy/pomegranate-mist": "五色药雾散开，四道朱红光筒同步展开，脚下再荡开一轮淡绿波纹。「石榴的秘药」在这场战斗里也呈现相同的两层光环。",
      "arcane/share-sp": "橙光在施术者头顶聚成圆球，散成星火时，同伴脚边的朱红光纹同时旋开。",
    },
    variants: {
      "moves/arrowstorm": [a2("五箭", 568, "five")],
      "holy/luminescence": [], "holy/healing-mist": [a2("四人", 1705, "party")],
      "arcane/gale": [a2("大呼风", 1983, "mass")], "moves/amputate": [],
      "moves/thousand-spears": [a2("普通枪刺", 4419, "single")],
      "moves/aeber-claw": [a2("三目标", 2906), a2("双目标", 4110, "pair"), a2("单目标", 6230, "solo")],
      "status/battle-boost": stages(a2, 2529, 3534, 2274),
    },
    presets: {
      ...common, "moves/arrowstorm": left, "moves/sword-cleave": left, "moves/dagger-thrust": left,
      "moves/thousand-spears": left, "arcane/gale": left, "holy/luminescence": left,
      "arcane/share-sp": { palette: amber },
    },
  },
  alfyn3: {
    title: "亚芬第三章", tags: ["alfyn", "亚芬", "药师", "P18", "第三章"],
    shared: {
      "weather/chapel-light": 0, "status/blue-command": 88, "transitions/battle-focus": 90,
      "moves/sword-cleave": 557, "holy/sp-fruit": 579, "moves/dagger-thrust": 649,
      "moves/apothecary-chop": 780, "status/battle-boost": 1370, "arcane/bat-curse": 1422,
      "holy/healing-mist": 1909, "moves/steward-cut": 2024, "arcane/lion-dance": 2786,
      "holy/mixed-remedy": 3064, "arcane/shackle-foe": 3636, "status/guard-flash": 4184,
      "moves/hp-thief": 4542, "moves/amputate": 4986, "holy/pomegranate-mist": 5957,
      "arcane/leghold-trap": 8973, "moves/steal-sp": 9662, "fire/wildfire": 11642,
      "status/dazed-stars": 12912, "moves/aeber-claw": 13456, "shadow/battle-focus": 14268,
      "holy/bp-fruit": 16341, "spawn/steward-fall": 16822,
    },
    aliases: {
      "weather/chapel-light": "夜林 · 斜光与浮尘", "status/blue-command": "枪士 · 蓝光波纹",
      "moves/sword-cleave": "战斗 · 杖", "moves/apothecary-chop": axe,
      "holy/sp-fruit": "回复光环", "holy/healing-mist": "葡萄之烟", "moves/steward-cut": "枪士普攻",
      "holy/mixed-remedy": "葡萄之药", "holy/pomegranate-mist": "石榴喷雾",
      "holy/luminescence": "圣光", "status/dazed-stars": "眩晕 · 星光",
      "shadow/battle-focus": "枪士 · 蓄力紫焰", "holy/bp-fruit": "BP恢复的石榴（大）",
      "spawn/steward-fall": "枪士退场",
    },
    descriptions: {
      "weather/chapel-light": "冷光从树冠间斜落，稀疏的尘光在薄雾前缓缓漂移。",
      "moves/steward-cut": slash, "moves/sword-cleave": slash, "status/dazed-stars": stars,
      "moves/dagger-thrust": "腕边白弧收成一束金光，横穿目标后炸成细碎的火花。「顺便战斗」也使用这道短剑光。",
      "holy/sp-fruit": "自动回复的紫蓝光筒和应急处理的绿色光筒都向下收成涟漪。复活处理、复活的橄榄与 HP恢复的葡萄（大）共用绿光。",
      "holy/mixed-remedy": "五色烟云展开，同伴脚下的绿色药光逐渐摊开，碎星升起。",
      "holy/healing-mist": "四人同时亮起碧绿药纹，碎光从光环上升起。葡萄喷雾、橄榄喷雾沿用这组药光。",
      "moves/aeber-claw": claw, "shadow/battle-focus": "深紫烟焰贴地翻卷，粉白火团在双脚前后盘旋。",
    },
    variants: {
      "moves/thousand-spears": [a3("千枝枪", 340), a3("普通枪刺", 5399, "single")],
      "holy/sp-fruit": [
        a3("SP 自动回复", 579),
        { ...a3("应急处理", 7342, undefined, { palette: green }),
          aliases: ["复活处理", "复活的橄榄", "HP恢复的葡萄", "HP恢复的葡萄（大）"] },
      ],
      "status/battle-boost": stages(a3, 3579, 1370, 2714), "arcane/gale": [],
      "holy/healing-mist": [a3("四人", 1909, "party")],
      "moves/amputate": [a3("常规", 4986), a3("终结一击", 16736, "finisher")],
      "holy/luminescence": [a3("圣光", 9872, "solo")], "moves/aeber-claw": [a3("单目标", 13456, "solo")],
    },
    presets: {
      ...common, "weather/chapel-light": { room: 6 }, "status/blue-command": { defocus: 0 },
      "moves/sword-cleave": left, "moves/dagger-thrust": left, "moves/thousand-spears": left,
      "shadow/moon-ode": left, "arcane/bat-curse": left, "arcane/gale": left,
      "arcane/leghold-trap": left, "moves/steal-sp": left, "holy/luminescence": left, "fire/wildfire": left,
    },
  },
  alfyn4: {
    title: "亚芬第四章", tags: ["alfyn", "亚芬", "药师", "P38", "第四章"],
    shared: {
      "fire/hall-firelight": 0, "water/cave-falls": 12070, "weather/chapel-light": 12546,
      "transitions/battle-focus": 12706, "holy/healing-mist": 12719, "moves/steward-cut": 12880,
      "arcane/bat-curse": 13010, "arcane/shackle-foe": 13831, "arcane/wind-powder": 15111,
      "moves/hp-thief": 15426, "status/dazed-stars": 16140, "status/battle-boost": 16224,
      "moves/aeber-claw": 16250, "moves/steal-sp": 16510, "moves/amputate": 16795,
      "moves/apothecary-chop": 17640, "status/guard-flash": 19610, "holy/sp-fruit": 22130,
      "holy/mixed-remedy": 22766, "spawn/steward-fall": 29450,
    },
    aliases: {
      "fire/hall-firelight": "小屋 · 灯火", "water/cave-falls": "断崖 · 暮光瀑布",
      "weather/chapel-light": "暮林 · 斜光与浮尘", "moves/steward-cut": "天狗鹫普攻",
      "status/dazed-stars": "眩晕 · 星光", "moves/apothecary-chop": axe,
      "holy/sp-fruit": "HP恢复的葡萄（大）", "holy/mixed-remedy": "橄榄的秘药",
      "spawn/steward-fall": "天狗鹫退场",
    },
    descriptions: {
      "fire/hall-firelight": "暖色小火苗轻轻摇曳，墙边的光晕随火焰忽明忽暗。",
      "weather/chapel-light": "夕阳穿过树冠，暖金色尘光在橘紫色的薄雾中漂移。",
      "moves/steward-cut": slash, "status/dazed-stars": stars, "moves/aeber-claw": claw,
      "holy/healing-mist": "神秘之烟与神秘喷雾共用五色烟团和两道同时落下的绿光。",
      "holy/sp-fruit": "碧绿光纹落向地面，摊开成环，星点向上飞散。",
      "holy/mixed-remedy": "彩烟从药瓶口升起，单个同伴脚下亮起绿色光环。葡萄的秘药沿用同一组药光。",
    },
    variants: {
      "fire/hall-firelight": [], "water/cave-falls": [a4("宽瀑", 12070, "overlook")],
      "status/battle-boost": stages(a4, 20566, 26472, 16224),
      "moves/aeber-claw": [a4("单目标", 16250, "solo")], "moves/amputate": [],
    },
    presets: {
      ...common, "weather/chapel-light": { room: 6, palette: ["#241c37", "#734951", "#be7d62", "#ffa365", "#efbfa1", "#ffe2cb", "#ffefc8"] },
      "arcane/bat-curse": left, "arcane/wind-powder": left, "moves/steal-sp": left, "ice/ice-powder": left,
      "ice/soulstone": left, "holy/sp-fruit": { palette: green },
    },
  },
};
