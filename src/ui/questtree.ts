// The quest book as one skill tree: a thick trunk, the main line from sticks to the Mars ship, and every
// other quest on a branch growing off the step that opens it. Drawn on a canvas so all of it is there at
// once: drag to move, wheel to zoom. Far out you see the shape and what's done; close in, the cards.
import { ERAS } from "../data/resources";
import { QUEST, QUESTS, isDone, isOpen, progress } from "../game/questbook";
import { KIDS, NODE_H, NODE_W, PARENT, TRUNK, layoutQuestMap, onTrunk, type Placed } from "../game/questmap";
import { nextGoal } from "../game/mainline";
import type { Colony } from "../world/colony";
import { esc } from "../core/format";

type State = "done" | "open" | "locked";
const COL = {
  bg: "#07080d",
  trunk: "#e9a23b", trunkDone: "#5fbf7a",
  done: "#5fbf7a", open: "#e9a23b", locked: "#4d5573",
  cardDone: "#16261b", cardOpen: "#2a2213", cardLocked: "#151925",
  text: "#e8e6df", muted: "#8a90a3", sel: "#7fb6ff",
};

export class QuestTree {
  sel: string | null = null;
  private cv: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private L = layoutQuestMap();
  private nodes: Placed[] = Object.values(this.L.pos);
  private cam = { x: 0, y: 0, z: 0.5 };
  private state: Record<string, State> = {};
  private prog: Record<string, number> = {};
  private last = 0;
  private dirty = true;
  constructor(private root: HTMLElement, private c: () => Colony) {
    root.innerHTML = `<div class="qt-top">
        <div class="qt-chapters" id="qtch" role="tablist" aria-label="Jump to an era"></div>
        <button type="button" id="qtnext" class="primary">Next goal</button>
        <input type="search" id="qtq" placeholder="Search quests" aria-label="Search quests">
      </div>
      <div class="qt-stage"><canvas id="qtcv" aria-label="Quest tree"></canvas>
        <div class="qt-zoom"><button type="button" data-z="1.4" aria-label="Zoom in">+</button><button type="button" data-z="0.7" aria-label="Zoom out">−</button><button type="button" data-z="fit" aria-label="See the whole tree">⤢</button></div></div>
      <div class="tt-detail qt-detail" id="qtdetail"></div>
      <div class="tt-legend"><span class="k known"></span>Done <span class="k ready"></span>Ready now <span class="k locked"></span>Not yet open <span>· the thick line is the main line to Mars; every branch grows off the step that opens it · drag to move, wheel to zoom</span></div>`;
    this.cv = root.querySelector("#qtcv") as HTMLCanvasElement;
    this.ctx = this.cv.getContext("2d")!;
    root.addEventListener("click", (e) => {
      const t = e.target as HTMLElement;
      const ch = t.closest<HTMLElement>("[data-qch]");
      if (ch) { const first = TRUNK.find((id) => QUEST[id].chapter >= Number(ch.dataset.qch)) ?? TRUNK[TRUNK.length - 1]; this.show(first, 0.55); return; }
      const go = t.closest<HTMLElement>("[data-qgo]");
      if (go) { this.show(go.dataset.qgo!); return; }
      const z = t.closest<HTMLElement>("[data-z]");
      if (z) { if (z.dataset.z === "fit") this.fit(); else this.zoomAt(Number(z.dataset.z), this.cv.clientWidth / 2, this.cv.clientHeight / 2); return; }
      if (t.id === "qtnext") this.showNext();
    });
    root.querySelector<HTMLInputElement>("#qtq")!.addEventListener("input", () => this.detail());
    // drag, wheel, click on the canvas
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

  private zoomAt(f: number, sx: number, sy: number) {
    const w = this.toWorld(sx, sy);
    this.cam.z = Math.max(0.02, Math.min(1.6, this.cam.z * f));
    // keep the point under the mouse still
    this.cam.x = w.x - (sx - this.cv.clientWidth / 2) / this.cam.z;
    this.cam.y = w.y - (sy - this.cv.clientHeight / 2) / this.cam.z;
    this.draw();
  }
  private toWorld(sx: number, sy: number) { return { x: this.cam.x + (sx - this.cv.clientWidth / 2) / this.cam.z, y: this.cam.y + (sy - this.cv.clientHeight / 2) / this.cam.z }; }
  private hit(sx: number, sy: number) {
    const p = this.toWorld(sx, sy), z = this.cam.z;
    const hw = z < 0.3 ? 10 / z : NODE_W / 2, hh = z < 0.3 ? 10 / z : NODE_H / 2;
    let best: string | null = null, bd = Infinity;
    for (const n of this.nodes) {
      const dx = Math.abs(n.x - p.x), dy = Math.abs(n.y - p.y);
      if (dx <= hw && dy <= hh) { const d = dx + dy; if (d < bd) { bd = d; best = n.id; } }
    }
    return best;
  }
  fit() {
    const w = this.cv.clientWidth || 800, h = this.cv.clientHeight || 600;
    this.cam.z = Math.max(0.02, Math.min(w / (this.L.maxX - this.L.minX), h / (this.L.maxY - this.L.minY)));
    this.cam.x = (this.L.minX + this.L.maxX) / 2; this.cam.y = (this.L.minY + this.L.maxY) / 2;
    this.draw();
  }
  /** centre a quest and select it */
  show(id: string, zoom = 0.85) {
    const p = this.L.pos[id];
    if (!p) return;
    this.sel = id; this.cam.x = p.x; this.cam.y = p.y; this.cam.z = zoom;
    this.detail(); this.draw();
  }
  showNext() {
    const col = this.c(), n = nextGoal(col.game, (m) => col.blocker(m));
    const id = n ? (n.kind === "tech" ? `tech:${n.id}` : `mission:${n.id}:1`) : TRUNK[TRUNK.length - 1];
    // a side tech the main line needs is on a branch; show it where it is
    this.show(QUEST[id] ? id : TRUNK[0], 0.5);
  }
  /** called when the view opens */
  render(_force = false) { this.updateStates(); this.chapters(); this.detail(); this.draw(); }
  focus() { this.showNext(); }
  /** redraw states at most every two seconds while open */
  refresh() { if (performance.now() - this.last > 2000) { this.updateStates(); if (this.dirty) { this.chapters(); this.detail(); this.draw(); } } }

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
    this.dirty = changed;
  }
  private chapters() {
    const g = this.c().game;
    document.getElementById("qtch")!.innerHTML = ERAS.map((e, i) => {
      const all = QUESTS.filter((d) => d.chapter === i);
      if (!all.length) return "";
      return `<button type="button" class="qt-ch" data-qch="${i}">${esc(e.name)} <small>${all.filter((d) => isDone(g, d.id)).length}/${all.length}</small></button>`;
    }).join("");
  }

