// The quest book panel: chapters by era, headings within them, and every quest's progress.
import { ERAS } from "../data/resources";
import { QUEST, QUESTS, QUEST_GROUPS, isDone, isOpen, progress, type QuestDef } from "../game/questbook";
import type { Colony } from "../world/colony";
import { esc } from "../core/format";

type Show = "open" | "done" | "locked" | "all";
const PAGE = 120;

export class QuestBook {
  chapter = -1;
  group = "";
  show: Show = "open";
  q = "";
  limit = PAGE;
  open = new Set<string>();
  private last = 0;
  constructor(private el: HTMLElement, private c: () => Colony) {
    el.addEventListener("change", (e) => {
      const t = e.target as HTMLSelectElement;
      if (t.dataset.qb === "chapter") this.chapter = Number(t.value);
      else if (t.dataset.qb === "group") this.group = t.value;
      else if (t.dataset.qb === "show") this.show = t.value as Show;
      this.limit = PAGE; this.render();
    });
    el.addEventListener("input", (e) => { const t = e.target as HTMLInputElement; if (t.dataset.qb === "q") { this.q = t.value.toLowerCase(); this.limit = PAGE; this.renderList(); } });
    el.addEventListener("click", (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-qid],[data-qmore]");
      if (!t) return;
      if (t.dataset.qmore) { this.limit += PAGE; this.renderList(); return; }
      const id = t.dataset.qid!;
      if (this.open.has(id)) this.open.delete(id); else this.open.add(id);
      this.renderList();
    });
  }
  /** redraw at most every two seconds while open */
  refresh() { const now = performance.now(); if (now - this.last > 2000) this.renderList(); }
  render() {
    const g = this.c().game;
    const done = QUESTS.filter((d) => isDone(g, d.id)).length;
    const chapters = ERAS.map((e, i) => `<option value="${i}" ${i === this.chapter ? "selected" : ""}>${i + 1}. ${esc(e.name)} (${QUESTS.filter((d) => d.chapter === i && isDone(g, d.id)).length}/${QUESTS.filter((d) => d.chapter === i).length})</option>`).join("");
    this.el.innerHTML = `<div class="qb">
      <div class="qb-head"><b>${done.toLocaleString("en-US")} of ${QUESTS.length.toLocaleString("en-US")} quests done</b><div class="pbar"><i style="width:${(done / QUESTS.length) * 100}%"></i></div></div>
      <div class="pl-form qb-tools">
        <select data-qb="chapter" aria-label="Chapter"><option value="-1" ${this.chapter < 0 ? "selected" : ""}>Every chapter</option>${chapters}</select>
        <select data-qb="group" aria-label="Heading"><option value="">Every heading</option>${QUEST_GROUPS.map((x) => `<option ${x === this.group ? "selected" : ""}>${esc(x)}</option>`).join("")}</select>
        <select data-qb="show" aria-label="Show">${(["open", "done", "locked", "all"] as Show[]).map((x) => `<option value="${x}" ${x === this.show ? "selected" : ""}>${x === "open" ? "Ready to do" : x === "done" ? "Done" : x === "locked" ? "Not yet open" : "All"}</option>`).join("")}</select>
        <input type="search" data-qb="q" placeholder="Search quests" value="${esc(this.q)}" aria-label="Search quests">
      </div>
      <div class="qb-list" id="qb-list"></div></div>`;
    this.renderList();
  }
  private renderList() {
    this.last = performance.now();
    const list = this.el.querySelector("#qb-list");
    if (!list) return this.render();
    const col = this.c(), g = col.game, ctx = col.questCtx();
    const rows: QuestDef[] = [];
    let total = 0;
    for (const d of QUESTS) {
      if (this.chapter >= 0 && d.chapter !== this.chapter) continue;
      if (this.group && d.group !== this.group) continue;
      const done = isDone(g, d.id), open = !done && isOpen(g, d);
      if (this.show === "open" && !open) continue;
      if (this.show === "done" && !done) continue;
      if (this.show === "locked" && (done || open)) continue;
      if (this.q && !d.title.toLowerCase().includes(this.q) && !d.group.toLowerCase().includes(this.q)) continue;
      total++;
      if (rows.length < this.limit) rows.push(d);
    }
    const html = rows.map((d) => {
      const done = isDone(g, d.id), open = !done && isOpen(g, d), p = progress(ctx, d), exp = this.open.has(d.id);
      const need = d.req.filter((r) => QUEST[r] && !isDone(g, r)).map((r) => QUEST[r].title);
      return `<div class="qb-q ${done ? "done" : open ? "" : "locked"}" data-qid="${d.id}" role="button" tabindex="0">
        <div class="row-between"><span><span class="qb-mark">${done ? "✓" : open ? "○" : "🔒"}</span> ${esc(d.title)}</span><span class="tag">${esc(ERAS[d.chapter]?.name ?? "")} · ${esc(d.group)}</span></div>
        ${!done && open && d.goal > 1 ? `<div class="pbar"><i style="width:${p * 100}%"></i></div>` : ""}
        ${exp ? `<div class="hint">${esc(d.desc)}${need.length ? `<br>First: ${need.map(esc).join("; ")}.` : ""}${done ? `<br>Done on day ${Math.floor((g.s.quests?.[d.id] ?? 0) / 1440) + 1}.` : ""}</div>` : ""}
      </div>`;
    }).join("");
    list.innerHTML = (html || `<p class="hint">Nothing here. Try another chapter or heading.</p>`) + (total > rows.length ? `<button type="button" class="qb-more" data-qmore="1">Show more (${(total - rows.length).toLocaleString("en-US")} left)</button>` : "");
  }
}
