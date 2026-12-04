// v0.146: the stone chain. Stones -> cores -> blanks (flakes or blades) -> retouched tools, with knapping waste.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { blankYield, toolWearPerDay } from "../src/science/knapping";
import type { PlacedBuilding } from "../src/world/world";

function setup(seed = 4) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  for (const t of ["fire", "language", "stone_tools"]) g.s.techs[t] = 1;
  Object.assign(g.s.r, { food: 1300, sticks: 200, stones: 400 });
  return { g, c, w: c.earth };
}

describe("v0.146 stone chain", () => {
  it("a knapper turns stones into cores, blanks and tools, shedding waste, and mass is kept", () => {
    const { g, c, w } = setup();
    expect(w.autoPlace("knapfloor")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "knapfloor") as PlacedBuilding;
    w.assignTo(w.workers[0], b, "knapper");
    const s0 = g.s.r.stones;
    for (let t = 0; t < 3000; t++) { g.s.r.food = 1300; c.tick(1); }
    const r = g.s.r, used = s0 - r.stones;
    expect(used).toBeGreaterThan(5);
    expect(r.stonetools).toBeGreaterThan(0.5);
    expect(r.debitage).toBeGreaterThan(used * 0.3);
    // everything that came off the stones is somewhere (less what the colony wore out)
    const out = r.cores + r.blanks + r.stonetools + r.debitage;
    expect(out).toBeLessThanOrEqual(used * blankYield(1.0) + 1e-6);
  });
  it("tools from the floor spare people their own knapping, until they run out", () => {
    const { g, w } = setup();
    g.s.r.stonetools = 10;
    (w as any).knap();
    expect(w.knapTime).toBe(0);
    expect(g.s.r.stonetools).toBeLessThan(10);
    g.s.r.stonetools = 0;
    (w as any).knap();
    expect(w.knapTime).toBeGreaterThan(0);
  });
  it("fine flint gives more blanks than coarse stone, and tools stop wearing with iron", () => {
    expect(blankYield(1)).toBeGreaterThan(blankYield(0.2));
    expect(toolWearPerDay((t) => t === "stone_tools" || t === "metal_tools")).toBe(0);
  });
});
