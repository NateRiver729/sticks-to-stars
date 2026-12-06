// v0.30: sand to chips. Silicon smelting, purification and chip yield checked against stoichiometry,
// Poisson yield and history, then run in the colony.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { PlacedBuilding } from "../src/world/world";
import { JOBS } from "../src/data/jobs";
import { POWER_USE } from "../src/data/power";
import { molarMass } from "../src/science/chem";
import { dG } from "../src/science/thermo";
import { PROCESS } from "../src/science/processes";
import { ARC, CHIP_HISTORY, DEFECTS, SIEMENS, SI_IN_QUARTZ, WAFER_YIELD, chipYield, doublingYears, nines, polyPerKgChips } from "../src/science/semiconductors";

const job = (id: string) => JOBS.find((j) => j.id === id)!;
const recipe = (j: string, id: string) => job(j).recipes!.find((r) => r.id === id)!;
type W = Colony["earth"];
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;
function spot(w: W, kind: string) {
  const out: { x: number; y: number }[] = [];
  for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.w - 1; x++) if (w.canPlace(kind, x, y)) out.push({ x, y });
  out.sort((a, b) => Math.hypot(a.x - w.camp.x, a.y - w.camp.y) - Math.hypot(b.x - w.camp.x, b.y - w.camp.y));
  return out[0];
}

describe("v0.30 the science", () => {
  it("smelts silicon on real quartz, carbon and power", () => {
    expect(SI_IN_QUARTZ).toBeCloseTo(molarMass("Si") / molarMass("SiO2"), 4);
    const s = job("siliconsmelter");
    // more quartz than the stoichiometric 2.14 kg a kilogram, as real furnaces lose fume
    expect(s.inputs!.sand! / s.outputs.silicon!).toBeGreaterThan(1 / SI_IN_QUARTZ);
    expect(s.inputs!.sand! / s.outputs.silicon!).toBeCloseTo(ARC.quartz, 1);
    expect(s.inputs!.coke! / s.outputs.silicon!).toBeCloseTo(ARC.carbon, 1);
    expect(POWER_USE.arcfurnace.kW / (s.outputs.silicon! * 60)).toBeCloseTo(ARC.kWh, 0);
    // carbon takes silica's oxygen only above about 1,600 °C
    expect(dG(PROCESS.silicon.equation, 1200 + 273.15)!).toBeGreaterThan(0);
    expect(dG(PROCESS.silicon.equation, ARC.tempC + 273.15)!).toBeLessThan(0);
  });

  it("purifies to nine nines on 120 kWh a kilogram, with the deposition driven uphill", () => {
    const p = job("polyman");
    expect(p.inputs!.silicon! / p.outputs.polysilicon!).toBeCloseTo(SIEMENS.silicon, 2);
    expect(POWER_USE.siemensreactor.kW / (p.outputs.polysilicon! * 60)).toBeCloseTo(SIEMENS.kWh, -1);
    expect(nines(0.999999999)).toBeCloseTo(9, 6);
    expect(nines(ARC.purity)).toBeCloseTo(2, 6);
    expect(dG(PROCESS.trichlorosilane.equation, 350 + 273.15)!).toBeLessThan(0);
    expect(dG(PROCESS.siemens.equation, 1150 + 273.15)!).toBeGreaterThan(-5);
  });

  it("chip yield follows Poisson, and clean rooms lift it from about a third to most", () => {
    expect(chipYield(0)).toBe(1);
    expect(chipYield(DEFECTS.room)).toBeCloseTo(Math.exp(-1.2), 9);
    expect(chipYield(DEFECTS.room)).toBeLessThan(0.35);
    expect(chipYield(DEFECTS.clean)).toBeGreaterThan(0.8);
    // a bigger die suffers more from the same dust
    expect(chipYield(DEFECTS.clean, 1)).toBeLessThan(chipYield(DEFECTS.clean, 0.12));
    // the recipe's silicon is what the dies, the saw and the failures use
    const r = recipe("engineer", "planar");
    expect(r.inputs.wafers! / WAFER_YIELD / r.outputs.chips!).toBeCloseTo(polyPerKgChips(chipYield(DEFECTS.clean)), 3);
    // even in a dusty room it beats discrete circuits; in a clean room by about four times
    expect(r.outputs.chips! * chipYield(DEFECTS.room) / chipYield(DEFECTS.clean)).toBeGreaterThan(recipe("engineer", "discrete").outputs.chips!);
    // the old way still works without any silicon, so nothing earlier breaks
    expect(recipe("engineer", "discrete").inputs.polysilicon).toBeUndefined();
  });

  it("Moore's law: transistor counts doubled every one to two years", () => {
    const d = doublingYears();
    expect(d).toBeGreaterThan(1); // Moore: every year (1965), every two years (1975)
    expect(d).toBeLessThan(2.5);
    for (let i = 1; i < CHIP_HISTORY.length; i++) expect(CHIP_HISTORY[i].year).toBeGreaterThanOrEqual(CHIP_HISTORY[i - 1].year);
  });
});

