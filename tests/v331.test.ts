// v0.331: a building whose workers are all held up says why
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";

describe("v0.331 stalled buildings", () => {
  it("a kiln with a brickmaker and no clay reports that it is waiting for inputs", () => {
    const s = freshState(); s.loc = "aegean";
    const g = new Game(s, rng(4)); const c = new Colony(g, 4); const w = c.earth;
    g.s.level = 3; w.syncUnits();
    for (const t of ["fire", "language", "stone_tools", "cooking", "pottery", "kilns"]) g.s.techs[t] = 1;
    g.s.r.clay = 100; g.s.r.stones = 100; g.s.r.food = 300;
    expect(w.autoPlace("kiln")).toBeTruthy();
    for (let i = 0; i < 600; i++) c.tick(1); // let it be built
    const kiln = w.buildings.find((b) => b.kind === "kiln")!;
    expect(kiln).toBeTruthy();
    g.s.r.clay = 0; g.s.r.wood = 0;
    w.assign("brickmaker", 1);
    const bm = () => w.units.find((u) => u.job === "brickmaker")!;
    // wait for morning: at night everyone sleeps, which is not a stall
    for (let i = 0; i < 86400 && bm().state !== "station"; i++) c.tick(1);
    g.s.r.clay = 0; g.s.r.wood = 0;
    for (let i = 0; i < 120; i++) c.tick(1);
    expect(bm().state).toBe("station");
    expect(w.stallOf(kiln)).toBe("inputs");
    // v0.333: the one-pass map agrees with the per-building check
    expect(w.stalls().get(kiln.uid)).toBe("inputs");
    expect(w.stalls().size).toBe(1);
  });
});
