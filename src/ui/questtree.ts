// The quest book as a tree, like the tech tree: each quest is a card with lines from the quests it needs.
// It grows as you play. You see what is done and what is ready now; a "+N" on a card opens the quests
// behind it, so you can look as far ahead as you like without three thousand cards at once.
import { ERAS } from "../data/resources";
import { QUEST, QUESTS, QUEST_CHILDREN, isDone, isOpen, progress, type QuestDef } from "../game/questbook";
import type { Colony } from "../world/colony";
import { esc } from "../core/format";

const NW = 196, NH = 54, CW = 238, RH = 64, PAD = 28;
/** hubs fold their branch until opened */
const FOLDED = (id: string) => id.startsWith("hub:");

export class QuestTree {
  chapter = 0;
  sel: string | null = null;
  /** cards whose locked children are shown */
  expanded = new Set<string>();
  private layoutKey = "";
  private last = 0;
  private zoom = 1;
  private pos: Record<string, { x: number; y: number }> = {};
  constructor(private root: HTMLElement, private c: () => Colony) {
    root.innerHTML = `<div class="qt-top">
        <div class="qt-chapters" id="qtch" role="tablist" aria-label="Chapters"></div>
        <input type="search" id="qtq" placeholder="Search quests" aria-label="Search quests">
      </div>
      <div class="tt-scroll qt-scroll" id="qtscroll"><div class="tt-canvas" id="qtcanvas"></div></div>
      <div class="tt-detail qt-detail" id="qtdetail"></div>
      <div class="tt-legend"><span class="k known"></span>Done <span class="k ready"></span>Ready now <span class="k locked"></span>Not yet open <span>· +N opens the quests behind a card</span>
        <span class="tt-zoom"><button type="button" data-qtall="1">Open all</button><button type="button" data-qtall="0">Fold</button><button type="button" data-zoom="-1" aria-label="Zoom out">−</button><button type="button" data-zoom="1" aria-label="Zoom in">+</button></span></div>`;
    root.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const ch = t.closest<HTMLElement>("[data-qch]");
      if (ch) { this.chapter = Number(ch.dataset.qch); this.render(true); this.focus(); return; }
      const ex = t.closest<HTMLElement>("[data-qex]");
      if (ex) { const id = ex.dataset.qex!; if (this.expanded.has(id)) this.expanded.delete(id); else this.expanded.add(id); this.sel = id; this.render(); return; }
      const node = t.closest<HTMLElement>("[data-qid]");
      if (node) { this.sel = node.dataset.qid!; this.render(); return; }
      const go = t.closest<HTMLElement>("[data-qgo]");
      if (go) { this.show(go.dataset.qgo!); return; }
      const all = t.closest<HTMLElement>("[data-qtall]");
      if (all) { if (all.dataset.qtall === "1") for (const d of QUESTS) { if (d.chapter === this.chapter) this.expanded.add(d.id); } else this.expanded.clear(); this.render(); return; }
      const z = t.closest<HTMLElement>("[data-zoom]");
      if (z) { this.zoom = Math.max(0.35, Math.min(1.3, this.zoom + Number(z.dataset.zoom) * 0.15)); (root.querySelector("#qtcanvas") as HTMLElement).style.zoom = String(this.zoom); }
    });
    root.querySelector<HTMLInputElement>("#qtq")!.addEventListener("input", () => this.detail());
    // drag to pan, the wheel scrolls sideways, as in the tech tree
    const sc = root.querySelector<HTMLElement>("#qtscroll")!;
    let drag: { x: number; y: number; l: number; t: number; moved: boolean } | null = null;
    sc.addEventListener("mousedown", (e) => { drag = { x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop, moved: false }; });
    addEventListener("mousemove", (e) => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true;
      sc.scrollLeft = drag.l - (e.clientX - drag.x); sc.scrollTop = drag.t - (e.clientY - drag.y);
    });
    addEventListener("mouseup", () => { drag = null; });
    sc.addEventListener("click", (e) => { if (drag?.moved) e.stopPropagation(); }, true);
    sc.addEventListener("wheel", (e) => { if (!e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sc.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }

  /** which cards this chapter shows: what is done, what is ready, and what you opened */
  private visible(): QuestDef[] {
    const g = this.c().game, out = new Set<string>();
    for (const d of QUESTS) {
      if (d.chapter !== this.chapter) continue;
      if (isDone(g, d.id)) { out.add(d.id); continue; }
      if (isOpen(g, d) && !d.req.some((r) => FOLDED(r) && !this.expanded.has(r))) out.add(d.id);
    }
    // opened cards show everything behind them in this chapter, a step at a time
    for (const id of this.expanded) for (const k of QUEST_CHILDREN[id] ?? []) if (QUEST[k].chapter === this.chapter) out.add(k);
    if (this.sel && QUEST[this.sel]?.chapter === this.chapter) out.add(this.sel);
    return QUESTS.filter((d) => out.has(d.id));
  }

  private layout(vis: QuestDef[]) {
    const ids = new Set(vis.map((d) => d.id));
    const depth: Record<string, number> = {};
    const dep = (id: string): number => depth[id] ?? (depth[id] = Math.max(0, ...QUEST[id].req.filter((r) => ids.has(r)).map((r) => 1 + dep(r))));
    vis.forEach((d) => dep(d.id));
    const cols: string[][] = [];
    for (const d of vis) (cols[depth[d.id]] ??= []).push(d.id);
    const row: Record<string, number> = {};
    cols.forEach((col, ci) => {
      const parents = (id: string) => QUEST[id].req.filter((r) => ids.has(r));
      // roots by heading, so each heading's ladder starts on its own row; the rest near their parents
      if (ci === 0) col.sort((a, b) => QUEST[a].group.localeCompare(QUEST[b].group));
      else col.sort((a, b) => { const pa = parents(a), pb = parents(b); return (pa.length ? pa.reduce((s, p) => s + row[p], 0) / pa.length : 1e9) - (pb.length ? pb.reduce((s, p) => s + row[p], 0) / pb.length : 1e9); });
      let next = 0;
      for (const id of col) {
        const p = parents(id);
        const want = p.length ? Math.round(p.reduce((s, x) => s + row[x], 0) / p.length) : next;
        row[id] = Math.max(next, want); next = row[id] + 1;
      }
    });
    this.pos = {};
    for (const d of vis) this.pos[d.id] = { x: PAD + depth[d.id] * CW, y: PAD + row[d.id] * RH };
    const w = PAD * 2 + Math.max(0, cols.length - 1) * CW + NW;
    const h = PAD * 2 + (Math.max(0, ...Object.values(row)) + 1) * RH;
    return { w, h };
  }

  /** redraw at most every two seconds while open */
  refresh() { if (performance.now() - this.last > 2000) this.render(); }

  render(force = false) {
    this.last = performance.now();
    const col = this.c(), g = col.game, ctx = col.questCtx();
    // chapter tabs with counts
    document.getElementById("qtch")!.innerHTML = ERAS.map((e, i) => {
      const all = QUESTS.filter((d) => d.chapter === i);
      if (!all.length) return "";
      const done = all.filter((d) => isDone(g, d.id)).length;
      return `<button type="button" class="qt-ch ${i === this.chapter ? "on" : ""}" data-qch="${i}" role="tab" aria-selected="${i === this.chapter}">${esc(e.name)} <small>${done}/${all.length}</small></button>`;
    }).join("");
    const vis = this.visible();
    const key = this.chapter + "|" + vis.map((d) => d.id).join(",");
    const canvas = document.getElementById("qtcanvas")!;
    if (force || key !== this.layoutKey) {
      this.layoutKey = key;
      const { w, h } = this.layout(vis);
      const edges = vis.flatMap((d) => d.req.filter((r) => this.pos[r]).map((r) => {
        const a = this.pos[r], b = this.pos[d.id];
        const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2, mx = (x1 + x2) / 2;
        return `<path data-from="${r}" data-to="${d.id}" d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}"/>`;
      })).join("");
      canvas.style.width = w + "px"; canvas.style.height = h + "px";
      canvas.innerHTML = `<svg class="tt-edges" width="${w}" height="${h}">${edges}</svg>` + vis.map((d) => {
        const p = this.pos[d.id];
        return `<div class="tt-node qt-node" id="qt-${cssId(d.id)}" data-qid="${d.id}" role="button" tabindex="0" style="left:${p.x}px;top:${p.y}px;width:${NW}px;height:${NH}px"><span class="era">${esc(d.group)}</span><b>${esc(d.title)}</b><i class="qt-bar"><i></i></i><button type="button" class="qt-ex" data-qex="${d.id}" hidden></button></div>`;
      }).join("");
    }
    // states, progress and the +N buttons
    for (const d of vis) {
      const el = document.getElementById("qt-" + cssId(d.id));
      if (!el) continue;
      const done = isDone(g, d.id), open = !done && isOpen(g, d), p = progress(ctx, d);
      el.className = `tt-node qt-node ${done ? "known" : open ? "ready" : "locked"} ${this.sel === d.id ? "sel" : ""}`;
      (el.querySelector(".qt-bar > i") as HTMLElement).style.width = `${(done ? 1 : p) * 100}%`;
      const hidden = (QUEST_CHILDREN[d.id] ?? []).filter((k) => QUEST[k].chapter === this.chapter && !this.pos[k]).length;
      const ex = el.querySelector<HTMLButtonElement>(".qt-ex")!;
      const isEx = this.expanded.has(d.id);
      ex.hidden = !hidden && !isEx;
      ex.textContent = isEx && !hidden ? "−" : `+${hidden}`;
      ex.setAttribute("aria-label", isEx && !hidden ? "Fold" : `Show ${hidden} more`);
    }
    this.root.querySelectorAll<SVGPathElement>("#qtcanvas path").forEach((p) => p.setAttribute("class", isDone(g, p.dataset.to!) ? "known" : isDone(g, p.dataset.from!) ? "open" : ""));
    this.detail();
  }

  /** jump to a quest: its chapter, with the cards before it opened */
  show(id: string) {
    const d = QUEST[id];
    if (!d) return;
    this.chapter = d.chapter; this.sel = id;
    const up = (x: string) => { for (const r of QUEST[x].req) if (QUEST[r].chapter === d.chapter) { this.expanded.add(r); up(r); } };
    up(id);
    this.render(true);
    this.focus(id);
  }
  /** scroll a card (or the first ready one) into view */
  focus(id?: string) {
    const g = this.c().game;
    const target = id ?? this.visible().find((d) => !isDone(g, d.id))?.id;
    const p = target && this.pos[target];
    if (!p) return;
    const sc = document.getElementById("qtscroll")!;
    sc.scrollLeft = Math.max(0, p.x * this.zoom - sc.clientWidth / 3);
    sc.scrollTop = Math.max(0, p.y * this.zoom - sc.clientHeight / 3);
  }

  private detail() {
    const det = document.getElementById("qtdetail")!;
    const col = this.c(), g = col.game, ctx = col.questCtx();
    const q = (this.root.querySelector<HTMLInputElement>("#qtq")!.value || "").toLowerCase().trim();
    const total = QUESTS.length, done = QUESTS.filter((d) => isDone(g, d.id)).length;
    let html = `<div class="qt-sum"><b>${done.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} quests done</b><div class="pbar"><i style="width:${(done / total) * 100}%"></i></div></div>`;
    if (q) {
      const hits = QUESTS.filter((d) => d.title.toLowerCase().includes(q) || d.group.toLowerCase().includes(q)).slice(0, 40);
      html += `<div class="qt-hits">${hits.map((d) => `<button type="button" class="qt-hit" data-qgo="${d.id}"><span>${isDone(g, d.id) ? "✓" : isOpen(g, d) ? "○" : "🔒"}</span> ${esc(d.title)} <small>${esc(ERAS[d.chapter]?.name ?? "")}</small></button>`).join("") || `<p class="hint">No quest matches.</p>`}</div>`;
    }
    const d = this.sel ? QUEST[this.sel] : undefined;
    if (!d) html += `<p class="hint">Click a quest to see what it asks. A green card is done, an orange one is ready now.</p>`;
    else {
      const isD = isDone(g, d.id), open = !isD && isOpen(g, d), p = progress(ctx, d);
      const need = d.req.filter((r) => !isDone(g, r));
      const opens = (QUEST_CHILDREN[d.id] ?? []).map((k) => QUEST[k]);
      html += `<div class="row-between"><h3>${esc(d.title)}</h3><span class="era">${esc(ERAS[d.chapter]?.name ?? "")} · ${esc(d.group)}</span></div>
        ${d.desc ? `<p>${esc(d.desc)}</p>` : ""}
        ${isD ? `<div class="good">Done on day ${Math.floor((g.s.quests?.[d.id] ?? 0) / 1440) + 1}.</div>` : `<div class="pbar"><i style="width:${p * 100}%"></i></div><div class="hint">${open ? "Ready now" : "Not yet open"} · ${Math.round(p * 100)}%</div>`}
        ${need.length ? `<div class="hint">First: ${need.map((r) => `<button type="button" class="linkish" data-qgo="${r}">${esc(QUEST[r].title)}</button>`).join(", ")}</div>` : ""}
        ${opens.length ? `<div class="hint">Opens: ${opens.slice(0, 12).map((k) => `<button type="button" class="linkish" data-qgo="${k.id}">${esc(k.title)}</button>`).join(", ")}${opens.length > 12 ? ` and ${opens.length - 12} more` : ""}</div>` : ""}`;
    }
    if (det.dataset.k !== html) { det.dataset.k = html; det.innerHTML = html; }
  }
}

const cssId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "_");
