// The gallery: every effect playing live from its own code. Tiles start when they scroll into view; a click
// opens one effect with its options, a sprite sheet and the code to use it.

import { categoryIcon } from "./category-icons.js";
import { chapters, sourceFrames, previewOptions, pickVariant, variantsFor } from "./chapters.js";
import { galleryCards, cardVersions, moveName } from "./move-groups.js";
import { effects, categories, timestamps } from "../src/fx/index.js";
import { createFrame, clearFrame, createFx, createAct, actBounds, composite, backdrop, drawActor, painterFor, stockActor, actorAlphaOf, PAL, BACKDROPS } from "../src/core/index.js";

const names = {
  all: "全部特效", ...Object.fromEntries(Object.entries(chapters).map(([id, c]) => [id, c.title])),
  moves: "战斗动作", fire: "火焰", explosions: "爆炸",
  water: "水流", ice: "冰霜", lightning: "雷电", scifi: "科幻", melee: "近战", impacts: "命中",
  projectiles: "投射物", spawn: "出场与消散", arcane: "奥术", holy: "神圣", shadow: "暗影",
  status: "状态", nature: "自然", weather: "天气", ui: "界面", pickups: "拾取", transitions: "转场", critters: "生物",
};
const REPO = "https://github.com/patch-gg/pixelfx";
// Retire these cards from every gallery view without breaking existing imports
// or deleting saved reviews.
const retiredCards = new Set([
  "ui/initiative", "transitions/ink-ambush", "ui/order-shatter",
  "ui/command-window", "ui/action-caption", "ui/weakness-panel",
  "ui/critical-hp", "ui/battle-tally",
  "ui/mark-target", "ui/turn-change", "impacts/guard-break", "ui/break-bonus", "ui/level-rise",
  "ui/dialogue", "ui/hit-digits", "impacts/weak-point", "status/knockout", "ui/weakness-lock",
  "ui/bp-spark", "ui/ailment-flash", "ui/evade",
]);
const FX = Object.entries(effects).filter(([id]) => !retiredCards.has(id)).map(([id, mod]) => {
  const meta = { fps: 30, bg: "dark", loop: false, duration: 1, tags: [], options: {}, ...mod.meta };
  meta.sourceFrames = sourceFrames(id, meta);
  const ts = timestamps?.[id] ?? 0;
  return { id, cat: id.split("/")[0], name: meta.name, mod: { ...mod, meta }, meta, ts };
});
const fmtDate = (ms) => {
  if (!ms) return "";
  const d = new Date(ms);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
const fmtShortDate = (ms) => (ms ? fmtDate(ms).slice(5) : "");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
// full-screen effects (transitions, weather, impact frames) fill a 16:9 stage edge to edge instead of floating in it
const isScreen = (fx) => fx.meta.size[0] >= 320 && Math.abs(fx.meta.size[0] / fx.meta.size[1] - 16 / 9) < 0.05;
const $ = (s) => document.querySelector(s);
function el(tag, props = {}, kids = []) {
  const e = Object.assign(document.createElement(tag), props);
  for (const k of [].concat(kids)) e.append(k);
  return e;
}

// ---- a live effect on a canvas, at an integer scale that fits the stage
class Player {
  constructor(canvas, fx, aspect, pad) {
    Object.assign(this, { canvas, fx, ctx: canvas.getContext("2d"), ...previewOptions(fx, state.cat), actor: true, speed: 1, playing: true });
    this.bg = fx.meta.bg;
    this.layout(aspect, pad);
  }
  // the art-pixel stage: the effect's canvas plus some room, stretched to the tile's aspect; CSS scales it up
  layout(aspect, pad) {
    Object.assign(this, { aspect, pad });
    // an act needs room for the whole performance, not just the effect's canvas
    const acted = this.acted, b = acted ? { ...actBounds(this.fx.mod) } : null;
    // an act happens above the floor: don't spend the tile on bricks
    if (b) b.y1 = Math.min(b.y1, hasSource(this.fx) ? 34 : 22);
    const [w, h] = acted ? [b.x1 - b.x0, b.y1 - b.y0] : this.fx.meta.size, [ox, oy] = acted ? [-b.x0, -b.y0] : this.fx.meta.origin;
    this.W = Math.ceil(Math.max(w * (acted ? Math.min(pad, 1.1) : pad), h * (acted ? Math.min(pad, 1.1) : pad) * aspect));
    this.H = Math.ceil(this.W / aspect);
    this.x = Math.floor((this.W - w) / 2) + ox;
    // an act stands near the bottom of its tile, with the room above it
    this.y = acted ? Math.max(oy + 2, this.H - b.y1 - 2) : Math.floor((this.H - h) / 2) + oy;
    this.canvas.width = this.W;
    this.canvas.height = this.H;
    // shrinking pixel art nearest-neighbour drops whole 1 px lines; smooth it only when it has to shrink
    const shown = this.canvas.getBoundingClientRect().width * devicePixelRatio;
    this.canvas.style.imageRendering = shown && shown < this.W ? "auto" : "";
    this.frame = createFrame(this.W, this.H);
    this.img = this.ctx.createImageData(this.W, this.H);
    this.setBg(this.bg);
    this.restart();
  }
  setBg(kind) {
    this.bg = kind;
    this.bgBuf = kind === "none" ? null : backdrop(kind, this.W, this.H, this.y);
    this.dirty = true;
  }
  // an effect with an act plays it, unless the character is switched off
  get acted() {
    return !!this.fx.mod.act && this.actor;
  }
  // A long attack has the caster near one edge. Reflect its anchor along
  // with the artwork, or the mirrored strike leaves the preview.
  get anchorX() {
    return this.flip ? this.W - this.x : this.x;
  }
  restart() {
    this.inst = (this.acted ? createAct : createFx)(this.fx.mod, { x: this.anchorX, y: this.y, flip: this.flip, ...this.opts });
    this.acc = 0;
    this.wait = 0;
    this.dirty = true;
  }
  tick(dt) {
    const m = this.fx.meta, step = 1 / m.fps;
    if (this.playing) this.acc = Math.min(this.acc + dt * this.speed, 0.25);
    let moved = false;
    while (this.acc >= step) {
      this.acc -= step;
      if (!m.loop && (this.acted ? this.inst.done() : this.inst.t >= m.duration)) {
        this.wait += step;
        if (this.wait > 0.45) this.restart();
      } else this.inst.update(step);
      moved = true;
    }
    if (moved || this.dirty) this.render();
  }
  seek(t) {
    this.restart();
    this.inst.update(t);
    this.render();
  }
  render() {
    const f = clearFrame(this.frame);
    if (this.acted) {
      this.inst.draw(f);
      composite(f, this.img.data, this.bgBuf);
      const [sx, sy] = this.inst.shake;
      if (sx || sy) this.ctx.clearRect(0, 0, this.W, this.H);
      this.ctx.putImageData(this.img, sx, sy);
      this.dirty = false;
      return;
    }
    this.inst.draw(f, "back");
    const m = this.fx.meta, tt = m.loop ? this.inst.t % m.duration : Math.min(this.inst.t, m.duration);
    if (m.actor && this.actor) drawActor(painterFor(f).place(this.anchorX, this.y, this.flip), this.inst.options.actor ?? stockActor(), actorAlphaOf(this.fx.mod, tt, this.inst.options));
    this.inst.draw(f, "front");
    composite(f, this.img.data, this.bgBuf);
    if (this.bgBuf) this.fx.mod.afterComposite?.(this.img.data, this.W, this.H, tt, this.inst.options);
    this.ctx.putImageData(this.img, 0, 0);
    this.dirty = false;
  }
}

const STATUS_LABEL = { revise: "待修改", keep: "可保留", done: "已定稿" };
const STATUS_SHORT = { revise: "待改", keep: "保留", done: "定稿" };
let reviews = {};
let noteSaveTimer = null;
let reviewApiAvailable = true;

function loadCachedReviews() {
  try {
    const raw = localStorage.getItem("pixelfx-reviews");
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}
function saveCachedReviews(map) {
  try { localStorage.setItem("pixelfx-reviews", JSON.stringify(map)); } catch {}
}
async function fetchReviews() {
  reviews = loadCachedReviews();
  try {
    const res = await fetch("/api/reviews", { cache: "no-store" });
    if (res.ok) {
      reviews = await res.json();
      saveCachedReviews(reviews);
      reviewApiAvailable = true;
    } else {
      reviewApiAvailable = false;
    }
  } catch {
    reviewApiAvailable = false;
  }
  refreshAllBadges();
  filter();
}
async function persistReview(id, entry) {
  const clean = {
    rating: Number.isInteger(entry.rating) ? Math.max(0, Math.min(5, entry.rating)) : 0,
    status: entry.status && STATUS_LABEL[entry.status] ? entry.status : "",
    note: typeof entry.note === "string" ? entry.note : "",
  };
  if (clean.rating === 0 && !clean.status && !clean.note.trim()) {
    delete reviews[id];
  } else {
    reviews[id] = { ...clean, updatedAt: new Date().toISOString() };
  }
  saveCachedReviews(reviews);
  const tile = tiles.find(t => t.members.some(fx => fx.id === id));
  if (tile) updateTileBadge(tile);
  if (state.revFilter !== "all" || state.q.trim()) filter();

  const stateEl = $("#d-rev-state");
  try {
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id, ...clean }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data?.reviews) {
        reviews = data.reviews;
        saveCachedReviews(reviews);
      }
      reviewApiAvailable = true;
      if (detail?.fx.id === id && stateEl) stateEl.textContent = "已保存到 reviews.json";
      return;
    }
  } catch {}
  reviewApiAvailable = false;
  if (detail?.fx.id === id && stateEl) stateEl.textContent = "已保存到本地缓存";
}
function updateTileBadge(t) {
  if (t.scope.length > 1) {
    const rated = t.scope.filter(fx => hasReview(fx.id));
    const revise = rated.filter(fx => reviews[fx.id].status === "revise").length;
    t.badge.hidden = !rated.length;
    t.badge.textContent = revise ? "待改 " + revise : "已评 " + rated.length + "/" + t.scope.length;
    t.badge.dataset.status = revise ? "revise" : "";
    return;
  }
  const r = reviews[t.fx.id];
  if (!r || (!r.rating && !r.status && !(r.note && r.note.trim()))) {
    t.badge.hidden = true;
    t.badge.textContent = "";
    t.badge.removeAttribute("data-status");
    return;
  }
  const parts = [];
  if (r.status && STATUS_SHORT[r.status]) parts.push(STATUS_SHORT[r.status]);
  if (r.rating) parts.push(`★${r.rating}`);
  if (!parts.length && r.note && r.note.trim()) parts.push("有意见");
  t.badge.textContent = parts.join(" ");
  if (r.status) t.badge.dataset.status = r.status;
  else t.badge.removeAttribute("data-status");
  t.badge.hidden = false;
}
function refreshAllBadges() {
  for (const t of tiles) updateTileBadge(t);
}

