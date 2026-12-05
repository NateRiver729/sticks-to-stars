// v0.24: industrial chemicals. Brine electrolysis, Haber–Bosch ammonia and nitrogen fertilizer,
// checked against stoichiometry and published plant figures, then run in the colony.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { PlacedBuilding } from "../src/world/world";
import { JOBS } from "../src/data/jobs";
import { FUEL_MJ, POWER_USE } from "../src/data/power";
import { FIELD_HA } from "../src/data/crops";
import { molarMass } from "../src/science/chem";
import { equilibriumFraction } from "../src/science/thermo";
import { AMMONIA_GJ, CELL_KWH, chlorAlkali, fertilizerKg, HABER, N_SHARE } from "../src/science/industrial";

const recipe = (job: string, id: string) => JOBS.find((j) => j.id === job)!.recipes!.find((r) => r.id === id)!;
type W = Colony["earth"];
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;
function spot(w: W, kind: string, ok: (x: number, y: number) => boolean = () => true) {
  const out: { x: number; y: number }[] = [];
  for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.w - 1; x++) if (w.canPlace(kind, x, y) && ok(x, y)) out.push({ x, y });
  out.sort((a, b) => Math.hypot(a.x - w.camp.x, a.y - w.camp.y) - Math.hypot(b.x - w.camp.x, b.y - w.camp.y));
  return out[0];
}

describe("v0.24 the chemistry", () => {
  it("splits brine by real mass: 117 g of salt to 71 g of chlorine and 80 g of caustic soda", () => {
    const m = chlorAlkali(2 * molarMass("NaCl"));
    expect(m.chlorine).toBeCloseTo(molarMass("Cl2"), 6);
    expect(m.caustic).toBeCloseTo(2 * molarMass("NaOH"), 6);
    for (const id of ["mercury", "membrane"]) {
      const r = recipe("cellman", id), most = chlorAlkali((r.inputs.salt ?? r.inputs.brine)!);
      expect(r.outputs.chlorine!, id).toBeLessThanOrEqual(most.chlorine);
      expect(r.outputs.caustic!, id).toBeLessThanOrEqual(most.caustic);
      expect(r.outputs.chlorine! / most.chlorine, id).toBeGreaterThan(0.9);
    }
    // membrane cells use about 27% less power for the same chlorine, so the same 40 kW makes more
    const gain = recipe("cellman", "membrane").outputs.chlorine! / recipe("cellman", "mercury").outputs.chlorine!;
    expect(gain).toBeCloseTo(CELL_KWH.mercury / CELL_KWH.membrane, 1);
  });

  it("makes ammonia on the feed a real plant needs, and Haber's equilibrium sits where he found it", () => {
    // kg of feed per kg of ammonia, from GJ per tonne over the fuel's heating value
    expect(recipe("synthesist", "reforming").inputs.gas! / recipe("synthesist", "reforming").outputs.ammonia!).toBeCloseTo(AMMONIA_GJ.gas / FUEL_MJ.gas, 1);
    expect(recipe("synthesist", "coal").inputs.coal! / recipe("synthesist", "coal").outputs.ammonia!).toBeCloseTo(AMMONIA_GJ.coal / FUEL_MJ.coal, 1);
    // at the plant's 200 bar and 450 °C equilibrium allows somewhere between 15% and 50% ammonia (Larson & Dodge: ~27%)
    const x = equilibriumFraction("N2 + 3 H2 -> 2 NH3", HABER.C + 273.15, HABER.bar, "NH3")!;
    expect(x).toBeGreaterThan(0.15);
    expect(x).toBeLessThan(0.5);
    // the power a cell house needs is about what its chlorine costs in kWh
    const kgPerHour = recipe("cellman", "mercury").outputs.chlorine! * 60 * 2;
    const kWhPerTonne = (POWER_USE.cellhouse.kW / kgPerHour) * 1000;
    expect(kWhPerTonne).toBeGreaterThan(CELL_KWH.mercury * 0.6);
    expect(kWhPerTonne).toBeLessThan(CELL_KWH.mercury * 1.6);
  });

  it("fertilizers carry the nitrogen their formulas say", () => {
    expect(N_SHARE.fertilizer).toBeCloseTo(0.212, 3);
    expect(N_SHARE.nitrate).toBeCloseTo(0.35, 3);
    expect(fertilizerKg(21.2, "fertilizer")).toBeCloseTo(100, 0);
    const s = recipe("chemist", "sulfate");
    expect(s.outputs.fertilizer!).toBeLessThanOrEqual((s.inputs.ammonia! / (2 * molarMass("NH3"))) * molarMass("(NH4)2SO4") + 1e-9);
    const n = recipe("chemist", "nitrate");
    expect(n.outputs.nitrate!).toBeLessThanOrEqual((n.inputs.ammonia! / (2 * molarMass("NH3"))) * molarMass("NH4NO3") + 1e-9);
    // PVC: the chlorine is at most what vinyl chloride holds
    const p = recipe("refiner", "pvc");
    expect(p.inputs.chlorine! / p.outputs.plastic!).toBeLessThanOrEqual(35.45 / molarMass("C2H3Cl") + 0.01);
  });
});

