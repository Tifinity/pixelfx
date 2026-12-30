// Tidal tsunami: high-impact RPG ultimate wave —
// tight undertow crouch -> explosive forward-leaning cliff of water with thick heavy overhang,
// ripping speed streaks & roaring foam bore -> crushing overhead slam with whiteout shock-arc
// & towering violent geyser -> raging horizontal whitewater torrent -> crisp receding surf.
import { Particles, Lights, P, Rng, fit, clamp, smooth, ease, noise, noise2, WHITE } from "../../core/index.js";
import { WATER, Drops, Ripples, Mist, billow } from "./_lib.js";

const D = 2.55, CAST = 0.16, CRASH = 0.68, DIST = 162, SY = 0.22;

export const meta = {
  name: "Tidal tsunami",
  desc: "A heavy, forward-leaning cliff of ocean water erupts and rockets across the floor, slamming down in a blinding whiteout crash and raging whitewater torrent.",
  tags: ["water", "tsunami", "wave", "tidal", "ultimate", "aoe", "directional", "ground", "one-shot"],
  size: [404, 164],
  origin: [68, 136],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  options: { palette: WATER, dist: DIST, seed: 173 },
};

export function create(o) {
  const C = fit(o.palette, 8), R = new Rng(o.seed), S = o.seed, MAX_X = o.dist;
  const ps = new Particles({ rng: R }), mist = new Mist(), lights = new Lights(), rings = new Ripples({ sy: SY });
  const puffs = [], streaks = [], plinks = [];
  const drops = new Drops({
    sy: SY,
    g: 980,
    drag: 0.28,
    onLand(d) {
      rings.add(d.x, d.z, 0.8, 2.8 + d.s * 2.4, 0.28 + d.s * 0.08, { n: 1, k: 0.92, hot: 0.05 });
      plinks.push({ x: d.x, y: d.z * SY, age: 0 });
    },
  });

  let t = 0, castDone = false, crashed = false;

  // Violent acceleration: tight crouch during CAST, then rockets forward into CRASH, then torrent blasts onward
  const surgeU = (tt) => clamp((tt - CAST) / (CRASH - CAST));
  const frontX = (tt) => {
    if (tt < CAST) return -14 - 8 * ease.outQuad(tt / CAST); // recoil / pull-back before launch!
    if (tt < CRASH) return -22 + (MAX_X + 22) * Math.pow(surgeU(tt), 1.55);
    return MAX_X + 92 * ease.outCubic(clamp((tt - CRASH) / 0.92));
  };

  // Massive towering height: snaps up fast to 88 px heavy wall, slams down at CRASH into a foaming bore that eases down organically
  const wallH = (tt) => {
    if (tt < CAST) return 6 + 22 * ease.inQuad(tt / CAST);
    if (tt < CRASH) return 28 + 60 * ease.outCubic(clamp((tt - CAST) / 0.26));
    const post = clamp((tt - CRASH) / 0.22);
    const bore = 24 * Math.pow(1 - clamp((tt - CRASH - 0.08) / 1.05), 1.65);
    return 88 * Math.pow(1 - post, 2.2) + bore;
  };

  // How aggressively the entire upper cliff leans forward and hooks down over the ground
  const curlAmount = (tt) => (tt < CAST ? 0 : tt < CRASH ? ease.inCubic(surgeU(tt)) : 1);

  const puff = (x, y, vx, vy, r0, r1, life, delay = 0) =>
    puffs.push({ x, y, vx, vy, r0, r1, life, max: life, delay });

  const addStreak = (x, y, vx, vy, len, life, c = WHITE) =>
    streaks.push({ x, y, vx, vy, len, life, max: life, c });

  // Layer 1 (Back): Heavy dark-indigo secondary ocean mass surging behind for depth & sheer tonnage
  function drawBackMass(p, fade) {
    if (t < CAST * 0.6) return;
    const fx = frontX(t) - 34;
    const H = wallH(t) * 0.72 * (1 - smooth(CRASH, CRASH + 0.35, t));
    if (H < 3) return;
    const xMin = Math.max(-64, Math.floor(fx - 125));
    const xMax = Math.min(326, Math.ceil(fx + 50));
    for (let X = xMin; X < xMax; X++) {
      const x = X + 0.5;
      const edge = smooth(-64, -36, x) * (1 - smooth(294, 326, x));
      if (edge <= 0) continue;
      const dx = x - fx;
      const h = H * Math.exp(-Math.pow(Math.abs(dx / (dx < 0 ? 78 : 34)), 1.7));
      if (h < 1) continue;
      const a = fade * edge * 1.25;
      for (let Y = Math.floor(-h); Y < 0; Y++) {
        const u = (Y + h) / Math.max(1, h);
        const st = noise2(x * 0.14 - t * 9, Y * 0.45, S + 21);
        const c = (Y + h) < 1.3 ? C[3] : st > 0.45 && u < 0.5 ? C[2] : u < 0.4 ? C[1] : C[0];
        p.dot(X, Y, c, a);
      }
    }
  }

  // Layer 2 (Hero): Heavy, forward-sheared collapsing cliff of ocean water (NOT a skinny bell curve!)
  // Uses row-by-row horizontal spans so the entire upper body leans forward aggressively and hooks downward!
  function drawTsunamiWall(p, fade) {
    const H = wallH(t);
    if (H < 2) return;
    const fx = frontX(t);
    const curl = curlAmount(t);
    const isCrashing = t >= CRASH;

    // During post-crash, it transforms into a foaming whitewater torrent that spreads, flattens and settles naturally
    if (isCrashing) {
      const postK = 1 - smooth(CRASH + 0.45, CRASH + 1.25, t);
      if (postK <= 0.02) return;
      const x0 = Math.max(-62, Math.floor(fx - 165));
      const x1 = Math.min(324, Math.ceil(fx + 14));
      for (let X = x0; X < x1; X++) {
        const x = X + 0.5;
        const edge = smooth(-62, -36, x) * (1 - smooth(292, 324, x));
        if (edge <= 0) continue;
        const dFront = fx - x;
        if (dFront < -10) continue;
        // Steep turbulent bore nose that gradually relaxes into a flat, wide wash-out sheet
        const spread = 96 + 48 * smooth(CRASH, CRASH + 0.9, t);
        const nose = dFront < 0 ? Math.max(0, 1 + dFront / 10) : Math.exp(-Math.pow(dFront / spread, 1.35));
        const chop = noise(x * 0.22 - t * 14, S + 31) * 2.8 * postK;
        const h = Math.max(0, H * nose + chop);
        if (h < 0.8) continue;
        const a = fade * edge * postK * 1.35;
        for (let Y = Math.floor(-h); Y < 0; Y++) {
          const depth = Y + h;
          const u = depth / Math.max(1, h);
          const rush = noise2(x * 0.16 - t * 16, Y * 0.5, S + 32);
          let c;
          if (depth < 2.0 || (dFront < 14 && rush > -0.15)) c = rush > 0.15 ? WHITE : C[6];
          else if (depth < 4.8 || rush > 0.35) c = C[5];
          else if (u < 0.5) c = C[4];
          else if (u < 0.78) c = C[3];
          else c = C[1];
          p.dot(X, Y, c, a);
        }
      }
      return;
    }

    // Main advancing cliff of water: smooth rounded overhanging arch (ZERO flat horizontal cutoff!)
    const yTop = Math.floor(-H - 4);
    for (let Y = yTop; Y < 0; Y++) {
      const y = Y + 0.5;
      const v = -y / Math.max(1, H); // 0 at floor, 1 at crest apex
      if (v < 0 || v > 1.0) continue;

      // Smooth rounded crest cap so backEdge and frontEdge converge organically at v -> 1
      const cap = Math.sqrt(Math.max(0, 1 - v * v));
      const rearSpan = (76 + 52 * ease.outCubic(clamp(t / CRASH))) * Math.pow(cap, 0.85);
      // Concave hollowed barrel mid-face + thick muscular forward overhang near the upper shoulder
      const hollow = -18 * Math.sin(v * Math.PI) * (0.35 + 0.65 * curl);
      const thrust = (22 + 52 * curl) * Math.pow(v, 1.45) * (0.35 + 0.65 * Math.sin(v * Math.PI * 0.82));
      const crownX = fx + (20 + 46 * curl);
      // Blend smoothly into the curved crown peak as v -> 1
      const frontEdge = fx + hollow + thrust + (18 + 10 * curl) * cap + noise(v * 7 - t * 14, S + 11) * 2.0;
      const backEdge = Math.min(frontEdge - 2, crownX - rearSpan - 22 * (1 - v) + noise(v * 5 - t * 9, S + 12) * 1.8);

      const x0 = Math.max(-64, Math.floor(backEdge));
      const x1 = Math.min(324, Math.ceil(frontEdge));
      if (x1 <= x0) continue;

      for (let X = x0; X < x1; X++) {
        const x = X + 0.5;
        const edge = smooth(-64, -36, x) * (1 - smooth(292, 324, x));
        if (edge <= 0) continue;
        const span = Math.max(1, frontEdge - backEdge);
        const rel = (x - backEdge) / span; // 0 at back, 1 at front face
        const dFront = frontEdge - x;
        const dTop = (1 - v) * H;

        // Ripping high-speed horizontal/diagonal flow streaks inside the water mass
        const streak = noise2(x * 0.14 - t * 18 - v * 3.2, y * 0.48 + x * 0.05, S + 2);
        const vein = noise2((x * 0.6 - y * 0.45) * 0.55 - t * 12, y * 0.16 + t * 8, S + 3);
        const a = fade * edge * 1.38;

        let c;
        // Thick roaring white crest & breaking front lip
        if (dTop < 3.6 + (rel > 0.6 ? 5.0 * curl : 0) && rel > 0.25) {
          c = dTop < 2.2 || vein > -0.15 ? WHITE : C[6];
        } else if (dFront < 3.2 && v > 0.22) {
          c = v > 0.52 || vein > 0.05 ? WHITE : C[6];
        } else if (rel > 0.64 && v > 0.34 && v < 0.88) {
          // Sunlit glowing aqua throat stretched tight inside the concave face
          c = vein > 0.42 ? C[6] : vein > 0.05 ? C[5] : C[4];
        } else if (rel > 0.54 && v < 0.46 + vein * 0.14) {
          // Deep dark high-contrast barrel shadow under the overhanging cliff (organic diagonal edge)
          c = vein > 0.38 ? C[3] : v < 0.22 + vein * 0.08 ? C[1] : C[2];
        } else {
          // Heavy ocean body with fast-shearing wind & current bands
          const lvl = streak > 0.50 && v > 0.32 ? 4
            : streak > 0.16 || v > 0.72 ? 3
            : v > 0.36 ? 2
            : v > 0.14 ? 1 : 0;
          c = C[lvl];
        }
        p.dot(X, Y, c, a);
      }
    }

    // Thick, muscular plunging lip seamlessly extending from the rounded crest shoulder
    if (curl > 0.06) {
      const tipBaseX = fx + 18 + 44 * curl;
      const tipBaseY = -H * 0.90;
      const hookLen = (14 + 58 * Math.pow(curl, 1.3));
      const cells = new Map();
      for (let s = 0; s <= 1; s += 0.01) {
        const px0 = tipBaseX + s * (22 + 22 * curl) - s * s * (12 * curl);
        const py0 = tipBaseY - 9 * Math.sin(s * Math.PI) + s * s * hookLen;
        const thick = (23 - 8 * s) * (0.5 + 0.5 * curl) + noise(s * 12 - t * 18, S + 15) * 2.4;
        for (let q = -0.5; q <= 0.5; q += 0.40 / Math.max(1, thick)) {
          const px = px0 + q * thick * 0.80;
          const py = py0 + q * thick * 0.85;
          const ix = Math.floor(px), iy = Math.floor(py);
          if (iy >= 0) continue;
          const key = iy * 1024 + ix;
          const c = q < -0.10 || s > 0.70 ? WHITE : q < 0.14 ? C[6] : q < 0.34 ? C[5] : C[3];
          const cur = cells.get(key);
          if (!cur || q < cur.q) cells.set(key, { x: px, y: py, c, q });
        }
      }
      for (const cell of cells.values()) p.px(cell.x, cell.y, cell.c);
    }
  }

  // Flooded sea floor along y = 0: spreads ahead of the wave, then organically ebbs & breaks into glinting dashes
  function drawSea(p, fade) {
    const ebb = smooth(CRASH + 0.55, D - 0.08, t);
    const lead = Math.min(324, Math.max(36, frontX(t) + 58 - ebb * 36));
    const tail = -62 + ebb * 86;
    if (lead <= tail + 4) return;
    for (let X = Math.floor(tail); X < lead; X++) {
      const x = X + 0.5;
      const edge = smooth(tail, tail + 28, x) * (1 - smooth(lead - 28, lead, x));
      const a = fade * edge * (1 - ebb * 0.75);
      if (a <= 0.02) continue;
      // As the sea ebbs, break the surface line organically into thinning glinting patches instead of popping off uniformly
      const patch = noise(x * 0.12 - t * 1.4, S + 9);
      if (ebb > 0.15 && patch < -1.0 + ebb * 1.95) continue;
      const g = noise(x * 0.25 - t * (9.5 - 6.5 * ebb), S + 4);
      p.dot(X, 0, g > 0.42 ? C[6] : C[4], a * 1.2);
      p.blend(x, 1.5, C[2], 0.65 * a);
      p.blend(x, 2.5, C[1], 0.48 * a);
      p.blend(x, 3.5, C[0], 0.28 * a);
    }
  }

  return {
    update(dt) {
      t += dt;
      const fx = frontX(t), H = wallH(t), curl = curlAmount(t);

      // Phase 1: Snappy pressure gather & recoil shock before launch
      if (!castDone && t >= 0.01) {
        castDone = true;
        lights.add(-12, -12, 54, C[5], 0.85, 0.24);
        rings.add(-12, 0, 4, 48, 0.44, { n: 3, gap: 4, k: 1.2, hot: 0.12, glint: 1 });
        for (let i = 0; i < 14; i++) {
          addStreak(R.range(10, 72), -R.range(2, 22), -R.range(160, 280), -R.range(8, 30), R.range(8, 16), R.range(0.10, 0.18), R.chance(0.5) ? WHITE : C[6]);
        }
      }

      // Phase 2: Violent forward surge — tearing speed lines, heavy boiling foam bore & forward spray
      if (t >= CAST && t < CRASH) {
        // High-velocity horizontal speed-slash water streaks ripping off the crest and face
        if (R.chance(0.92)) {
          addStreak(fx + R.range(-18, 22), -R.range(6, H * 0.95), R.range(150, 320), R.range(-25, 35), R.range(10, 22), R.range(0.10, 0.22), R.chance(0.6) ? WHITE : C[6]);
        }
        // Heavy churning whitewater bore blasting ahead of the wall foot
        for (let i = 0; i < 2; i++) {
          if (R.chance(0.85)) {
            puff(fx + R.range(-6, 22), -R.range(1, 9), R.range(80, 210), -R.range(24, 95), R.range(2.0, 3.8), R.range(4.0, 7.6), R.range(0.24, 0.48));
          }
        }
        // Foam chunks ripping off the heavy curling overhang
        if (curl > 0.15 && R.chance(0.85)) {
          const lx = fx + 18 + 48 * curl + R.range(-6, 8);
          const ly = -H + 8 + 38 * curl * curl;
          puff(lx, ly, R.range(70, 180), -R.range(10, 65), R.range(1.6, 3.2), R.range(3.4, 6.2), R.range(0.22, 0.44));
          drops.add({
            x: lx, z: R.range(-6, 6), h: Math.max(2, -ly),
            vx: R.range(90, 210), vz: R.range(-24, 24), vh: R.range(-20, 85),
            s: R.chance(0.32) ? 3 : R.chance(0.55) ? 2 : 1, life: 0.95,
          });
        }
        if (R.chance(0.72)) {
          ps.spawn(P.FLAKE, fx + R.range(-12, 16), -H - R.range(0, 5), -R.range(40, 110), -R.range(6, 30), R.range(0.22, 0.42), R.chance(0.6) ? WHITE : C[6], R.range(0.7, 1.3));
        }
      }

      // Phase 3: CRUSHING OVERHEAD SLAM at CRASH!
      if (!crashed && t >= CRASH) {
        crashed = true;
        const X0 = fx + 44;
        lights.add(X0, -24, 62, WHITE, 0.92, 0.14);
        lights.add(X0, -22, 66, C[5], 0.95, 0.45);
        rings.add(X0, 0, 10, 74, 0.82, { n: 3, gap: 6, k: 1.35, hot: 0.16, glint: 1 });
        // Violent outward & upward water-slash streaks radiating from the slam
        for (let i = 0; i < 22; i++) {
          const ang = R.range(-Math.PI * 0.92, -0.08);
          const spd = R.range(150, 300);
          addStreak(X0 + R.range(-12, 10), -R.range(2, 16), Math.cos(ang) * spd + 35, Math.sin(ang) * spd * 0.85, R.range(10, 20), R.range(0.14, 0.26), R.chance(0.65) ? WHITE : C[6]);
        }
        // Massive towering upward water geyser + forward-blasting droplets
        for (let i = 0; i < 72; i++) {
          const a = R.range(-0.92, 0.28) * Math.PI, v = R.range(36, 135);
          drops.add({
            x: X0 + R.range(-16, 12), z: R.range(-9, 9), h: R.range(2, 18),
            vx: Math.cos(a) * v * 0.72 + 28, vz: Math.sin(a) * v * 0.48, vh: R.range(160, 380),
            s: R.chance(0.26) ? 3 : R.chance(0.45) ? 2 : 1, delay: R.range(0, 0.08), life: 1.15,
          });
        }
        // Huge boiling foam billows erupting upward and blasting forward
        for (let i = 0; i < 52; i++) {
          puff(X0 + R.range(-24, 16), -R.range(2, 22), R.range(-45, 185), -R.range(45, 215), R.range(2.2, 4.2), R.range(4.2, 8.4), R.range(0.36, 0.76), R.range(0, 0.09));
        }
        for (let i = 0; i < 16; i++) {
          mist.add(X0 + R.range(-20, 24), -R.range(4, 28), R.range(-20, 110), -R.range(12, 44), 5, R.range(13, 22), R.range(0.65, 1.05), R.chance(0.55) ? WHITE : C[6], 0.28, R.range(0, 0.12));
        }
      }

      // Phase 4: Raging horizontal whitewater torrent easing gradually into gentle settling surf & mist
      if (crashed && t < CRASH + 1.05) {
        const k = 1 - (t - CRASH) / 1.05;
        if (R.chance(0.92 * k)) {
          const sz = 0.55 + 0.45 * k;
          puff(fx + R.range(-48, 12), -R.range(1, 3 + 7 * k), R.range(30, 145) * k, -R.range(10, 56) * k, R.range(1.2, 2.8) * sz, R.range(2.4, 5.8) * sz, R.range(0.32, 0.64));
        }
        if (k > 0.35 && R.chance(0.65 * k)) {
          addStreak(fx + R.range(-36, 8), -R.range(2, 16), R.range(120, 240) * k, -R.range(4, 22), R.range(8, 18), R.range(0.10, 0.20), R.chance(0.5) ? WHITE : C[6]);
        }
        if (R.chance(0.24 * k)) {
          mist.add(fx + R.range(-32, 16), -R.range(2, 12), R.range(12, 48) * k, -R.range(4, 14), 3, R.range(8, 14), R.range(0.65, 1.05), C[6], 0.18 * k);
        }
      }

      // Update foam puffs
      for (let i = puffs.length - 1; i >= 0; i--) {
        const f = puffs[i];
        if (f.delay > 0) { f.delay -= dt; continue; }
        if ((f.life -= dt) <= 0) { puffs.splice(i, 1); continue; }
        f.vx -= f.vx * 2.6 * dt;
        f.vy += (260 - f.vy * 2.4) * dt;
        f.x += f.vx * dt;
        f.y = Math.min(f.y + f.vy * dt, -1);
      }
      // Update ripping water streaks
      for (let i = streaks.length - 1; i >= 0; i--) {
        const s = streaks[i];
        if ((s.life -= dt) <= 0) { streaks.splice(i, 1); continue; }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 1 - 1.8 * dt;
      }
      for (let i = plinks.length - 1; i >= 0; i--) if ((plinks[i].age += dt) > 0.10) plinks.splice(i, 1);

      drops.update(dt);
      rings.update(dt);
      mist.update(dt);
      ps.update(dt);
      lights.update(dt);
    },

    drawBack(p) {
      if (t >= D) return;
      const fade = smooth(0, 0.08, t) * (1 - smooth(D - 0.55, D - 0.06, t));
      drawSea(p, fade);
      rings.draw(p, C, -1);
      drawBackMass(p, fade);
      drops.draw(p, C, "back");
    },

    draw(p) {
      if (t >= D) return;
      const fade = smooth(0, 0.08, t) * (1 - smooth(D - 0.55, D - 0.06, t));
      drawTsunamiWall(p, fade);
      rings.draw(p, C, 1);

      // Lacy surf left trailing across the flooded battlefield, slowly thinning & perforating away
      const wakeK = smooth(0.14, 0.36, t) * (1 - smooth(CRASH + 0.55, D - 0.14, t));
      if (wakeK > 0.02) {
        const ebb = smooth(CRASH + 0.55, D - 0.10, t);
        const x0 = Math.floor(-56 + ebb * 72), x1 = Math.min(320, Math.floor(frontX(t) + 18 - ebb * 24));
        for (let X = x0; X < x1; X++) {
          const x = X + 0.5;
          const edge = smooth(x0, x0 + 24, x) * (1 - smooth(x1 - 24, x1, x));
          const n = 1 - Math.abs(noise2(x * 0.30 - t * 1.6, t * 0.65, S + 7)) * 4.2;
          const k = wakeK * edge;
          if (n > 1.08 - k * 1.12) p.px(X, 0, n > 1.35 - k * 0.9 ? WHITE : C[6]);
          if (n > 1.34 - k * 0.92) p.px(X, 1, C[5]);
        }
      }

      // Dynamic heavy boiling foam billows
      for (const f of puffs) {
        if (f.delay > 0) continue;
        const g = 1 - f.life / f.max;
        const r = (f.r0 + (f.r1 - f.r0) * ease.outCubic(g)) * (1 - smooth(0.62, 1, g));
        if (r > 0.7) billow(p, f.x, f.y, r, C);
      }

      // High-velocity ripping water speed streaks
      for (const s of streaks) {
        const k = clamp(s.life / s.max);
        const sp = Math.hypot(s.vx, s.vy) || 1;
        const dx = (s.vx / sp) * s.len * (0.4 + 0.6 * k);
        const dy = (s.vy / sp) * s.len * (0.4 + 0.6 * k);
        p.line(s.x - dx, s.y - dy, s.x, s.y, (u) => (u > 0.55 ? s.c : C[5]), k);
      }

      for (const q of plinks) {
        if (q.age < 0.05) p.px(q.x, q.y, WHITE);
        p.glow(q.x, q.y, 4, C[5], 0.24 * (1 - q.age / 0.10));
      }

      drops.draw(p, C, "front");

      // Hero crash whiteout flash + expanding shockwave splash arc right at CRASH!
      const cf = (t - CRASH) / 0.14;
      if (cf >= 0 && cf < 1) {
        const X0 = frontX(CRASH) + 44;
        if (cf < 0.55) {
          const fl = 1 - cf / 0.55;
          p.circle(X0, -10, 22 * fl, WHITE);
          p.ellipse(X0, 0, 46 * (0.5 + 0.5 * (1 - fl)), 5.5 * fl, (d) => (d < 0.65 ? WHITE : C[6]));
        }
        // Expanding violent water shock-arc blasting upward & forward
        const rad = 16 + 52 * ease.outQuart(cf);
        const arcA = 1 - cf;
        for (let a = -Math.PI * 0.92; a <= -0.05; a += 0.04) {
          const ax = X0 + Math.cos(a) * rad * 1.15;
          const ay = Math.sin(a) * rad * 0.85;
          if (ay < 0) {
            p.dot(ax, ay, cf < 0.35 ? WHITE : C[6], arcA);
            p.dot(ax - Math.cos(a) * 1.6, ay - Math.sin(a) * 1.6, C[5], arcA * 0.8);
          }
        }
      }

      ps.draw(p);
      mist.draw(p, C[5]);
      lights.draw(p);

      // High-energy light riding the crushing wave face
      const fx = frontX(t);
      if (t < CRASH) {
        const H = wallH(t);
        p.glow(fx + 18, -H * 0.6, 46, C[4], 0.28 * smooth(CAST * 0.5, CRASH, t));
      } else {
        p.glow(fx, -16, 52, C[4], 0.28 * (1 - smooth(CRASH, D - 0.2, t)));
      }
    },
  };
}
