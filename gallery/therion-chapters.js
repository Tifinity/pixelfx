// Zero-based video frames. A shared card keeps its original module, id and
// review. Appearance names, direction and combat values are local to a film.
const left = { flip: true };
const pose = (label, frame, phase) => ({ label, sourceFrames: { therion4: frame }, options: { phase } });
const red = ["#80213a", "#bf293b", "#ec3b3f", "#ff6071", "#ffabab", "#ffe4d9", "#fffaf7"];
const teal = ["#154158", "#157f9a", "#42cabc", "#6cdfdf", "#96fcff", "#c3ffff", "#eeffff"];
const pip = { slot: 1 };
const bpText = "第一枚 BP 亮起，橙色圆晕向外扩散。四角星在亮点上转过一小段，缩回一粒琥珀光。";
const caption = "半透明底板从中线展开，四角点亮，行动名称在中央显现。";
const badge = "银蓝星光旋开成小圆印，收拢后留下状态图标和剩余回合数。";
const appearance = (chapter, label, at, options) => ({ label, sourceFrames: { [chapter]: at }, options });
const captionList = (chapter, labels) => labels.map(([label, at]) => appearance(chapter, label, at, { label }));
export const therionChapters = {
  therion2: {
    title: "泰里翁第二章", tags: ["therion", "泰里翁", "第二章", "P13", "奥立克"],
    shared: {
      "ui/initiative": 9, "ui/bp-spark": 15, "ui/mark-target": 123, "ui/action-caption": 140,
      "ui/hit-digits": 147, "transitions/battle-focus": 440, "ui/ailment-flash": 479,
      "ui/command-window": 821, "ui/turn-change": 1088, "ui/evade": 1761,
      "status/battle-boost": 2714, "spawn/guard-fall": 2824, "impacts/weak-point": 4156,
      "spawn/steward-fall": 6764,
      "moves/dagger-thrust": 143, "holy/sp-fruit": 168, "moves/scarlet-fall": 211,
      "arcane/shackle-foe": 454, "moves/steward-cut": 786, "moves/guard-slash": 1067,
      "holy/mixed-remedy": 3109, "moves/sword-cleave": 3446,
      "moves/last-stand-cleave": 4370, "spawn/call-guard": 4516, "shadow/battle-focus": 4578,
      "ui/battle-tally": 7608, "ui/level-rise": 7672,
    },
    aliases: {
      "weather/chapel-light": "宅邸 · 午后斜光",
      "ui/ailment-flash": "战斗状态 · 图标点亮", "spawn/steward-fall": "奥立克退场",
      "spawn/guard-fall": "部下与魔导兵退场",
      "moves/dagger-thrust": "战斗 · 短剑", "holy/sp-fruit": "SP 自动回复",
      "moves/scarlet-fall": "猛击", "moves/steward-cut": "奥立克普攻",
      "moves/guard-slash": "部下普攻", "holy/mixed-remedy": "葡萄之药",
      "moves/last-stand-cleave": "死里求生斩", "spawn/call-guard": "魔导兵起动",
      "shadow/battle-focus": "奥立克集中了魔力",
    },
    descriptions: {
      "weather/chapel-light": "暖白光从右侧的低窗斜射而下，三束光分别扫过远处和近处的地板，浮尘微微发亮。",
      "ui/action-caption": caption, "ui/bp-spark": bpText, "ui/ailment-flash": badge,
      "ui/hit-digits": "伤害数字各自弹起。普通攻击为白字，暴击为红字，只有命中弱点才会同时亮起弱点标记。",
      "spawn/guard-fall": "部下被深蓝色烟雾包围，金色光点升起后消散。魔导兵退场时也用同一层蓝烟。",
      "ui/battle-tally": "三行奖励滑入，获得 2,000 金、110 经验和 60 JP。进度条以左上角的亚芬为例，从 36 增至 146。",
      "moves/dagger-thrust": "短剑反手一挥，金色光梭水平贯穿。顺便战斗和反击沿用同一刀。",
      "moves/steward-cut": "奥立克先亮白，大月牙从头顶掠过，收弧后再对远处目标落下一刀。",
      "moves/guard-slash": "部下原地挥出白色三线弧，远处的目标随后被斜劈。魔导兵的同型普攻也只取一刀。",
      "holy/sp-fruit": "短剑命中后，蓝色药光在脚下旋开，碎星向上飘散。",
      "holy/mixed-remedy": "药瓶绽开彩烟，绿色光筒降到同伴脚下，化成一圈涟漪。",
      "moves/last-stand-cleave": "绿焰转成红色穹顶，巨斧带着多股金弧落地，碎岩和火雨向外散开。",
      "spawn/call-guard": "魔导兵在地面烟尘中显形，脚下的弱点标记随之亮起。",
      "shadow/battle-focus": "奥立克脚下涌出紫色烟焰，粉白火团环绕双脚，持续到下一次攻击。",
    },
    variants: {
      "moves/last-stand-cleave": [
        { label: "常规" }, { label: "双目标终结", exportName: "pairFinisher", sourceFrames: { therion2: 6695 } },
      ],
      "moves/aeber-claw": [{ label: "三目标" }, { label: "双目标", exportName: "pair" }],
      "ui/ailment-flash": [
        { label: "猫头鹰", options: { mark: "armor" } },
        appearance("therion2", "瞄准目标", 735, { mark: "aim", palette: teal }),
      ],
      "ui/command-window": [],
      "ui/action-caption": captionList("therion2", [["战斗", 140], ["顺便战斗", 555], ["反击", 2325],
        ["奥立克毫无防备了！", 4030], ["死里求生斩", 4365]]),
      "ui/hit-digits": [
        { label: "普通" }, appearance("therion2", "暴击", 1396, { amount: 464, palette: red }),
        appearance("therion2", "弱点", 4156, { amount: 665, palette: red }),
      ],
      "ui/weakness-lock": [
        { label: "部下保护", options: { phase: 0 } },
        { label: "解除保护", options: { phase: 4 }, sourceFrames: { therion2: 4030 } },
      ],
    },
    presets: {
      "weather/chapel-light": { room: 2, palette: ["#413727", "#76654f", "#c3ad83", "#ddd3b1", "#e4e3cf", "#fff8da", "#ffffff"] },
      "ui/battle-tally": { result: { gold: 2000, exp: 110, bonus: 0, jp: 60, hero: "亚芬", level: 33, start: 36, cap: 1848, before: 3078 } },
      "ui/level-rise": { level: 33 },
      "ui/bp-spark": pip, "ui/hit-digits": { amount: 116 }, "ui/ailment-flash": { mark: "armor" },
      "impacts/weak-point": { amount: 665 },
      "ui/command-window": { formula: { base: 1, counts: [47,32,1,23,42,27,1], ingredients: [35,41,36,21,35], leaf: 3 } },
      "moves/dagger-thrust": left,
      "arcane/shackle-foe": left, "status/take-aim": left, "moves/arrowstorm": left,
      "moves/sword-cleave": left,
      "moves/aeber-claw": left, "moves/steal-sp": left, "moves/last-stand-cleave": left,
      "arcane/leghold-trap": left, "moves/hunter-shot": left, "moves/linde": left, "shadow/night-ode": left,
    },
  },
  therion3: {
    title: "泰里翁第三章", tags: ["therion", "泰里翁", "第三章", "P24"],
    shared: {
      "ui/initiative": 18, "ui/bp-spark": 25, "transitions/battle-focus": 140, "ui/mark-target": 316,
      "ui/hit-digits": 376, "impacts/weak-point": 376, "ui/action-caption": 450, "ui/command-window": 713,
      "ui/ailment-flash": 1214, "ui/turn-change": 2575, "ui/evade": 2696, "impacts/guard-break": 2710,
      "ui/order-shatter": 2710, "status/dazed-stars": 2753, "holy/sp-fruit": 2761, "status/battle-boost": 2848,
      "spawn/guard-fall": 3276, "spawn/steward-fall": 4473,
      "moves/guard-slash": 465, "arcane/shackle-foe": 604, "moves/sword-cleave": 1022,
      "moves/scarlet-fall": 1121, "status/evasion-up": 1207, "status/guard-flash": 1581,
      "moves/steward-cut": 2502, "holy/bp-fruit": 4088,
      "ui/battle-tally": 4591, "ui/break-bonus": 4598, "ui/level-rise": 4621,
    },
    aliases: {
      "weather/chapel-light": "洞窟 · 流沙",
      "ui/ailment-flash": "回避提升 · 图标点亮", "holy/sp-fruit": "SP 自动回复", "spawn/guard-fall": "部下退场",
      "moves/guard-slash": "部下普攻", "moves/steward-cut": "首领普攻",
      "holy/pomegranate-mist": "石榴喷雾", "status/evasion-up": "回避的呼吸",
      "holy/bp-fruit": "BP恢复的石榴（大）",
    },
    descriptions: {
      "weather/chapel-light": "远近四道流沙自洞顶垂落，金色沙粒在光柱中闪动，贴近地面时融入尘雾。",
      "ui/action-caption": caption, "ui/bp-spark": bpText, "ui/ailment-flash": badge,
      "holy/sp-fruit": "击破后脚边旋开一圈蓝色药光，冰紫星点缓缓上浮。",
      "ui/battle-tally": "获得 9,600 金、750 经验、75 击破奖励和 500 JP。以亚芬为例，经验从 3,733 增至 4,558。",
      "ui/break-bonus": "额外经验 +75 亮起，青白星点沿着击破要害字样滑行。亮线先擦过上方的字，再向两端收散。",
      "moves/steward-cut": "首领身上先亮起白光，长剑拉出宽大月牙，远处的切痕稍后出现。",
      "holy/pomegranate-mist": "调合药雾铺开，四道橙色光筒同时展开，随后扩散出第二圈绿光。",
    },
    variants: {
      "ui/command-window": [], "ui/ailment-flash": [],
      "ui/action-caption": captionList("therion3", [["战斗", 450], ["防御", 1580], ["亚芬的使用技能已连续化。", 2980]]),
      "ui/hit-digits": [{ label: "普通" }, appearance("therion3", "弱点", 376, { amount: 519, palette: red })],
    },
    presets: {
      "weather/chapel-light": { room: 3, palette: ["#4f2310", "#71411c", "#b17731", "#e8b34f", "#ffd773", "#ffebac", "#fffce2"] },
      "ui/bp-spark": pip, "ui/hit-digits": { amount: 400 }, "ui/ailment-flash": { mark: "evasion", palette: teal },
      "impacts/weak-point": { amount: 519 },
      "ui/command-window": { formula: { base: 3, counts: [53,41,2,50,48,47,2], ingredients: [60,72,55,99,65], leaf: 3 } },
      "ui/battle-tally": { result: { gold: 9600, exp: 750, bonus: 75, jp: 500, hero: "亚芬", level: 52, start: 3733, cap: 5534, before: 12574 } },
      "ui/break-bonus": { amount: 75 }, "ui/level-rise": { level: 39 },
      "arcane/shackle-foe": left, "moves/sword-cleave": left,
      "fire/ignis-ardere": left, "moves/amputate": left,
    },
  },
  therion4: {
    title: "泰里翁第四章", tags: ["therion", "泰里翁", "第四章", "P37", "达留斯"],
    shared: {
      "ui/initiative": 5125, "ui/bp-spark": 5130, "transitions/battle-focus": 5850,
      "ui/hit-digits": 5891, "ui/mark-target": 6000, "ui/action-caption": 6010, "ui/weakness-panel": 5984,
      "impacts/weak-point": 6020, "ui/order-shatter": 6556, "status/dazed-stars": 6599,
      "ui/turn-change": 6676, "ui/command-window": 7322, "ui/ailment-flash": 7241,
      "status/battle-boost": 8608, "holy/sp-fruit": 9246, "spawn/steward-fall": 17681,
      "moves/apothecary-chop": 6016, "impacts/guard-break": 6556, "moves/wide-sweep": 7049,
      "status/guard-flash": 16511, "shadow/battle-focus": 16728,
      "ui/battle-tally": 17783, "ui/break-bonus": 17790,
    },
    aliases: {
      "shadow/battle-focus": "达留斯集中注意力", "status/blue-command": "达留斯发出了怒吼",
      "ui/weakness-lock": "达留斯调整了姿势",
      "ui/ailment-flash": "蝙蝠 · 图标点亮", "moves/apothecary-chop": "战斗 · 斧",
      "holy/sp-fruit": "HP 自动回复", "spawn/steward-fall": "达留斯退场",
    },
    descriptions: {
      "shadow/battle-focus": "达留斯喊出要夺走一切后，深紫烟焰在脚边翻滚，亮色火苗持续盘旋。",
      "ui/battle-tally": "获得 15,000 金、1,500 经验、150 击破奖励和 1,000 JP。以泰里翁为例，经验从 5,911 增至 7,561。",
      "ui/break-bonus": "额外经验 +150 亮起，青白星点沿着击破要害字样滑行。亮线先擦过上方的字，再向两端收散。",
      "status/blue-command": "两圈冰蓝波纹从脚下推开，亮白光粒喷向两侧，转蓝后消散。",
      "moves/aeber-claw": "青焰升起，三道平行爪痕掠过达留斯，最后合成一次金色冲击。终结一击延长命中停顿。",
      "ui/action-caption": caption, "ui/bp-spark": bpText, "ui/ailment-flash": badge,
      "ui/weakness-panel": "斧击命中，护盾从 4 降为 3，第三格迸出冰蓝色闪光，问号变成斧头。",
      "holy/sp-fruit": "绿色光筒从身体中段收向脚底，化成一圈波纹，亮色光屑向四周飞散。",
      "ui/weakness-lock": "护盾从 4 增至 6，再增至 8。第三次维持 8 点护盾，红锁移到第一、四、五格。",
    },
    variants: {
      "moves/amputate": [],
      "moves/aeber-claw": [{ label: "单目标", exportName: "solo" }, { label: "终结一击", exportName: "finisher" }],
      "ui/command-window": [], "ui/ailment-flash": [],
      "ui/action-caption": captionList("therion4", [["战斗", 6010], ["夺回了道具！", 6605], ["横扫", 7030], ["防御", 16510]]),
      "ui/hit-digits": [
        { label: "普通" }, appearance("therion4", "弱点", 6020, { amount: 675, palette: red }),
        appearance("therion4", "终结一击", 17636, { amount: 16491, palette: red }),
      ],
      "weather/chapel-light": [
        { label: "礼堂", options: { room: 4 } },
        { label: "战场", options: { room: 5 }, sourceFrames: { therion4: 5071 } },
      ],
      "ui/weakness-lock": [
        pose("护盾 4 → 6", 6990, 1), pose("护盾 6 → 8", 10150, 2), pose("更换锁位", 15080, 3),
      ],
    },
    presets: {
      "moves/apothecary-chop": left, "moves/hp-thief": left, "arcane/bat-curse": left,
      "moves/steal-sp": left, "moves/aeber-claw": left, "moves/amputate": left,
      "arcane/wind-powder": left, "status/blue-command": { defocus: 0 }, "ui/weakness-lock": { phase: 1 },
      "ui/battle-tally": { result: { gold: 15000, exp: 1500, bonus: 150, jp: 1000, hero: "泰里翁", level: 70, start: 5911, cap: 19308, before: 41456 } },
      "ui/break-bonus": { amount: 150 },
      "ui/bp-spark": pip, "ui/hit-digits": { amount: 1260 }, "ui/ailment-flash": { mark: "bat" },
      "impacts/weak-point": { amount: 675 }, "ui/weakness-panel": { slot: 2 },
      "ui/command-window": { formula: { base: 3, counts: [89,81,75,69,47,83,79], ingredients: [74,86,81,78,94], leaf: 4 } },
      "holy/sp-fruit": { palette: ["#125039", "#378843", "#6cde48", "#a4fc53", "#cfff87", "#ecffce", "#ffffff"] },
    },
  },
};
