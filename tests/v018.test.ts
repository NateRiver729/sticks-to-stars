// v0.18: planning tools. Production planner, flow chart, bottleneck finder, statistics, atlas of goals.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { DAY } from "../src/core/calendar";
import { atlas, bottlenecks, DUTY, flowGraph, History, plan, planTotals, producers } from "../src/game/planner";
import { RESOURCES } from "../src/data/resources";
import { TECHS } from "../src/data/techs";
import { JOBS } from "../src/data/jobs";

function setup(seed = 4) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  g.s.r.food = 1300;
  g.s.builds.house = 5;
  return { g, c, w: c.earth };
}

describe("v0.18 production planner", () => {
  it("finds every way to make a resource, including furnace recipes", () => {
    expect(producers("bricks").map((p) => p.job.id)).toContain("brickmaker");
    expect(producers("copper").some((p) => p.recipe?.id === "copper")).toBe(true);
    // every resource that a job makes has at least one producer the planner can use
    for (const r of RESOURCES) if (JOBS.some((j) => j.outputs[r.id] || j.recipes?.some((x) => x.outputs[r.id]))) expect(producers(r.id).length, r.id).toBeGreaterThan(0);
  });

  it("works out workers, buildings and inputs all the way down", () => {
    const { g } = setup();
    for (const t of ["stone_tools", "pottery", "kilns", "fire", "language"]) g.s.techs[t] = 1;
    const p = plan(g, "bricks", 100);
    const j = JOBS.find((x) => x.id === "brickmaker")!;
    const perWorker = j.outputs.bricks! * g.jobMultiplier("brickmaker") * g.workMultiplier * DAY * DUTY.station;
    expect(p.job).toBe("brickmaker");
    expect(p.workers).toBeCloseTo(100 / perWorker, 6);
    expect(p.building).toBe("kiln");
    expect(p.buildings).toBe(Math.ceil(p.workers / 3));
    const clay = p.inputs.find((x) => x.res === "clay")!;
    expect(clay.perDay).toBeCloseTo((j.inputs!.clay! / j.outputs.bricks!) * 100, 6);
    expect(clay.job).toBe("digger");
    // twice the bricks, twice everything
    const p2 = plan(g, "bricks", 200);
    expect(p2.workers).toBeCloseTo(p.workers * 2, 6);
    const tot = planTotals(p);
    expect(tot.workers.brickmaker).toBeCloseTo(p.workers, 6);
    expect(tot.workers.digger).toBeGreaterThan(0);
  });

  it("says when something needs research first, and doesn't loop forever", () => {
    const { g } = setup();
    const p = plan(g, "steel", 50);
    expect(p.locked).toBeTruthy();
    // deep chains stop
    const depth = (n: typeof p): number => 1 + Math.max(0, ...n.inputs.map(depth));
    expect(depth(plan(g, "parts", 10))).toBeLessThanOrEqual(7);
  });
});

describe("v0.18 flows and bottlenecks", () => {
  it("draws what people are making as resource → job → resource", () => {
    const { g, c, w } = setup();
    for (const t of ["stone_tools", "pottery", "kilns", "fire", "language"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { clay: 200, wood: 200, stones: 100 });
    w.autoPlace("kiln");
    w.assign("brickmaker", 1);
    for (let t = 0; t < 300; t++) { g.s.r.food = 1300; c.tick(1); }
    const { edges, col } = flowGraph(w);
    expect(edges.some((e) => e.from === "res:clay" && e.to === "job:brickmaker")).toBe(true);
    expect(edges.some((e) => e.from === "job:brickmaker" && e.to === "res:bricks")).toBe(true);
    expect(col.get("res:bricks")!).toBeGreaterThan(col.get("res:clay")!);
  });

  it("finds idle people and workers waiting for materials, with a fix", () => {
    const { g, c, w } = setup();
    for (const t of ["stone_tools", "pottery", "kilns", "fire", "language"]) g.s.techs[t] = 1;
    while (w.workers.length < 3) { g.gainXP(1000); c.tick(1); }
    Object.assign(g.s.r, { clay: 30, wood: 50, stones: 100 });
    w.autoPlace("kiln");
    g.s.r.clay = 0;
    w.assign("brickmaker", 1);
    for (let t = 0; t < 300; t++) { g.s.r.food = 1300; g.s.r.clay = 0; c.tick(1); }
    const list = bottlenecks(w);
    const wait = list.find((b) => b.what.includes("brickmaker") && b.what.includes("clay"));
    expect(wait).toBeTruthy();
    expect(wait!.fix.toLowerCase()).toContain("clay digger");
    if (w.workers.some((u) => !u.job)) expect(list.some((b) => b.what.includes("no job"))).toBe(true);
  });
});

describe("v0.18 statistics", () => {
  it("samples once a game hour and keeps a rolling window", () => {
    const { g, c } = setup();
    for (let t = 0; t < 5 * 60 + 1; t++) c.tick(1);
    expect(c.history.t.length).toBeGreaterThanOrEqual(5);
    expect(c.history.series.get("res:food")!.length).toBe(c.history.t.length);
    const h = new History(3);
    for (let i = 0; i < 6; i++) { g.s.t += 60; h.sample(g, c.earth); }
    expect(h.t.length).toBe(3);
    expect(h.series.get("people")!.length).toBe(3);
  });
});

describe("v0.18 atlas", () => {
  it("has hundreds of goals from the game's own contents, chapter by chapter, and done stays done", () => {
    const { g } = setup();
    const q = atlas(g);
    expect(q.length).toBeGreaterThan(TECHS.length + RESOURCES.length * 2);
    expect(new Set(q.map((x) => x.id)).size).toBe(q.length);
    for (let i = 1; i < q.length; i++) expect(q[i].chapter).toBeGreaterThanOrEqual(q[i - 1].chapter);
    g.s.r.wood = 150;
    expect(atlas(g).find((x) => x.id === "make:wood:100")!.done).toBe(true);
    g.s.r.wood = 0;
    expect(atlas(g).find((x) => x.id === "make:wood:100")!.done).toBe(true);
    expect(atlas(g).find((x) => x.id === "tech:fire")!.done).toBe(false);
    g.s.techs.fire = 1;
    expect(atlas(g).find((x) => x.id === "tech:fire")!.done).toBe(true);
  });
});