// ---- tiles
const tiles = [];
const sections = [];
let flatSec = null;
let flatGrid = null;
function makeTile({ title, members }) {
  const fx = members[0];
  const cv = el("canvas", { ariaLabel: fx.name });
  const badge = el("span", { className: "badge", hidden: true });
  const sub = el("small");
  const fig = el("figure", { className: "tile", tabIndex: 0, role: "button", title: fx.name }, [
    el("div", { className: "stage" }, [cv, badge]),
    el("figcaption", {}, [el("b", { textContent: fx.name }), sub]),
  ]);
  fig.setAttribute("aria-haspopup", "dialog");
  const t = { fx, title, members, scope: members, fig, cv, sub, badge, player: null, visible: false, hover: false };
  fig.addEventListener("click", () => openDetail(t));
  fig.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), openDetail(t)));
  fig.addEventListener("pointerenter", () => (t.hover = true));
  fig.addEventListener("pointerleave", () => (t.hover = false));
  return t;
}
function tilePlayer(t) {
  const fx = t.fx;
  return new Player(t.cv, fx, 16 / 9, isScreen(fx) ? 1 : 1.25);
}
function build() {
  const main = $("#grid");
  flatGrid = el("div", { className: "grid" });
  flatSec = el("section", { id: "timeline", hidden: true }, [
    el("p", { className: "chapter-hint", textContent: "按原片时间排列 · 打开详情后可用方向键逐项查看" }), flatGrid,
  ]);
  main.append(flatSec);
  const cards = galleryCards(FX);
  for (const c of categories) {
    const list = cards.filter(card => card.members[0].cat === c.id).map(makeTile);
    if (!list.length) continue;
    const title = el("h2", { className: "section-head" }, [
      categoryIcon(c.id), names[c.id] ?? c.name, el("small", { textContent: c.name }),
    ]);
    const grid = el("div", { className: "grid" }, list.map(t => t.fig));
    const sec = el("section", { id: c.id }, [title, grid]);
    sections.push({ c, sec, grid, title, list });
    tiles.push(...list);
    main.append(sec);
  }
  if (!reduced && matchMedia("(hover: hover)").matches) {
    main.addEventListener("pointermove", e => {
      const tile = e.target.closest(".tile");
      if (!tile) return;
      const rect = tile.getBoundingClientRect();
      tile.style.setProperty("--x", (e.clientX - rect.left) + "px");
      tile.style.setProperty("--y", (e.clientY - rect.top) + "px");
    });
  }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const t = tiles.find((x) => x.fig === e.target);
      if (!t) continue;
      t.visible = e.isIntersecting;
      if (t.visible && !t.player) {
        t.player = tilePlayer(t);
        if (reduced) t.player.seek(t.fx.meta.duration * 0.4);
      }
    }
  }, { rootMargin: "200px" });
  tiles.forEach((t) => io.observe(t.fig));
}

