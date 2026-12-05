// The quest book. Chapters down the left; each chapter is one page of quests drawn as icons and joined
// by lines, so you can see at a glance what's done, what's open now and what it leads to. Click a quest
// for what it asks, why it matters, what it gives and where it goes next.
import { MS_ICON, START_ICON, TECH_ICON } from "./questicons";
import { eraColor } from "./eracolors";
import { QUEST, QUESTS, isDone, isOpen, progress, type QuestDef } from "../game/questbook";
import { PAGES, PAGE, PAGE_OF, currentPage, prestigeOf, PRESTIGE_NAME, PRESTIGE_WHY, whyOf, goalOf, howOf, type QuestPage } from "../game/questpages";
import { MAIN_TECHS } from "../game/mainline";
import { ERAS, RESOURCE_NAME } from "../data/resources";
import { BUILDINGS } from "../data/buildings";
import { JOBS } from "../data/jobs";
import { NODE_KINDS } from "../data/nodes";
import { MINERALS } from "../science/minerals";
import { ELEMENTS } from "../science/elements";
import type { ResourceId } from "../data/types";
import { drawBuilding, drawGuy, drawNode, RESOURCE_COLOR } from "../render/sprites";
import type { Colony } from "../world/colony";
import { esc } from "../core/format";

type State = "done" | "open" | "locked";
const CW = 116, CH = 112, ICON = 58;
/** a quest's tile size by its prestige: Common, Notable, Major, Epic, Legendary */
const SIZE = { 1: 44, 2: 50, 3: 58, 4: 66, 5: 78 } as const;
/** frame colour for each prestige rank */
export const RANK_COL = ["", "#5a6178", "#c08a52", "#cfd6e4", "#f4d27a", "#c79bff"] as const;
/** The frame round a quest tile, richer the more prestige it has: none, a bronze ring, a silver
 *  octagon, a gold frame with studs, and for Legendary a gold star with a violet glow. */
function frame(x: CanvasRenderingContext2D, rank: number, cx: number, cy: number, I: number) {
  if (rank < 2) return;
  const h = I / 2 + 6;
  x.save();
  if (rank === 5) {
    // an eight-point star behind the tile
    x.shadowColor = RANK_COL[5]; x.shadowBlur = 22;
    x.beginPath();
    for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8 - Math.PI / 2, r = i % 2 ? h + 3 : h + 16; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    x.closePath(); x.fillStyle = "#2a1f3d"; x.fill();
    x.lineWidth = 2; x.strokeStyle = RANK_COL[4]; x.stroke();
    x.shadowBlur = 0;
  }
  x.lineWidth = rank >= 4 ? 3 : 2; x.strokeStyle = RANK_COL[Math.min(4, rank)];
  if (rank === 3) {
    const c = 10; x.beginPath();
    x.moveTo(cx - h + c, cy - h); x.lineTo(cx + h - c, cy - h); x.lineTo(cx + h, cy - h + c); x.lineTo(cx + h, cy + h - c);
    x.lineTo(cx + h - c, cy + h); x.lineTo(cx - h + c, cy + h); x.lineTo(cx - h, cy + h - c); x.lineTo(cx - h, cy - h + c); x.closePath(); x.stroke();
  } else {
    x.beginPath(); x.roundRect(cx - h, cy - h, h * 2, h * 2, rank === 2 ? 13 : 8); x.stroke();
  }
  if (rank >= 4) {
    // studs at the corners and the middle of each side
    x.fillStyle = RANK_COL[4];
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const px = cx + dx * h, py = cy + dy * h, r = dx && dy ? 4.5 : 3.5;
      x.beginPath(); x.moveTo(px, py - r); x.lineTo(px + r, py); x.lineTo(px, py + r); x.lineTo(px - r, py); x.closePath(); x.fill();
    }
  }
  x.restore();
}
const COL = { bg: "#0a0c12", grid: "#121622", done: "#5fbf7a", open: "#e9a23b", locked: "#3a4058", text: "#e8e6df", muted: "#8a90a3", sel: "#7fb6ff", main: "#f4d27a" };
const BUILDING = Object.fromEntries(BUILDINGS.map((b) => [b.id, b]));
const JOB = Object.fromEntries(JOBS.map((j) => [j.id, j]));
const NODE_FOR = Object.fromEntries(NODE_KINDS.filter((n) => n.surface === "earth").map((n) => [n.gives, n.id]));
const MINERAL = Object.fromEntries(MINERALS.map((m) => [m.id, m]));
const ELEMENT = Object.fromEntries(ELEMENTS.map((e) => [e.symbol, e]));
const CAT_COL: Record<string, string> = { alkali: "#6b2f2f", alkaline: "#6b4a2a", transition: "#2f4560", post: "#2f5550", metalloid: "#4a5a2a", nonmetal: "#2f5a35", halogen: "#5a5a22", noble: "#4a2f60", lanthanide: "#5a2f4f", actinide: "#5a3a2f" };
const MAIN = new Set(MAIN_TECHS.map((t) => `tech:${t}`));

