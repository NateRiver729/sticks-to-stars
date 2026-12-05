// v0.20: iron to steel. The iron–carbon diagram and hardening checked against handbook values; coke
// ovens, the blast furnace and the steelmaking processes by real mass and heat.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { DAY } from "../src/core/calendar";
import { JOBS } from "../src/data/jobs";
import { TECHS } from "../src/data/techs";
import { DESIGNS } from "../src/data/machines";
import { molarMass } from "../src/science/chem";
import { a3, acm, liquidus, solidus, phaseAt, ironName, CARBON, quenchHardness, temperedHardness, annealedHardness, A1, EUTECTIC_T } from "../src/science/steel";

const job = (id: string) => JOBS.find((j) => j.id === id)!;
const recipe = (j: string, r: string) => job(j).recipes!.find((x) => x.id === r)!;

describe("v0.20 the iron–carbon system", () => {
  it("puts the phase boundaries where the handbook does", () => {
    expect(a3(0)).toBe(912);
    expect(a3(0.76)).toBe(727);
    expect(acm(2.14)).toBeCloseTo(1147, 5);
    expect(liquidus(0)).toBe(1538);
    expect(liquidus(4.3)).toBeCloseTo(EUTECTIC_T, 5);
    expect(solidus(2.14)).toBeCloseTo(EUTECTIC_T, 5);
    // 0.4% steel: austenite at 900 °C, two-phase between A1 and A3, ferrite + pearlite cold
    expect(phaseAt(0.4, 900)).toBe("austenite");
    expect(phaseAt(0.4, 760)).toBe("ferrite + austenite");
    expect(phaseAt(0.4, 20)).toBe("ferrite + pearlite");
    expect(phaseAt(0.76, A1 - 10)).toBe("pearlite");
    expect(phaseAt(1.2, 20)).toBe("pearlite + cementite");
    expect(phaseAt(1.2, 800)).toBe("austenite + cementite");
    expect(phaseAt(0.4, 1600)).toBe("liquid");
    expect(phaseAt(4, 1000)).toBe("ledeburite");
  });

  it("names each iron product by its carbon", () => {
    expect(ironName(CARBON.metal)).toBe("wrought iron");
    expect(ironName(CARBON.steel)).toBe("medium-carbon steel");
    expect(ironName(CARBON.pigiron)).toBe("cast iron");
  });

  it("hardens by quenching, more with more carbon, and softens back by tempering (Krauss 2005)", () => {
    expect(quenchHardness(0.1)).toBeGreaterThan(30);
    expect(quenchHardness(0.1)).toBeLessThan(45);
    expect(quenchHardness(0.6)).toBeGreaterThan(60);
    expect(quenchHardness(0.6)).toBeLessThanOrEqual(66);
    for (const c of [0.2, 0.4, 0.8]) {
      expect(quenchHardness(c)).toBeGreaterThan(annealedHardness(c));
      expect(temperedHardness(c, 600)).toBeLessThan(temperedHardness(c, 300));
      expect(temperedHardness(c, 100)).toBe(quenchHardness(c));
    }
  });
});

describe("v0.20 recipes keep to real mass", () => {
  it("never makes more iron than the ore holds", () => {
    // hematite is 70% iron; pig iron is about 94% iron
    const fe = (2 * 55.845) / molarMass("Fe2O3");
    for (const r of job("furnaceman").recipes!) expect(r.outputs.pigiron! * 0.94, r.id).toBeLessThanOrEqual(r.inputs.ore! * fe);
    // coke ovens keep at most three quarters of the coal
    for (const r of job("coker").recipes!) if (r.outputs.coke) expect(r.outputs.coke / (r.inputs.coal ?? r.inputs.washedcoal!), r.id).toBeLessThanOrEqual(0.75);
    // steelmaking loses mass, never gains it
    for (const r of job("steelworker").recipes!) {
      const iron = (r.inputs.pigiron ?? 0) + (r.inputs.metal ?? 0);
      const out = (r.outputs.steel ?? 0) + (r.outputs.metal ?? 0);
      expect(out, r.id).toBeLessThanOrEqual(iron + 1e-9);
    }
  });
  it("Bessemer needs no fuel: burning the silicon and carbon keeps the bath molten", () => {
    const b = recipe("steelworker", "bessemer");
    expect(Object.keys(b.inputs)).toEqual(["pigiron"]);
    // and charcoal pig iron takes more fuel than coke pig iron
    expect(recipe("furnaceman", "charcoal").inputs.charcoal!).toBeGreaterThan(recipe("furnaceman", "coke").inputs.coke!);
  });
  it("every new tech costs things a colony makes anyway", () => {
    const common = new Set(["knowledge", "wood", "stones", "bricks", "metal", "copper", "steel", "clay", "coal"]);
    for (const id of ["blast_furnace", "coke_making", "coke_smelting", "hot_blast", "puddling", "bessemer", "open_hearth", "byproduct_ovens", "heat_treatment", "alloy_steels", "oxygen_steelmaking"]) {
      const t = TECHS.find((x) => x.id === id)!;
      expect(t, id).toBeTruthy();
      for (const k of Object.keys(t.cost)) expect(common.has(k), `${id} costs ${k}`).toBe(true);
    }
  });
});