describe("v0.24 in the colony", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "mining", "smelting", "charcoal_burning", "the_wheel", "water_wheel", "engineering", "coal", "steam_power", "watt_engine", "high_pressure_steam", "steel", "electricity", "steam_turbine", "lead_chamber", "chemistry", "chlor_alkali", "haber_bosch", "farming", "irrigation", "fertilizer", "salt_making"]) g.s.techs[t] = 1;
    g.techVersion++;
    Object.assign(g.s.r, { food: 1300, wood: 3000, stones: 2000, bricks: 2000, clay: 500, coal: 3000, steel: 1000, copper: 1000, lead: 500, salt: 500, metal: 1000 });
    g.s.builds.house = 5; g.s.level = 8; c.earth.syncUnits();
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };

  it("a cell house makes nothing without power, and chlorine and caustic soda with it", () => {
    const s = setup(), { g, w } = s;
    const p = spot(w, "cellhouse")!; expect(w.place("cellhouse", p.x, p.y)).toBe(true);
    const cells = placed(w, "cellhouse");
    w.assignTo(w.workers[0], cells, "cellman");
    run(s, 200);
    const pile = () => w.piles.get(cells.uid) ?? {};
    expect((g.s.r.chlorine ?? 0) + (pile().chlorine ?? 0)).toBe(0);
    expect(w.units.find((u) => u.building === cells.uid)!.waiting).toBe("power");
    const ps = spot(w, "powerstation")!; expect(w.place("powerstation", ps.x, ps.y)).toBe(true);
    const st = placed(w, "powerstation");
    w.assignTo(w.workers[1], st, "engineman"); w.assignTo(w.workers[2], st, "engineman");
    run(s, 600);
    const cl = g.s.r.chlorine + (pile().chlorine ?? 0), na = g.s.r.caustic + (pile().caustic ?? 0);
    expect(cl).toBeGreaterThan(1);
    expect(na / cl).toBeCloseTo(recipe("cellman", "mercury").outputs.caustic! / recipe("cellman", "mercury").outputs.chlorine!, 2);
  });

  it("an ammonia plant turns coal into ammonia, and chemists make it into fertilizer", () => {
    const s = setup(), { g, w } = s;
    const ps = spot(w, "powerstation")!; w.place("powerstation", ps.x, ps.y);
    const st = placed(w, "powerstation");
    w.assignTo(w.workers[0], st, "engineman"); w.assignTo(w.workers[1], st, "engineman");
    const a = spot(w, "ammoniaplant")!; expect(w.place("ammoniaplant", a.x, a.y)).toBe(true);
    const plant = placed(w, "ammoniaplant");
    w.assignTo(w.workers[2], plant, "synthesist");
    run(s, 600);
    expect(g.s.r.ammonia + (w.piles.get(plant.uid)?.ammonia ?? 0)).toBeGreaterThan(1);
    g.s.r.ammonia = 100; g.s.r.acid = 300;
    w.autoPlace("chemworks");
    const cw = placed(w, "chemworks"); cw.recipe = "sulfate";
    w.assignTo(w.workers[3], cw, "chemist");
    run(s, 300);
    expect(g.s.r.fertilizer + (w.piles.get(cw.uid)?.fertilizer ?? 0)).toBeGreaterThan(1);
  });

  it("fields get the nitrogen that's in the store, and no more", () => {
    const { g, w } = setup();
    const fd = { n: 20 };
    g.s.r.fertilizer = 0; g.s.r.nitrate = 0;
    w.fertilize(fd, 84);
    expect(fd.n).toBe(20); // nothing to spread
    g.s.r.fertilizer = 10000;
    w.fertilize(fd, 84);
    expect(fd.n).toBeCloseTo(84, 6);
    // 64 kg of N a hectare on 4 ha is 256 kg of N, about 1,208 kg of ammonium sulfate
    expect(10000 - g.s.r.fertilizer).toBeCloseTo(fertilizerKg(64 * FIELD_HA, "fertilizer"), 3);
    // nitrate goes first, being richer
    g.s.r.nitrate = 50; fd.n = 0;
    w.fertilize(fd, 10);
    expect(g.s.r.nitrate).toBe(0);
    expect(fd.n).toBeCloseTo(10, 6);
  });
});
