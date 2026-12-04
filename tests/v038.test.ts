// v0.38: the Stone Age larder and quarry: game trails, fishing spots, flint nodules.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { JOBS } from "../src/data/jobs";

describe("v0.38 the Stone Age larder", () => {
  for (const seed of [1, 5, 9]) it(`seed ${seed} has game, fish and flint`, () => {
    const g = new Game(freshState(), rng(seed));
    const w = new Colony(g, seed).earth;
    const count = (t: string) => w.nodes.filter((n) => n.type === t).length;
    expect(count("game")).toBeGreaterThanOrEqual(3);
    expect(count("fish")).toBeGreaterThanOrEqual(2);
    expect(count("flint")).toBeGreaterThan(0);
  });
  it("hunters and fishers need their lore", () => {
    expect(JOBS.find((j) => j.id === "hunter")!.requires).toBe("spears");
    expect(JOBS.find((j) => j.id === "fisher")!.requires).toBe("fishing");
    expect(JOBS.find((j) => j.id === "gatherer")!.nodes).toContain("flint");
  });
});

describe("v0.40 hides", () => {
  it("hunters bring hides home with the meat, and hides make clothes and tents", async () => {
    const { TECHS } = await import("../src/data/techs");
    const { BUILDINGS } = await import("../src/data/buildings");
    const g = new Game(freshState(), rng(5));
    const c = new Colony(g, 5), w = c.earth;
    for (const t of ["fire", "stone_tools", "spears"]) g.s.techs[t] = true;
    g.s.level = 3; w.syncUnits();
    w.assign("hunter", 1);
    for (let i = 0; i < 4000 && !(g.s.r.hides! > 0); i++) { g.s.r.food = Math.max(g.s.r.food, 100); c.tick(0.5); }
    expect(g.s.r.hides).toBeGreaterThan(0);
    expect(TECHS.find((t) => t.id === "sewn_clothing")!.cost.hides).toBeGreaterThan(0);
    expect(BUILDINGS.find((b) => b.id === "tent")!.cost.hides).toBeGreaterThan(0);
  });
});
