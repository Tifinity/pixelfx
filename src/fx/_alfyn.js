// P01 reference positions are zero-based video frames. A shared effect can
// belong to two timelines without changing its own animation clock.
export const alfyn = (frame, ...tags) => ({
  sourceFrames: { alfyn: frame }, fps: 30, tags: ["alfyn", "亚芬", "药师", "八方旅人", "P01", ...tags],
});
// 30 increments of 1/30 can land just short of a second. Snap both
// sides of a loop boundary before sampling noise or a moving sprite.
export function cycle(t, period) {
  const ph = t / period - Math.floor(t / period);
  return ph < 1e-8 || ph > 1 - 1e-8 ? 0 : ph;
}
export const lime = ["#174927", "#33832e", "#68b539", "#98dc56", "#c2fb7a", "#e7ffb5", "#ffffe5"];

// Frame zero is the first decoded frame. A single effect can be shared by
// the three journeys without duplicate modules or duplicated reviews.
export function journey(p16, p18, p38, ...tags) {
  const sourceFrames = {}, labels = ["alfyn", "亚芬", "药师", "八方旅人"];
  for (const [key, id, label, at] of [
    ["alfyn2", "P16", "第二章", p16], ["alfyn3", "P18", "第三章", p18], ["alfyn4", "P38", "第四章", p38],
  ]) {
    if (at == null) continue;
    sourceFrames[key] = at;
    labels.push(id, label);
  }
  return { sourceFrames, fps: 30, tags: [...labels, ...tags] };
}
