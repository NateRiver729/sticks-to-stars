// Panels that can be docked to the left or right edge, floated, moved, resized, collapsed and tabbed.
// The whole arrangement is a "layout" that is remembered, and can be saved under a name.
import { ui as uiSound } from "../audio/audio";
import { settings } from "../core/settings";

export type Dock = "left" | "right" | "float";
export interface PanelState { dock: Dock; x: number; y: number; w: number; h: number; open: boolean; collapsed: boolean; tab?: string; order: number; weight: number }
export interface Layout { panels: Record<string, PanelState>; dockW: { left: number; right: number } }

export interface PanelDef { id: string; title: string; tabs?: { id: string; label: string }[]; initial: Partial<PanelState>; minW?: number; minH?: number; closable?: boolean }

const KEY = "sts-layout", NAMED = "sts-layouts";
const scale = () => settings.uiScale;

export class Panel {
  el: HTMLElement;
  body: HTMLElement;
  head: HTMLElement;
  st: PanelState;
  onTab: (tab: string) => void = () => {};
  onOpen: () => void = () => {};
  constructor(public def: PanelDef, private mgr: PanelManager) {
    this.st = { dock: "float", x: 80, y: 120, w: 340, h: 420, open: true, collapsed: false, order: 0, weight: 1, ...def.initial };
    this.el = document.createElement("section");
    this.el.className = "win";
    this.el.dataset.panel = def.id;
    this.el.setAttribute("aria-label", def.title);
    this.el.innerHTML = `<header class="win-head"><span class="win-grip" aria-hidden="true">⋮⋮</span><h2 class="win-title">${def.title}</h2>
      ${def.tabs ? `<nav class="win-tabs" role="tablist">${def.tabs.map((t) => `<button type="button" role="tab" class="win-tab" data-tab="${t.id}">${t.label}<span class="badge" data-badge="${t.id}"></span></button>`).join("")}</nav>` : ""}
      <span class="win-btns"><button type="button" class="icon" data-act="collapse" data-tip="text:Collapse or expand">▁</button>${def.closable === false ? "" : `<button type="button" class="icon" data-act="close" data-tip="text:Close (reopen from the palette or the top bar)">✕</button>`}</span></header>
      <div class="win-body"></div><div class="win-resize" aria-hidden="true"></div>`;
    this.head = this.el.querySelector(".win-head")!;
    this.body = this.el.querySelector(".win-body")!;
    this.head.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>("button");
      if (!b) return;
      if (b.dataset.act === "close") this.close();
      else if (b.dataset.act === "collapse") { this.st.collapsed = !this.st.collapsed; uiSound("toggle"); this.mgr.apply(); this.mgr.persist(); }
      else if (b.dataset.tab) this.setTab(b.dataset.tab);
    });
    this.head.addEventListener("dblclick", (e) => { if (!(e.target as HTMLElement).closest("button")) { this.st.collapsed = !this.st.collapsed; this.mgr.apply(); this.mgr.persist(); } });
    this.head.addEventListener("pointerdown", (e) => this.mgr.startDrag(this, e));
    this.el.querySelector(".win-resize")!.addEventListener("pointerdown", (e) => this.mgr.startResize(this, e as PointerEvent));
    this.el.addEventListener("pointerdown", () => this.mgr.raise(this));
  }
  get tab() { return this.st.tab ?? this.def.tabs?.[0]?.id ?? ""; }
  setTab(t: string) {
    this.st.tab = t;
    this.el.querySelectorAll<HTMLElement>(".win-tab").forEach((b) => b.classList.toggle("on", b.dataset.tab === t));
    uiSound("click");
    this.onTab(t);
    this.mgr.persist();
  }
  badge(tab: string, text: string) { const b = this.el.querySelector<HTMLElement>(`[data-badge="${tab}"]`); if (b) b.textContent = text; }
  open(tab?: string) {
    const was = this.st.open;
    this.st.open = true; this.st.collapsed = false;
    if (tab) this.setTab(tab);
    this.mgr.apply(); this.mgr.raise(this); this.mgr.persist();
    if (!was) { uiSound("open"); this.onOpen(); }
  }
  close() { this.st.open = false; uiSound("close"); this.mgr.apply(); this.mgr.persist(); }
  toggle(tab?: string) { if (this.st.open && !this.st.collapsed && (!tab || tab === this.tab)) this.close(); else this.open(tab); }
  get visible() { return this.st.open && !this.st.collapsed && !this.el.hidden; }
}

