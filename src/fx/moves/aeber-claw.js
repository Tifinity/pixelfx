import { READY, fit, Rng, lerp, smooth } from "../../core/index.js";
import { frame, gold, glint, track, hit, echo } from "../_chapter.js";
import { episode, trios, targets } from "../_therion.js";
import { spiritFire, spirit } from "../_divine.js";
import { impact, streak } from "./_blade.js";
import { embers } from "../_plumes.js";

export const meta = {
  ...episode(2745, null, 9135, "divine", "thief", "奥义", "盗贼", "钩爪", "全体", "one-shot"),
  name: "盗公子埃伯尔的钩爪",
  desc: "青焰绕身，敌阵染成赤金。三道平行爪痕由细至粗贯穿全场，收光后整排目标同时受击，金色碎环向外扩开。",
  size: [391, 167], origin: [70, 117], duration: 94 / 30, loop: false, bg: "ground", actor: 2,
  options: { palette: gold, seed: 176, flame: spirit },
};

const rest = { ...READY, weapon: "dagger", sa: -0.6, lean: 2, bx: 10, by: -26 };
const up = { ...rest, fx: -7, fy: -32, sa: -2.72, bx: 10, by: -19, lean: -3, crouch: 2 };
const low = { ...rest, crouch: 6, lean: 6, fx: 18, fy: -19, sa: 0.17, bx: -6, by: -21, ffx: 10, fbx: -9 };
export const act = {
  targets: targets(trios), follow: 0,
  poses: track([[-6, rest], [7, up], [14, up], [16, low, "snap"], [31, low],
    [37, { ...up, sa: -1.56 }], [40, { ...low, fy: -29 }, "snap"], [52, low], [63, rest]]),
  hits: [{ ...hit(65, 3.3, 2.1), shake: 0.28 }],
};

export function drawBack(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  spiritFire(p, fit(o.flame, 7), f, o.seed, true, 86);
  const glow = smooth(14, 17, f) * (1 - smooth(40, 61, f));
  if (glow <= 0) return;
  const R = new Rng(o.seed + 100);
  for (const x of o.contacts ?? trios) {
    p.glowLine(x - 4, -49, x, -7, 45, C[2], 0.9 * glow);
    p.glow(x, -26, 77, C[1], 0.52 * glow);
  }
  for (let j = 0; j < 39; j++) {
    const x = R.range(32, 265), y = R.range(-71, 2), k = glow * (0.56 + 0.42 * Math.sin(x + 0.33 * f));
    const d = R.range(6, 43);
    p.line(x - d, y, x, y, C[j % 3 ? 3 : 5], u => u * k);
  }
}

function grooves(p, C, f) {
  const k = smooth(34, 41, f) * (1 - smooth(46, 53, f));
  if (k <= 0) return;
  for (const [i, y] of [-65, -34, -5].entries()) {
    const z = smooth(34 + i, 40 + i, f), end = 23 + 254 * z;
    const w = 1 + 3.2 * k;
    p.glowLine(-7, y, end, y, 19, C[2], k * 0.85);
    p.glowLine(-7, y, end, y, 8, C[4], k * 1.18);
    streak(p, C, 0, y, 1, 0, -32, end + 9, w, k);
    for (let n = -2; n <= 2; n++) p.line(-4, y + n, end, y + n, C[6], k * (1 - 0.24 * Math.abs(n)));
    glint(p, C, lerp(18, end, z), y, 9, k, 2);
  }
}

export function draw(p, t, o) {
  const f = frame(t), C = fit(o.palette, 7);
  spiritFire(p, fit(o.flame, 7), f, o.seed, false, 86);
  grooves(p, C, f);
  const xs = o.contacts ?? trios;
  for (const [i, x] of xs.entries()) {
    const y = xs.length === 1 ? -26 : [-19, -25, -32][i] ?? -24;
    const light = smooth(14, 17, f) * (1 - smooth(46, 65, f));
    if (light > 0) {
      p.glow(x, y, 48, C[3], light * 0.56);
      p.glow(x, y, 25, C[4], light * (1 - smooth(16, 36, f)));
      glint(p, C, x, y, 27, light * (1 - smooth(16, 28, f)), 2.3);
    }
    const a = f - 65;
    impact(p, C, x, y, a, o.seed + i);
    echo(p, C, x, y, (a - 6) * 0.72, 54 + i * 4, i * 0.6);
    embers(p, C, x, y, a - 9, o.seed + i, 22, 71, 19);
  }
}

// The three slashes cross the whole field regardless of party size. Only
// the contact bursts, and the hang time on the finishing blow, change.
function formation(xs, sourceFrames, hang = 0) {
  function time(t) {
    const f = t * 30;
    if (!hang || f < 66) return t;
    if (f >= 74 + hang) return t - hang / 30;
    return (66 + 8 * ((f - 66) / (8 + hang)) ** 0.52) / 30;
  }
  return {
    meta: { ...meta, sourceFrames, duration: meta.duration + hang / 30, options: { ...meta.options, contacts: xs } },
    act: { ...act, targets: targets(xs) },
    drawBack(p, t, o) { drawBack(p, time(t), o); },
    draw(p, t, o) { draw(p, time(t), o); },
  };
}
export const pair = formation([112, 193], { therion2: 5869 });
export const solo = formation([154], { therion4: 9135 });
export const finisher = formation([154], { therion4: 17570 }, 33);
