// v0.19: chemistry engine. Thermodynamics, equilibrium and catalysts checked against real data,
// and the first chemical industry: salt, sand, potash, glass, sulfuric acid and soda ash.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { DAY } from "../src/core/calendar";
import { PROCESSES } from "../src/science/processes";
import { arrhenius, catalystGain, dG, equilibriumFraction, K, onsetT, reactionData, THERMO } from "../src/science/thermo";
import { JOBS } from "../src/data/jobs";
import { balanced, molarMass } from "../src/science/chem";

const C = (t: number) => t + 273.15;

describe("v0.19 thermodynamics", () => {
  it("knows every species in the industrial processes", () => {
    for (const id of ["lime_burning", "bloomery", "copper_smelting", "tin_smelting", "lead_roasting", "lead_reduction", "clinkering", "silicon", "lead_chamber", "leblanc_saltcake", "leblanc_black_ash", "glass_soda", "solvay"]) {
      const p = PROCESSES.find((x) => x.id === id)!;
      expect(reactionData(p.equation), id).toBeTruthy();
    }
  });

  it("every process with data goes by itself at its working temperature, unless something drives it", () => {
    let checked = 0;
    for (const p of PROCESSES) {
      const g = dG(p.equation, C(p.tempC[1]));
      if (g === undefined) continue;
      checked++;
      if (p.driven) expect(g, `${p.id} should be uphill`).toBeGreaterThan(-5);
      else expect(g, `${p.id} at ${p.tempC[1]} °C`).toBeLessThan(0);
    }
    expect(checked).toBeGreaterThanOrEqual(16);
  });

  it("puts limestone's breakdown and silica's reduction where kilns and arc furnaces find them", () => {
    // CaCO3 gives off CO2 at 1 bar around 900 °C (real: 898 °C; the constant-ΔH estimate lands within ~80 K)
    expect(onsetT("CaCO3 -> CaO + CO2")! - 273.15).toBeGreaterThan(800);
    expect(onsetT("CaCO3 -> CaO + CO2")! - 273.15).toBeLessThan(980);
    // carbon takes oxygen from silica only above about 1,600 °C: that's why silicon needs an electric arc
    expect(onsetT("SiO2 + 2 C -> Si + 2 CO")! - 273.15).toBeGreaterThan(1500);
    // and from tin oxide at a few hundred degrees, which is why tin was among the first metals
    expect(onsetT("SnO2 + 2 C -> Sn + 2 CO")! - 273.15).toBeLessThan(800);
    // every furnace recipe is hot enough for its own chemistry
    for (const j of JOBS) for (const r of j.recipes ?? []) for (const pid of r.process ?? []) {
      const p = PROCESSES.find((x) => x.id === pid)!, d = reactionData(p.equation);
      if (!d || p.driven || !(d.dh > 0 && d.ds > 0) || !r.minTemp) continue;
      expect(r.minTemp + 273.15, `${r.id}/${pid}`).toBeGreaterThan(onsetT(p.equation)! - 60);
    }
  });

  it("solves gas equilibria: Haber's ammonia likes high pressure and low temperature", () => {
    const eq = "N2 + 3 H2 -> 2 NH3";
    const at = (t: number, p: number) => equilibriumFraction(eq, C(t), p, "NH3")!;
    // Le Chatelier: four moles of gas become two, and the reaction gives off heat
    expect(at(450, 200)).toBeGreaterThan(at(450, 50));
    expect(at(400, 200)).toBeGreaterThan(at(500, 200));
    // Haber's own figures at 200 atm: about 36% at 400 °C and 18% at 500 °C (Larson & Dodge, 1923)
    expect(at(450, 200)).toBeGreaterThan(0.12);
    expect(at(450, 200)).toBeLessThan(0.55);
    // at 1 bar and room temperature K is huge, but nothing happens without a catalyst
    expect(K(eq, 298)!).toBeGreaterThan(1e5);
  });

  it("speeds reactions up with heat and catalysts (Arrhenius)", () => {
    // a typical 50 kJ/mol reaction about doubles for 10 °C near room temperature
    expect(arrhenius(50, C(35), C(25))).toBeGreaterThan(1.8);
    expect(arrhenius(50, C(35), C(25))).toBeLessThan(2.1);
    // cutting the barrier by 40 kJ/mol at 450 °C is worth a factor of hundreds
    expect(catalystGain(40, C(450))).toBeGreaterThan(100);
  });

  it("has sensible data: elements are zero, and the soda glass equation balances", () => {
    for (const el of ["C", "O2", "H2", "N2", "Fe", "Cu", "Sn", "Pb", "Si"]) expect(THERMO[el].h).toBe(0);
    for (const p of PROCESSES) expect(balanced(p.equation), p.id).toBe(true);
  });
});