  draw() {
    const cv = this.cv, dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const x = this.ctx, z = this.cam.z;
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.fillStyle = COL.bg; x.fillRect(0, 0, W, H);
    x.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - this.cam.x * z), dpr * (H / 2 - this.cam.y * z));
    const vx0 = this.cam.x - W / 2 / z - NODE_W, vx1 = this.cam.x + W / 2 / z + NODE_W;
    const vy0 = this.cam.y - H / 2 / z - NODE_H * 2, vy1 = this.cam.y + H / 2 / z + NODE_H * 2;
    const vis = (n: Placed) => n.x >= vx0 && n.x <= vx1 && n.y >= vy0 && n.y <= vy1;
    const pos = this.L.pos;
    // branches: smooth curves from each parent to its children
    const px = 1 / z;
    for (const st of ["locked", "open", "done"] as State[]) {
      x.beginPath();
      for (const n of this.nodes) {
        if (onTrunk(n.id) || this.state[n.id] !== st) continue;
        const p = pos[PARENT[n.id]];
        if (!p) continue;
        if (Math.max(n.x, p.x) < vx0 || Math.min(n.x, p.x) > vx1 || Math.max(n.y, p.y) < vy0 || Math.min(n.y, p.y) > vy1) continue;
        const dir = n.up ? -1 : 1, y1 = n.y - dir * NODE_H / 2;
        // a branch off the trunk grows straight out of it; further out, smooth curves from parent to child
        if (onTrunk(p.id)) { x.moveTo(n.x, dir * 5); x.lineTo(n.x, y1); continue; }
        const y0 = p.y + dir * NODE_H / 2, my = (y0 + y1) / 2;
        x.moveTo(p.x, y0); x.bezierCurveTo(p.x, my, n.x, my, n.x, y1);
      }
      x.strokeStyle = st === "done" ? COL.done : st === "open" ? COL.open : COL.locked;
      x.globalAlpha = st === "locked" ? 0.8 : 0.95;
      x.lineWidth = Math.max(1.5, 1.2 * px);
      x.stroke();
    }
    x.globalAlpha = 1;
    // the trunk: one thick line, green as far as you've climbed
    const climbed = TRUNK.filter((id) => this.state[id] === "done").length;
    const tx = TRUNK.map((id) => pos[id].x);
    const seg = (a: number, b: number, col: string) => { if (b <= a) return; x.beginPath(); x.moveTo(tx[a], 0); x.lineTo(tx[b], 0); x.strokeStyle = col; x.lineWidth = Math.max(10, 5 * px); x.lineCap = "round"; x.stroke(); };
    seg(Math.max(0, climbed - 1), TRUNK.length - 1, "#4a3a1e");
    seg(0, climbed - 1, COL.trunkDone);
    // far out, each era's name where its stretch of the main line begins
    if (z < 0.12) {
      x.textAlign = "left"; x.textBaseline = "alphabetic"; x.font = `600 ${15 * px}px system-ui, sans-serif`;
      let era = -1;
      for (const id of TRUNK) {
        const ch = QUEST[id].chapter;
        if (ch <= era) continue;
        era = ch;
        const p = pos[id];
        x.fillStyle = COL.muted; x.fillRect(p.x, -46 * px, 1.5 * px, 40 * px);
        x.fillStyle = COL.text; x.fillText(ERAS[ch]?.name ?? "", p.x + 5 * px, -36 * px);
      }
    }
    // cards up close, dots far out
    const cards = z >= 0.32, labels = z >= 0.12;
    x.textBaseline = "middle";
    for (const n of this.nodes) {
      if (!vis(n)) continue;
      const st = this.state[n.id] ?? "locked", d = QUEST[n.id], trunk = onTrunk(n.id), sel = this.sel === n.id;
      const col = st === "done" ? COL.done : st === "open" ? COL.open : COL.locked;
      if (!cards) {
        const r = (trunk ? 9 : 5) * Math.max(1, 0.5 / z) ** 0.5;
        x.beginPath(); x.arc(n.x, n.y, Math.max(r, (trunk ? 7 : 3.2) * px), 0, Math.PI * 2);
        x.fillStyle = col; x.fill();
        if (sel) { x.lineWidth = 3 * px; x.strokeStyle = COL.sel; x.stroke(); }
        if (labels && trunk) { x.fillStyle = COL.text; x.font = `${13 * px}px system-ui, sans-serif`; x.textAlign = "center"; x.fillText(d.title.replace(/^Learn /, ""), n.x, n.y - 16 * px); }
        continue;
      }
      const w = trunk ? NODE_W + 16 : NODE_W, h = trunk ? NODE_H + 8 : NODE_H, l = n.x - w / 2, t = n.y - h / 2;
      x.beginPath(); x.roundRect(l, t, w, h, 8);
      x.fillStyle = st === "done" ? COL.cardDone : st === "open" ? COL.cardOpen : COL.cardLocked; x.fill();
      x.lineWidth = sel ? 3 : trunk ? 2.5 : 1.5; x.strokeStyle = sel ? COL.sel : col; x.stroke();
      x.textAlign = "left";
      x.fillStyle = trunk ? COL.open : COL.muted; x.font = `600 9.5px system-ui, sans-serif`;
      x.fillText((trunk ? `MAIN LINE · STEP ${TRUNK.indexOf(n.id) + 1}` : d.group.toUpperCase()).slice(0, 34), l + 10, t + 12);
      x.fillStyle = st === "locked" ? COL.muted : COL.text; x.font = `${trunk ? 700 : 600} 12.5px system-ui, sans-serif`;
      x.fillText(clip(x, d.title, w - 20), l + 10, t + h / 2 + 3);
      if (st === "open" && d.goal > 1) { x.fillStyle = "rgba(255,255,255,.08)"; x.fillRect(l + 10, t + h - 7, w - 20, 3); x.fillStyle = COL.open; x.fillRect(l + 10, t + h - 7, (w - 20) * (this.prog[n.id] ?? 0), 3); }
      const hidden = (KIDS[n.id] ?? []).length;
      if (hidden && z < 0.5 && !trunk) { x.fillStyle = COL.muted; x.font = `10px system-ui`; x.textAlign = "right"; x.fillText(`${hidden}`, l + w - 6, t + 12); }
    }
  }

  private detail() {
    const det = document.getElementById("qtdetail")!;
    const col = this.c(), g = col.game, ctx = col.questCtx();
    const q = (this.root.querySelector<HTMLInputElement>("#qtq")!.value || "").toLowerCase().trim();
    const total = QUESTS.length, done = QUESTS.filter((d) => isDone(g, d.id)).length;
    const climbed = TRUNK.filter((id) => isDone(g, id)).length;
    let html = `<div class="qt-sum"><b>${done.toLocaleString("en-US")} of ${total.toLocaleString("en-US")} quests done</b><div class="pbar"><i style="width:${(done / total) * 100}%"></i></div><span class="hint">${climbed} of ${TRUNK.length} main-line steps done</span></div>`;
    if (q) {
      const hits = QUESTS.filter((d) => d.title.toLowerCase().includes(q) || d.group.toLowerCase().includes(q)).slice(0, 40);
      html += `<div class="qt-hits">${hits.map((d) => `<button type="button" class="qt-hit" data-qgo="${d.id}"><span>${isDone(g, d.id) ? "✓" : isOpen(g, d) ? "○" : "🔒"}</span> ${esc(d.title)} <small>${esc(ERAS[d.chapter]?.name ?? "")}</small></button>`).join("") || `<p class="hint">No quest matches.</p>`}</div>`;
    }
    const d = this.sel ? QUEST[this.sel] : undefined;
    if (!d) html += `<p class="hint">Click a quest to see what it asks. Green is done, orange is ready now.</p>`;
    else {
      const isD = isDone(g, d.id), open = !isD && isOpen(g, d), p = progress(ctx, d);
      const need = d.req.filter((r) => !isDone(g, r));
      const kids = (KIDS[d.id] ?? []).map((k) => QUEST[k]);
      const ti = TRUNK.indexOf(d.id);
      html += `<div class="row-between"><h3>${esc(d.title)}</h3><span class="era">${esc(ERAS[d.chapter]?.name ?? "")} · ${esc(d.group)}</span></div>
        ${ti >= 0 ? `<div class="hint">Main line, step ${ti + 1} of ${TRUNK.length}${TRUNK[ti + 1] ? ` · next: <button type="button" class="linkish" data-qgo="${TRUNK[ti + 1]}">${esc(QUEST[TRUNK[ti + 1]].title)}</button>` : ""}</div>` : ""}
        ${d.desc ? `<p>${esc(d.desc)}</p>` : ""}
        ${isD ? `<div class="good">Done on day ${Math.floor((g.s.quests?.[d.id] ?? 0) / 1440) + 1}.</div>` : `<div class="pbar"><i style="width:${p * 100}%"></i></div><div class="hint">${open ? "Ready now" : "Not yet open"} · ${Math.round(p * 100)}%</div>`}
        ${need.length ? `<div class="hint">First: ${need.map((r) => `<button type="button" class="linkish" data-qgo="${r}">${esc(QUEST[r].title)}</button>`).join(", ")}</div>` : ""}
        ${kids.length ? `<div class="hint">Branches into: ${kids.slice(0, 12).map((k) => `<button type="button" class="linkish" data-qgo="${k.id}">${esc(k.title)}</button>`).join(", ")}${kids.length > 12 ? ` and ${kids.length - 12} more` : ""}</div>` : ""}`;
    }
    if (det.dataset.k !== html) { det.dataset.k = html; det.innerHTML = html; }
  }
}

function clip(x: CanvasRenderingContext2D, s: string, w: number) {
  if (x.measureText(s).width <= w) return s;
  while (s.length > 1 && x.measureText(s + "…").width > w) s = s.slice(0, -1);
  return s + "…";
}