// ---- icons, drawn once each with the game's own sprites ----
const icons = new Map<string, HTMLCanvasElement>();
export function iconFor(id: string): HTMLCanvasElement {
  const [kind, a] = id.split(":");
  const res = kind === "prep" || kind === "bprep" ? id.split(":")[2] : a;
  const key = (kind === "prep" || kind === "bprep") && res === "knowledge" ? "knowledge" : kind === "make" || kind === "hold" || kind === "day" || kind === "prep" || kind === "bprep" ? `res:${res}` : kind === "build" || kind === "staff" || kind === "part" ? `${kind}:${a}` : id.startsWith("element:") || id.startsWith("mineral:") || kind === "tech" || kind === "start" || kind === "ms" ? id : kind;
  let cv = icons.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const c = cv.getContext("2d")!;
  c.scale(2, 2);
  const emoji = (e: string, size = 30) => { c.font = `${size}px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(e, 32, 34); };
  try {
    if (key === "knowledge") emoji("📚");
    else if (key.startsWith("res:")) {
      const a = res, node = NODE_FOR[a];
      if (node) drawNode(c, node, 32, 46, 1.25, 1, 0, false);
      else {
        // a stack of the stuff, in its colour
        const col = RESOURCE_COLOR[a] ?? "#9aa3b5";
        for (let i = 0; i < 3; i++) { const y = 42 - i * 9; c.fillStyle = col; c.beginPath(); c.roundRect(14 + i * 3, y, 36 - i * 6, 10, 3); c.fill(); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(16 + i * 3, y + 1, 32 - i * 6, 2); c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(14 + i * 3, y + 8, 36 - i * 6, 2); }
        c.fillStyle = "#fff"; c.font = "700 11px system-ui"; c.textAlign = "center"; c.fillText((RESOURCE_NAME[a as ResourceId] ?? a).slice(0, 2), 32, 60);
      }
    } else if (kind === "build" || kind === "part") {
      const b = BUILDING[a];
      const size = b?.size ?? 1, k = 46 / (size * 32);
      c.save(); c.translate(32 - 23, 8); c.scale(k, k); drawBuilding(c, a, 0, 0, size, 0, false, { stock: 50 }); c.restore();
      if (kind === "part") emoji("⚙️", 18);
    } else if (kind === "staff") {
      const j = JOB[a];
      c.save(); c.translate(32, 50); c.scale(2.2, 2.2); drawGuy(c, 0, 0, { shirt: j?.color ?? "#888", skin: "#c58c5c", hair: "#3b2a1e", walking: false, working: true, anim: 0.3, facing: 1, tool: j?.nodes?.includes("tree") ? "axe" : j?.nodes?.includes("rock") ? "pick" : "none" }); c.restore();
    } else if (id.startsWith("element:")) {
      const cat = ELEMENT[a]?.category ?? "";
      c.fillStyle = CAT_COL[cat] ?? "#1d2433"; c.beginPath(); c.roundRect(8, 8, 48, 48, 6); c.fill();
      c.fillStyle = COL.text; c.font = "700 22px system-ui"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(a, 32, 34);
    } else if (id.startsWith("mineral:")) {
      const m = MINERAL[a], col = m?.color ?? "#9ab";
      c.fillStyle = col; c.beginPath(); c.moveTo(32, 10); c.lineTo(50, 26); c.lineTo(44, 52); c.lineTo(20, 52); c.lineTo(14, 26); c.closePath(); c.fill();
      c.fillStyle = "rgba(255,255,255,.35)"; c.beginPath(); c.moveTo(32, 10); c.lineTo(50, 26); c.lineTo(32, 30); c.closePath(); c.fill();
      c.fillStyle = "rgba(0,0,0,.25)"; c.beginPath(); c.moveTo(32, 30); c.lineTo(44, 52); c.lineTo(20, 52); c.closePath(); c.fill();
    } else if (kind === "tech" && TECH_ICON[a]) emoji(TECH_ICON[a]);
    else if (kind === "start") emoji(START_ICON[Number(a)] ?? "🌅", 34);
    else if (kind === "ms") emoji(MS_ICON[a] ?? "🏁");
    else emoji(({ tech: "💡", mission: "🚀", level: "🧑", days: "☀️", power: "⚡", known: "📖", recipe: "⚗️", era: "⭐", hub: "🔎", fs: "✋" } as Record<string, string>)[kind] ?? "❔");
  } catch { emoji("❔"); }
  icons.set(key, cv);
  return cv;
}
const badge = (id: string) => (id.startsWith("hold:") ? "📦" : id.startsWith("day:") ? "📅" : id.startsWith("prep:") ? "💡" : id.startsWith("bprep:") ? "🔨" : "");

export class QuestTree {
  sel: string | null = null;
  page: QuestPage = PAGES[0];
  private cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cam = { x: 0, y: 0, z: 1 };
  private state: Record<string, State> = {};
  private prog: Record<string, number> = {};
  private last = 0;
  private picked = false;
  constructor(private root: HTMLElement, private c: () => Colony) {
    root.innerHTML = `<aside class="qb-side">
        <input type="search" id="qtq" placeholder="Search every quest" aria-label="Search quests">
        <div class="qb-hits" id="qthits"></div>
        <div class="qb-chapters" id="qtch" role="tablist" aria-label="Chapters"></div>
      </aside>
      <div class="qb-main">
        <div class="qb-head" id="qthead"></div>
        <div class="qt-stage"><canvas id="qtcv" aria-label="Quest page"></canvas>
          <div class="qt-zoom"><button type="button" data-z="1.25" aria-label="Zoom in">+</button><button type="button" data-z="0.8" aria-label="Zoom out">−</button><button type="button" data-z="fit" aria-label="Fit the page">⤢</button></div></div>
        <div class="tt-legend"><span class="k known"></span>Done <span class="k ready"></span>Open now <span class="k locked"></span>Not yet <span class="rk r2">★★</span>Notable <span class="rk r3">★★★</span>Major <span class="rk r4">★★★★</span>Epic <span class="rk r5">★★★★★</span>Legendary <span>· drag to move, wheel to zoom</span></div>
      </div>
      <div class="tt-detail qt-detail" id="qtdetail"></div>`;
    this.cv = root.querySelector("#qtcv") as HTMLCanvasElement;
    this.ctx = this.cv.getContext("2d")!;
    root.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const ch = t.closest<HTMLElement>("[data-qpage]");
      if (ch) { this.openPage(PAGE[ch.dataset.qpage!]); return; }
      const go = t.closest<HTMLElement>("[data-qgo]");
      if (go) { this.show(go.dataset.qgo!); return; }
      const z = t.closest<HTMLElement>("[data-z]");
      if (z) { if (z.dataset.z === "fit") this.fit(); else this.zoomAt(Number(z.dataset.z), this.cv.clientWidth / 2, this.cv.clientHeight / 2); }
    });
    root.querySelector<HTMLInputElement>("#qtq")!.addEventListener("input", () => this.hits());
    let drag: { x: number; y: number; cx: number; cy: number; moved: boolean } | null = null;
    this.cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, cx: this.cam.x, cy: this.cam.y, moved: false }; this.cv.setPointerCapture(e.pointerId); });
    this.cv.addEventListener("pointermove", (e) => {
      if (!drag) { this.cv.style.cursor = this.hit(e.offsetX, e.offsetY) ? "pointer" : "grab"; return; }
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true;
      this.cam.x = drag.cx - (e.clientX - drag.x) / this.cam.z; this.cam.y = drag.cy - (e.clientY - drag.y) / this.cam.z;
      this.draw();
    });
    this.cv.addEventListener("pointerup", (e) => {
      if (drag && !drag.moved) { const id = this.hit(e.offsetX, e.offsetY); if (id) { this.sel = id; this.detail(); this.draw(); } }
      drag = null;
    });
    this.cv.addEventListener("wheel", (e) => { e.preventDefault(); this.zoomAt(Math.exp(-e.deltaY * 0.0015), e.offsetX, e.offsetY); }, { passive: false });
    new ResizeObserver(() => this.draw()).observe(this.cv);
  }

  private cell(id: string) { const p = this.page.at[id]; return { x: p.x * CW + CW / 2, y: p.y * CH + ICON / 2 + 48 }; }
  private zoomAt(f: number, sx: number, sy: number) {
    const w = this.toWorld(sx, sy);
    this.cam.z = Math.max(0.15, Math.min(2, this.cam.z * f));
    this.cam.x = w.x - (sx - this.cv.clientWidth / 2) / this.cam.z;
    this.cam.y = w.y - (sy - this.cv.clientHeight / 2) / this.cam.z;
    this.draw();
  }
  private toWorld(sx: number, sy: number) { return { x: this.cam.x + (sx - this.cv.clientWidth / 2) / this.cam.z, y: this.cam.y + (sy - this.cv.clientHeight / 2) / this.cam.z }; }
  private hit(sx: number, sy: number) {
    const p = this.toWorld(sx, sy);
    for (const id of this.page.quests) { const c = this.cell(id); if (Math.abs(c.x - p.x) <= ICON / 2 + 4 && Math.abs(c.y - p.y) <= ICON / 2 + 4) return id; }
    return null;
  }
  fit() {
    const w = this.cv.clientWidth || 800, h = this.cv.clientHeight || 600;
    const pw = this.page.cols * CW, ph = this.page.rows * CH;
    if (this.page.radial) {
      // the whole web in view, centred, unless that would make it unreadable
      // v0.223: fit the quests themselves (plus room for names), not the page's padded box
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const id of this.page.quests) { const c = this.cell(id); x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); y0 = Math.min(y0, c.y); y1 = Math.max(y1, c.y); }
      if (!isFinite(x0)) { x0 = 0; y0 = 0; x1 = pw; y1 = ph; }
      const bw = x1 - x0 + CW, bh = y1 - y0 + ICON * 2 + 40;
      this.cam.z = Math.max(0.24, Math.min(1, (w - 40) / bw, (h - 40) / bh));
      this.cam.x = (x0 + x1) / 2; this.cam.y = (y0 + y1) / 2 + 20;
      this.draw(); return;
    }
    // fit the whole page, but never so small the icons can't be read: big pages open at Tier I and scroll
    // v0.188: a long road opens readable at its Start and scrolls sideways, rather than shrinking to fit
    const z = Math.max(0.38, Math.min(1.1, Math.max((w - 40) / pw, 0.72), (h - 40) / ph));
    this.cam.z = z;
    this.cam.x = pw * z > w - 40 ? (w / 2 - 20) / z : pw / 2;
    // a page taller than the view opens level with its main line
    const st = this.page.labels?.find((l) => l.text === "Start")?.of;
    this.cam.y = ph * z > h - 40 ? (st ? Math.min(Math.max(this.cell(st).y, (h / 2 - 20) / z), ph - (h / 2 - 20) / z) : (h / 2 - 20) / z) : ph / 2;
    this.draw();
  }
  openPage(p: QuestPage, sel?: string) {
    if (!p) return;
    this.page = p; this.sel = sel ?? null;
    this.fit();
    if (sel && this.cam.z < 0.6) { const c = this.cell(sel); this.cam.z = 0.8; this.cam.x = c.x; this.cam.y = c.y; this.draw(); }
    this.chapters(); this.head(); this.detail(); this.draw();
  }
  /** open the book at a quest, on its page */
  show(id: string) { if (QUEST[id]) this.openPage(PAGE[PAGE_OF[id]], id); }
  showNext() {
    const g = this.c().game;
    const p = currentPage((id) => isDone(g, id), (q) => isOpen(g, q));
    const first = p.quests.find((id) => !isDone(g, id) && isOpen(g, QUEST[id]));
    this.openPage(p, first);
  }
  render(_force = false) { this.updateStates(); if (!this.picked) { this.picked = true; this.showNext(); } else { this.chapters(); this.head(); this.detail(); this.draw(); } }
  focus() { this.showNext(); }
  refresh() { if (performance.now() - this.last > 1500) { if (this.updateStates()) { this.chapters(); this.head(); this.detail(); } this.draw(); } }

  private updateStates() {
    this.last = performance.now();
    const col = this.c(), g = col.game, ctx = col.questCtx();
    let changed = false;
    for (const d of QUESTS) {
      const s: State = isDone(g, d.id) ? "done" : isOpen(g, d) ? "open" : "locked";
      const p = s === "done" ? 1 : s === "open" ? progress(ctx, d) : 0;
      if (this.state[d.id] !== s || Math.abs((this.prog[d.id] ?? 0) - p) > 0.01) changed = true;
      this.state[d.id] = s; this.prog[d.id] = p;
    }
    return changed;
  }
  private chapters() {
    let era = -1;
    let n = 0;
    const html = PAGES.map((p) => {
      n++;
      const done = p.quests.filter((id) => this.state[id] === "done").length, open = p.quests.filter((id) => this.state[id] === "open").length;
      const st = done === p.quests.length ? "done" : open ? "open" : "locked";
      const head = p.id !== "first" && p.era !== era ? `<div class="qb-era" style="--ec:${eraColor(p.era)}">${esc(ERAS[p.era]?.name ?? "")}</div>` : "";
      if (p.id !== "first") era = p.era;
      return `${head}<button type="button" class="qb-ch ${st} ${p === this.page ? "on" : ""}" style="--ec:${eraColor(p.era)}" data-qpage="${p.id}" role="tab" aria-selected="${p === this.page}"><span class="qb-dot"></span><span class="qb-t"><em>${n}</em> ${esc(p.title)}</span><small><span class="qb-st">${st === "done" ? "✓" : done ? `${Math.floor((done / p.quests.length) * 100)}%` : st === "open" ? "open" : "locked"}</span></small><i class="qb-bar"><i style="width:${(done / p.quests.length) * 100}%"></i></i></button>`;
    }).join("");
    const el = document.getElementById("qtch")!;
    if (el.dataset.k !== html) { el.dataset.k = html; el.innerHTML = html; }
  }
  private head() {
    const p = this.page, done = p.quests.filter((id) => this.state[id] === "done").length, open = p.quests.filter((id) => this.state[id] === "open").length;
    const html = `<div><h3>${esc(p.title)}</h3><span class="hint">${esc(p.sub)}</span></div><div class="qb-count"><b>${done}/${p.quests.length}</b><span class="hint">${open ? `${open} open now` : done === p.quests.length ? "chapter complete" : "not open yet"}</span></div>`;
    const el = document.getElementById("qthead")!; el.style.setProperty("--ec", eraColor(p.era));
    if (el.dataset.k !== html) { el.dataset.k = html; el.innerHTML = html; }
  }
  private hits() {
    const q = (this.root.querySelector<HTMLInputElement>("#qtq")!.value || "").toLowerCase().trim();
    const el = document.getElementById("qthits")!;
    if (!q) { el.innerHTML = ""; return; }
    const hits = QUESTS.filter((d) => d.title.toLowerCase().includes(q)).slice(0, 30);
    el.innerHTML = hits.map((d) => `<button type="button" class="qt-hit" data-qgo="${d.id}"><span>${this.state[d.id] === "done" ? "✓" : this.state[d.id] === "open" ? "○" : "·"}</span> ${esc(d.title)} <small>${esc(PAGE[PAGE_OF[d.id]].title)}</small></button>`).join("") || `<p class="hint">No quest matches.</p>`;
  }

  draw() {
    const cv = this.cv, dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = this.ctx, z = this.cam.z, p = this.page;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.fillStyle = COL.bg; x.fillRect(0, 0, W, H);
    x.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - this.cam.x * z), dpr * (H / 2 - this.cam.y * z));
    const ec = eraColor(p.era);
    const onLine = new Set(p.line ?? []);
    if (p.radial) {
      // v0.210: a web around the start: a soft glow in the era's colour, faint rings like an orrery, and dust
      const o = p.line?.length ? this.cell(p.line[0]) : { x: (p.cols * CW) / 2, y: (p.rows * CH) / 2 }, R = Math.max(p.cols * CW, p.rows * CH);
      const gl = x.createRadialGradient(o.x, o.y, 0, o.x, o.y, R * 0.75);
      gl.addColorStop(0, hexA(ec, 0.16)); gl.addColorStop(0.5, hexA(ec, 0.05)); gl.addColorStop(1, hexA(ec, 0));
      x.fillStyle = gl; x.fillRect(o.x - R, o.y - R, R * 2, R * 2);
      x.strokeStyle = hexA(ec, 0.09); x.lineWidth = 1 / z;
      for (let r = 160; r < R; r += 160) { x.beginPath(); x.arc(o.x, o.y, r, 0, Math.PI * 2); x.stroke(); }
      x.fillStyle = "rgba(220,225,255,.25)";
      for (let i = 0; i < 260; i++) { const a = (i * 2.399963) % (Math.PI * 2), r = Math.sqrt((i * 7919) % 1000 / 1000) * R; x.fillRect(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, 1.2 / z, 1.2 / z); }
      // the wheels: a faint ring through the leaves around each quest that has several
      const ring: Record<string, number[]> = {};
      for (const [a, b] of p.edges) if (!onLine.has(b) && !p.edges.some(([c]) => c === b)) { const A = this.cell(a), B = this.cell(b); (ring[a] ??= []).push(Math.hypot(B.x - A.x, B.y - A.y)); }
      x.lineWidth = 1.5;
      for (const [a, ds] of Object.entries(ring)) {
        if (ds.length < 3) continue;
        const A = this.cell(a), r = Math.min(...ds);
        x.strokeStyle = hexA(ec, (this.state[a] ?? "locked") === "locked" ? 0.12 : 0.28);
        x.beginPath(); x.arc(A.x, A.y, r, 0, Math.PI * 2); x.stroke();
      }
    } else {
      // a faint grid, like squared paper
      x.strokeStyle = COL.grid; x.lineWidth = 1 / z;
      x.beginPath();
      for (let i = 0; i <= p.cols; i++) { x.moveTo(i * CW, 0); x.lineTo(i * CW, p.rows * CH); }
      for (let j = 0; j <= Math.ceil(p.rows); j++) { x.moveTo(0, j * CH); x.lineTo(p.cols * CW, j * CH); }
      x.stroke();
    }
    if (p.radial) {
      // straight spokes between quests; the main line thick, glowing in the era's colour
      for (const main of [false, true]) for (const st of ["locked", "open", "done"] as State[]) {
        x.beginPath();
        for (const [a, b] of p.edges) {
          if ((this.state[b] ?? "locked") !== st || (onLine.has(a) && onLine.has(b)) !== main) continue;
          const A = this.cell(a), B = this.cell(b), d = Math.hypot(B.x - A.x, B.y - A.y) || 1;
          const ha = SIZE[prestigeOf(a)] / 2 + 4, hb = SIZE[prestigeOf(b)] / 2 + 4;
          if (d <= ha + hb) continue;
          const ux = (B.x - A.x) / d, uy = (B.y - A.y) / d;
          if (main && p.line?.length) {
            // the main line bows outward, away from the start, so the spiral flows instead of zig-zagging
            const o = this.cell(p.line[0]), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
            let nx = -uy, ny = ux; if ((mx - o.x) * nx + (my - o.y) * ny < 0) { nx = -nx; ny = -ny; }
            const k = d * 0.16, cx = mx + nx * k, cy = my + ny * k;
            const sa = Math.atan2(cy - A.y, cx - A.x), sb = Math.atan2(cy - B.y, cx - B.x);
            x.moveTo(A.x + Math.cos(sa) * ha, A.y + Math.sin(sa) * ha); x.quadraticCurveTo(cx, cy, B.x + Math.cos(sb) * hb, B.y + Math.sin(sb) * hb);
          } else { x.moveTo(A.x + ux * ha, A.y + uy * ha); x.lineTo(B.x - ux * hb, B.y - uy * hb); }
        }
        const col = st === "done" ? COL.done : st === "open" ? COL.open : main ? ec : COL.locked;
        if (main) { x.save(); x.strokeStyle = hexA(col, 0.25); x.lineWidth = 12; x.lineCap = "round"; x.stroke(); x.restore(); }
        x.strokeStyle = col; x.lineCap = "round";
        x.lineWidth = main ? 5 : st === "locked" ? 2 : 3; x.globalAlpha = main ? 0.95 : st === "locked" ? 0.6 : 0.9;
        x.stroke();
      }
      x.globalAlpha = 1; x.lineCap = "butt";
    }
    // lines: from what's needed to what it opens, coloured by the quest they lead to
    if (!p.radial) for (const st of ["locked", "open", "done"] as State[]) {
      x.beginPath();
      for (const [a, b] of p.edges) {
        if ((this.state[b] ?? "locked") !== st) continue;
        const A = this.cell(a), B = this.cell(b), side = B.x > A.x;
        // two quests in one column (a technology needing one above it): a curve out to the left and back
        const ha = SIZE[prestigeOf(a)] / 2 + 6, hb = SIZE[prestigeOf(b)] / 2 + 6;
        // the line wrapping onto the next lane: out to the right, along the empty band between the lanes, and in from the left
        if (B.x < A.x - CW && B.y > A.y) {
          const ys = [...new Set(p.quests.map((q) => this.cell(q).y))].filter((y) => y >= A.y && y <= B.y).sort((m, n) => m - n);
          let gy = (A.y + B.y) / 2, gap = 0;
          for (let i = 1; i < ys.length; i++) if (ys[i] - ys[i - 1] > gap) { gap = ys[i] - ys[i - 1]; gy = (ys[i] + ys[i - 1]) / 2; }
          const rx = A.x + ha + 26, lx = B.x - hb - 26, r = 18;
          x.moveTo(A.x + ha, A.y); x.arcTo(rx, A.y, rx, gy, r); x.arcTo(rx, gy, lx, gy, r); x.arcTo(lx, gy, lx, B.y, r); x.arcTo(lx, B.y, B.x - hb, B.y, r); x.lineTo(B.x - hb, B.y);
          continue;
        }
        if (B.x === A.x) { const lx = A.x - ha; x.moveTo(lx, A.y); x.bezierCurveTo(lx - 34, A.y, lx - 34, B.y, A.x - hb, B.y); continue; }
        const sx = A.x + (side ? ha : 0), sy = A.y + (side ? 0 : B.y > A.y ? ha : -ha), ex = B.x - (side ? hb : 0), ey = B.y - (side ? 0 : B.y > A.y ? hb : -hb);
        x.moveTo(sx, sy);
        if (side) { const mx = (sx + ex) / 2; x.bezierCurveTo(mx, sy, mx, ey, ex, ey); } else x.lineTo(ex, ey);
      }
      x.strokeStyle = st === "done" ? COL.done : st === "open" ? COL.open : COL.locked;
      x.lineWidth = st === "locked" ? 2 : 3; x.globalAlpha = st === "locked" ? 0.7 : 0.9;
      x.stroke();
    }
    x.globalAlpha = 1;
    const labels = p.radial || z >= 0.38;
    for (const id of p.quests) {
      const { x: cx, y: cy } = this.cell(id), st = this.state[id] ?? "locked", d = QUEST[id], sel = this.sel === id;
      const rank = prestigeOf(id), I = SIZE[rank], l = cx - I / 2, top = cy - I / 2;
      x.globalAlpha = st === "locked" ? 0.6 : 1; frame(x, rank, cx, cy, I); x.globalAlpha = 1;
      x.beginPath(); x.roundRect(l, top, I, I, 10);
      x.fillStyle = st === "done" ? "#17281d" : st === "open" ? "#2c2414" : "#141824"; x.fill();
      if (st === "open") { x.shadowColor = COL.open; x.shadowBlur = 12; }
      x.lineWidth = sel ? 4 : 2.5; x.strokeStyle = sel ? COL.sel : st === "done" ? COL.done : st === "open" ? COL.open : COL.locked; x.stroke();
      x.shadowBlur = 0;
      x.globalAlpha = st === "locked" ? 0.45 : 1;
      x.drawImage(iconFor(id), l + 3, top + 3, I - 6, I - 6);
      x.globalAlpha = 1;
      const b = badge(id);
      if (b) { x.font = `15px "Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(b, l + I - 6, top + 8); }
      if (st === "done") { x.fillStyle = COL.done; x.beginPath(); x.arc(l + I - 4, top + I - 4, 9, 0, 7); x.fill(); x.strokeStyle = "#0a0c12"; x.lineWidth = 2.4; x.beginPath(); x.moveTo(l + I - 8.5, top + I - 4); x.lineTo(l + I - 5, top + I - 1); x.lineTo(l + I + 0.5, top + I - 8); x.stroke(); }
      else if (st === "open" && d.goal > 1) { x.fillStyle = "rgba(0,0,0,.5)"; x.fillRect(l + 6, top + I - 8, I - 12, 4); x.fillStyle = COL.open; x.fillRect(l + 6, top + I - 8, (I - 12) * (this.prog[id] ?? 0), 4); }
      if (d.reward && st !== "done") { x.font = `14px "Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("🎁", l + 6, top + 6); }
    }
    // the way in and the way out: a banner over each
    for (const L of p.labels ?? []) {
      if (!L.of || !p.at[L.of]) continue;
      const { x: cx, y: cy } = this.cell(L.of), rank = prestigeOf(L.of), I = SIZE[rank];
      const by = cy - I / 2 - (rank >= 5 ? 34 : rank >= 4 ? 22 : 16);
      const text = L.text.toUpperCase();
      x.font = `800 14px system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "middle";
      const tw = x.measureText(text).width + 22, end = L.text === "End";
      x.fillStyle = end ? "#3a2a12" : "#16301f"; x.strokeStyle = end ? COL.main : COL.done; x.lineWidth = 2;
      x.beginPath(); x.roundRect(cx - tw / 2, by - 12, tw, 24, 12); x.fill(); x.stroke();
      x.fillStyle = end ? COL.main : COL.done; x.fillText(text, cx, by + 1);
    }
    // names last, over everything, each on a dark halo so lines and frames never cut through them
    if (labels) {
      // v0.223: on a web the names keep a readable size on screen as you zoom out; only the big and the open ones show far out
      const fs = p.radial ? Math.max(11, 10 / z) : 11, lh = fs * 1.18;
      x.font = `600 ${fs}px system-ui, sans-serif`; x.textAlign = "center"; x.textBaseline = "top"; x.lineJoin = "round";
      for (const id of p.quests) {
        if (p.radial && z < 0.8 && prestigeOf(id) < 3 && this.sel !== id && !(z >= 0.5 && this.state[id] === "open")) continue;
        const { x: cx, y: cy } = this.cell(id), st = this.state[id] ?? "locked", rank = prestigeOf(id), I = SIZE[rank];
        const y0 = cy + I / 2 + (rank >= 5 ? 26 : rank >= 4 ? 13 : rank >= 2 ? 10 : 5);
        lines(x, QUEST[id].title, (CW - 14) * fs / 11).slice(0, 2).forEach((s, i) => {
          x.lineWidth = 4 * fs / 11; x.strokeStyle = COL.bg; x.strokeText(s, cx, y0 + i * lh);
          x.fillStyle = st === "locked" ? COL.muted : COL.text; x.fillText(s, cx, y0 + i * lh);
        });
      }
    }
  }

  private detail() {
    const det = document.getElementById("qtdetail")!; det.style.setProperty("--ec", eraColor(this.page.era));
    const col = this.c(), g = col.game, ctx = col.questCtx();
    const d: QuestDef | undefined = this.sel ? QUEST[this.sel] : undefined;
    let html: string;
    if (!d) {
      const open = this.page.quests.filter((id) => this.state[id] === "open");
      html = `<h3>${esc(this.page.title)}</h3><p class="hint">${esc(this.page.sub)}.</p>${open.length ? `<div class="hint">Open now:</div><div class="qb-openlist">${open.slice(0, 12).map((id) => `<button type="button" class="qt-hit" data-qgo="${id}"><span>○</span> ${esc(QUEST[id].title)}</button>`).join("")}</div>` : ""}<p class="hint">Click a quest to see what it asks.</p>`;
    } else {
      const done = isDone(g, d.id), open = !done && isOpen(g, d), p = progress(ctx, d);
      const need = d.req.filter((r) => QUEST[r]);
      const leads = QUESTS.filter((q) => q.req.includes(d.id) || q.links?.includes(d.id));
      const why = whyOf(d.id);
      const chip = (r: string) => { const st = this.state[r] ?? (isDone(g, r) ? "done" : "locked"); return `<button type="button" class="qchip ${st}" data-qgo="${r}" title="${esc(PAGE[PAGE_OF[r]].title)}"><i></i>${esc(QUEST[r].title)}</button>`; };
      const chips = (ids: string[]) => { const here = ids.filter((r) => PAGE_OF[r] === this.page.id), away = ids.filter((r) => PAGE_OF[r] !== this.page.id); const show = [...here, ...away].slice(0, 8); const rest = ids.length - show.length; const pages = new Set(away.map((r) => PAGE_OF[r])).size; return `<div class="qchips">${show.map(chip).join("")}${rest > 0 ? `<span class="qmore">+${rest} more${pages ? ` across ${pages} chapter${pages > 1 ? "s" : ""}` : ""}</span>` : ""}</div>`; };
      const amt = (o: Partial<Record<ResourceId, number>>) => Object.entries(o).map(([k, v]) => `${v} ${(RESOURCE_NAME[k as ResourceId] ?? k).toLowerCase()}`).join(", ");
      html = `<div class="qb-dhead"><canvas class="qb-dicon" width="128" height="128"></canvas><div><h3>${esc(d.title)}</h3>${d.task ? `<div class="qb-task">${esc(d.task)}</div>` : ""}<span class="era">${esc(this.page.title)}${MAIN.has(d.id) ? " · main line" : ""}</span><div class="qb-rank r${prestigeOf(d.id)}" title="${PRESTIGE_WHY[prestigeOf(d.id)]}">${"★".repeat(prestigeOf(d.id))} ${PRESTIGE_NAME[prestigeOf(d.id)]}</div></div></div>
        <div class="qb-goal"><b>Goal</b><span>${esc(goalOf(d.id))}${!done && d.goal > 1 ? ` <small>(${Math.min(d.goal, Math.floor(d.measure(ctx))).toLocaleString("en-US")} of ${d.goal.toLocaleString("en-US")})</small>` : ""}</span>${howOf(d.id) && !done ? `<small>${esc(howOf(d.id))}</small>` : ""}</div>
        ${d.desc ? `<p>${esc(d.desc)}</p>` : ""}
        ${why ? `<div class="qb-why"><b>Why it matters</b><span>${esc(why)}</span></div>` : ""}
        ${done ? `<div class="good">Done on day ${Math.floor((g.s.quests?.[d.id] ?? 0) / 1440) + 1}.</div>` : `<div class="pbar"><i style="width:${p * 100}%"></i></div><div class="hint">${open ? "Open now" : "Not open yet"} · ${d.goal > 1 ? `${Math.min(d.goal, Math.floor(d.measure(ctx))).toLocaleString("en-US")} of ${d.goal.toLocaleString("en-US")}` : `${Math.round(p * 100)}%`}</div>`}
        ${d.reward ? `<div class="qb-reward">🎁 Reward: ${esc(amt(d.reward))}</div>` : ""}
        ${need.length ? `<div class="qb-rel"><b>Needs</b>${chips(need)}</div>` : ""}
        ${leads.length ? `<div class="qb-rel"><b>Opens next</b>${chips(leads.map((q) => q.id))}</div>` : ""}`;
    }
    if (det.dataset.k !== html) {
      det.dataset.k = html; det.innerHTML = html;
      const ic = det.querySelector<HTMLCanvasElement>(".qb-dicon");
      if (ic && d) ic.getContext("2d")!.drawImage(iconFor(d.id), 0, 0);
    }
  }
}

/** word-wrap a title into at most two lines that fit */
function lines(x: CanvasRenderingContext2D, s: string, w: number) {
  const out: string[] = [];
  let cur = "";
  for (const word of s.split(" ")) {
    const t = cur ? `${cur} ${word}` : word;
    if (x.measureText(t).width <= w) cur = t;
    else { if (cur) out.push(cur); cur = word; }
  }
  if (cur) out.push(cur);
  if (out.length > 2) { out[1] = out.slice(1).join(" "); while (out[1].length > 1 && x.measureText(out[1] + "…").width > w) out[1] = out[1].slice(0, -1); out[1] += "…"; }
  return out;
}

/** a #rrggbb colour with an alpha */
function hexA(hex: string, a: number) {
  const h = hex.replace("#", ""), n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
