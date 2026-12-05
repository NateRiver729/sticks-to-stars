// The research tree as a real graph: each tech is a card, lines run from what it needs.
// Columns are "how many steps from the start", so every arrow points right.
import { BUILDINGS } from "../data/buildings";
import { JOBS } from "../data/jobs";
import { MISSIONS } from "../data/missions";
import { ERAS } from "../data/resources";
import { TECHS } from "../data/techs";
import type { Game } from "../game/game";
import { costHTML } from "./hud";
import { SPINE } from "../game/mainline";
import { eraColor } from "./eracolors";
import { webLayout } from "../game/web";
import { TECH_ICON } from "./questicons";
export { SPINE };

// v0.187: small chips like the concept atlas: an era-coloured square (filled once known) and the name
const NW = 156, NH = 30, CW = 196, RH = 42, PAD = 30;

interface Pos { x: number; y: number }
const TECH = Object.fromEntries(TECHS.map((t) => [t.id, t]));
const depthMemo: Record<string, number> = {};
const depthOf = (id: string): number => depthMemo[id] ?? (depthMemo[id] = TECH[id].requires?.length ? 1 + Math.max(...TECH[id].requires!.map(depthOf)) : 0);
const MAIN = new Set(SPINE);

/** v0.183: the tree, laid out for the technologies shown. The main line to Mars runs straight along the middle
 *  row, step by step to the right; every other technology sits above or below, beside what it needs. Columns
 *  with nothing shown close up, so the tree grows to the right as more of it comes into view. */
function layout(shown: string[]) {
  const used = [...new Set(shown.map(depthOf))].sort((a, b) => a - b), colOf = Object.fromEntries(used.map((d, i) => [d, i]));
  const row: Record<string, number> = {};
  const byCol: string[][] = used.map(() => []);
  for (const id of shown) byCol[colOf[depthOf(id)]].push(id);
  byCol.forEach((col) => {
    const taken = new Set<number>();
    // the main line first, on the middle row (a second main technology at the same step goes just beside it)
    const mains = col.filter((id) => MAIN.has(id));
    const rest = col.filter((id) => !MAIN.has(id));
    const want = (id: string) => { const ps = (TECH[id].requires ?? []).filter((r) => row[r] != null); return ps.length ? ps.reduce((a, r) => a + row[r], 0) / ps.length : 0; };
    const nearest = (w: number, avoidMiddle: boolean) => {
      for (let d = 0; d < 400; d++) for (const r of d ? [Math.round(w) + d, Math.round(w) - d] : [Math.round(w)]) { if (taken.has(r) || (avoidMiddle && r === 0)) continue; return r; }
      return 0;
    };
    for (const id of mains) { const r = nearest(0, false); row[id] = r; taken.add(r); }
    rest.sort((a, b) => Math.abs(want(a)) - Math.abs(want(b)) || a.localeCompare(b));
    rest.forEach((id, i) => { let w = want(id); if (Math.abs(w) < 0.5) w = i % 2 ? -1 : 1; const r = nearest(w, true); row[id] = r; taken.add(r); });
  });
  const lo = Math.min(0, ...Object.values(row)), hi = Math.max(0, ...Object.values(row));
  const pos: Record<string, Pos> = {};
  for (const id of shown) pos[id] = { x: PAD + colOf[depthOf(id)] * CW, y: PAD + 26 + (row[id] - lo) * RH };
  // which era each column mostly belongs to, so the header can name the era where it begins
  const colEra = byCol.map((col) => { const n: Record<number, number> = {}; for (const id of col) n[TECH[id].era] = (n[TECH[id].era] ?? 0) + 1; return Number(Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0); });
  return { pos, colEra, w: PAD * 2 + Math.max(0, used.length - 1) * CW + NW, h: PAD * 2 + 26 + (hi - lo + 1) * RH, mid: PAD + 26 + -lo * RH };
}