describe("v0.19 the chemical industry", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "charcoal_burning", "smelting", "salt_making", "glassmaking", "lime_burning", "metal_tools", "coal", "chemistry", "lead_chamber", "leblanc_process"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { food: 1300, wood: 3000, stones: 1000, bricks: 800, clay: 800, lead: 200, leadore: 500, charcoal: 500, coal: 500, limestone: 500, lime: 200 });
    g.s.builds.house = 5;
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };

  it("salt works stand only on sedimentary rock, where old sea beds hold brine", () => {
    const { w } = setup();
    let sed = 0, other = 0;
    for (let y = w.camp.y - 10; y < w.camp.y + 10; y++) for (let x = w.camp.x - 10; x < w.camp.x + 10; x++) {
      if (!w.canPlace("hut", x, y)) continue;
      if (w.rockAt(x, y).kind === "sedimentary") { sed++; expect(w.canPlace("saltern", x, y)).toBe(true); }
      else { other++; expect(w.canPlace("saltern", x, y)).toBe(false); }
    }
    expect(sed + other).toBeGreaterThan(0);
  });

  it("chemists turn galena into sulfuric acid and lead, then salt and acid into soda ash, by real mass", () => {
    const s = setup(), { g, w } = s;
    expect(w.autoPlace("chemworks")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "chemworks")!;
    b.recipe = "acid";
    w.assign("chemist", 1);
    run(s, 600);
    const acid = g.s.r.acid + (w.piles.get(b.uid)?.acid ?? 0);
    expect(acid).toBeGreaterThan(1);
    // the recipe's mass balance: 2 NaCl make 1 Na2CO3, so soda ash is at most 106/117 of the salt
    const leb = JOBS.find((j) => j.id === "chemist")!.recipes!.find((r) => r.id === "leblanc")!;
    expect(leb.outputs.sodaash! / leb.inputs.salt!).toBeLessThanOrEqual(molarMass("Na2CO3") / (2 * molarMass("NaCl")) + 1e-9);
    const ac = JOBS.find((j) => j.id === "chemist")!.recipes!.find((r) => r.id === "acid")!;
    expect(ac.outputs.acid! / ac.inputs.leadore!).toBeLessThanOrEqual(molarMass("H2SO4") / molarMass("PbS"));
  });

  it("Leblanc works foul the air until gas towers catch the hydrogen chloride", () => {
    const s = setup(), { g, w } = s;
    g.s.r.salt = 500; g.s.r.acid = 500;
    w.autoPlace("chemworks");
    const b = w.buildings.find((x) => x.kind === "chemworks")!;
    b.recipe = "leblanc";
    w.assign("chemist", 1);
    const worst = (n: number) => { let m = 0; for (let t = 0; t < n; t++) { g.s.r.food = 1300; s.c.tick(1); m = Math.max(m, w.pollution); } return m; };
    const dirty = worst(300);
    expect(g.s.r.sodaash + (w.piles.get(b.uid)?.sodaash ?? 0)).toBeGreaterThan(0);
    expect(dirty).toBeGreaterThan(0.05);
    g.s.techs.gas_towers = 1;
    const clean = worst(300);
    expect(clean).toBeLessThan(dirty);
    expect(clean).toBeLessThan(0.03);
  });

  it("forest glass eats forests: a tonne of wood for a kilogram or two of potash", () => {
    const asher = JOBS.find((j) => j.id === "asher")!;
    const kgPerTonne = (asher.outputs.potash! / asher.inputs!.wood!) * 1000;
    expect(kgPerTonne).toBeGreaterThan(0.5);
    expect(kgPerTonne).toBeLessThan(3);
    const s = setup(), { g, w } = s;
    g.s.r.potash = 50; g.s.r.sand = 200;
    w.autoPlace("glassworks");
    const b = w.buildings.find((x) => x.kind === "glassworks")!;
    b.recipe = "forest";
    w.assign("glassmaker", 1);
    run(s, DAY / 2);
    expect(g.s.r.glass + (w.piles.get(b.uid)?.glass ?? 0)).toBeGreaterThan(1);
  });
});
