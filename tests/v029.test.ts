// v0.29: light metals and ceramics. Bayer, Hall–Héroult and Kroll checked against stoichiometry and
// published plant figures, then run in the colony.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { PlacedBuilding } from "../src/world/world";
import { JOBS } from "../src/data/jobs";
import { POWER_USE } from "../src/data/power";
import { DESIGNS } from "../src/data/machines";
import { molarMass } from "../src/science/chem";
import { dG } from "../src/science/thermo";
import { PROCESS } from "../src/science/processes";
import { AL_IN_ALUMINA, BAUXITE_REF, BAYER, HALL, KROLL, METALS, TI_IN_RUTILE, bauxiteGrade, specificStrength } from "../src/science/lightmetals";

const job = (id: string) => JOBS.find((j) => j.id === id)!;
type W = Colony["earth"];
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;
function spot(w: W, kind: string) {
  const out: { x: number; y: number }[] = [];
  for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.w - 1; x++) if (w.canPlace(kind, x, y)) out.push({ x, y });
  out.sort((a, b) => Math.hypot(a.x - w.camp.x, a.y - w.camp.y) - Math.hypot(b.x - w.camp.x, b.y - w.camp.y));
  return out[0];
}

describe("v0.29 the metallurgy", () => {
  it("aluminium: real alumina, anode and energy per kilogram", () => {
    expect(AL_IN_ALUMINA).toBeCloseTo((2 * molarMass("Al")) / molarMass("Al2O3"), 4);
    const p = job("potman");
    // at least the stoichiometric 1.89 kg of alumina, and what real pot lines use
    expect(p.inputs!.alumina! / p.outputs.aluminium!).toBeGreaterThan(1 / AL_IN_ALUMINA);
    expect(p.inputs!.alumina! / p.outputs.aluminium!).toBeCloseTo(HALL.alumina, 2);
    expect(p.inputs!.coke! / p.outputs.aluminium!).toBeCloseTo(HALL.anode, 1);
    // the pot line's power over its output gives 15 kWh a kilogram
    expect(POWER_USE.potline.kW / (p.outputs.aluminium! * 60)).toBeCloseTo(HALL.kWh, 0);
    // the cell runs uphill: only the current drives it
    expect(dG(PROCESS.hall_heroult.equation, HALL.tempC + 273.15)!).toBeGreaterThan(0);
    expect(PROCESS.hall_heroult.driven).toBeTruthy();
  });

  it("alumina: bauxite grade, caustic and coal per kilogram", () => {
    const b = job("bayerman");
    expect(b.outputs.alumina! / b.inputs!.bauxite!).toBeCloseTo(BAUXITE_REF * BAYER.recovery, 6);
    expect(b.inputs!.caustic! / b.outputs.alumina!).toBeCloseTo(BAYER.caustic, 2);
    expect(b.inputs!.coal! / b.outputs.alumina!).toBeCloseTo(BAYER.coal, 2);
    // rich ground in the tropics and around the Mediterranean, poor in Britain or Siberia
    expect(bauxiteGrade("Af")).toBeGreaterThan(bauxiteGrade("Cfb"));
    expect(bauxiteGrade("Csa")).toBeGreaterThan(bauxiteGrade("Dfd"));
  });

  it("titanium: no more metal than the rutile holds, and chlorine pulls the oxygen out", () => {
    expect(TI_IN_RUTILE).toBeCloseTo(molarMass("Ti") / molarMass("TiO2"), 4);
    const k = job("krollman");
    const most = k.inputs!.sand! * KROLL.tio2 * TI_IN_RUTILE;
    expect(k.outputs.titanium!).toBeLessThanOrEqual(most);
    expect(k.outputs.titanium! / most).toBeCloseTo(KROLL.recovery, 2);
    expect(POWER_USE.krollplant.kW / (k.outputs.titanium! * 60)).toBeCloseTo(KROLL.kWh, -1);
    expect(dG(PROCESS.chlorination.equation, 1000 + 273.15)!).toBeLessThan(0);
    expect(dG("TiO2 + 2 C -> Ti + 2 CO", 1000 + 273.15)!).toBeGreaterThan(0);
    expect(dG(PROCESS.kroll.equation, KROLL.tempC + 273.15)!).toBeLessThan(0);
  });

  it("light alloys beat steel for strength by weight", () => {
    const by = (n: string) => METALS.find((m) => m.name.startsWith(n))!;
    expect(specificStrength(by("Duralumin"))).toBeGreaterThan(2.5 * specificStrength(by("Mild steel")));
    expect(specificStrength(by("Titanium"))).toBeGreaterThan(specificStrength(by("Duralumin")));
    const body = (id: string) => DESIGNS.garage.find((s) => s.id === "body")!.options.find((o) => o.id === id)!;
    expect(body("aluminium").veh!.mass!).toBeLessThan(body("steel").veh!.mass! * 0.65);
    expect(body("aluminium").veh!.payload).toBe(body("steel").veh!.payload);
  });
});

