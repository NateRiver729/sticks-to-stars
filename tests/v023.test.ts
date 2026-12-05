// v0.23: oil and gas. Crude assays, distillation by real yields, cracking by mass, associated gas,
// and engines burning gas and fuel oil.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { JOBS } from "../src/data/jobs";
import { TECHS } from "../src/data/techs";
import { FUEL_MJ } from "../src/data/power";
import { CRUDES, LOCATION_CRUDE, specificGravity, REF_CRUDE, GAS_OIL_RATIO } from "../src/science/petroleum";
import { LOCATIONS } from "../src/data/locations";
import { balanced } from "../src/science/chem";
import { PROCESSES } from "../src/science/processes";

const refiner = JOBS.find((j) => j.id === "refiner")!;
const rec = (id: string) => refiner.recipes!.find((r) => r.id === id)!;

describe("v0.23 petroleum data", () => {
  it("every crude's cuts add up to the whole barrel, and every place has a crude", () => {
    for (const c of Object.values(CRUDES)) {
      const sum = c.cuts.gas + c.cuts.fuel + c.cuts.diesel + c.cuts.fueloil;
      expect(sum, c.id).toBeCloseTo(1, 6);
      // lighter crude (higher API) gives a smaller residue, on the whole
    }
    expect(CRUDES.gippsland.cuts.fueloil).toBeLessThan(CRUDES.oriente.cuts.fueloil);
    for (const l of LOCATIONS) expect(CRUDES[LOCATION_CRUDE[l.id]], l.id).toBeTruthy();
    // API 10 is water's gravity; 38° Brent is about 0.835
    expect(specificGravity(10)).toBeCloseTo(1, 6);
    expect(specificGravity(38.3)).toBeCloseTo(0.833, 2);
    expect(GAS_OIL_RATIO).toBeGreaterThan(0.03);
    expect(GAS_OIL_RATIO).toBeLessThan(0.2);
  });
  it("refinery recipes never make mass, whatever the crude", () => {
    for (const r of refiner.recipes!) {
      const inp = Object.values(r.inputs).reduce((a, b) => a + b!, 0);
      if (!r.assay) { expect(Object.values(r.outputs).reduce((a, b) => a + b!, 0), r.id).toBeLessThanOrEqual(inp + 1e-9); continue; }
      for (const c of Object.values(CRUDES)) {
        let out = 0;
        // v0.235: the sulfur Claus recovers was part of the cuts' mass, so it is checked against the crude's sulfur instead
        for (const [k, v] of Object.entries(r.outputs)) if (k === "sulfur") expect(v! * (c.sulfur / 0.37), `${r.id} ${c.id} sulfur`).toBeLessThanOrEqual(inp * c.sulfur / 100); else out += v! * (c.cuts[k as keyof typeof c.cuts] / REF_CRUDE.cuts[k as keyof typeof c.cuts]);
        expect(out, `${r.id} ${c.id}`).toBeLessThanOrEqual(inp + 1e-9);
      }
    }
    // catalytic cracking gets more gasoline from gas oil than thermal cracking
    expect(rec("catcrack").outputs.fuel! / rec("catcrack").inputs.diesel!).toBeGreaterThan(rec("crack").outputs.fuel! / rec("crack").inputs.diesel!);
    expect(rec("crack").outputs.fuel! / rec("crack").inputs.diesel!).toBeGreaterThan(0.25);
    for (const p of PROCESSES) expect(balanced(p.equation), p.id).toBe(true);
    expect(FUEL_MJ.gas).toBeGreaterThan(FUEL_MJ.fueloil);
    expect(FUEL_MJ.fueloil).toBeGreaterThan(FUEL_MJ.coal);
    for (const id of ["rotary_drilling", "thermal_cracking", "catalytic_cracking", "natural_gas", "diesel_engine"]) expect(TECHS.find((t) => t.id === id), id).toBeTruthy();
  });
});

describe("v0.23 in the colony", () => {
  function setup(loc: string, seed = 4) {
    const s = freshState(); s.loc = loc;
    const g = new Game(s, rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "mining", "coal", "steel", "oil_drilling", "refining", "steam_power", "combustion_engine"]) g.s.techs[t] = 1;
    g.techVersion++;
    Object.assign(g.s.r, { food: 1300, wood: 2000, stones: 2000, bricks: 2000, steel: 500, oil: 2000 });
    g.s.builds.house = 5; g.s.level = 6; c.earth.syncUnits();
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };
  const distilled = (loc: string) => {
    const s = setup(loc), { g, w } = s;
    w.autoPlace("refinery");
    const b = w.buildings.find((x) => x.kind === "refinery")!;
    b.recipe = "distill";
    w.assign("refiner", 1);
    run(s, 400);
    const pile = w.piles.get(b.uid) ?? {};
    const tot = (k: "fuel" | "fueloil") => g.s.r[k] + (pile[k] ?? 0);
    return { fuel: tot("fuel"), resid: tot("fueloil") };
  };
  it("light Texas crude gives more fuel and less residue than heavy Amazon crude", () => {
    const tx = distilled("plains"), am = distilled("amazon");
    expect(tx.fuel).toBeGreaterThan(0);
    expect(tx.fuel / tx.resid).toBeGreaterThan(am.fuel / am.resid);
  });
  it("oil wells give off gas: flared at first, saved with Natural gas, and burned by engines", () => {
    const s = setup("plains"), { g, w } = s;
    g.s.r.oil = 0;
    for (const n of w.nodes) n.hidden = false;
    w.assign("driller", 2);
    run(s, 600);
    expect(w.flared).toBeGreaterThan(0);
    expect(g.s.r.gas).toBe(0);
    g.s.techs.natural_gas = 1; g.techVersion++; g.s.r.oil = 0;
    run(s, 600);
    expect(g.s.r.gas).toBeGreaterThan(0);
    g.s.r.coal = 100;
    expect(w.engineFuel()).toBe("gas");
  });
});