export class TechTree {
  private sel: string | null = null;
  private key = "";
  private zoom = 1;
  /** show everything, or only what's known and the next steps out from it */
  private all = false;
  private shownKey = "";
  constructor(private root: HTMLElement, private game: Game) {
    root.innerHTML = `<div class="tt-scroll" id="ttscroll"><div class="tt-canvas" id="ttcanvas"></div></div>
    <div class="tt-detail" id="ttdetail"></div>
    <div class="tt-legend"><input id="ttq" class="tt-find" type="search" placeholder="Find a technology" aria-label="Find a technology" list="ttnames"><datalist id="ttnames">${TECHS.map((t) => `<option value="${t.name}">`).join("")}</datalist>
      <button type="button" class="tt-all" data-all="1">Show the whole tree</button>
      <span class="tt-eras"><button type="button" data-era="-1" class="on">All</button>${ERAS.map((e, i) => `<button type="button" data-era="${i}">${e.name}</button>`).join("")}</span>
      <span class="k main"></span>Main line <span class="k known"></span>Known <span class="k ready"></span>Can research <span class="k open"></span>Next up <span class="k locked"></span>Later <span class="tt-zoom"><button type="button" data-zoom="-1" aria-label="Zoom out">−</button><button type="button" data-zoom="1" aria-label="Zoom in">+</button></span></div>`;
    root.addEventListener("click", (e) => {
      const el = (e.target as HTMLElement).closest("button");
      if (!el) return;
      if (el.dataset.tech) { this.sel = el.dataset.tech; this.key = ""; this.refresh(); }
      if (el.dataset.era) { this.eraPicked = true; this.era = Number(el.dataset.era); root.querySelectorAll<HTMLElement>("[data-era]").forEach((b) => b.classList.toggle("on", b === el)); this.key = ""; this.refresh(); if (this.era >= 0) { const mid = document.querySelector<HTMLElement>(".tt-canvas.web .tt-node.trunk0") ?? null; const first = TECHS.find((t) => t.era === this.era); if (mid) this.scrollTo(mid.dataset.tech!); else if (first) this.scrollTo(first.id); } }
      if (el.dataset.zoom) {
        this.zoom = Math.max(0.4, Math.min(1.3, this.zoom + Number(el.dataset.zoom) * 0.15));
        (root.querySelector(".tt-canvas") as HTMLElement).style.zoom = String(this.zoom); root.querySelector(".tt-canvas")!.classList.toggle("far", this.zoom < 0.62); (root.querySelector(".tt-canvas") as HTMLElement).style.setProperty("--iz", String(1 / this.zoom));
      }
      if (el.dataset.research) { this.game.research(el.dataset.research); this.key = ""; this.refresh(); }
      if (el.dataset.all) { this.all = !this.all; el.textContent = this.all ? "Show only what's near" : "Show the whole tree"; this.key = ""; this.refresh(); }
    });
    // find a technology by name: select it and bring it into view
    const q = root.querySelector<HTMLInputElement>("#ttq")!;
    q.addEventListener("input", () => {
      const v = q.value.trim().toLowerCase(); if (v.length < 2) return;
      const t = TECHS.find((x) => x.name.toLowerCase() === v) ?? TECHS.find((x) => x.name.toLowerCase().startsWith(v)) ?? TECHS.find((x) => x.name.toLowerCase().includes(v));
      if (t) { this.sel = t.id; this.key = ""; this.refresh(); this.scrollTo(t.id); }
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
    sc.addEventListener("wheel", (e) => {
      // v0.213: in an era's web the wheel zooms, about the point under the mouse
      if (this.era >= 0 && !this.all) {
        e.preventDefault();
        const cv = document.getElementById("ttcanvas")!, r = sc.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
        const cx = (sc.scrollLeft + mx) / this.zoom, cy = (sc.scrollTop + my) / this.zoom;
        this.zoom = Math.max(0.35, Math.min(1.4, this.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12)));
        cv.style.zoom = String(this.zoom); cv.classList.toggle("far", this.zoom < 0.62); cv.style.setProperty("--iz", String(1 / this.zoom));
        sc.scrollLeft = cx * this.zoom - mx; sc.scrollTop = cy * this.zoom - my;
        return;
      } if (!e.shiftKey && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { sc.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  }

  private era = -1;
  private scrollTo(id: string) {
    const el = document.getElementById("tt-" + id), sc = document.getElementById("ttscroll");
    if (el && sc && this.era >= 0 && !this.all) { sc.scrollLeft = Math.max(0, (el.offsetLeft + el.offsetWidth / 2) * this.zoom - sc.clientWidth / 2); sc.scrollTop = Math.max(0, (el.offsetTop + el.offsetHeight / 2) * this.zoom - sc.clientHeight / 2); return; }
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
  private eraPicked = false;
  private trunkRoot = "";
  private notables = new Set<string>();
  focus(id?: string) {
    const g = this.game;
    // v0.210: the tree opens on the era you are in, as a web
    if (!this.eraPicked) { this.eraPicked = true; this.era = Math.min(ERAS.length - 1, g.era); this.root.querySelectorAll<HTMLElement>("[data-era]").forEach((b) => b.classList.toggle("on", Number(b.dataset.era) === this.era)); }
    if (id) this.sel = id;
    // open on the next step of the main line, or the first thing that can be researched
    const sp = SPINE.find((t) => !g.has(t));
    const next = id ? TECHS.find((t) => t.id === id) : (sp && TECHS.find((t) => t.id === sp)) || TECHS.find((t) => g.techAvailable(t.id));
    if (!this.sel && next) this.sel = next.id;
    this.key = ""; this.refresh();
    const el = next && document.getElementById("tt-" + next.id);
    if (this.era >= 0 && !this.all) { this.scrollTo(this.trunkRoot || next?.id || ""); return; }
    if (el) { const sc = document.getElementById("ttscroll")!; sc.scrollLeft = Math.max(0, el.offsetLeft * this.zoom - sc.clientWidth / 3); sc.scrollTop = Math.max(0, el.offsetTop * this.zoom - sc.clientHeight / 2 + NH / 2); }
  }

  /** what to draw: everything known, everything that can be researched, one step further, the main line's
   *  next few steps, and whatever is selected and the way to it */
  private shown(chain: Set<string>) {
    const g = this.game;
    if (this.all) return TECHS.map((t) => t.id);
    // v0.210: one era at a time, as a web: the era's technologies and what they need from before it
    if (this.era >= 0) { const out = new Set(TECHS.filter((t) => t.era === this.era).map((t) => t.id)); return TECHS.map((t) => t.id).filter((id) => out.has(id)); }
    const out = new Set<string>();
    for (const t of TECHS) if (g.has(t.id) || g.techAvailable(t.id)) out.add(t.id);
    let k = 0;
    for (const id of SPINE) if (!g.has(id) && k++ < 3) { out.add(id); for (const c of this.chainOf(id)) out.add(c); }
    if (this.sel) out.add(this.sel);
    for (const c of chain) out.add(c);
    if (this.era >= 0) for (const t of TECHS) if (t.era === this.era) out.add(t.id);
    return TECHS.map((t) => t.id).filter((id) => out.has(id));
  }
  /** v0.210: the era as a web: its first main-line technology in the middle, the main line spiralling out,
   *  everything else in wheels around what it needs; what it needs from earlier eras ringed round the middle */
  private buildWeb(ids: string[]) {
    const era = this.era, inEra = ids.filter((id) => TECH[id].era === era), before = ids.filter((id) => TECH[id].era !== era);
    const on = new Set(inEra);
    // how much of the era waits on each technology, directly or not
    const deps: Record<string, Set<string>> = {};
    const down = (id: string): Set<string> => { if (deps[id]) return deps[id]; const out = new Set<string>(); deps[id] = out; for (const x of inEra) if (TECH[x].requires?.includes(id)) { out.add(x); for (const y of down(x)) out.add(y); } return out; };
    // the trunk: the era's most-connected technologies, shallowest first: the road the web winds out along
    const score = (id: string) => (MAIN.has(id) ? 100 : 0) + down(id).size * 3;
    const line = [...inEra].sort((a, b) => score(b) - score(a)).slice(0, Math.max(3, Math.min(12, Math.ceil(inEra.length / 5)))).sort((a, b) => depthOf(a) - depthOf(b) || score(b) - score(a));
    const lineSet = new Set(line), kids: Record<string, string[]> = {}, parentOf: Record<string, string> = {};
    for (const id of inEra) {
      if (lineSet.has(id)) continue;
      const rs = (TECH[id].requires ?? []).filter((r) => on.has(r)).sort((a, b) => depthOf(b) - depthOf(a));
      // the deepest thing it needs here, else the step of the trunk at its depth
      const p = rs[0] ?? [...line].reverse().find((t) => depthOf(t) <= depthOf(id)) ?? line[0];
      parentOf[id] = p; (kids[p] ??= []).push(id);
    }
    // anything caught in a loop or cut off hangs from the middle
    const reach = new Set<string>(); const walk = (x: string) => { if (reach.has(x)) return; reach.add(x); for (const k of kids[x] ?? []) walk(k); };
    line.forEach(walk);
    for (const id of inEra) if (!reach.has(id)) { (kids[line[0]] ??= []).push(id); parentOf[id] = line[0]; }
    (kids[line[0]] ??= []).push(...before);
    this.trunkRoot = line[0]; this.notables = lineSet;
    const trunk = new Set<string>();
    const S = 118, P = webLayout(line, kids, S, undefined, undefined, 0.62);
    const xs = Object.values(P).map((p) => p.x), ys = Object.values(P).map((p) => p.y), pad = 90;
    let ox = pad - Math.min(...xs), oy = pad - Math.min(...ys), w = Math.max(...xs) - Math.min(...xs) + pad * 2, h = Math.max(...ys) - Math.min(...ys) + pad * 2;
    // v0.213: opening an era shows all of it: zoom out until the web fits (once per era, then it's yours),
    // and the canvas fills the view so the web's glow is never cut off at a hard edge
    const sc = document.getElementById("ttscroll");
    if (sc && this.fitEra !== era && sc.clientWidth > 0) { this.fitEra = era; this.zoom = Math.max(0.4, Math.min(1, (sc.clientWidth - 20) / w, (sc.clientHeight - 20) / h)); }
    if (sc && sc.clientWidth > 0) { const vw = sc.clientWidth / this.zoom, vh = sc.clientHeight / this.zoom; if (w < vw) { ox += (vw - w) / 2; w = vw; } if (h < vh) { oy += (vh - h) / 2; h = vh; } }
    const at = (id: string) => ({ x: P[id].x + ox, y: P[id].y + oy });
    const R = (id: string) => (MAIN.has(id) && TECH[id].era === era ? 26 : lineSet.has(id) ? 22 : TECH[id].era !== era ? 13 : 16);
    const ec = eraColor(era), c0 = at(line[0]);
    const rings = Array.from({ length: Math.ceil(Math.max(w, h) / 170) }, (_, i) => `<circle cx="${c0.x}" cy="${c0.y}" r="${(i + 1) * 170}" class="tt-ring"/>`).join("");
    const edges = ids.flatMap((id) => (TECH[id].requires ?? []).filter((r) => P[r] && P[id]).map((r) => {
      const a = at(r), b = at(id), d = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
      const main = MAIN.has(r) && MAIN.has(id), tr = trunk.has(`${r}>${id}`), second = parentOf[id] !== r && !main;
      return `<path style="--ec:${eraColor(TECH[id].era)}" data-from="${r}" data-to="${id}" ${main ? 'data-main="1"' : ""} ${tr ? 'data-trunk="1"' : ""} ${second ? 'data-second="1"' : ""} d="M${a.x + ux * R(r)} ${a.y + uy * R(r)} L${b.x - ux * R(id)} ${b.y - uy * R(id)}"/>`;
    })).join("");
    const cv = document.getElementById("ttcanvas")!;
    cv.style.width = `${w}px`; cv.style.height = `${h}px`; cv.classList.add("web");
    cv.style.setProperty("--wec", ec);
    cv.innerHTML = `<svg class="tt-edges" width="${w}" height="${h}"><defs><radialGradient id="ttglow"><stop offset="0" stop-color="${ec}" stop-opacity=".18"/><stop offset=".6" stop-color="${ec}" stop-opacity=".04"/><stop offset="1" stop-color="${ec}" stop-opacity="0"/></radialGradient></defs><circle cx="${c0.x}" cy="${c0.y}" r="${Math.max(w, h) * 0.6}" fill="url(#ttglow)"/>${rings}<path class="tt-road" d="${line.map((id, i) => { const p = at(id); if (!i) return `M${p.x} ${p.y}`; const q = at(line[i - 1]), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, d = Math.hypot(p.x - q.x, p.y - q.y) || 1; let nx = -(p.y - q.y) / d, ny = (p.x - q.x) / d; if ((mx - c0.x) * nx + (my - c0.y) * ny < 0) { nx = -nx; ny = -ny; } return `Q${mx + nx * d * 0.16} ${my + ny * d * 0.16} ${p.x} ${p.y}`; }).join(" ")}"/>${edges}</svg>
      <div class="tt-webtitle" style="--ec:${ec}">${ERAS[era].name}</div>
      ${ids.map((id) => { const t = TECH[id], r = R(id), p = at(id); return `<button type="button" class="tt-node web ${MAIN.has(id) ? "main" : ""} ${t.era !== era ? "ext" : ""} ${id === line[0] ? "trunk0" : ""} ${lineSet.has(id) ? "notable" : ""}" id="tt-${id}" data-tech="${id}" style="--ec:${eraColor(t.era)};left:${p.x - r}px;top:${p.y - r}px;width:${r * 2}px;height:${r * 2}px;--ir:${r}px">${TECH_ICON[id] ? `<i class="ti" aria-hidden="true">${TECH_ICON[id]}</i>` : '<i class="sq"></i>'}<b>${t.name}</b><span class="tt-cost" id="ttc-${id}" hidden></span></button>`; }).join("")}`;
    cv.style.zoom = String(this.zoom); cv.classList.toggle("far", this.zoom < 0.62); cv.style.setProperty("--iz", String(1 / this.zoom));
  }
  private fitEra = -2;
  private build(ids: string[]) {
    if (this.era >= 0 && !this.all) { this.buildWeb(ids); return; }
    document.getElementById("ttcanvas")!.classList.remove("web");
    const { pos, w, h, colEra } = layout(ids);
    const on = new Set(ids);
    const edges = ids.flatMap((id) => (TECH[id].requires ?? []).filter((r) => on.has(r)).map((r) => {
      const a = pos[r], b = pos[id];
      const x1 = a.x + NW, y1 = a.y + NH / 2, x2 = b.x, y2 = b.y + NH / 2, mx = (x1 + x2) / 2;
      return `<path style="--ec:${eraColor(TECH[id].era)}" data-from="${r}" data-to="${id}" ${MAIN.has(r) && MAIN.has(id) ? 'data-main="1"' : ""} d="M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}"/>`;
    })).join("");
    const cv = document.getElementById("ttcanvas")!;
    cv.style.width = `${w}px`; cv.style.height = `${h}px`;
    let last = -1;
    const heads = colEra.map((e, i) => { if (e <= last) return ""; last = e; return `<div class="tt-erahead" style="left:${PAD + i * CW}px;--ec:${eraColor(e)}">${ERAS[e].name}</div>`; }).join("");
    cv.innerHTML = `${heads}<svg class="tt-edges" width="${w}" height="${h}">${edges}</svg>
      ${ids.map((id) => { const t = TECH[id]; const hh = [...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7); return `<button type="button" class="tt-node ${MAIN.has(id) ? "main" : ""}" id="tt-${id}" data-tech="${id}" style="--jx:${(hh % 41) - 20}px;--jy:${((hh >> 8) % 13) - 6}px;--ec:${eraColor(t.era)};left:${pos[id].x}px;top:${pos[id].y}px;width:${NW}px;height:${NH}px"><i class="sq"></i><b>${t.name}</b><span class="tt-cost" id="ttc-${id}" hidden></span></button>`; }).join("")}`;
    // v0.217: zoomed far out, the whole tree reads like the concept atlas: a field of era-coloured dots with the main line through it
    cv.classList.remove("web"); cv.style.zoom = String(this.zoom); cv.classList.toggle("far", this.zoom < 0.62); cv.style.setProperty("--iz", String(1 / this.zoom));
  }

  refresh() {
    const g = this.game, r = g.s.r;
    const state = (id: string) => g.has(id) ? "known" : g.techAvailable(id) ? (g.canAfford(TECHS.find((t) => t.id === id)!.cost) ? "ready" : "open") : "locked";
    const key = TECHS.map((t) => state(t.id)[0]).join("") + this.sel + this.era + this.all;
    if (key === this.key) return;
    this.key = key;
    const chain = this.chainOf(this.sel);
    const ids = this.shown(chain), sk = ids.join(",");
    if (sk !== this.shownKey) { this.shownKey = sk; this.build(ids); }
    for (const t of TECHS) {
      const el = document.getElementById("tt-" + t.id);
      if (!el) continue;
      const web = this.era >= 0 && !this.all;
      el.className = `tt-node ${web ? "web" : ""} ${web && t.id === this.trunkRoot ? "trunk0" : ""} ${web && this.notables.has(t.id) ? "notable" : ""} ${web && t.era !== this.era ? "ext" : ""} ${MAIN.has(t.id) ? "main" : ""} ${state(t.id)} ${this.sel === t.id ? "sel" : ""} ${chain.has(t.id) ? "chain" : ""} ${!web && this.era >= 0 && t.era !== this.era && !chain.has(t.id) && this.sel !== t.id ? "dim" : ""}`;
      el.title = `${t.name} · ${ERAS[t.era].name}${MAIN.has(t.id) ? " · main line" : ""}\n${g.has(t.id) ? `Discovered in year ${Math.floor(g.s.techs[t.id]).toLocaleString("en-US")}` : Object.entries(t.cost).map(([k, v]) => `${v} ${k}`).join(", ")}`;
      document.getElementById("ttc-" + t.id)!.textContent = g.has(t.id) ? `Year ${Math.floor(g.s.techs[t.id]).toLocaleString("en-US")}` : Object.entries(t.cost).map(([k, v]) => `${v} ${k}`).join(", ");
    }
    this.root.querySelectorAll<SVGPathElement>("path").forEach((p) => {
      const from = g.has(p.dataset.from), to = g.has(p.dataset.to);
      const on = (chain.has(p.dataset.from!) || p.dataset.from === this.sel) && (chain.has(p.dataset.to!) || p.dataset.to === this.sel);
      if (!p.dataset.to) return;
      p.setAttribute("class", `${to ? "known" : from ? "open" : ""} ${on ? "chain" : ""} ${p.dataset.main ? "main" : ""} ${p.dataset.trunk ? "trunk" : ""} ${p.dataset.second ? "second" : ""}`);
    });
    const t = TECHS.find((x) => x.id === this.sel);
    const det = document.getElementById("ttdetail")!;
    if (!t) { det.innerHTML = `<div class="hint">Click a technology to see what it does.</div>`; return; }
    const st = state(t.id);
    const ec = eraColor(t.era);
    const req = (t.requires ?? []).map((x) => `<li class="${g.has(x) ? "ok" : ""}"><span>${TECH[x].name}</span><i>${g.has(x) ? "✓" : g.techAvailable(x) ? "can research" : "later"}</i></li>`).join("");
    const un = [
      ...JOBS.filter((j) => j.requires === t.id).map((j) => [j.name, "job"]),
      ...BUILDINGS.filter((b) => b.requires === t.id && b.max !== 0).map((b) => [b.name, "building"]),
      ...MISSIONS.filter((m) => m.requires === t.id).map((m) => [m.name, "mission"]),
      ...TECHS.filter((x) => x.requires?.includes(t.id)).map((x) => [x.name, "leads to"]),
    ].slice(0, 10).map(([n, k]) => `<li><span>${n}</span><i>${k}</i></li>`).join("");
    const left = SPINE.filter((x) => !g.has(x)), at = SPINE.indexOf(t.id);
    const mainNote = at >= 0 ? `<div class="tt-mainnote">Main line · step ${at + 1} of ${SPINE.length}</div>` : left.length ? `<div class="tt-mainnote off">Main line: ${left.length} ${left.length === 1 ? "step" : "steps"} to go</div>` : "";
    det.style.setProperty("--ec", ec);
    det.innerHTML = `<div class="row-between"><h3>${t.name}</h3><span class="era">${ERAS[t.era].name} era</span></div>${mainNote}
      <div class="tt-sec">What it is</div><p>${t.description}</p>
      ${req ? `<div class="tt-sec">Needs</div><ul class="tt-list">${req}</ul>` : ""}
      ${un ? `<div class="tt-sec">Unlocks</div><ul class="tt-list">${un}</ul>` : ""}
      ${st === "known" ? `<div class="good">Discovered in year ${Math.floor(g.s.techs[t.id]).toLocaleString("en-US")}.</div>`
        : `<div class="tt-sec">Costs</div><div class="cost">${costHTML(r, t.cost)}</div>${st === "locked" ? (chain.size ? `<div class="hint">${chain.size} ${chain.size === 1 ? "technology" : "technologies"} still to learn on the way (lit in blue).</div>` : "") : `<button type="button" class="primary" data-research="${t.id}" ${st === "ready" ? "" : "disabled"}>Research</button>`}`}`;
  }
}
