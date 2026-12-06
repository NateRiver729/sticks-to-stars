import { describe, it, expect } from "vitest";
import { Game, freshState, storageCapFor } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { BUFFER } from "../src/world/world";
import { migratePayload, SCHEMA, NewerSaveError } from "../src/core/migrate";

function colony(seed = 5) {
  const g = new Game(freshState(), rng(seed));
  return { g, c: new Colony(g, seed) };
}

describe("v0.07 storage limits", () => {
  it("caps physical goods at what storage holds, but never knowledge", () => {
    const { g } = colony();
    expect(g.cap("sticks")).toBe(300);
    expect(g.cap("knowledge")).toBe(Infinity);
    g.s.r.sticks = 290;
    expect(g.add("sticks", 50)).toBeCloseTo(10);
    expect(g.s.r.sticks).toBe(300);
    expect(g.full.sticks).toBeDefined();
    g.s.builds.warehouse = 2;
    expect(g.cap("sticks")).toBe(1300);
  });
  it("counts every storage building", () => {
    expect(storageCapFor("bricks", { camp: 1, stockpile: 2, warehouse: 1 })).toBe(300 + 300 + 500);
    expect(storageCapFor("regolith", { lander: 1, moonwarehouse: 1 })).toBe(700);
  });
});

describe("v0.07 hauling", () => {
  function kilnColony(withHauler: boolean) {
    const { g, c } = colony(7);
    const w = c.earth;
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits();
    g.s.r.clay = 250; g.s.r.wood = 250; g.s.r.stones = 250;
    expect(w.autoPlace("kiln")).toBe(true);
    const kiln = w.buildings.find((b) => b.kind === "kiln")!;
    w.assignTo(w.workers[0], kiln, "brickmaker");
    if (withHauler) w.setJob(w.workers[1], "hauler");
    return { g, c, w, kiln };
  }
  it("piles finished bricks at the kiln and a hauler carries them to storage", () => {
    const { g, c, w, kiln } = kilnColony(true);
    let piled = 0;
    for (let i = 0; i < 60 * 240; i++) { c.tick(1 / 60); piled = Math.max(piled, w.pileAt(kiln.uid)); }
    expect(piled).toBeGreaterThan(0);
    expect(g.s.r.bricks).toBeGreaterThan(5);
    expect(w.pileAt(kiln.uid)).toBeLessThan(BUFFER);
  });
  it("without haulers, workers carry their own goods", () => {
    const { g, c } = kilnColony(false);
    for (let i = 0; i < 60 * 240; i++) c.tick(1 / 60);
    expect(g.s.r.bricks).toBeGreaterThan(5);
  });
  it("keeps piles through a save and load", () => {
    const { g, c, w, kiln } = kilnColony(false);
    w.piles.set(kiln.uid, { bricks: 12 });
    const save = JSON.parse(JSON.stringify(c.serialize()));
    const c2 = new Colony(g, 7, save);
    expect(c2.earth.pileAt(kiln.uid)).toBeCloseTo(12);
  });
  it("puts piled goods into storage when a building is demolished", () => {
    const { g, w, kiln } = kilnColony(false);
    w.piles.set(kiln.uid, { bricks: 10 });
    const before = g.s.r.bricks;
    w.remove(kiln);
    expect(g.s.r.bricks).toBeCloseTo(before + 10);
  });
});

describe("v0.07 save upgrades", () => {
  const old = { game: { r: { sticks: 5 }, builds: {}, techs: {}, year: 5432, level: 2 }, colony: { earth: { seed: 1, amounts: [], buildings: [], units: [], nextId: 1 } }, cal: 100 };
  it("upgrades a v0.06 save to the current schema", () => {
    const p = migratePayload<typeof old & { schema: number; colony: { earth: { piles: unknown[] } } }>(old);
    expect(p.schema).toBe(SCHEMA);
    expect(p.game.builds).toMatchObject({ camp: 1 });
    expect(p.game.year).toBe(1);
    expect(p.colony.earth.piles).toEqual([]);
    expect(old.game.year).toBe(5432); // the original is untouched
  });
  it("leaves a current save as it is", () => {
    const cur = { ...old, schema: SCHEMA };
    expect(migratePayload(cur)).toEqual(cur);
  });
  it("refuses saves from a newer version with a clear message", () => {
    expect(() => migratePayload({ ...old, schema: SCHEMA + 1 })).toThrow(NewerSaveError);
    expect(() => migratePayload(null)).toThrow();
  });
});

describe("v0.07 simulation", () => {
  it("is deterministic: the same seed and orders give the same colony", () => {
    const run = () => {
      const { g, c } = colony(3);
      g.s.techs.stone_tools = 1; g.s.level = 6; c.earth.syncUnits();
      c.earth.workers.forEach((u, i) => c.earth.setJob(u, ["gatherer", "forager", "woodcutter"][i % 3]));
      for (let i = 0; i < 60 * 120; i++) c.tick(1 / 60);
      return JSON.stringify([g.s.r, c.earth.units.map((u) => [u.x.toFixed(4), u.y.toFixed(4)])]);
    };
    expect(run()).toBe(run());
  });
  it("stays fast with a big colony (stress test)", () => {
    const { g, c } = colony(11);
    for (const t of ["fire", "language", "stone_tools", "pottery", "farming"]) g.s.techs[t] = 1;
    g.s.level = 200; c.earth.syncUnits();
    const w = c.earth;
    for (let i = 0; i < 6; i++) { g.s.r.wood = 250; g.s.r.stones = 250; w.autoPlace("farm"); }
    const jobs = ["gatherer", "forager", "woodcutter", "digger", "hauler", "farmer"];
    w.workers.forEach((u, i) => w.setJob(u, jobs[i % jobs.length]));
    for (let i = 0; i < 120; i++) c.tick(1 / 60); // warm up
    const t0 = performance.now(), n = 600;
    for (let i = 0; i < n; i++) c.tick(1 / 60);
    const ms = (performance.now() - t0) / n;
    console.log(`stress: ${w.units.length} people, ${ms.toFixed(3)} ms per tick`);
    expect(w.units.length).toBe(200);
    expect(ms).toBeLessThan(8);
  });
});
