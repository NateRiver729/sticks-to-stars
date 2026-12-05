// v0.34: the quest book in chapters (a page of linked quests each), hand-written first steps, a reason
// for every quest; and the detailed ground.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { BIG_TECHS, QUEST, QUESTS, FIRST_STEPS, checkQuests, type QuestCtx } from "../src/game/questbook";
import { PAGES, PAGE_OF, ERA_CHAPTERS, tableCell, prestigeOf, whyOf } from "../src/game/questpages";
import { MAIN_TECHS } from "../src/game/mainline";
import { ELEMENTS } from "../src/science/elements";
import { rng } from "../src/world/map";

describe("v0.34 quest book chapters", () => {
  it("every quest is on exactly one page, and every page is laid out without two quests in one cell", () => {
    const seen = new Set<string>();
    for (const p of PAGES) {
      const cells = new Set<string>();
      for (const id of p.quests) {
        expect(seen.has(id), id).toBe(false); seen.add(id);
        const a = p.at[id]; expect(a, id).toBeTruthy();
        const k = `${a.x},${a.y}`; expect(cells.has(k), `${p.id} ${id} at ${k}`).toBe(false); cells.add(k);
      }
    }
    expect(seen.size).toBe(QUESTS.length);
  });
  it("pages stay a sensible shape (no endless strips)", () => {
    // a road chapter is one straight road you scroll along (v0.186: no wrapping lanes), so it may be long but stays low
    // v0.210: a road chapter is a web around its start, so it is roughly as tall as it is wide
    for (const p of PAGES) { if (p.radial) { const ar = (p.cols * 116) / (p.rows * 112); expect(ar, p.id).toBeGreaterThan(0.5); expect(ar, p.id).toBeLessThan(2); continue; } if (p.id.startsWith("road:")) expect(p.rows, p.id).toBeLessThanOrEqual(10); else expect(p.cols * 112 / (p.rows * 96), p.id).toBeLessThan(6); expect(p.rows * 96 / (p.cols * 112), p.id).toBeLessThan(3); }
  });
  it("v0.186 no quest line jumps across the page", () => {
    for (const p of PAGES) if (p.id !== "elements") for (const [a, b] of p.edges) expect(Math.abs(p.at[a].x - p.at[b].x) + Math.abs(p.at[a].y - p.at[b].y), `${p.id} ${a}→${b}`).toBeLessThanOrEqual(12);
  });
  it("on a page, lines run from what's needed to what it opens, left to right (folded pages may bend a few back)", () => {
    for (const p of PAGES) {
      if (p.radial && !p.line) continue;
      if (p.radial) {
        // v0.210: on a web the main line winds outward: each step on it is further from the start than the one before
        const o = p.at[p.line![0]], dist = (id: string) => Math.hypot((p.at[id].x - o.x) * 116, (p.at[id].y - o.y) * 112);
        const line = p.line!.filter((id) => !id.startsWith("prep:"));
        for (let i = 2; i < line.length; i++) expect(dist(line[i]), `${p.id} ${line[i]}`).toBeGreaterThan(dist(line[i - 1]) - 40);
        continue;
      }
      const back = p.edges.filter(([a, b]) => p.at[b].x <= p.at[a].x && !(p.at[b].x === p.at[a].x && p.at[b].y !== p.at[a].y));
      expect(back.length, p.id).toBeLessThanOrEqual(Math.max(0, Math.ceil(p.edges.length * 0.05)));
      if (p.id === "first") expect(back).toEqual([]);
    }
  });
  it("first steps: every quest exists, is hand-placed, and the page opens with something to do", () => {
    expect(PAGES[0].id).toBe("first");
    for (const f of FIRST_STEPS) { expect(QUEST[f.id], f.id).toBeTruthy(); expect(PAGE_OF[f.id]).toBe("first"); expect(f.desc.length).toBeGreaterThan(40); }
    const g = new Game(freshState(), rng(1));
    const ctx: QuestCtx = { g, jobs: {}, kW: 0, parts: new Set() };
    const open = PAGES[0].quests.filter((id) => QUEST[id].req.every((r) => g.s.quests?.[r] != null));
    expect(open).toContain("make:sticks:1");
    checkQuests(ctx);
    expect(g.s.quests?.["make:sticks:1"]).toBeUndefined();
  });
  it("a quest's reward is paid once, when it's done", () => {
    const g = new Game(freshState(), rng(1));
    g.s.made = { sticks: 10 };
    const before = g.s.r.food;
    checkQuests({ g, jobs: {}, kW: 0, parts: new Set() });
    expect(g.s.quests?.["fs:sticks"]).toBeDefined();
    expect(g.s.r.food).toBe(before + 5);
    checkQuests({ g, jobs: {}, kW: 0, parts: new Set() });
    expect(g.s.r.food).toBe(before + 5);
  });
  it("every technology says why it matters, and main-line ones say so", () => {
    for (const t of MAIN_TECHS) expect(whyOf(`tech:${t}`)).toMatch(/main line/);
    for (const q of QUESTS.filter((x) => x.id.startsWith("make:"))) expect(whyOf(q.id).length, q.id).toBeGreaterThan(10);
  });
  it("only the big technologies have a gathering quest before them, and each main line has a start and an end", () => {
    for (const q of QUESTS.filter((x) => x.id.startsWith("tech:") && x.group !== "First steps")) {
      expect(QUESTS.filter((x) => x.id === `prep:${q.id.slice(5)}`).length, q.id).toBe(BIG_TECHS.has(q.id.slice(5)) ? 1 : 0);
    }
    expect(QUESTS.some((x) => x.id.startsWith("bprep:"))).toBe(false);
    for (const p of PAGES.filter((x) => x.id.startsWith("road:"))) {
      // nothing on the road counts past one (the ladders are mastery)
      for (const id of p.quests) expect(/^(make|build|staff|recipe|mission):.*:(?!1$)\d+$/.test(id), id).toBe(false);
      // v0.182: the main line runs in order: a technology on it comes after any on it that it needs
      const [, e, c] = p.id.split(":"), spine = ERA_CHAPTERS[Number(e)][Number(c)].spine;
      for (const t of spine) for (const r of QUEST[t].req) if (spine.includes(r)) expect(spine.indexOf(r), `${t} after ${r}`).toBeLessThan(spine.indexOf(t));
      // and the page is a tree: every quest off the line hangs from exactly one other
      const into: Record<string, number> = {};
      for (const [, b] of p.edges) into[b] = (into[b] ?? 0) + 1;
      for (const id of p.quests) expect(into[id] ?? 0, `${p.id} ${id}`).toBeLessThanOrEqual(1);
      // a gathering quest sits just before its technology
      for (const id of p.quests.filter((x) => x.startsWith("prep:"))) { const t = p.at[`tech:${id.slice(5)}`]; expect(t, id).toBeTruthy(); if (p.radial) expect(Math.hypot(p.at[id].x - t.x, p.at[id].y - t.y), id).toBeLessThan(4); else expect(p.at[id]).toEqual({ x: t.x - 1, y: t.y }); }
      // a clear way in and way out, and no page sections: quests carry their own prestige instead
      expect(p.labels?.map((l) => l.text)).toEqual(["Start", "End"]);
      // every quest on a main line has a real name, not just what it asks
      for (const id of p.quests) if (!id.startsWith("prep:")) expect(QUEST[id].task, `${id} has a name`).toBeTruthy();
    }
    // progression outweighs the optional ladders
    const n = (pre: string) => PAGES.filter((p) => p.id.startsWith(pre)).reduce((a, p) => a + p.quests.length, 0);
    expect(n("road:") + PAGES[0].quests.length).toBeGreaterThan(n("more:"));
    // prestige: every quest has a rank, era goals are Legendary, gathering is small, all five ranks are used
    expect(prestigeOf("era:3")).toBe(5); expect(prestigeOf("prep:pottery")).toBeLessThanOrEqual(2); expect(prestigeOf("build:kiln:1")).toBeGreaterThanOrEqual(2);
    expect(prestigeOf("make:sticks:100000")).toBeGreaterThan(prestigeOf("make:sticks:1"));
    const ranks = QUESTS.map((q) => prestigeOf(q.id));
    for (let r = 1; r <= 5; r++) expect(ranks.filter((x) => x === r).length, `rank ${r}`).toBeGreaterThan(0);
    // rarer the higher: Legendary is the rarest, Common or Notable the most common
    expect(ranks.filter((x) => x === 5).length).toBeLessThan(ranks.filter((x) => x === 4).length);
  });
  it("elements sit in their real places in the periodic table", () => {
    expect(tableCell(1)).toEqual({ x: 0, y: 0 });
    expect(tableCell(2)).toEqual({ x: 17, y: 0 });
    expect(tableCell(6)).toEqual({ x: 13, y: 1 }); // carbon, group 14
    expect(tableCell(26)).toEqual({ x: 7, y: 3 }); // iron, group 8
    expect(tableCell(79)).toEqual({ x: 10, y: 5 }); // gold, group 11
    expect(tableCell(118)).toEqual({ x: 17, y: 6 });
    const cells = new Set(ELEMENTS.map((e) => JSON.stringify(tableCell(e.z))));
    expect(cells.size).toBe(ELEMENTS.length);
  });
});
