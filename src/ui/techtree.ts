// The research tree as a real graph: each tech is a card, lines run from what it needs.
// Columns are "how many steps from the start", so every arrow points right.
import { BUILDINGS } from "../data/buildings";
import { JOBS } from "../data/jobs";
import { MISSIONS } from "../data/missions";
import { ERAS } from "../data/resources";
import { TECHS } from "../data/techs";
import type { Game } from "../game/game";
import { costHTML } from "./hud";

const NW = 178, NH = 62, CW = 236, RH = 80, PAD = 30;

interface Pos { x: number; y: number }

function layout() {
  const depth: Record<string, number> = {};
  const d = (id: string): number => {
    if (depth[id] != null) return depth[id];
    const t = TECHS.find((x) => x.id === id)!;
    return (depth[id] = t.requires?.length ? 1 + Math.max(...t.requires.map(d)) : 0);
  };
  TECHS.forEach((t) => d(t.id));
  const cols: string[][] = [];
  for (const t of TECHS) (cols[depth[t.id]] ??= []).push(t.id);
  const row: Record<string, number> = {};
  cols.forEach((col, ci) => {
    if (ci > 0) {
      // sort by the average row of the parents so lines cross less
      const bary = (id: string) => { const r = TECHS.find((x) => x.id === id)!.requires!; return r.reduce((a, p) => a + row[p], 0) / r.length; };
      col.sort((a, b) => bary(a) - bary(b));
    }
    col.forEach((id, i) => (row[id] = i));
    // keep each child near its parents: nudge down if the barycenter is lower than the slot
    if (ci > 0) {
      let next = 0;
      for (const id of col) {
        const r = TECHS.find((x) => x.id === id)!.requires!;
        const want = Math.round(r.reduce((a, p) => a + row[p], 0) / r.length);
        row[id] = Math.max(next, want);
        next = row[id] + 1;
      }
    }
  });
  const pos: Record<string, Pos> = {};
  for (const t of TECHS) pos[t.id] = { x: PAD + depth[t.id] * CW, y: PAD + 26 + row[t.id] * RH };
  const w = PAD * 2 + (cols.length - 1) * CW + NW;
  const h = PAD * 2 + 26 + (Math.max(...Object.values(row)) + 1) * RH;
  return { pos, w, h, cols: cols.length };
}

/** What a tech unlocks, in words. */
function unlocks(id: string) {
  const out = [
    ...JOBS.filter((j) => j.requires === id).map((j) => j.name),
    ...BUILDINGS.filter((b) => b.requires === id && b.max !== 0).map((b) => b.name),
    ...MISSIONS.filter((m) => m.requires === id).map((m) => m.name),
  ];
  return out.length ? "Unlocks: " + out.join(", ") : "";
}

