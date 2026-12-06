// v0.10: first metals. Charcoal, furnace temperatures, recipes chosen per furnace, ore grade and slag.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { JOB } from "../src/world/world";
import { migratePayload } from "../src/core/migrate";
import { MATERIAL } from "../src/science/materials";

function setup(techs: string[], seed = 5) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  for (const t of ["fire", "stone_tools", "pottery", "kilns", "mining", "charcoal_burning", "smelting", ...techs]) g.s.techs[t] = 1;
  g.techVersion++;
  g.s.level = 3; c.earth.syncUnits();
  Object.assign(g.s.r, { food: 300, sticks: 200, stones: 200, clay: 200, wood: 200, bricks: 200 });
  return { g, c, w: c.earth };
}
const run = (c: Colony, minutes: number) => { for (let i = 0; i < minutes; i++) c.tick(1); };

describe("v0.10 charcoal", () => {
  it("a charcoal burner turns wood into about a fifth of its mass in charcoal", () => {
    const { g, c, w } = setup([]);
    expect(w.autoPlace("clamp")).toBe(true);
    const clamp = w.buildings.find((b) => b.kind === "clamp")!;
    w.assignTo(w.workers[0], clamp, "collier");
    const wood0 = g.s.r.wood;
    run(c, 240);
    const pile = w.piles.get(clamp.uid)?.charcoal ?? 0;
    const charcoal = g.s.r.charcoal + pile;
    const used = wood0 - g.s.r.wood;
    expect(charcoal).toBeGreaterThan(5);
    expect(charcoal / used).toBeGreaterThan(0.18);
    expect(charcoal / used).toBeLessThan(0.27); // FAO: 20-25% by mass
  });
});

describe("v0.10 furnaces", () => {
  it("gets hotter on charcoal and hotter still with bellows, which opens iron", () => {
    const { g, w } = setup(["bronze_working", "iron_smelting"]);
    expect(g.furnaceTemp("wood")).toBe(850);
    expect(g.furnaceTemp("charcoal")).toBe(1150);
    const open = () => w.recipesOpen(JOB.smelter).map((r) => r.id);
    expect(open()).toContain("copper");
    expect(open()).not.toContain("iron"); // a bloomery needs about 1,200 °C
    g.s.techs.bellows = 1;
    expect(g.furnaceTemp("charcoal")).toBe(1300);
    expect(open()).toContain("iron");
  });

  it("makes what is shortest when automatic, and only one thing when told", () => {
    const { g, c, w } = setup(["bronze_working"]);
    expect(w.autoPlace("furnace")).toBe(true);
    const f = w.buildings.find((b) => b.kind === "furnace")!;
    Object.assign(g.s.r, { copperore: 200, tinore: 200, leadore: 200, charcoal: 200, tin: 60, lead: 60, copper: 0 });
    expect(w.recipeFor(f, JOB.smelter)!.id).toBe("copper");
    f.recipe = "lead"; w.autoPick.delete(f.uid);
    w.assignTo(w.workers[0], f, "smelter");
    run(c, 120);
    const pile = w.piles.get(f.uid) ?? {};
    const lead = (pile.lead ?? 0) + g.s.r.lead - 60, slag = (pile.slag ?? 0) + g.s.r.slag;
    expect(lead).toBeGreaterThan(1);
    expect((pile.copper ?? 0) + g.s.r.copper).toBe(0);
    expect(slag).toBeGreaterThan(lead); // galena ore is mostly rock
  });

  it("gets more metal from richer ore", () => {
    const copperFrom = (grade: number) => {
      const { g, c, w } = setup([]);
      w.autoPlace("furnace");
      const f = w.buildings.find((b) => b.kind === "furnace")!;
      f.recipe = "copper";
      Object.assign(g.s.r, { copperore: 300, charcoal: 300 });
      g.s.grade.copperore = grade;
      w.assignTo(w.workers[0], f, "smelter");
      run(c, 90);
      return (w.piles.get(f.uid)?.copper ?? 0) + g.s.r.copper;
    };
    const lean = copperFrom(0.08), rich = copperFrom(0.24);
    expect(rich / lean).toBeGreaterThan(2.5);
    expect(rich / lean).toBeLessThan(3.5);
  });

  it("waits when a chosen recipe needs more heat than the furnace has", () => {
    const { g, c, w } = setup(["bronze_working", "iron_smelting"]);
    w.autoPlace("furnace");
    const f = w.buildings.find((b) => b.kind === "furnace")!;
    f.recipe = "iron";
    Object.assign(g.s.r, { ore: 200, charcoal: 200 });
    const u = w.workers[0];
    w.assignTo(u, f, "smelter");
    run(c, 60);
    expect(u.waiting).toBe("heat");
    expect(w.piles.get(f.uid)?.metal ?? 0).toBe(0);
  });
});

describe("v0.10 materials and saves", () => {
  it("makes bronze 88% copper and 12% tin, by the recipe and by the material", () => {
    const r = JOB.smelter.recipes!.find((x) => x.id === "bronze")!;
    expect(r.inputs.copper! / r.outputs.bronze!).toBeCloseTo(0.88, 2);
    expect(r.inputs.tin! / r.outputs.bronze!).toBeCloseTo(0.12, 2);
    expect(MATERIAL.bronze.makeup).toEqual([["Copper Cu", 88], ["Tin Sn", 12]]);
  });

  it("lets a colony that could already smelt keep smelting after the upgrade", () => {
    const old = { schema: 3, game: { t: 100, techs: { mining: 1, smelting: 1, kilns: 1 }, r: {} }, colony: { earth: { units: [] } } };
    const p = migratePayload<{ game: { techs: Record<string, number>; grade: object } }>(old);
    for (const t of ["charcoal_burning", "bellows", "iron_smelting"]) expect(p.game.techs[t]).toBe(1);
    expect(p.game.grade).toEqual({});
  });
});