export class PanelManager {
  panels = new Map<string, Panel>();
  dockW = { left: 300, right: 350 };
  private z = 10;
  private defaults: Layout | null = null;
  /** hide every panel, for full-screen views */
  suppressed = false;

  constructor(private left: HTMLElement, private right: HTMLElement, private floating: HTMLElement, private preview: HTMLElement) {
    for (const side of ["left", "right"] as const) {
      const grip = document.createElement("div");
      grip.className = "dock-grip";
      grip.addEventListener("pointerdown", (e) => this.resizeDock(side, e));
      (side === "left" ? left : right).appendChild(grip);
    }
  }

  add(def: PanelDef) {
    const p = new Panel(def, this);
    this.panels.set(def.id, p);
    return p;
  }

  get(id: string) { return this.panels.get(id)!; }

  /** Call once after all panels are added: remembers the defaults and loads the saved layout. */
  init() {
    this.defaults = this.snapshot();
    try { const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Layout | null; if (saved) this.restore(saved); } catch { /* ignore */ }
    for (const p of this.panels.values()) if (p.def.tabs) p.setTab(p.tab);
    this.apply();
  }

  snapshot(): Layout {
    const panels: Record<string, PanelState> = {};
    for (const [id, p] of this.panels) panels[id] = { ...p.st };
    return { panels, dockW: { ...this.dockW } };
  }
  restore(l: Layout) {
    for (const [id, st] of Object.entries(l.panels)) { const p = this.panels.get(id); if (p) Object.assign(p.st, st); }
    if (l.dockW) this.dockW = { ...this.dockW, ...l.dockW };
    this.apply();
  }
  persist() { try { localStorage.setItem(KEY, JSON.stringify(this.snapshot())); } catch { /* ignore */ } }
  reset() { if (this.defaults) { this.restore(structuredClone(this.defaults)); this.persist(); } }

  named(): Record<string, Layout> { try { return JSON.parse(localStorage.getItem(NAMED) ?? "{}"); } catch { return {}; } }
  saveNamed(name: string) { const all = this.named(); all[name] = this.snapshot(); try { localStorage.setItem(NAMED, JSON.stringify(all)); } catch { /* ignore */ } }
  loadNamed(name: string) { const l = this.named()[name]; if (l) { this.restore(l); this.persist(); return true; } return false; }
  deleteNamed(name: string) { const all = this.named(); delete all[name]; try { localStorage.setItem(NAMED, JSON.stringify(all)); } catch { /* ignore */ } }

  raise(p: Panel) { if (p.st.dock === "float") p.el.style.zIndex = String(++this.z); }

  /** Put every panel where its state says. */
  apply() {
    const docked = { left: [] as Panel[], right: [] as Panel[] };
    for (const p of this.panels.values()) {
      p.el.hidden = !p.st.open || this.suppressed;
      p.el.classList.toggle("collapsed", p.st.collapsed);
      p.el.classList.toggle("floating", p.st.dock === "float");
      if (p.st.dock === "float") {
        if (p.el.parentElement !== this.floating) this.floating.appendChild(p.el);
        const vw = innerWidth / scale(), vh = innerHeight / scale();
        p.st.w = Math.min(p.st.w, vw - 20); p.st.h = Math.min(p.st.h, vh - 80);
        p.st.x = Math.max(0, Math.min(vw - 80, p.st.x)); p.st.y = Math.max(50, Math.min(vh - 40, p.st.y));
        Object.assign(p.el.style, { left: p.st.x + "px", top: p.st.y + "px", width: p.st.w + "px", height: p.st.collapsed ? "" : p.st.h + "px", flex: "" });
      } else if (p.st.open) docked[p.st.dock].push(p);
    }
    for (const side of ["left", "right"] as const) {
      const dockEl = side === "left" ? this.left : this.right;
      const list = docked[side].sort((a, b) => a.st.order - b.st.order);
      list.forEach((p, i) => {
        p.st.order = i;
        if (p.el.parentElement !== dockEl || dockEl.children[i + 1] !== p.el) dockEl.insertBefore(p.el, dockEl.children[i + 1] ?? null);
        Object.assign(p.el.style, { left: "", top: "", width: "", height: "", zIndex: "", flex: p.st.collapsed ? "0 0 auto" : `${p.st.weight} 1 0` });
      });
      dockEl.hidden = this.suppressed || !list.some((p) => !p.el.hidden);
      dockEl.style.width = this.dockW[side] + "px";
    }
    document.documentElement.style.setProperty("--dock-left", (this.left.hidden ? 0 : this.dockW.left + 10) + "px");
    document.documentElement.style.setProperty("--dock-right", (this.right.hidden ? 0 : this.dockW.right + 10) + "px");
  }