export class TechTree {
  private sel: string | null = null;
  private key = "";
  private zoom = 1;
  constructor(private root: HTMLElement, private game: Game) {
    const { pos, w, h } = layout();
    const edges = TECHS.flatMap((t) => (t.requires ?? []).map((r) => {
      const a = pos[r], b = pos[t.id];
      const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2, mx = (x1 + x2) / 2;
      return `<path data-from="${r}" data-to="${t.id}" d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}"/>`;
    })).join("");
    root.innerHTML = `<div class="tt-scroll" id="ttscroll"><div class="tt-canvas" style="width:${w}px;height:${h}px">
      <svg class="tt-edges" width="${w}" height="${h}">${edges}</svg>
      ${TECHS.map((t) => `<button type="button" class="tt-node" id="tt-${t.id}" data-tech="${t.id}" style="left:${pos[t.id].x}px;top:${pos[t.id].y}px;width:${NW}px;height:${NH}px"><span class="era">${ERAS[t.era].name}</span><b>${t.name}</b><span class="tt-cost" id="ttc-${t.id}"></span></button>`).join("")}
    </div></div>
    <div class="tt-detail" id="ttdetail"></div>
    <div class="tt-legend"><input id="ttq" class="tt-find" type="search" placeholder="Find a technology" aria-label="Find a technology" list="ttnames"><datalist id="ttnames">${TECHS.map((t) => `<option value="${t.name}">`).join("")}</datalist>
      <span class="tt-eras"><button type="button" data-era="-1" class="on">All</button>${ERAS.map((e, i) => `<button type="button" data-era="${i}">${e.name}</button>`).join("")}</span>
      <span class="k known"></span>Known <span class="k ready"></span>Can research <span class="k open"></span>Next up <span class="k locked"></span>Locked <span class="tt-zoom"><button type="button" data-zoom="-1" aria-label="Zoom out">−</button><button type="button" data-zoom="1" aria-label="Zoom in">+</button></span></div>`;
    root.addEventListener("click", (e) => {
      const el = (e.target as HTMLElement).closest("button");
      if (!el) return;
      if (el.dataset.tech) { this.sel = el.dataset.tech; this.key = ""; this.refresh(); }
      if (el.dataset.era) { this.era = Number(el.dataset.era); root.querySelectorAll<HTMLElement>("[data-era]").forEach((b) => b.classList.toggle("on", b === el)); this.key = ""; this.refresh(); if (this.era >= 0) { const first = TECHS.find((t) => t.era === this.era); if (first) this.scrollTo(first.id); } }
      if (el.dataset.zoom) {
        this.zoom = Math.max(0.4, Math.min(1.3, this.zoom + Number(el.dataset.zoom) * 0.15));
        (root.querySelector(".tt-canvas") as HTMLElement).style.zoom = String(this.zoom);
      }
      if (el.dataset.research) { this.game.research(el.dataset.research); this.key = ""; this.refresh(); }
    });
    // find a technology by name: select it and bring it into view
    const q = root.querySelector<HTMLInputElement>("#ttq")!;
    q.addEventListener("input", () => {
      const v = q.value.trim().toLowerCase(); if (v.length < 2) return;
      const t = TECHS.find((x) => x.name.toLowerCase() === v) ?? TECHS.find((x) => x.name.toLowerCase().startsWith(v)) ?? TECHS.find((x) => x.name.toLowerCase().includes(v));
      if (t) { this.sel = t.id; this.key = ""; this.scrollTo(t.id); this.refresh(); }
    });
    q.addEventListener("keydown", (e) => e.stopPropagation()); // typing here mustn't trigger game shortcuts
    // drag to scroll
    const sc = root.querySelector<HTMLElement>("#ttscroll")!;
    let drag: { x: number; y: number; l: number; t: number; moved: boolean } | null = null;
    sc.addEventListener("mousedown", (e) => { drag = { x: e.clientX, y: e.clientY, l: sc.scrollLeft, t: sc.scrollTop, moved: false }; });
    addEventListener("mousemove", (e) => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true;
      sc.scrollLeft = drag.l - (e.clientX - drag.x); sc.scrollTop = drag.t - (e.clientY - drag.y);
    });
    addEventListener("mouseup", () => { drag = null; });
    sc.addEventListener("click", (e) => { if (drag?.moved) e.stopPropagation(); }, true);
    // the tree is wide: the mouse wheel scrolls sideways
    sc.addEventListener("wheel", (e) => { if (!e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sc.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }

  private era = -1;
  private scrollTo(id: string) {
    const el = document.getElementById("tt-" + id), sc = document.getElementById("ttscroll");
    if (el && sc) { sc.scrollLeft = Math.max(0, el.offsetLeft * this.zoom - sc.clientWidth / 3); sc.scrollTop = Math.max(0, el.offsetTop * this.zoom - sc.clientHeight / 3); }
  }
  /** everything still to learn on the way to a tech */
  private chainOf(id: string | null) {
    const out = new Set<string>(), g = this.game;
    const walk = (x: string) => { for (const r of TECHS.find((t) => t.id === x)?.requires ?? []) if (!g.has(r) && !out.has(r)) { out.add(r); walk(r); } };
    if (id) walk(id);
    return out;
  }
  /** Scroll so the frontier of research is in view. */
  focus(id?: string) {
    const g = this.game;
    if (id) this.sel = id;
    const next = id ? TECHS.find((t) => t.id === id) : TECHS.find((t) => g.techAvailable(t.id));
    const el = next && document.getElementById("tt-" + next.id);
    if (el) { const sc = document.getElementById("ttscroll")!; sc.scrollLeft = Math.max(0, el.offsetLeft * this.zoom - sc.clientWidth / 3); sc.scrollTop = Math.max(0, el.offsetTop * this.zoom - sc.clientHeight / 3); }
    if (!this.sel && next) this.sel = next.id;
    this.key = "";
    this.refresh();
  }

  refresh() {
    const g = this.game, r = g.s.r;
    const state = (id: string) => g.has(id) ? "known" : g.techAvailable(id) ? (g.canAfford(TECHS.find((t) => t.id === id)!.cost) ? "ready" : "open") : "locked";
    const key = TECHS.map((t) => state(t.id)[0]).join("") + this.sel + this.era;
    if (key === this.key) return;
    this.key = key;
    const chain = this.chainOf(this.sel);
    for (const t of TECHS) {
      const el = document.getElementById("tt-" + t.id)!;
      el.className = `tt-node ${state(t.id)} ${this.sel === t.id ? "sel" : ""} ${chain.has(t.id) ? "chain" : ""} ${this.era >= 0 && t.era !== this.era && !chain.has(t.id) && this.sel !== t.id ? "dim" : ""}`;
      document.getElementById("ttc-" + t.id)!.textContent = g.has(t.id) ? `Year ${Math.floor(g.s.techs[t.id]).toLocaleString("en-US")}` : Object.entries(t.cost).map(([k, v]) => `${v} ${k}`).join(", ");
    }
    this.root.querySelectorAll<SVGPathElement>("path").forEach((p) => {
      const from = g.has(p.dataset.from), to = g.has(p.dataset.to);
      const on = (chain.has(p.dataset.from!) || p.dataset.from === this.sel) && (chain.has(p.dataset.to!) || p.dataset.to === this.sel);
      p.setAttribute("class", `${to ? "known" : from ? "open" : ""} ${on ? "chain" : ""}`);
    });
    const t = TECHS.find((x) => x.id === this.sel);
    const det = document.getElementById("ttdetail")!;
    if (!t) { det.innerHTML = `<div class="hint">Click a technology to see what it does.</div>`; return; }
    const chainNote = chain.size ? `<div class="hint">${chain.size} ${chain.size === 1 ? "technology" : "technologies"} still to learn on the way (lit in blue).</div>` : "";
    const st = state(t.id);
    const needs = (t.requires ?? []).filter((x) => !g.has(x)).map((x) => TECHS.find((y) => y.id === x)!.name);
    det.innerHTML = `<div class="row-between"><h3>${t.name}</h3><span class="era">${ERAS[t.era].name} era</span></div>
      <p>${t.description}</p><p class="hint">${unlocks(t.id)}</p>
      ${st === "known" ? `<div class="good">Discovered in year ${Math.floor(g.s.techs[t.id]).toLocaleString("en-US")}.</div>`
        : st === "locked" ? `<div class="hint">First research: ${needs.join(", ")}</div>${chainNote}<div class="cost">${costHTML(r, t.cost)}</div>`
        : `<div class="cost">${costHTML(r, t.cost)}</div><button type="button" class="primary" data-research="${t.id}" ${st === "ready" ? "" : "disabled"}>Research</button>`}`;
  }
}
