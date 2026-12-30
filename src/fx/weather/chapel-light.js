import { fit, Rng, smooth, TAU, fract, noise, lerp, mix } from "../../core/index.js";
import { episode } from "../_therion.js";
import { rows, clip } from "./_lib.js";

export const meta = {
  ...episode(0, 0, 0, "场景", "穿窗光", "浮尘", "流沙", "光束", "weather", "ambient", "loop"),
  name: "礼堂 · 窗光与浮尘",
  desc: "冷白光穿过高窗，宽窄不同的光柱斜照向台阶。灰蓝薄雾在低处漂移，近处的浮尘化成朦胧的光斑。",
  size: [320, 180], origin: [160, 125], duration: 6, loop: true, bg: "dark",
  options: { palette: ["#101b43", "#293867", "#537cc8", "#8897bf", "#c9d5f8", "#ecf3ff", "#ffffff"], seed: 114, room: 4 },
};

// Beam origin, slope, half width, intensity and range. The manor's windows
// sit low on the right wall. The sand falls vertically behind the fighters.
const beams = {
  2: [[104,-58,-1.25,19,0.38,56],[118,-56,-1.19,9,0.21,52],[136,-41,-1.1,17,0.18,58]],
  3: [[-71,-132,0,17,0.48,101],[-28,-132,0.018,12,0.25,109],[2,-132,0,9,0.24,97],[67,-132,0.015,24,0.49,95]],
  4: [[-132,-120,0.92,17,0.25,107],[-103,-137,0.71,42,0.47,124],[-63,-140,0.66,18,0.37,128],
      [-30,-142,0.59,32,0.53,121],[6,-132,0.56,21,0.34,91]],
  5: [[-96,-135,0.32,26,0.17,96],[-70,-130,0.41,34,0.37,103],[-21,-128,0.34,19,0.23,100],
      [-3,-127,0.33,27,0.28,101],[26,-132,0.28,17,0.29,111]],
  6: [[-98,-134,0.2,26,0.08,113],[-21,-141,0.22,14,0.17,123],[23,-137,0.29,30,0.14,141],
      [41,-135,0.32,15,0.23,146],[57,-145,0.34,8,0.17,121]],
};

export function create(o) {
  const C = fit(o.palette, 7), room = beams[o.room] ? o.room : 4;
  const gold = room === 3, hall = room === 2;
  const shafts = beams[room].map(([x, y, slope, width, light, range], index) => {
    const striae = Array.from({ length: 201 }, (_, i) => 0.98 + 0.075 * noise(i / 8, o.seed + index) + 0.027 * noise(i / 2, o.seed));
    return { x, y, slope, width, light, range, striae };
  });
  const R = new Rng(o.seed);
  const dust = Array.from({ length: gold ? 243 : hall ? 28 : 68 }, (_, i) => {
    const shaft = shafts[i % shafts.length], z = R.next();
    return { phase: R.next(), z, size: gold ? 0.38 + 0.82 * z : 0.50 + z ** 6 * 2.4,
      x: gold ? shaft.x + R.range(-1, 1) * 0.73 * shaft.width : hall ? R.range(1, 104) : R.range(-83, 99),
      y: hall ? R.range(-62, -7) : R.range(-124, 0), drift: R.range(-23, 18), fall: R.range(16, 41) };
  });
  return { draw(p, t) {
    const phase = fract(t / meta.duration), a = phase * TAU;
    const q = clip(p, meta), haze = 0.5 + 0.48 * Math.sin(a);
    const wave = shafts.map((_, i) => 1 + 0.052 * Math.sin(a + 1.36 * i));
    const fog = hall ? [[30, -27, 69, C[3], 0.28], [14, -15, 38, C[5], 0.17 + haze * 0.04]] :
      [[-24 + 15 * haze, -46, 103, C[gold ? 2 : 4], gold ? 0.19 : 0.42], [21 - 10 * haze, -9, 107, C[2], gold ? 0.16 : 0.28]];
    if (!hall) for (let i = 0; i < 4; i++) fog.push([-87 + 41 * i + 26 * Math.cos(a + i),
      9 + 17 * Math.sin(a + i * 3), 49, C[3], gold ? 0.05 : 0.106]);
    rows(p, meta, -125, 54, (y, row) => {
      for (let i = 0; i < shafts.length; i++) {
        const s = shafts[i], u = (y - s.y) / s.range;
        if (u <= 0 || u >= 1.25) continue;
        const x = 160 + s.x + (y - s.y) * s.slope;
        const r = s.width * (gold ? 1 : 0.66 + 0.48 * u);
        const k = smooth(0, 0.23, u) * (1 - smooth(0.52, 1.25, u)) * s.light * wave[i];
        const end = Math.min(320, x + r);
        for (let j = Math.max(0, Math.floor(x - r)); j < end; j++) {
          const v = (j + 0.5 - x) / r;
          if (v <= -1 || v >= 1) continue;
          row.l[j] = C[4];
          row.k[j] += k * (1 - v * v) ** 2 * s.striae[Math.round(100 + v * 100)];
        }
      }
      // Fold the six large, overlapping halos into the same scanline.
      for (const [x, cy, r, color, gain] of fog) {
        const dy2 = ((y - cy) / r) ** 2;
        if (dy2 >= 1) continue;
        const radius = Math.sqrt(1 - dy2) * r, centre = x + 160, end = Math.min(320, centre + radius);
        for (let j = Math.max(0, Math.floor(centre - radius)); j < end; j++) {
          const d = Math.sqrt(dy2 + ((j + 0.5 - centre) / r) ** 2);
          const k = gain * (1 - d) ** 2;
          if (k <= 0.004) continue;
          const base = row.k[j];
          row.l[j] = base ? mix(row.l[j], color, k / (base + k)) : color;
          row.k[j] += k;
        }
      }
    });
    for (let i = 0; i < dust.length; i++) {
      const d = dust[i], u = fract(phase * (gold ? 2 + i % 3 : 1) + d.phase);
      const y = gold ? lerp(-128, -19, u) : d.y + d.fall * u + d.z * 3 * Math.sin(a + i);
      const x = d.x + (gold ? 0.63 : 4) * Math.sin(2 * a + i) + (gold ? 0 : d.drift * u);
      const k = smooth(0, 0.12, u) * (1 - smooth(0.7, 1, u)) * (0.64 + 0.30 * Math.cos(a * 3 + i));
      const b = k * (gold ? (i % 4 === 0 ? 0.51 : i % 4 === 3 ? 0.27 : 0.093) : hall ? 0.43 : 1), r = d.size;
      q.glow(x, y, 3.2 * r + 2, C[gold ? 4 : 3], b * 0.84);
      if (r > 1.62) q.glow(x, y, r * 2, C[5], b * 0.94);
      else q.blend(x, y, C[6], b);
      if (gold && i % 3 === 1) q.blend(x, y - 1, C[4], b * 0.53);
    }
  } };
}