// ---- filters
const savedSort = (() => {
  try {
    const v = localStorage.getItem("pixelfx-sort");
    return v === "newest" || v === "oldest" ? v : "category";
  } catch {
    return "category";
  }
})();
const state = { cat: "all", q: "", sort: savedSort, revFilter: "all" };
const belongs = (fx, id) => Number.isInteger(fx.meta.sourceFrames[id]);
const chapterIds = Object.keys(chapters).filter(id => FX.some(fx => belongs(fx, id)));
const hasSource = fx => Object.keys(fx.meta.sourceFrames).length > 0;
const inChapter = () => chapterIds.includes(state.cat);
const sourceFrame = fx => fx.meta.sourceFrames[state.cat] ??
  Object.values(fx.variant?.sourceFrames ?? {})[0] ?? Object.values(fx.meta.sourceFrames)[0];
const byFrame = (a, b) => sourceFrame(a.fx) - sourceFrame(b.fx);
function timecode(fx) {
  const sec = sourceFrame(fx) / 30;
  return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + (sec % 60).toFixed(2).padStart(5, "0");
}
function chips() {
  const box = $("#chips");
  const add = (id, label) => {
    const b = el("button", { className: "chip", type: "button" }, [categoryIcon(id), names[id] ?? label, el("span")]);
    b.dataset.cat = id;
    b.addEventListener("click", () => setCat(id));
    box.append(b);
  };
  add("all");
  for (const id of chapterIds) add(id);
  box.append(el("div", { className: "group-label", textContent: "特效分类" }));
  for (const s of sections) add(s.c.id, s.c.name);
  $("#sidebar").append($(".links").cloneNode(true));
}
function toggleSidebar(open) {
  $("#sidebar").classList.toggle("open", open);
  $("#categories").setAttribute("aria-expanded", String(open));
}
function setCat(id, fromHash = false) {
  const section = sections.find(s => s.c.id === id);
  state.cat = chapterIds.includes(id) || section ? id : "all";
  $("#heading").textContent = names[state.cat] ?? section?.c.name ?? names.all;
  $("#sort").hidden = inChapter();
  flatSec.classList.toggle("chapter", inChapter());
  document.querySelectorAll(".chip").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat)));
  if (!fromHash) history.replaceState(null, "", state.cat === "all" ? location.pathname : "#" + state.cat);
  if ($("#sidebar").classList.contains("open")) {
    toggleSidebar(false);
    $("#categories").focus({ preventScroll: true });
  }
  filter();
  if (!fromHash) window.scrollTo({ top: 0 });
}
function hasReview(id) {
  const r = reviews[id];
  return !!(r && (r.rating || r.status || (r.note && r.note.trim())));
}
// Keep the earliest matching attack on the chapter timeline. A search for a
// particular skill previews it immediately without losing the other versions.
function selectCover(t, matches, q) {
  const chapter = inChapter() ? state.cat : null;
  if (chapter && !matches.some(fx => belongs(fx, chapter))) return false;
  if (!t.title && t.chapter === chapter && !q && !t.index) return true;
  const scope = chapter ? t.members.filter(fx => belongs(fx, chapter)).sort((a, b) => sourceFrame(a) - sourceFrame(b)) : t.members;
  const choices = scope.filter(fx => matches.includes(fx));
  const exact = q && choices.find(fx => [fx.id, fx.name, moveName(fx, chapter)].some(s => s.toLowerCase() === q));
  const item = exact || choices[0];
  const index = q ? Math.max(0, variantsFor(item, chapter).findIndex(v =>
    [v.label, ...(v.aliases ?? [])].some(name => name.toLowerCase() === q))) : 0;
  const changed = t.item !== item || t.index !== index || (t.chapter !== chapter && [t.chapter, chapter].some(id =>
    chapters[id]?.presets?.[item.id] || chapters[id]?.variants?.[item.id]));
  t.item = item;
  t.index = index;
  t.fx = pickVariant(item, index, chapter);
  t.chapter = chapter;
  t.scope = scope;
  const combined = scope.length > 1;
  const label = combined && !exact && choices.length > 1 ? t.title :
    !t.title && index ? t.fx.variant.label : moveName(item, chapter);
  t.fig.querySelector("figcaption b").textContent = label;
  t.cv.ariaLabel = label;
  t.fig.title = combined ? scope.map(m => moveName(m, chapter)).join("、") : label;
  if (combined) t.fig.dataset.versions = cardVersions(scope, chapter).length;
  else delete t.fig.dataset.versions;
  if (t.title) updateTileBadge(t);
  if (t.player && changed) {
    t.player = tilePlayer(t);
    if (reduced) t.player.seek(t.player.fx.meta.duration * 0.4);
  }
  return true;
}
function filter() {
  const q = state.q.trim().toLowerCase();
  const matches = (fx, title) => {
    const rev = reviews[fx.id];
    if (state.revFilter === "revise" && rev?.status !== "revise") return false;
    if (state.revFilter === "reviewed" && !hasReview(fx.id)) return false;
    if (state.revFilter === "unreviewed" && hasReview(fx.id)) return false;
    if (!q) return true;
    const sources = chapterIds.filter(id => belongs(fx, id)).flatMap(id =>
      [names[id], ...chapters[id].tags, chapters[id].aliases?.[fx.id], chapters[id].descriptions?.[fx.id],
        ...variantsFor(fx, id).flatMap(v => [v.label, ...(v.aliases ?? [])])]);
    if (title) sources.push(title, ...variantsFor(fx).map(v => v.label));
    return [fx.id, fx.name, names[fx.cat], fx.meta.desc, ...fx.meta.tags, ...sources, rev?.note ?? ""].join(" ").toLowerCase().includes(q);
  };

  // Counts describe the results of switching category with this search and review filter.
  const counts = { all: 0 };
  for (const t of tiles) {
    const found = t.members.filter(fx => matches(fx, t.title));
    const cat = t.fx.cat;
    const active = inChapter() || state.cat === "all" || state.cat === cat;
    t.fig.hidden = !found.length || !active || !selectCover(t, found, q);
    if (!found.length) continue;
    counts.all++;
    counts[cat] = (counts[cat] ?? 0) + 1;
    for (const id of chapterIds) {
      if (found.some(fx => belongs(fx, id))) counts[id] = (counts[id] ?? 0) + 1;
    }
  }
  for (const b of document.querySelectorAll(".chip")) {
    const n = counts[b.dataset.cat] ?? 0;
    b.lastElementChild.textContent = n;
    b.classList.toggle("zero", !n);
  }
  const shown = counts[state.cat] ?? 0;
  const count = $("#count");
  if (!reduced && count.textContent !== String(shown)) {
    count.animate([{ opacity: 0.4, transform: "translateY(4px)" }, { opacity: 1, transform: "none" }], { duration: 180 });
  }
  count.textContent = shown;
  $("#none").hidden = shown > 0;
  const grouped = !inChapter() && state.sort === "category";
  flatSec.hidden = grouped || !shown;
  const duration = fx => fx.meta.loop ? "循环" : `${+fx.meta.duration.toFixed(2)}s`;
  for (const s of sections) {
    const active = state.cat === "all" || state.cat === s.c.id;
    s.sec.hidden = !grouped || !active || !counts[s.c.id];
    s.title.hidden = state.cat !== "all";
    // A filtered timeline can borrow just part of a category. Restore its original order.
    if (grouped && s.grid.childElementCount !== s.list.length) {
      s.grid.replaceChildren(...s.list.map(t => t.fig));
    }
    if (grouped) for (const t of s.list) t.sub.textContent = duration(t.fx);
  }
  const visible = tiles.filter(t => !t.fig.hidden);
  if (!grouped) {
    const dir = state.sort === "newest" ? -1 : 1;
    visible.sort(inChapter() ? byFrame : (a, b) => (a.fx.ts - b.fx.ts) * dir || a.fx.id.localeCompare(b.fx.id));
    for (const t of visible) {
      const stamp = inChapter() ? timecode(t.fx) : fmtShortDate(t.fx.ts);
      t.sub.textContent = stamp ? `${stamp} · ${duration(t.fx)}` : duration(t.fx);
    }
    flatGrid.replaceChildren(...visible.map(t => t.fig));
  }
  visibleTiles = visible;
  if (detail) updateNavButtons();
}

