import { chapters, variantsFor } from "./chapters.js";

// Group the stroke, not the hit count. Each version keeps its own module,
// poses, source clock, palette and review. Order here sets the library cover.
const groups = [
  ["斜斩", "guard-slash", "steward-cut", "sword-cleave", "axe-chop", "apothecary-chop", "triple-rend"],
  ["横扫", "wide-sweep", "twin-sweep", "item-theft"],
  ["夺取 HP / SP", "drain-hp", "drain-sp"],
  ["吸血 / 吸魔匕首", "hp-thief", "steal-sp"],
  ["死里求生斩", "last-stand", "last-stand-cleave"],
];

export function galleryCards(effects) {
  const byId = new Map(effects.map(fx => [fx.id, fx]));
  const grouped = new Map();
  for (const [title, ...ids] of groups) {
    const members = ids.map(id => byId.get("moves/" + id)).filter(Boolean);
    const card = { title, members };
    for (const fx of members) grouped.set(fx, card);
  }
  return effects.flatMap(fx => {
    const card = grouped.get(fx);
    if (!card) return [{ members: [fx] }];
    return card.members[0] === fx ? [card] : [];
  });
}

export const moveName = (fx, chapter) => chapters[chapter]?.aliases?.[fx.id] ?? fx.name;

// A merged card has one row of buttons, including any existing finishers.
export function cardVersions(members, chapter) {
  const combined = members.length > 1;
  return members.flatMap(item => {
    const variants = variantsFor(item, chapter);
    if (!variants.length) return combined ? [{ item, index: 0, label: moveName(item, chapter) }] : [];
    return variants.map(({ label }, index) => ({ item, index, label }));
  });
}
