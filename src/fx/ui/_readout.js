import { FONTS, textWidth, smooth, hex, mix } from "../../core/index.js";

const ink = hex("#1a1026");
// An open counter stays legible next to the thin prefix at item scale.
const zero = { w: 5, rows: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"].map(row => [...row].map(Number)) };
export const mana = ["#221751", "#594cac", "#698df6", "#79c7ff", "#aeebff", "#e4fbff", "#ffffff"].map(hex);

// The hit lands before the digits do. Each figure bounces separately, then
// settles on the same baseline. Keep the label legible in a mirrored act.
export function digits(p, C, x, y, f, label, scale = 1, life = 31) {
  if (f < 0 || f >= life) return;
  const k = 1 - smooth(life - 5, life, f);
  const str = String(label).slice(0, 7).toUpperCase(), dir = p.fx;
  let pen = -Math.floor(textWidth(str, "big") * scale / 2);
  for (let i = 0; i < str.length; i++) {
    const glyph = str[i] === "0" ? zero : FONTS.big.glyphs[str[i]], age = f - i * 0.94;
    if (!glyph) { pen += 4 * scale; continue; }
    const hop = age < 8 ? 7 * Math.sin(Math.PI * age / 8) : age < 13 ? 2.5 * Math.sin(Math.PI * (age - 8) / 5) : 0;
    const top = Math.round(y - 7 * scale - hop * scale * 0.73 + 3 * (1 - smooth(0, 2, age)) - 4 * (1 - k));
    if (age >= 0) {
      const dots = [];
      for (let j = 0; j < 7 * scale; j++) {
        const row = glyph.rows[Math.floor(j / scale)], d = Math.round((5 * scale - j) * 0.25);
        for (let a = 0; a < row.length * scale; a++) if (row[Math.floor(a / scale)])
          dots.push([x + dir * (pen + a + d), top + j, mix(C[6], C[3], (0.12 + 0.88 * j / (7 * scale)) * smooth(0, 3, age))]);
      }
      for (const [dx, dy] of dots) {
        p.blend(dx + 1, dy, ink, k); p.blend(dx - 1, dy, ink, k);
        p.blend(dx, dy - 1, ink, k); p.blend(dx, dy + 1, ink, k);
      }
      for (const [dx, dy, c] of dots) p.blend(dx, dy, c, k);
    }
    pen += (glyph.w + 1) * scale;
  }
}
