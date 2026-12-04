// v0.42: linen from flax, the loom house, mudbrick houses and sails.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { TECHS } from "../src/data/techs";

describe("v0.42 linen and mudbrick", () => {
  it("weavers weave yarn into linen at a loom house, and sails need linen (v0.154: spinners make the yarn)", () => {
    const g = new Game(freshState(), rng(4));
    const c = new Colony(g, 4), w = c.earth;
    for (const t of ["fire", "stone_tools", "cordage", "farming", "flax", "spindle_whorls", "bone_tools", "eyed_needles", "looms"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { wood: 100, clay: 100, fiber: 200, food: 200 });
    expect(w.canBuild("loomhouse")).toBe(true);
    w.autoPlace("loomhouse");
    g.s.level = 3; w.syncUnits();
    w.assign("spinner", 1); w.assign("weaver", 1);
    const lh = w.buildings.find((b) => b.kind === "loomhouse")!, cloth = () => g.s.r.cloth + ((w as any).pileOf(lh.uid).cloth ?? 0);
    for (let i = 0; i < 8000 && !(cloth() > 0); i++) { g.s.r.food = Math.max(g.s.r.food, 100); g.s.r.fiber = Math.max(g.s.r.fiber, 50); c.tick(0.5); }
    expect(cloth()).toBeGreaterThan(0);
    expect(TECHS.find((t) => t.id === "sails")!.cost.cloth).toBeGreaterThan(0);
  });
});

describe("v0.44 clothes against the cold", () => {
  it("sewn clothing and woven layers shut out cold", () => {
    const g = new Game(freshState(), rng(4));
    const w = new Colony(g, 4).earth;
    expect(w.clothesWarmth).toBe(0);
    g.s.techs.sewn_clothing = 1; expect(w.clothesWarmth).toBe(7);
    g.s.techs.looms = 1; expect(w.clothesWarmth).toBe(7); g.s.r.cloth = 10; expect(w.clothesWarmth).toBe(9);
  });
});

describe("v0.47 data hygiene", () => {
  it("no two techs, jobs or buildings share an id", async () => {
    const { JOBS } = await import("../src/data/jobs");
    const { BUILDINGS } = await import("../src/data/buildings");
    for (const list of [TECHS, JOBS, BUILDINGS] as { id: string }[][]) {
      const ids = list.map((x) => x.id);
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    }
  });
});

describe("v0.51 Stone Age systems", () => {
  it("earth ovens, baskets, banked hearths and rafts do real work", () => {
    const g = new Game(freshState(), rng(4));
    const w = new Colony(g, 4).earth;
    expect(g.appetite).toBe(1);
    g.s.techs.earth_ovens = 1; expect(g.appetite).toBeLessThan(1);
    expect(w.basketLoad("gatherer")).toBe(1);
    g.s.techs.baskets = 1; expect(w.basketLoad("gatherer")).toBeGreaterThan(1); expect(w.basketLoad("miner")).toBe(1);
    const u = { job: "scout" } as Parameters<typeof w.sightOf>[0];
    const before = w.sightOf(u); g.s.techs.rafts = 1; expect(w.sightOf(u)).toBe(before + 1);
  });
});
