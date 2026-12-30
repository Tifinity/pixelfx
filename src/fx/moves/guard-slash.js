import { READY, clamp, fit } from "../../core/index.js";
import { chapter } from "../_chapter.js";
import { sweep, cut, impact, scatter } from "./_blade.js";

// Frames at 30 Hz from the guard's glint. The sword arc overlaps the
// distant cut for one frame, with no projectile crossing the gap.
const FPS = 30, SWING = 2, HIT = 6, TARGET = 128;

export const meta = {
  name: "乱斩 · 卫兵普攻",
  desc: "持盾卫兵原地挥剑一次。三条象牙白弧线沿剑锋掠过，斜向刀光在目标身上张开，裂成一扇金色火星。",
  ...chapter(272, "move", "sword", "slash", "shield", "gold", "Guard slash", "普攻", "普通攻击", "乱斩", "卫兵", "one-shot"),
  size: [336, 148],
  origin: [36, 110],
  duration: 28 / FPS,
  loop: false,
  bg: "ground",
  actor: 2,
  options: { palette: ["#8c3821", "#df622a", "#ffa348", "#ffcb6b", "#ffe6a2", "#fff5cc", "#ffffff"], seed: 12, guardScale: 1 },
};

const guard = { ...READY, weapon: "sword", sa: -0.18, wl: 0.77, offWeapon: "shield", sb: 0,
  fx: 3, fy: -21, bx: 14, by: -22, lean: 4, crouch: 4, ffx: 9, fbx: -10 };
const lift = { ...guard, lean: -2, fx: -5, fy: -32, bx: 12, sa: -2.3, wl: 0.68 };
const high = { ...guard, lean: 2, fx: 13, fy: -31, sa: -0.45, wl: 0.85 };
const reach = { ...guard, lean: 5, fx: 17, fy: -25, sa: 0.14, wl: 0.76, bx: 11, by: -21 };
const low = { ...reach, crouch: 5, lean: 6, fx: 15, fy: -20, sa: 0.45, wl: 0.7, toeB: true };

export const act = {
  target: { x: TARGET },
  poses: [
    // Keep accumulated 1/30 and 1/60 s steps on the release side of the keys.
    [-6 / FPS + 1e-9, guard],
    [0, lift],
    [SWING / FPS, high, "snap"],
    [(SWING + 1) / FPS, reach, "snap"],
    [(SWING + 2) / FPS, low, "snap"],
    [HIT / FPS, low],
    [(HIT + 4) / FPS, { ...guard, fx: 10, fy: -19, sa: 0.12 }],
    [(HIT + 8) / FPS, guard],
    [meta.duration, guard],
  ],
  hits: [{ t: HIT / FPS, shake: 0.14, amp: 1.5, flash: 0, push: 1.45, straw: 0 }],
};

export function draw(p, t, o) {
  const C = fit(o.palette, 7), frame = t * FPS + 1e-7;
  const scale = clamp(o.guardScale, 0.1, 8);
  const flash = frame < 1 ? 0.65 * (1 - frame) : frame >= 3 && frame < 6 ? 0.36 : 0;
  if (flash) p.glow(5 * scale, -26 * scale, 20 * scale, C[5], flash);
  sweep(p, C, frame - SWING, scale);
  const [x, y] = o.contact ?? [TARGET, -23];
  const f = frame - HIT;
  cut(p, C, x, y, f);
  impact(p, C, x, y, f - 3, o.seed);
  if (f > 13) scatter(p, C, x, y, f - 3);
}