describe("v0.30 in the colony", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "mining", "smelting", "charcoal_burning", "the_wheel", "water_wheel", "engineering", "coal", "steam_power", "watt_engine", "high_pressure_steam", "steel", "electricity", "steam_turbine", "lead_chamber", "chemistry", "chlor_alkali", "salt_making", "glassmaking", "refining", "electronics", "silicon_smelting", "siemens_process", "crystal_growth", "planar_process"]) g.s.techs[t] = 1;
    g.techVersion++;
    Object.assign(g.s.r, { food: 1300, wood: 3000, stones: 2000, bricks: 2000, coal: 3000, coke: 500, steel: 1000, copper: 1000, chlorine: 100, sand: 500, glass: 200, plastic: 500, acid: 200, metal: 1000 });
    g.s.builds.house = 5; g.s.level = 9; c.earth.syncUnits();
    const ps = spot(c.earth, "powerstation")!; c.earth.place("powerstation", ps.x, ps.y);
    const st = placed(c.earth, "powerstation");
    c.earth.assignTo(c.earth.workers[0], st, "engineman"); c.earth.assignTo(c.earth.workers[1], st, "engineman");
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };

  it("sand becomes silicon, and silicon becomes pure silicon", () => {
    const s = setup(), { g, w } = s;
    const a = spot(w, "arcfurnace")!; expect(w.place("arcfurnace", a.x, a.y)).toBe(true);
    const af = placed(w, "arcfurnace");
    w.assignTo(w.workers[2], af, "siliconsmelter");
    const p = spot(w, "siemensreactor")!; expect(w.place("siemensreactor", p.x, p.y)).toBe(true);
    const sr = placed(w, "siemensreactor");
    w.assignTo(w.workers[3], sr, "polyman");
    g.s.r.silicon = 20;
    run(s, 800);
    const got = (b: PlacedBuilding, k: "silicon" | "polysilicon") => (w.piles.get(b.uid)?.[k] ?? 0);
    expect(got(af, "silicon") + g.s.r.silicon).toBeGreaterThan(5);
    expect(g.s.r.polysilicon + got(sr, "polysilicon")).toBeGreaterThan(0.5);
  });

  it("the chip fab prefers integrated circuits when it has pure silicon, and clean rooms give more", () => {
    const made = (clean: boolean) => {
      const s = setup(), { g, w } = s;
      if (clean) { g.s.techs.clean_rooms = 1; g.techVersion++; }
      g.s.r.polysilicon = 50;
      const f = spot(w, "chipfab")!; expect(w.place("chipfab", f.x, f.y)).toBe(true);
      const fab = placed(w, "chipfab");
      w.assignTo(w.workers[2], fab, "engineer");
      const p0 = g.s.r.polysilicon;
      run(s, 600);
      const used = p0 - g.s.r.polysilicon - (g.s.r.wafers + (w.piles.get(fab.uid)?.wafers ?? 0)) / WAFER_YIELD, chips = g.s.r.chips + (w.piles.get(fab.uid)?.chips ?? 0);
      expect(used).toBeGreaterThan(0.1);
      return chips / used;
    };
    const dirty = made(false), clean = made(true);
    expect(dirty).toBeCloseTo(1 / polyPerKgChips(chipYield(DEFECTS.room)), 0);
    expect(clean / dirty).toBeCloseTo(chipYield(DEFECTS.clean) / chipYield(DEFECTS.room), 1);
  });
});