describe("v0.29 in the colony", () => {
  function setup(loc: string, seed = 4) {
    const s = freshState(); s.loc = loc;
    const g = new Game(s, rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "mining", "smelting", "charcoal_burning", "the_wheel", "water_wheel", "engineering", "coal", "steam_power", "watt_engine", "high_pressure_steam", "steel", "electricity", "steam_turbine", "lead_chamber", "chemistry", "chlor_alkali", "salt_making", "bayer_process", "hall_heroult", "kroll_process"]) g.s.techs[t] = 1;
    g.techVersion++;
    Object.assign(g.s.r, { food: 1300, wood: 3000, stones: 2000, bricks: 2000, coal: 3000, coke: 500, steel: 1000, copper: 1000, caustic: 200, chlorine: 100, sand: 500, metal: 1000 });
    g.s.builds.house = 5; g.s.level = 8; c.earth.syncUnits();
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };

  it("alumina works give more from tropical bauxite than from British", () => {
    const made = (loc: string) => {
      const s = setup(loc), { g, w } = s;
      g.s.r.bauxite = 300;
      const p = spot(w, "aluminaworks")!; expect(w.place("aluminaworks", p.x, p.y)).toBe(true);
      const aw = placed(w, "aluminaworks");
      w.assignTo(w.workers[0], aw, "bayerman");
      const b0 = g.s.r.bauxite;
      run(s, 600);
      const used = b0 - g.s.r.bauxite, al = g.s.r.alumina + (w.piles.get(aw.uid)?.alumina ?? 0);
      expect(used).toBeGreaterThan(1);
      return al / used;
    };
    expect(made("amazon")).toBeCloseTo(bauxiteGrade("Af") * BAYER.recovery, 3);
    expect(made("thames")).toBeCloseTo(bauxiteGrade("Cfb") * BAYER.recovery, 3);
  });

  it("a pot line makes nothing without power, and aluminium with it", () => {
    const s = setup("aegean"), { g, w } = s;
    g.s.r.alumina = 200;
    const p = spot(w, "potline")!; expect(w.place("potline", p.x, p.y)).toBe(true);
    const pl = placed(w, "potline");
    w.assignTo(w.workers[0], pl, "potman");
    run(s, 200);
    const al = () => g.s.r.aluminium + (w.piles.get(pl.uid)?.aluminium ?? 0);
    expect(al()).toBe(0);
    expect(w.units.find((u) => u.building === pl.uid)!.waiting).toBe("power");
    const ps = spot(w, "powerstation")!; expect(w.place("powerstation", ps.x, ps.y)).toBe(true);
    const st = placed(w, "powerstation");
    w.assignTo(w.workers[1], st, "engineman"); w.assignTo(w.workers[2], st, "engineman");
    const a0 = g.s.r.alumina;
    run(s, 600);
    expect(al()).toBeGreaterThan(1);
    expect((a0 - g.s.r.alumina) / al()).toBeCloseTo(HALL.alumina, 2);
  });

  it("a titanium plant turns heavy sand, coke and chlorine into titanium", () => {
    const s = setup("aegean"), { g, w } = s;
    const ps = spot(w, "powerstation")!; w.place("powerstation", ps.x, ps.y);
    const st = placed(w, "powerstation");
    w.assignTo(w.workers[1], st, "engineman"); w.assignTo(w.workers[2], st, "engineman");
    const p = spot(w, "krollplant")!; expect(w.place("krollplant", p.x, p.y)).toBe(true);
    const kp = placed(w, "krollplant");
    w.assignTo(w.workers[0], kp, "krollman");
    g.s.r.argon = 5; // v0.227: the sponge is made under an argon blanket
    const cl = g.s.r.chlorine;
    run(s, 800);
    const ti = g.s.r.titanium + (w.piles.get(kp.uid)?.titanium ?? 0);
    expect(ti).toBeGreaterThan(0.5);
    expect(cl - g.s.r.chlorine).toBeCloseTo(ti * KROLL.chlorineLoss, 2);
  });
});