// ---- detail
let detail = null;
let visibleTiles = [];
function renderDetailReview(fx) {
  const r = reviews[fx.id] ?? { rating: 0, status: "", note: "" };
  const starsBox = $("#d-stars");
  starsBox.replaceChildren(
    ...[1, 2, 3, 4, 5].map((n) => {
      const b = el("button", { className: "star-btn", type: "button", textContent: n <= r.rating ? "★" : "☆", title: `${n} 星` });
      b.setAttribute("aria-pressed", String(n <= r.rating));
      b.addEventListener("click", () => {
        const cur = reviews[fx.id] ?? { rating: 0, status: "", note: $("#d-note").value };
        const nextRating = cur.rating === n ? 0 : n;
        persistReview(fx.id, { rating: nextRating, status: cur.status ?? "", note: $("#d-note").value });
        renderDetailReview(fx);
      });
      return b;
    }),
  );
  const statusBox = $("#d-status");
  statusBox.replaceChildren(
    ...Object.entries(STATUS_LABEL).map(([key, label]) => {
      const b = el("button", { className: "btn status-btn", type: "button", textContent: label });
      b.dataset.status = key;
      b.setAttribute("aria-pressed", String(r.status === key));
      b.addEventListener("click", () => {
        const cur = reviews[fx.id] ?? { rating: 0, status: "", note: $("#d-note").value };
        const nextStatus = cur.status === key ? "" : key;
        persistReview(fx.id, { rating: cur.rating ?? 0, status: nextStatus, note: $("#d-note").value });
        renderDetailReview(fx);
      });
      return b;
    }),
  );
  $("#d-note").value = r.note ?? "";
  $("#d-rev-state").textContent = hasReview(fx.id) ? (reviewApiAvailable ? "已保存" : "本地缓存") : "未评价";
}
function flushPendingNote() {
  if (!noteSaveTimer || !detail) return;
  clearTimeout(noteSaveTimer);
  noteSaveTimer = null;
  const fx = detail.fx;
  const cur = reviews[fx.id] ?? { rating: 0, status: "" };
  persistReview(fx.id, { rating: cur.rating ?? 0, status: cur.status ?? "", note: $("#d-note").value });
}
function updateNavButtons() {
  // Rating an unreviewed effect removes it from the results. Keep both neighbours reachable.
  const idx = visibleTiles.indexOf(detail.tile);
  if (idx >= 0) detail.position = idx;
  const next = idx < 0 ? detail.position : idx + 1;
  $("#d-index").textContent = idx < 0 ? "已移出筛选" : `${idx + 1} / ${visibleTiles.length}`;
  $("#d-prev").disabled = !visibleTiles[detail.position - 1];
  $("#d-next").disabled = !visibleTiles[next];
}
function stepDetail(delta) {
  if (!detail) return;
  flushPendingNote();
  const pos = detail.position;
  const next = visibleTiles[delta > 0 && visibleTiles[pos] !== detail.tile ? pos : pos + delta];
  if (next) openDetail(next);
}
function openDetail(tile, item = tile.item, index = tile.index) {
  const fx = pickVariant(item, index, state.cat);
  const d = $("#detail");
  const big = $("#big"), screen = isScreen(fx);
  big.parentElement.classList.toggle("screen", screen);
  // Saving a note can remove the card from a review filter as versions switch.
  const position = detail?.tile === tile ? detail.position : undefined;
  detail = screen ? new Player(big, fx, 16 / 9, 1) : new Player(big, fx, 16 / 10, 1.6);
  detail.tile = tile;
  detail.position = position;
  const m = fx.meta;
  $("#d-name").textContent = chapters[state.cat]?.aliases?.[fx.id] ?? m.name;
  $("#d-id").textContent = fx.id;
  const chapterTags = chapters[state.cat]?.tags ?? [];
  const tags = inChapter() ? m.tags.filter(tag => !chapterIds.some(id => id !== state.cat && chapters[id].tags.includes(tag))) : m.tags;
  const desc = chapters[state.cat]?.descriptions?.[fx.id] ?? m.desc;
  $("#d-desc").textContent = hasSource(fx) ? timecode(fx) + " · " + desc : desc;
  const variants = cardVersions(tile.scope, state.cat), row = $("#d-variants");
  row.hidden = !variants.length;
  row.replaceChildren(el("span", { textContent: "版本" }), ...variants.map(v => btn(v.label, () => {
    flushPendingNote();
    openDetail(tile, v.item, v.index);
  }, item === v.item && index === v.index)));
  const frames = Math.round(m.duration * m.fps) + (m.loop ? 0 : 1);
  $("#d-facts").replaceChildren(
    ...[
      ["类型", m.loop ? "循环播放" : "单次播放"],
      ["时长", `${+m.duration.toFixed(2)} s · ${frames} 帧 · ${m.fps} fps`],
      ...(fx.ts ? [["更新", fmtDate(fx.ts)]] : []),
      ...(fx.mod.act ? [["动作", actFacts(fx.mod)]] : []),
      ["画布", `${m.size[0]} × ${m.size[1]} px`],
      ["标签", [...new Set([...chapterTags, ...tags])].join(", ")],
    ].flatMap(([k, v]) => [el("dt", { textContent: k }), el("dd", { textContent: v })]),
  );
  const backgrounds = { dark: "暗色", ground: "地面", sky: "天空", light: "亮色", black: "纯黑", none: "透明" };
  $("#d-bg").replaceChildren(...BACKDROPS.concat("none").map(b => btn(backgrounds[b] ?? b, () => detail.setBg(b), b === m.bg, "bg")));
  $("#d-speed").replaceChildren(...[0.25, 0.5, 1].map((s) => btn(`${s}×`, () => (detail.speed = s), s === 1, "speed")));
  const pal = $("#d-pal");
  pal.replaceChildren(el("option", { value: "", textContent: "原始色板" }), ...Object.keys(PAL).map((k) => el("option", { value: k, textContent: k })));
  pal.value = "";
  $("#d-actor").hidden = !m.actor;
  $("#d-actor").setAttribute("aria-pressed", "true");
  $("#d-flip").setAttribute("aria-pressed", String(detail.flip));
  $("#d-play").setAttribute("aria-pressed", "true");
  $("#d-play").textContent = "暂停";
  $("#d-sheet").replaceChildren();
  $(".code").open = false;
  renderDetailReview(fx);
  updateNavButtons();
  code(fx);
  if (!d.open) {
    const rect = tile.fig.getBoundingClientRect();
    d.style.transformOrigin = `${rect.left + rect.width / 2}px ${rect.top + rect.height / 2}px`;
    d.showModal();
  }
  else if (!reduced) big.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 160 });
  d.scrollTop = 0;
}
// what the body does around the effect, in a line: the wind-up, the freeze, the recovery
function actFacts(mod) {
  const k = mod.act.poses, lead = Math.max(0, -k[0][0]), end = k[k.length - 1][0] - mod.meta.duration, hits = (mod.act.hits ?? []).filter((h) => h.stop);
  const parts = [];
  if (lead > 0) parts.push(`${lead.toFixed(2)} s 前摇`);
  if (hits.length) parts.push(`${hits.length === 1 ? `${Math.round(hits[0].stop * 1000)} ms 顿帧` : `${hits.length} 次顿帧`} @ ${hits[0].t.toFixed(2)} s`);
  if (!mod.meta.loop && end > 0.02) parts.push(`${end.toFixed(2)} s 后摇`);
  return parts.join(" · ") || "角色联动";
}
function btn(label, fn, on, group) {
  const b = el("button", { className: "btn", type: "button", textContent: label });
  b.setAttribute("aria-pressed", String(!!on));
  b.addEventListener("click", () => {
    if (group) b.parentElement.querySelectorAll(".btn").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    fn();
  });
  return b;
}
function code(fx) {
  const v = fx.id.split("/")[1].replace(/-(\w)/g, (_, c) => c.toUpperCase());
  const source = hasSource(fx);
  const [w, h] = source ? fx.meta.size : [320, 180];
  const [ox, y] = source ? fx.meta.origin : [160, 120];
  const opts = { x: detail.flip ? w - ox : ox, y, ...detail.opts, ...(detail.flip ? { flip: true } : {}) };
  const acted = !!fx.mod.act && (!source || detail.actor), make = acted ? "createAct" : "createFx";
  $("#d-code").textContent = [
    `import { createFrame, clearFrame, ${make}, composite } from "pixelfx";`,
    fx.variant?.exportName
      ? `import { ${fx.variant.exportName} as ${v} } from "pixelfx/fx/${fx.id}";`
      : `import * as ${v} from "pixelfx/fx/${fx.id}";`,
    ``,
    `const frame = createFrame(${w}, ${h});`,
    `const fx = ${make}(${v}, ${JSON.stringify(opts).replace(/"(\w+)":/g, "$1: ").replace(/,/g, ", ")});`,
    ``,
    `// every tick`,
    `fx.update(dt);`,
    `fx.draw(clearFrame(frame));  // color + light buffers`,
    ...(fx.mod.afterComposite ? [
      `composite(frame, imageData.data, background);  // Uint32Array of scene colours`,
      `${v}.afterComposite(imageData.data, frame.w, frame.h, fx.t, fx.options);`,
    ] : [`composite(frame, imageData.data, null);`]),
    ...(acted ? [``, `// your own character? read the timing: ${v}.act (poses, hits, freezes)`] : []),
  ].join("\n");
  $("#d-src").href = source ? `../src/fx/${fx.id}.js` : `${REPO}/blob/main/src/fx/${fx.id}.js`;
}
function sheet() {
  const fx = detail.fx, m = fx.meta, [w, h] = m.size, n = Math.max(1, Math.round(m.duration * m.fps) + (m.loop ? 0 : 1));
  const cols = Math.min(n, Math.max(1, Math.ceil(Math.sqrt((n * h) / w)))), rows = Math.ceil(n / cols);
  const cv = el("canvas", { width: cols * w, height: rows * h }), ctx = cv.getContext("2d");
  const frame = createFrame(w, h), img = ctx.createImageData(w, h);
  const layer = m.options.silhouette ? { silhouette: false } : {};
  const inst = createFx(fx.mod, { x: detail.flip ? w - m.origin[0] : m.origin[0], y: m.origin[1], ...detail.opts, ...layer, flip: detail.flip });
  for (let i = 0; i < n; i++) {
    if (i) inst.update(1 / m.fps);
    inst.draw(clearFrame(frame));
    composite(frame, img.data, null);
    ctx.putImageData(img, (i % cols) * w, Math.floor(i / cols) * h);
  }
  const k = Math.max(1, Math.min(4, Math.floor(1100 / (cols * w))));
  const pic = el("img", { src: cv.toDataURL("image/png"), alt: `${m.name} sprite sheet`, width: cols * w * k, height: rows * h * k });
  const cli = fx.variant?.exportName || detail.flip || Object.keys(detail.opts).length || m.options.silhouette ? "。" : `，或执行 node tools/render.mjs ${fx.id} --sheet`;
  $("#d-sheet").replaceChildren(pic, el("p", { textContent: `${n} 帧 · ${w} × ${h} px · 每行 ${cols} 帧 · ${m.fps} fps · ${m.loop ? "循环" : "单次"}。可直接保存图片${cli}` }));
}
function wireDetail() {
  const d = $("#detail");
  $("#d-close").addEventListener("click", () => d.close());
  d.addEventListener("close", () => {
    flushPendingNote();
    detail = null;
  });
  d.addEventListener("click", (e) => e.target === d && d.close());
  $("#d-prev").addEventListener("click", () => stepDetail(-1));
  $("#d-next").addEventListener("click", () => stepDetail(1));
  addEventListener("keydown", (e) => {
    if (!detail || !d.open) return;
    const tag = document.activeElement?.tagName;
    if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") return;
    if (e.key === "ArrowLeft") { e.preventDefault(); stepDetail(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepDetail(1); }
  });
  const noteEl = $("#d-note");
  const saveCurrentNote = () => {
    if (!detail) return;
    clearTimeout(noteSaveTimer);
    noteSaveTimer = null;
    const cur = reviews[detail.fx.id] ?? { rating: 0, status: "" };
    persistReview(detail.fx.id, { rating: cur.rating ?? 0, status: cur.status ?? "", note: noteEl.value });
  };
  noteEl.addEventListener("input", () => {
    if (!detail) return;
    $("#d-rev-state").textContent = "输入中…";
    clearTimeout(noteSaveTimer);
    noteSaveTimer = setTimeout(saveCurrentNote, 600);
  });
  noteEl.addEventListener("blur", () => {
    if (noteSaveTimer) saveCurrentNote();
  });
  $("#d-rev-save").addEventListener("click", saveCurrentNote);
  $("#d-rev-clear").addEventListener("click", () => {
    if (!detail) return;
    clearTimeout(noteSaveTimer);
    noteSaveTimer = null;
    noteEl.value = "";
    persistReview(detail.fx.id, { rating: 0, status: "", note: "" });
    renderDetailReview(detail.fx);
  });
  $("#d-play").addEventListener("click", (e) => {
    detail.playing = !detail.playing;
    e.target.setAttribute("aria-pressed", String(detail.playing));
    e.target.textContent = detail.playing ? "暂停" : "播放";
  });
  $("#d-again").addEventListener("click", () => {
    detail.restart();
    if (!detail.playing) $("#d-play").click();
  });
  $("#d-flip").addEventListener("click", (e) => {
    detail.flip = !detail.flip;
    e.target.setAttribute("aria-pressed", String(detail.flip));
    detail.restart();
    code(detail.fx);
  });
  $("#d-actor").addEventListener("click", (e) => {
    detail.actor = !detail.actor;
    e.target.setAttribute("aria-pressed", String(detail.actor));
    // with an act, the character is the performance: off shows the effect alone, as a sprite sheet has it
    if (detail.fx.mod.act) detail.layout(detail.aspect, detail.pad);
    if (detail.fx.meta.options.silhouette) {
      if (detail.actor) delete detail.opts.silhouette;
      else detail.opts.silhouette = false;
      detail.restart();
    }
    if (hasSource(detail.fx)) code(detail.fx);
    detail.dirty = true;
  });
  $("#d-seed").addEventListener("click", () => {
    detail.opts.seed = 1 + Math.floor(Math.random() * 9999);
    detail.restart();
    code(detail.fx);
  });
  $("#d-pal").addEventListener("change", (e) => {
    const initial = previewOptions(detail.fx, state.cat).opts.palette;
    if (e.target.value) detail.opts.palette = PAL[e.target.value];
    else if (initial) detail.opts.palette = initial;
    else delete detail.opts.palette;
    detail.restart();
    code(detail.fx);
  });
  $("#d-make").addEventListener("click", () => {
    sheet();
    $("#d-sheet").scrollIntoView({ block: "nearest" });
  });
  $("#d-copy").addEventListener("click", async (e) => {
    const text = $("#d-code").textContent;
    try {
      await navigator.clipboard.writeText(text);
      e.target.textContent = "已复制";
    } catch {
      getSelection().selectAllChildren($("#d-code"));
      e.target.textContent = "已选中";
    }
    setTimeout(() => (e.target.textContent = "复制代码"), 1400);
  });
}

// ---- the clock
let last = performance.now();
function frameLoop(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (detail) detail.tick(dt);
  else for (const t of tiles) if (t.visible && t.player && !t.fig.hidden && (!reduced || t.hover)) t.player.tick(dt);
  requestAnimationFrame(frameLoop);
}

build();
chips();
wireDetail();
$("#sort input[value='" + state.sort + "']").checked = true;
$("#sort").addEventListener("change", (e) => {
  state.sort = e.target.value;
  try { localStorage.setItem("pixelfx-sort", state.sort); } catch {}
  filter();
  window.scrollTo({ top: 0 });
});
$("#rev-filter").addEventListener("change", (e) => {
  state.revFilter = e.target.value;
  filter();
  window.scrollTo({ top: 0 });
});
$("#categories").addEventListener("click", () => {
  const open = !$("#sidebar").classList.contains("open");
  toggleSidebar(open);
  if (open) $(".chip[aria-pressed=true]").focus();
});
document.addEventListener("click", e => {
  if (!e.target.closest("#categories, #sidebar")) toggleSidebar(false);
});
document.addEventListener("keydown", e => {
  if (detail) return;
  if (e.key === "Escape" && $("#sidebar").classList.contains("open")) {
    toggleSidebar(false);
    $("#categories").focus();
  }
  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && e.target !== $("#q")) {
    e.preventDefault();
    toggleSidebar(false);
    $("#q").focus();
  }
});
$("#density").addEventListener("click", e => {
  const large = $("#grid").classList.toggle("large");
  e.currentTarget.setAttribute("aria-pressed", String(large));
  e.currentTarget.title = large ? "恢复默认大小" : "放大预览";
});
$("#reset").addEventListener("click", () => {
  state.q = $("#q").value = "";
  state.revFilter = $("#rev-filter").value = "all";
  setCat("all");
  $("#q").focus();
});
$("#export-rev").addEventListener("click", async () => {
  const label = $("#export-rev span");
  const entries = Object.entries(reviews).filter(([id, r]) =>
    !retiredCards.has(id) && r && (r.rating || r.status || (r.note && r.note.trim())));
  const reviseOnly = entries.filter(([, r]) => r.status === "revise");
  const target = reviseOnly.length ? reviseOnly : entries;
  if (!target.length) {
    label.textContent = "暂无意见";
    setTimeout(() => (label.textContent = "导出意见"), 1400);
    return;
  }
  const lines = [reviseOnly.length ? "## 待修改特效意见" : "## 特效评价与意见", ""];
  for (const [id, r] of target.sort((a, b) => a[0].localeCompare(b[0]))) {
    const meta = [];
    if (r.status && STATUS_LABEL[r.status]) meta.push(STATUS_LABEL[r.status]);
    if (r.rating) meta.push(`${r.rating}/5★`);
    lines.push(`- \`${id}\`${meta.length ? ` (${meta.join(" · ")})` : ""}`);
    if (r.note && r.note.trim()) lines.push(`  - ${r.note.trim().replace(/\n+/g, "\n  - ")}`);
  }
  const md = lines.join("\n");
  try {
    await navigator.clipboard.writeText(md);
    label.textContent = `已复制 (${target.length})`;
  } catch {
    prompt("复制以下修改意见：", md);
    label.textContent = `已生成 (${target.length})`;
  }
  setTimeout(() => (label.textContent = "导出意见"), 1800);
});
$("#q").addEventListener("input", (e) => {
  state.q = e.target.value;
  filter();
  window.scrollTo({ top: 0 });
});
setCat(location.hash.slice(1) || "all", true);
fetchReviews();
addEventListener("hashchange", () => setCat(location.hash.slice(1) || "all", true));
requestAnimationFrame(frameLoop);