  startDrag(p: Panel, e: PointerEvent) {
    if ((e.target as HTMLElement).closest("button") || e.button !== 0) return;
    e.preventDefault();
    const s = scale();
    const r = p.el.getBoundingClientRect();
    const off = { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s };
    let moved = false;
    const move = (ev: PointerEvent) => {
      if (!moved && Math.hypot(ev.clientX - e.clientX, ev.clientY - e.clientY) < 6) return;
      if (!moved) {
        moved = true;
        if (p.st.dock !== "float") { p.st.dock = "float"; p.st.w = r.width / s; p.st.h = Math.max(220, r.height / s); }
        p.el.classList.add("dragging");
        this.raise(p);
      }
      p.st.x = ev.clientX / s - off.x; p.st.y = ev.clientY / s - off.y;
      const side = ev.clientX < 60 ? "left" : ev.clientX > innerWidth - 60 ? "right" : null;
      this.preview.hidden = !side;
      if (side) this.preview.className = `dock-preview ${side}`;
      this.apply();
    };
    const up = (ev: PointerEvent) => {
      removeEventListener("pointermove", move); removeEventListener("pointerup", up);
      p.el.classList.remove("dragging");
      this.preview.hidden = true;
      if (!moved) return;
      const side = ev.clientX < 60 ? "left" : ev.clientX > innerWidth - 60 ? "right" : null;
      if (side) {
        // drop position decides the order within the dock
        const others = [...this.panels.values()].filter((x) => x !== p && x.st.open && x.st.dock === side);
        const before = others.filter((x) => x.el.getBoundingClientRect().top + x.el.getBoundingClientRect().height / 2 < ev.clientY).length;
        others.sort((a, b) => a.st.order - b.st.order).forEach((x, i) => (x.st.order = i < before ? i : i + 1));
        p.st.dock = side; p.st.order = before;
        uiSound("toggle");
      }
      this.apply(); this.persist();
    };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  }

  startResize(p: Panel, e: PointerEvent) {
    e.preventDefault(); e.stopPropagation();
    const s = scale(), start = { x: e.clientX, y: e.clientY, w: p.st.w, h: p.st.h, weight: p.st.weight };
    const r0 = p.el.getBoundingClientRect().height;
    const move = (ev: PointerEvent) => {
      if (p.st.dock === "float") {
        p.st.w = Math.max(p.def.minW ?? 240, start.w + (ev.clientX - start.x) / s);
        p.st.h = Math.max(p.def.minH ?? 160, start.h + (ev.clientY - start.y) / s);
      } else {
        // docked: change this panel's share of the column height
        p.st.weight = Math.max(0.2, Math.min(6, start.weight * Math.max(60, r0 + ev.clientY - start.y) / Math.max(60, r0)));
      }
      this.apply();
    };
    const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); this.persist(); };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  }

  private resizeDock(side: "left" | "right", e: PointerEvent) {
    e.preventDefault();
    const s = scale(), x0 = e.clientX, w0 = this.dockW[side];
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - x0) / s;
      this.dockW[side] = Math.max(240, Math.min(620, w0 + (side === "left" ? dx : -dx)));
      this.apply();
    };
    const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); this.persist(); dispatchEvent(new Event("resize")); };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  }
}