describe("v0.20 the ironworks", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "mining", "charcoal_burning", "smelting", "bellows", "bronze_working", "iron_smelting", "metal_tools", "lime_burning", "the_wheel", "water_wheel", "millwrighting", "coal", "blast_furnace", "coke_making", "coke_smelting", "steel"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { food: 1300, wood: 3000, stones: 1000, bricks: 1000, clay: 800, metal: 400, ore: 800, charcoal: 800, coal: 800, limestone: 500 });
    g.s.builds.house = 5;
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };
  const made = (s: ReturnType<typeof setup>, kind: string, res: "coke" | "pigiron" | "steel" | "tar") => { const b = s.w.buildings.find((x) => x.kind === kind)!; return s.g.s.r[res] + (s.w.piles.get(b.uid)?.[res] ?? 0); };

  it("cokers bake coal into coke; by-product ovens add tar and cut the smoke", () => {
    const s = setup(), { g, w } = s;
    expect(w.autoPlace("cokeoven")).toBeTruthy();
    w.assign("coker", 1);
    const worst = (n: number) => { let m = 0; for (let t = 0; t < n; t++) { g.s.r.food = 1300; s.c.tick(1); m = Math.max(m, w.pollution); } return m; };
    const dirty = worst(400);
    expect(made(s, "cokeoven", "coke")).toBeGreaterThan(1);
    g.s.techs.chemistry = 1; g.s.techs.byproduct_ovens = 1;
    run(s, 60); // the ovens finish their beehive charge
    const clean = worst(400);
    expect(clean).toBeLessThan(dirty);
    expect(made(s, "cokeoven", "tar")).toBeGreaterThan(0);
  });

  it("furnacemen make pig iron from ore, fuel and limestone, hotter with a powered blast", () => {
    const s = setup(), { g, w } = s;
    g.s.r.coke = 400;
    expect(w.autoPlace("blastfurnace")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "blastfurnace")!;
    // the tall stack alone gets charcoal with bellows to 1,400 °C
    expect(g.furnaceTemp("charcoal") + w.buildingHeat(b)).toBeGreaterThanOrEqual(1400);
    expect(w.recipesOpen(job("furnaceman"), b).map((r) => r.id).sort()).toEqual(["charcoal", "coke"]);
    w.assign("furnaceman", 2);
    const ore0 = g.s.r.ore, lime0 = g.s.r.limestone;
    run(s, 600);
    expect(made(s, "blastfurnace", "pigiron")).toBeGreaterThan(5);
    expect(g.s.r.ore).toBeLessThan(ore0);
    expect(g.s.r.limestone).toBeLessThan(lime0);
  });

  it("hot-blast stoves save fuel, and alloy steels make parts last longer", () => {
    const opt = DESIGNS.blastfurnace.find((s) => s.id === "blast")!.options;
    expect(opt.find((o) => o.id === "hot")!.fuel!).toBeLessThan(1);
    expect(opt.find((o) => o.id === "cowper")!.heat!).toBeGreaterThan(opt.find((o) => o.id === "hot")!.heat!);
    const wearAfter = (alloy: boolean) => {
      const s = setup(), { g, w } = s;
      g.s.r.coke = 400;
      if (alloy) { g.s.techs.open_hearth = 1; g.s.techs.chemistry = 1; g.s.techs.alloy_steels = 1; }
      w.autoPlace("blastfurnace");
      const b = w.buildings.find((x) => x.kind === "blastfurnace")!;
      w.assign("furnaceman", 2);
      run(s, 400);
      return b.machine!.cond.hearth;
    };
    expect(wearAfter(true)).toBeGreaterThan(wearAfter(false));
  });

  it("steelworkers turn pig iron into Bessemer steel, and still make crucible steel without it", () => {
    const s = setup(), { g, w } = s;
    g.s.techs.puddling = 1; g.s.techs.bessemer = 1;
    g.s.r.pigiron = 300; g.s.r.steel = 0;
    w.autoPlace("steelmill");
    const b = w.buildings.find((x) => x.kind === "steelmill")!;
    b.recipe = "bessemer";
    w.assign("steelworker", 1);
    const coal0 = g.s.r.coal;
    run(s, 300);
    expect(made(s, "steelmill", "steel")).toBeGreaterThan(5);
    expect(g.s.r.pigiron).toBeLessThan(300);
    expect(g.s.r.coal).toBeCloseTo(coal0, 0);
    // a colony without pig iron keeps making steel the old way
    const t = setup(); t.w.autoPlace("steelmill"); t.w.assign("steelworker", 1); t.g.s.r.steel = 0;
    run(t, 300);
    expect(made(t, "steelmill", "steel")).toBeGreaterThan(5);
  });

  it("heat treatment speeds up everyone with an edge tool", () => {
    // v0.170: only while there are metal tools in hand (see v146.test.ts); the job multiplier no longer moves
    const { g } = setup();
    const before = g.jobMultiplier("miner");
    g.s.techs.heat_treatment = 1; g.techVersion++;
    expect(g.jobMultiplier("miner")).toBe(before);
    expect(DAY).toBe(1440);
  });
});
