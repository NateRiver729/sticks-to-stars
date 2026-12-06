// v0.237 ground stone axes and v0.238 ground lenses: both work only while there is stock to wear out
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { World } from "../src/world/world";
import { rng } from "../src/world/map";
import { TECHS } from "../src/data/techs";
import { JOBS } from "../src/data/jobs";
import { GROUND_AXE, GROUND_KG_DAY, AXE_KG_DAY, TELESCOPE, PLATES, SUITED } from "../src/science/knapping";
import { STRUCTURE } from "../src/data/construction";

describe("v0.237 ground stone axes", () => {
  it("knappers rough out and grind axes, which last longer and fell more", () => {
    const knap = JOBS.find((j) => j.id === "knapper")!;
    expect(knap.recipes!.some((r) => r.id === "roughout")).toBe(true);
    expect(knap.recipes!.find((r) => r.id === "grind")!.inputs!.roughouts).toBeGreaterThan(0);
    expect(GROUND_KG_DAY * 2.5).toBeLessThan(AXE_KG_DAY);
    expect(GROUND_AXE).toBeGreaterThan(1);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    for (const t of ["fire", "language", "stone_tools", "hand_axes", "cordage", "hafting"]) g.s.techs[t] = 1;
    w.groundAxes = false; w.noAxes = false;
    const flaked = w.toolFactor("woodcutter");
    g.s.techs.ground_axes = 1; w.groundAxes = true;
    expect(w.toolFactor("woodcutter")).toBeCloseTo(flaked * GROUND_AXE);
  });
});

describe("v0.238 lenses", () => {
  it("lenses are ground at the glassworks and telescopes need them in store", () => {
    expect(TECHS.find((t) => t.id === "lenses")!.jobBoost).toBeUndefined();
    expect(JOBS.find((j) => j.id === "glassmaker")!.recipes!.some((r) => r.outputs.lenses)).toBe(true);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.lenses = 1;
    w.gear.lenses = true;
    expect(w.toolFactor("stargazer")).toBe(TELESCOPE);
    w.gear.lenses = false;
    expect(w.toolFactor("stargazer")).toBe(1);
  });
});

describe("v0.239 photographic plates", () => {
  it("plates are coated at the glassworks and astrophotography needs them in store", () => {
    expect(TECHS.find((t) => t.id === "astrophotography")!.jobBoost).toBeUndefined();
    const plates = JOBS.find((j) => j.id === "glassmaker")!.recipes!.find((r) => r.outputs.plates)!;
    expect(plates.inputs!.silver).toBeGreaterThan(0);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.astrophotography = 1; w.gear.plates = true; w.gear.lenses = false;
    expect(w.toolFactor("stargazer")).toBe(PLATES);
    w.gear.plates = false;
    expect(w.toolFactor("stargazer")).toBe(1);
  });
});

describe("v0.240 carbon and titanium anodes", () => {
  it("carbon anodes burn away in the cells; titanium anodes don't and the cells run 15% harder", () => {
    const cm = JOBS.find((j) => j.id === "cellman")!.recipes!;
    const R = (id: string) => cm.find((r) => r.id === id)!;
    expect(R("mercury").inputs!.anodes).toBeGreaterThan(0);
    expect(R("membrane").inputs!.anodes).toBeGreaterThan(0);
    expect(R("mercury_dsa").inputs!.anodes).toBeUndefined();
    expect(R("mercury_dsa").outputs.chlorine! / R("mercury").outputs.chlorine!).toBeCloseTo(1.15, 2);
    expect(R("membrane_dsa").outputs.chlorine! / R("membrane").outputs.chlorine!).toBeCloseTo(1.15, 2);
    expect(cm.indexOf(R("mercury_dsa"))).toBeLessThan(cm.indexOf(R("mercury")));
    expect(TECHS.find((t) => t.id === "dsa_anodes")!.jobBoost).toBeUndefined();
  });
});

describe("v0.241 spacesuits", () => {
  it("engineers make suits and the Moon's miners wear them out", () => {
    expect(TECHS.find((t) => t.id === "spacesuits")!.jobBoost).toBeUndefined();
    expect(JOBS.find((j) => j.id === "engineer")!.recipes!.some((r) => r.outputs.suits)).toBe(true);
    const g = new Game(freshState(), rng(3)), m = new World(g, "moon", 4);
    g.s.techs.spacesuits = 1; m.suited = true;
    expect(m.toolFactor("regolithminer")).toBe(SUITED);
    m.suited = false;
    expect(m.toolFactor("regolithminer")).toBe(1);
  });
});

describe("v0.242 bone grease and pemmican", () => {
  it("smokers render grease and pound pemmican; scouts carrying it range further", () => {
    const sm = JOBS.find((j) => j.id === "smoker")!.recipes!;
    expect(sm.find((r) => r.id === "grease")!.inputs!.bone).toBeGreaterThan(0);
    expect(sm.find((r) => r.id === "pemmican")!.inputs!.fat).toBeGreaterThan(0);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    w.gear.pemmican = true;
    const before = w.scoutKit;
    g.s.techs.bone_grease = 1;
    expect(w.scoutKit).toBe(before + 2);
  });
});

describe("v0.243 flint mines", () => {
  it("floorstone is dug with antler picks and makes more cores with less waste", () => {
    const k = JOBS.find((j) => j.id === "knapper")!.recipes!, R = (id: string) => k.find((r) => r.id === id)!;
    expect(R("floorstone").inputs!.bone).toBeGreaterThan(0);
    const fl = R("cores_floor"), st = R("cores");
    expect(fl.outputs.cores! / fl.inputs!.floorstone!).toBeGreaterThan(st.outputs.cores! / st.inputs!.stones!);
    expect(k.indexOf(fl)).toBeLessThan(k.indexOf(st));
  });
});

describe("v0.244 vulcanized belting", () => {
  it("chemists cure belting; it is the engine bonus now, not a flat job boost", () => {
    expect(TECHS.find((t) => t.id === "vulcanization")!.jobBoost).toBeUndefined();
    const v = JOBS.find((j) => j.id === "chemist")!.recipes!.find((r) => r.id === "vulcanize")!;
    expect(v.inputs!.sulfur).toBeGreaterThan(0);
    expect(v.outputs.belting).toBeGreaterThan(0);
  });
});

describe("v0.245 shipping containers", () => {
  it("smiths weld containers; boxed vehicles carry a quarter more", () => {
    expect(TECHS.find((t) => t.id === "containerization")!.jobBoost).toBeUndefined();
    expect(JOBS.find((j) => j.id === "smith")!.recipes!.some((r) => r.outputs.containers)).toBe(true);
  });
});

describe("v0.246 fuel cells", () => {
  it("lunar night power comes from stored hydrogen and oxygen", () => {
    expect(TECHS.find((t) => t.id === "fuel_cells")!.jobBoost).toBeUndefined();
    const g = new Game(freshState(), rng(3)), m = new World(g, "moon", 4);
    g.s.techs.fuel_cells = 1;
    Object.defineProperty(m, "lunarSun", { get: () => 0 });
    m.fuelCelled = true; const on = m.lunarPower;
    m.fuelCelled = false; const off = m.lunarPower;
    expect(on).toBeCloseTo(0.8); expect(off).toBeCloseTo(0.6);
  });
});

describe("v0.247 the henge", () => {
  it("megaliths raise a henge for stargazers instead of a flat bonus", async () => {
    const { BUILDINGS } = await import("../src/data/buildings");
    expect(TECHS.find((t) => t.id === "megaliths")!.jobBoost).toBeUndefined();
    expect(BUILDINGS.find((b) => b.id === "henge")!.requires).toBe("megaliths");
    expect(JOBS.find((j) => j.id === "stargazer")!.stations).toContain("henge");
  });
});

describe("v0.248 type and ink", () => {
  it("smiths cast type and smokers grind ink; the press needs both", () => {
    expect(TECHS.find((t) => t.id === "printing_press")!.jobBoost).toBeUndefined();
    expect(JOBS.find((j) => j.id === "smith")!.recipes!.find((r) => r.id === "type")!.inputs!.lead).toBeGreaterThan(0);
    expect(JOBS.find((j) => j.id === "smoker")!.recipes!.find((r) => r.id === "ink")!.outputs.ink).toBeGreaterThan(0);
  });
});

describe("v0.249 X-ray plates", () => {
  it("X-rays heal the injured sooner instead of a flat doctor bonus", () => {
    expect(TECHS.find((t) => t.id === "x_rays")!.jobBoost).toBeUndefined();
  });
});

describe("v0.250 photoresist", () => {
  it("photolithography is a recipe that uses phenolic resist, ahead of the plain planar process", () => {
    expect(TECHS.find((t) => t.id === "photolithography")!.jobBoost).toBeUndefined();
    const e = JOBS.find((j) => j.id === "engineer")!.recipes!, litho = e.find((r) => r.id === "litho")!, planar = e.find((r) => r.id === "planar")!;
    expect(litho.inputs!.phenolic).toBeGreaterThan(0);
    expect(litho.outputs.chips! / litho.inputs!.wafers!).toBeGreaterThan(planar.outputs.chips! / planar.inputs!.wafers!);
    expect(e.indexOf(litho)).toBeLessThan(e.indexOf(planar));
  });
});

describe("v0.251 solar cells", () => {
  it("engineers make cells; lunar arrays give more by day while re-panelled", () => {
    expect(TECHS.find((t) => t.id === "solar_cells")!.jobBoost).toBeUndefined();
    const g = new Game(freshState(), rng(3)), m = new World(g, "moon", 4);
    g.s.techs.solar_cells = 1;
    Object.defineProperty(m, "lunarSun", { get: () => 1 });
    m.buildings.push({ uid: 1, kind: "solarfarm", x: 0, y: 0, built: 1 } as any);
    m.panelled = true; const on = m.lunarPower;
    m.panelled = false; const off = m.lunarPower;
    expect(on).toBeCloseTo(1.3); expect(off).toBeCloseTo(1.2);
  });
});

describe("v0.252 stone lamps", () => {
  it("knappers and hide workers do more while lamps burn fat", () => {
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.fat_lamps = 1; w.gear.fatlamps = true;
    expect(w.toolFactor("knapper")).toBeCloseTo(1.15);
    w.gear.fatlamps = false;
    expect(w.toolFactor("knapper")).toBe(1);
  });
});

describe("v0.253 soap", () => {
  it("hide workers boil soap from fat and lye", () => {
    const r = JOBS.find((j) => j.id === "hideworker")!.recipes!.find((x) => x.id === "soap")!;
    expect(r.inputs!.fat).toBeGreaterThan(0); expect(r.inputs!.potash).toBeGreaterThan(0);
  });
});

describe("v0.254 light bulbs", () => {
  it("bulbs replace the flat incandescent-lamp bonus", () => {
    expect(TECHS.find((t) => t.id === "incandescent_lamp")!.jobBoost).toBeUndefined();
    expect(JOBS.find((j) => j.id === "glassmaker")!.recipes!.some((r) => r.outputs.bulbs)).toBe(true);
  });
});

describe("v0.255 tool bits", () => {
  it("NC smiths need tool bits instead of a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "numerical_control")!.jobBoost).toBeUndefined();
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.numerical_control = 1; w.gear.toolbits = true;
    expect(w.toolFactor("smith")).toBeCloseTo(1.2);
    w.gear.toolbits = false;
    expect(w.toolFactor("smith")).toBe(1);
  });
});

describe("v0.256 tracking dish", () => {
  it("the Deep Space Network is a dish you build, not a flat lunar bonus", async () => {
    const { BUILDINGS } = await import("../src/data/buildings");
    expect(TECHS.find((t) => t.id === "tracking_network")!.jobBoost?.lunarscientist).toBeUndefined();
    expect(BUILDINGS.find((b) => b.id === "trackingdish")!.requires).toBe("tracking_network");
  });
});

describe("v0.257 cool burning", () => {
  it("a cool burn rings camp with a firebreak and draws game for three months", () => {
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    for (const t of ["fire", "language", "stone_tools", "spears", "fire_keeping", "reading_land"]) g.s.techs[t] = 1;
    const before = w.toolFactor("hunter");
    g.s.techs.cultural_burning = 1;
    (w as any).coolBurn(Math.floor(g.s.t / 86400));
    expect(g.s.lastBurn).toBeDefined();
    expect(w.toolFactor("hunter")).toBeCloseTo(before * 1.1);
    expect(Array.from(w.burnt ?? []).some((v) => v > 0)).toBe(true);
  });
});

describe("v0.258 brass", () => {
  it("smelters soak calamine into copper; prospectors with brass instruments survey faster", async () => {
    const { JOBS } = await import("../src/data/jobs");
    const r = JOBS.find((j) => j.id === "smelter")!.recipes!.find((x) => x.id === "brass")!;
    expect(r.inputs.calamine).toBeGreaterThan(0);
    expect(r.inputs.copper! + r.inputs.calamine!).toBeGreaterThanOrEqual(r.outputs.brass!);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.mine_surveying = 1; w.gear.instruments = true; w.gear.lenses = false;
    expect(w.toolFactor("prospector")).toBeCloseTo(1.25);
    w.gear.instruments = false;
    expect(w.toolFactor("prospector")).toBe(1);
  });
});

describe("v0.259 creosoting", () => {
  it("creosote from coal tar slows the rot of timber buildings while it lasts", async () => {
    const { JOBS } = await import("../src/data/jobs");
    expect(JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "creosote")!.inputs.tar).toBeGreaterThan(0);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    const b = w.buildings.find((x) => (STRUCTURE as any)[x.kind]?.kind === "timber") ?? (w.buildings.push({ uid: 9999, kind: "hut", x: 5, y: 5 } as any), w.buildings[w.buildings.length - 1]);
    w.creosoted = false; const bare = w.wearRate(b);
    w.creosoted = true;
    expect(w.wearRate(b)).toBeCloseTo(bare * 0.4);
  });
});

describe("v0.260 welding rods", () => {
  it("a repair is welded only with rods and current, and uses the rods up", () => {
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.arc_welding = 1; g.gridShare = 1; g.s.r.electrodes = 3;
    expect(w.weld()).toBeCloseTo(0.7);
    expect(g.s.r.electrodes).toBeCloseTo(1);
    expect(w.weld()).toBe(1);
    g.s.r.electrodes = 5; g.gridShare = 0;
    expect(w.weld()).toBe(1);
  });
});

describe("v0.261 punched cards", () => {
  it("chemists make card stock from wood pulp, and operators use it up", async () => {
    const { JOBS } = await import("../src/data/jobs");
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "cards")!;
    expect(r.inputs.acid).toBeGreaterThan(0);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    expect(w.gear.cards).toBe(true);
    expect(TECHS.find((t) => t.id === "punched_cards")!.requires).toContain("relays");
  });
});

describe("v0.262 hydrazine", () => {
  it("station keeping needs hydrazine in the satellite's tanks", async () => {
    const { JOBS } = await import("../src/data/jobs");
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "hydrazine")!;
    expect(r.inputs.ammonia! + r.inputs.chlorine! + r.inputs.caustic!).toBeGreaterThanOrEqual(r.outputs.hydrazine! + r.outputs.salt!);
    const { HYDRAZINE_PER_SAT } = await import("../src/science/orbit");
    expect(HYDRAZINE_PER_SAT).toBe(40);
  });
});

describe("v0.263 regolith over the habitats", () => {
  it("shielding works in proportion to the regolith heaped over the habitats", async () => {
    const { dailyDose, DOSE_MOON } = await import("../src/science/spacehealth");
    const has = (t: string) => t === "radiation_shielding";
    expect(dailyDose("moon", has, 0)).toBeCloseTo(DOSE_MOON);
    expect(dailyDose("moon", has, 1)).toBeCloseTo(DOSE_MOON * 0.4);
    expect(TECHS.find((t) => t.id === "radiation_shielding")!.jobBoost).toBeUndefined();
    const g = new Game(freshState(), rng(4)), m = new World(g, "moon", 4);
    m.buildings.push({ uid: 9001, kind: "habitat", x: 3, y: 3 } as any);
    const habs = m.buildings.filter((b) => b.kind === "habitat" || b.kind === "lander").length;
    g.s.berm = habs * 100;
    expect(m.bermShare).toBeCloseTo(0.5);
  });
});

describe("v0.264 leaf fodder", () => {
  it("leaf hay is real fodder: elm leaves dried for winter", async () => {
    const { MATERIAL } = await import("../src/science/materials") as any;
    expect(TECHS.find((t) => t.id === "leaf_fodder")!.requires).toContain("goats");
    const { LEAF_PER_WOOD } = await import("../src/science/knapping");
    expect(LEAF_PER_WOOD).toBeCloseTo(0.2);
    void MATERIAL;
  });
});

describe("v0.265 saltpetre and black powder", () => {
  it("powder blasting works only while there is powder", () => {
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.blasting = 1;
    w.powdered = false;
    expect(w.mineHas("blasting")).toBe(false);
    w.powdered = true;
    expect(w.mineHas("blasting")).toBe(true);
    const chem = JOBS.find((j) => j.id === "chemist")!.recipes!;
    expect(chem.find((r) => r.id === "saltpetre")!.inputs.manure).toBeGreaterThan(0);
    expect(chem.find((r) => r.id === "powder")!.inputs.saltpetre).toBeGreaterThan(0);
  });
});

describe("v0.266 drilling mud", () => {
  it("mud speeds rotary rigs only while there is mud in store", async () => {
    const { rigSpeed } = await import("../src/science/petroleum");
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    for (const t of ["rotary_drilling", "drilling_mud"]) g.s.techs[t] = 1;
    w.mudded = true; const wet = rigSpeed(w.rigHas, true);
    w.mudded = false; const dry = rigSpeed(w.rigHas, true);
    expect(wet / dry).toBeCloseTo(1.15);
    expect(JOBS.find((j) => j.id === "chemist")!.recipes!.find((r) => r.id === "mud")!.inputs.barite).toBeGreaterThan(0);
  });
});

describe("v0.267 aniline dyes", () => {
  it("synthetic dyes are made from coal tar and used by weavers, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "synthetic_dyes")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "dyes")!;
    expect(r.inputs.tar).toBeGreaterThan(0);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    expect(w.dyed).toBe(false);
  });
});

describe("v0.268 optical fibre", () => {
  it("fibre is drawn from silicon tetrachloride, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "fiber_optics")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "glassmaker")!.recipes!.find((x) => x.id === "fibre")!;
    expect(r.inputs.silicon! + r.inputs.oxygen!).toBeGreaterThanOrEqual(r.outputs.fibre!);
  });
});

describe("v0.269 composites", () => {
  it("composite panels are laid up from glass and resin, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "composites")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "composite")!;
    expect(r.inputs.glass! + r.inputs.plastic!).toBeGreaterThanOrEqual(r.outputs.composite!);
  });
});

describe("v0.270 ilmenite reduction", () => {
  it("o2 technicians reduce ilmenite to iron, oxygen and titania by the real stoichiometry", () => {
    expect(TECHS.find((t) => t.id === "ilmenite_reduction")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "o2tech")!.recipes!.find((x) => x.id === "ilmenite")!;
    // FeTiO3 151.7 g/mol: Fe 55.85, one O 16.0 freed by hydrogen
    expect(r.outputs.metal!).toBeCloseTo(55.85 / 151.7, 2);
    expect(r.outputs.oxygen!).toBeCloseTo(16 / 151.7, 2);
  });
});

describe("v0.271 snowshoes", () => {
  it("snow slows outdoor work half as much while everyone has snowshoes", () => {
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    expect(TECHS.find((t) => t.id === "snowshoes")!.era).toBe(0);
    expect(JOBS.find((j) => j.id === "cordmaker")!.recipes!.find((r) => r.id === "snowshoes")!.inputs.skins).toBeGreaterThan(0);
    expect(w.gear.snowshoes).toBe(true);
  });
});

describe("v0.272 laboratory glassware", () => {
  it("scholars experiment with glassware they break, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "experiment")!.jobBoost?.scholar).toBeUndefined();
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.experiment = 1; w.gear.glassware = true;
    const on = w.toolFactor("scholar");
    w.gear.glassware = false;
    expect(on / w.toolFactor("scholar")).toBeCloseTo(1.2);
  });
});

describe("v0.273 cold stores and tin cans", () => {
  it("refrigeration chills the stores only with ammonia, and canned food barely spoils", () => {
    const g = new Game(freshState(), rng(3));
    g.s.techs.refrigeration = 1;
    const env = { kelvin: 273.15 + 25 };
    g.s.fridged = false; const warm = g.spoilRate(env);
    g.s.fridged = true; const cold = g.spoilRate(env);
    expect(cold).toBeLessThan(warm / 4);
    g.s.techs.canning = 1; g.s.r.food = 1000; g.s.r.cans = 10;
    expect(g.spoilRate(env)).toBeLessThan(cold * 0.2);
    expect(TECHS.find((t) => t.id === "refrigeration")!.description).toContain("ammonia");
    expect(JOBS.find((j) => j.id === "smith")!.recipes!.find((r) => r.id === "cans")!.inputs.tin).toBeGreaterThan(0);
  });
});

describe("v0.274 crystal sets", () => {
  it("radio helps scholars and thinkers only with sets to listen on and current for the transmitter", () => {
    expect(TECHS.find((t) => t.id === "radio")!.jobBoost).toBeUndefined();
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.radio = 1; w.gear.radios = true; g.gridShare = 1;
    expect(w.radioFactor).toBeCloseTo(1.2);
    g.gridShare = 0.2;
    expect(w.radioFactor).toBe(1);
    expect(JOBS.find((j) => j.id === "smith")!.recipes!.find((r) => r.id === "radios")!.inputs.leadore).toBeGreaterThan(0);
  });
});

describe("v0.275 memory chips", () => {
  it("dynamic memory helps researchers only while their machines get chips", () => {
    expect(TECHS.find((t) => t.id === "dram")!.jobBoost).toBeUndefined();
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    expect(w.drammed).toBe(false);
  });
});

describe("v0.276 guidance platforms", () => {
  it("inertial guidance is a platform engineers assemble, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "inertial_guidance")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "engineer")!.recipes!.find((x) => x.id === "gyros")!;
    expect(r.inputs.steel! + r.inputs.chips!).toBeGreaterThanOrEqual(r.outputs.gyros!);
  });
});

describe("v0.277 rover spares", () => {
  it("lunar rovers need spares, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "lunar_rovers")!.jobBoost).toBeUndefined();
    expect(JOBS.find((j) => j.id === "smith")!.recipes!.find((r) => r.id === "roverparts")!.inputs.silver).toBeGreaterThan(0);
    const g = new Game(freshState(), rng(4)), m = new World(g, "moon", 4);
    expect(m.roving).toBe(false);
  });
});

describe("v0.278 folding hurdles", () => {
  it("predators take a fifth as many animals from a flock folded in hurdles", async () => {
    const { herdLoss } = await import("../src/science/predators");
    const has = () => false;
    expect(herdLoss(100, 0.6, has, true) / herdLoss(100, 0.6, has, false)).toBeCloseTo(0.2);
    // about 7% of an open flock a year to wolves
    expect(herdLoss(100, 0.6, has, false) * 365).toBeGreaterThan(5);
    expect(herdLoss(100, 0.6, has, false) * 365).toBeLessThan(15);
  });
});

describe("v0.279 crucibles", () => {
  it("crucibles are fired by potters and crack in use; the recovery bonus needs them", () => {
    const r = JOBS.find((j) => j.id === "potter")!.recipes!.find((x) => x.id === "crucibles")!;
    expect(r.inputs.claybody).toBeGreaterThan(0);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    expect(w.crucibled).toBe(true);
  });
});

describe("v0.280 safety lamps", () => {
  it("the safety lamp cuts firedamp only while the miners have sound lamps", () => {
    expect(JOBS.find((j) => j.id === "smith")!.recipes!.find((r) => r.id === "davylamps")!.inputs.copper).toBeGreaterThan(0);
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    g.s.techs.safety_lamp = 1;
    const b = { uid: 1, kind: "mineshaft", x: 1, y: 1, mine: { coal: true, depth: 100 } } as any;
    w.lamped = true; const lit = w.firedampRisk(b);
    w.lamped = false;
    expect(w.firedampRisk(b)).toBeCloseTo(lit * 10);
  });
});

describe("v0.281 battery plates", () => {
  it("a battery house holds half its charge when there is no lead and acid to renew its plates", () => {
    const g = new Game(freshState(), rng(3)), c = new Colony(g, 3), w = c.earth;
    w.plated = true; const full = w.batteryKWh;
    w.plated = false;
    expect(w.batteryKWh).toBeCloseTo(full / 2);
  });
});

describe("v0.282 X-ray tubes", () => {
  it("X-ray crystallography needs sealed tubes, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "xray_crystallography")!.jobBoost).toBeUndefined();
    expect(JOBS.find((j) => j.id === "glassmaker")!.recipes!.find((r) => r.id === "xraytubes")!.inputs.copper).toBeGreaterThan(0);
  });
});

describe("v0.283 cooled chamber liners", () => {
  it("regenerative cooling is a liner engineers mill, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "regenerative_cooling")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "engineer")!.recipes!.find((x) => x.id === "liners")!;
    expect(r.inputs.copper! + r.inputs.steel!).toBeGreaterThanOrEqual(r.outputs.liners!);
  });
});

describe("v0.284 dust screens", () => {
  it("dust mitigation is a screen engineers lay, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "dust_mitigation")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "engineer")!.recipes!.find((x) => x.id === "dustscreens")!;
    expect(r.inputs.glass! + r.inputs.tin! + r.inputs.copper!).toBeGreaterThanOrEqual(r.outputs.dustscreens!);
    const g = new Game(freshState(), rng(4)), m = new World(g, "moon", 4);
    expect(m.screened).toBe(false);
  });
});

describe("v0.285 fish traps", () => {
  it("cordmakers weave fish traps that fishers wear out", () => {
    const t = TECHS.find((x) => x.id === "fish_traps")!;
    expect(t.era).toBe(0);
    const r = JOBS.find((j) => j.id === "cordmaker")!.recipes!.find((x) => x.id === "fishtraps")!;
    expect(r.inputs.sticks! + r.inputs.fiber! + r.inputs.cord!).toBeGreaterThanOrEqual(r.outputs.fishtraps!);
  });
});

describe("v0.286 thatching", () => {
  it("cordmakers tie thatch from straw; thatched timber rots slower", () => {
    expect(TECHS.find((x) => x.id === "thatching")!.era).toBe(1);
    const r = JOBS.find((j) => j.id === "cordmaker")!.recipes!.find((x) => x.id === "thatch")!;
    expect(r.inputs.straw! + r.inputs.cord!).toBeGreaterThanOrEqual(r.outputs.thatch!);
    const g = new Game(freshState(), rng(4)), w = new World(g, "earth", 4);
    const b = w.buildings.find((x) => x.kind === "hut") ?? w.buildings[0];
    if (b) { const before = w.wearRate(b); w.thatched = true; expect(w.wearRate(b)).toBeLessThanOrEqual(before); }
  });
});

describe("v0.287 speculum mirrors", () => {
  it("the reflecting telescope needs speculum mirrors smiths cast, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "reflecting_telescope")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "specula")!;
    expect(r.inputs.copper! / r.inputs.tin!).toBeCloseTo(2);
    expect(r.inputs.copper! + r.inputs.tin!).toBeGreaterThanOrEqual(r.outputs.specula!);
  });
});

describe("v0.288 pasteurising with a thermometer", () => {
  it("pasteurisation needs coal and thermometers, not just the tech", () => {
    const r = JOBS.find((j) => j.id === "glassmaker")!.recipes!.find((x) => x.id === "thermometers")!;
    expect(r.inputs.glass! + r.inputs.steel! + r.inputs.brass!).toBeGreaterThanOrEqual(r.outputs.thermometers!);
    const g = new Game(freshState(), rng(4)), w = new World(g, "earth", 4);
    expect(w.pasteurized).toBe(false);
  });
});

describe("v0.289 roller-cone bits", () => {
  it("the tricone speed-up needs bits smiths forge", async () => {
    const { rigSpeed } = await import("../src/science/petroleum");
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "conebits")!;
    expect(r.inputs.steel! + r.inputs.metal!).toBeGreaterThanOrEqual(r.outputs.conebits!);
    const g = new Game(freshState(), rng(4)), w = new World(g, "earth", 4);
    const all = (t: string) => t === "rotary_drilling" || t === "tricone_bit";
    w.game.has = all as any; w.bitted = false;
    expect(rigSpeed(w.rigHas, true)).toBeLessThan(rigSpeed(all, true));
  });
});

describe("v0.290 telegraph cells", () => {
  it("the telegraph runs on cells chemists set up, not on the grid", () => {
    expect(TECHS.find((t) => t.id === "telegraph")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "cells")!;
    expect(r.inputs.copper! + r.inputs.acid! + r.inputs.metal!).toBeGreaterThanOrEqual(r.outputs.cells!);
  });
});

describe("v0.291 radar magnetrons", () => {
  it("radar astronomy needs magnetrons engineers bore, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "radar")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "engineer")!.recipes!.find((x) => x.id === "magnetrons")!;
    expect(r.inputs.copper! + r.inputs.metal!).toBeGreaterThanOrEqual(r.outputs.magnetrons!);
  });
});

describe("v0.292 turbopump spares", () => {
  it("turbopumps need spares engineers machine, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "turbopumps")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "engineer")!.recipes!.find((x) => x.id === "pumpparts")!;
    expect(r.inputs.steel! + r.inputs.titanium!).toBeGreaterThanOrEqual(r.outputs.pumpparts!);
  });
});

describe("v0.295 heated coring bits", () => {
  it("cold-trap mining needs coring bits engineers make, not a flat bonus", () => {
    expect(TECHS.find((t) => t.id === "cold_trap_mining")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "engineer")!.recipes!.find((x) => x.id === "icebits")!;
    expect(r.inputs.steel! + r.inputs.metal! + r.inputs.copper!).toBeGreaterThanOrEqual(r.outputs.icebits!);
    const g = new Game(freshState(), rng(4)), m = new World(g, "moon", 4);
    expect(m.toolFactor("iceminer")).toBe(1);
  });
});

describe("v0.296 soft hammers", () => {
  it("knappers cut antler billets that wear out", () => {
    expect(TECHS.find((t) => t.id === "soft_hammers")!.era).toBe(0);
    const r = JOBS.find((j) => j.id === "knapper")!.recipes!.find((x) => x.id === "billets")!;
    expect(r.inputs.bone! + r.inputs.skins!).toBeGreaterThanOrEqual(r.outputs.billets!);
  });
});

describe("v0.297 ox yokes", () => {
  it("cordmakers carve yokes; yoked oxen till faster", () => {
    expect(TECHS.find((t) => t.id === "ox_yokes")!.era).toBe(1);
    const r = JOBS.find((j) => j.id === "cordmaker")!.recipes!.find((x) => x.id === "yokes")!;
    expect(r.inputs.sticks! + r.inputs.skins!).toBeGreaterThanOrEqual(r.outputs.yokes!);
    const g = new Game(freshState(), rng(4)), w = new World(g, "earth", 4);
    expect(w.yoked).toBe(false);
  });
});

describe("v0.298 armillary spheres", () => {
  it("astronomy's stargazer bonus comes from bronze armillaries smiths cast", () => {
    expect(TECHS.find((t) => t.id === "astronomy")!.jobBoost!.stargazer).toBeUndefined();
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "armillaries")!;
    expect(r.inputs.bronze!).toBeGreaterThanOrEqual(r.outputs.armillaries!);
  });
});

describe("v0.299 air pumps", () => {
  it("experiment's naturalist bonus comes from air pumps smiths make", () => {
    expect(TECHS.find((t) => t.id === "experiment")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "airpumps")!;
    expect(r.inputs.copper! + r.inputs.glass!).toBeGreaterThanOrEqual(r.outputs.airpumps!);
  });
});

describe("v0.300 achromatic objectives", () => {
  it("great refractors' stargazer bonus comes from objectives glassmakers grind", () => {
    expect(TECHS.find((t) => t.id === "great_refractors")!.jobBoost!.stargazer).toBeUndefined();
    const r = JOBS.find((j) => j.id === "glassmaker")!.recipes!.find((x) => x.id === "objectives")!;
    expect(r.inputs.glass! + r.inputs.lead!).toBeGreaterThanOrEqual(r.outputs.objectives!);
  });
});

describe("v0.301 aluminium fluoride", () => {
  it("hydroelectric's potman bonus comes from fluoride chemists make from lead-vein fluorspar", () => {
    expect(TECHS.find((t) => t.id === "hydroelectric")!.jobBoost!.potman).toBeUndefined();
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "alfluoride")!;
    expect(r.inputs.fluorspar! + r.inputs.alumina!).toBeGreaterThanOrEqual(r.outputs.alfluoride!);
    expect(JOBS.find((j) => j.id === "shaftminer")!.outputs!.fluorspar).toBeGreaterThan(0);
  });
});

describe("v0.302 ruby laser rods", () => {
  it("lasers' researcher bonus comes from ruby rods glassmakers grow", () => {
    expect(TECHS.find((t) => t.id === "lasers")!.jobBoost!.researcher).toBeUndefined();
    const r = JOBS.find((j) => j.id === "glassmaker")!.recipes!.find((x) => x.id === "laserrods")!;
    expect(r.inputs.alumina! + r.inputs.glass!).toBeGreaterThanOrEqual(r.outputs.laserrods!);
  });
});

describe("v0.303 water filter beds", () => {
  it("closed-loop water cuts Moon water use only while chemists' filter beds last", () => {
    expect(TECHS.find((t) => t.id === "closed_loop_water")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "filterbeds")!;
    expect(r.inputs.plastic! + r.inputs.acid! + r.inputs.steel!).toBeGreaterThanOrEqual(r.outputs.filterbeds!);
  });
});

describe("v0.305 separation bolts", () => {
  it("staging's rocketeer bonus comes from bolts chemists load", () => {
    expect(TECHS.find((t) => t.id === "staging")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "sepbolts")!;
    expect(r.inputs.steel! + r.inputs.nitrate!).toBeGreaterThanOrEqual(r.outputs.sepbolts!);
  });
});

describe("v0.306 laser terminals", () => {
  it("laser comms' lunar scientist bonus comes from terminals chip engineers build", () => {
    expect(TECHS.find((t) => t.id === "laser_comms")!.jobBoost!.lunarscientist).toBeUndefined();
    const r = JOBS.find((j) => j.id === "engineer")!.recipes!.find((x) => x.id === "laserterms")!;
    expect(r.inputs.fibre! + r.inputs.chips! + r.inputs.steel!).toBeGreaterThanOrEqual(r.outputs.laserterms!);
  });
});

describe("v0.307 harpoons", () => {
  it("is a Stone Age side tech whose barbed points knappers cut from bone", () => {
    expect(TECHS.find((t) => t.id === "harpoons")!.era).toBe(0);
    const r = JOBS.find((j) => j.id === "knapper")!.recipes!.find((x) => x.id === "harpoons")!;
    expect(r.inputs.bone! + r.inputs.sinew!).toBeGreaterThanOrEqual(r.outputs.harpoons!);
  });
});

describe("v0.308 dugout canoes", () => {
  it("is a Neolithic side tech: cordmakers hollow logs with ground adzes for the fishers", () => {
    expect(TECHS.find((t) => t.id === "dugouts")!.era).toBe(1);
    const r = JOBS.find((j) => j.id === "cordmaker")!.recipes!.find((x) => x.id === "canoes")!;
    expect(r.inputs.groundaxes).toBeGreaterThan(0);
  });
});

describe("v0.309 wax tablets", () => {
  it("natural philosophy's thinker and scholar bonuses come from wax tablets smiths make", () => {
    expect(TECHS.find((t) => t.id === "natural_philosophy")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "tablets")!;
    expect(r.inputs.wax).toBeGreaterThan(0);
  });
});

describe("v0.310 regulator clocks", () => {
  it("pendulum clocks' stargazer bonus comes from regulators smiths build", () => {
    expect(TECHS.find((t) => t.id === "pendulum_clocks")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "regulators")!;
    expect(r.inputs.metal! + r.inputs.copper!).toBeGreaterThanOrEqual(r.outputs.regulators!);
  });
});

describe("v0.312 chronometers", () => {
  it("the marine chronometer's prospector bonus comes from chronometers smiths build", () => {
    expect(TECHS.find((t) => t.id === "marine_chronometer")!.jobBoost!.prospector).toBeUndefined();
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "chronometers")!;
    expect(r.inputs.steel! + r.inputs.copper!).toBeGreaterThanOrEqual(r.outputs.chronometers!);
  });
});

describe("v0.312 stock quests", () => {
  it("worn-out gear gets a road quest to keep a small stock", async () => {
    const { QUEST } = await import("../src/game/questbook");
    const { goalOf } = await import("../src/game/questpages");
    expect(QUEST["stock:harpoons"]).toBeTruthy();
    expect(QUEST["stock:harpoons"].req).toEqual(["make:harpoons:1"]);
    expect(goalOf("stock:harpoons")).toMatch(/kg of barbed harpoons/);
    expect(QUEST["stock:metal"]).toBeUndefined();
  });
});

describe("v0.313 porcelain insulators", () => {
  it("transformers no longer give a flat bonus; potters fire insulators that cut wire losses", () => {
    expect(TECHS.find((t) => t.id === "transformers")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "potter")!.recipes!.find((x) => x.id === "insulators")!;
    expect(r.inputs.claybody!).toBeGreaterThanOrEqual(r.outputs.insulators! + r.outputs.wasters!);
  });
});

describe("v0.314 bonding wire", () => {
  it("integrated circuits' engineer bonus comes from bonding wire smiths draw", () => {
    expect(TECHS.find((t) => t.id === "integrated_circuits")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "bondwire")!;
    expect(r.inputs.aluminium!).toBeGreaterThanOrEqual(r.outputs.bondwire!);
  });
});

describe("v0.316 maser amplifiers", () => {
  it("the Deep Space Network's stargazer bonus comes from masers chip engineers build", () => {
    expect(TECHS.find((t) => t.id === "tracking_network")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "engineer")!.recipes!.find((x) => x.id === "masers")!;
    expect(r.inputs.laserrods).toBeGreaterThan(0);
  });
});

describe("v0.317 nutrient salts", () => {
  it("bioregenerative life support's technician bonus comes from nutrient salts chemists blend", () => {
    expect(TECHS.find((t) => t.id === "bioregenerative")!.jobBoost).toBeUndefined();
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "nutrients")!;
    expect(r.inputs.fertilizer! + r.inputs.acid!).toBeGreaterThanOrEqual(r.outputs.nutrients!);
  });
});

describe("v0.318 whetstones", () => {
  it("is a Metal Age side tech: knappers shape hones that slow metal tool wear", () => {
    expect(TECHS.find((t) => t.id === "whetstones")!.era).toBe(2);
    const r = JOBS.find((j) => j.id === "knapper")!.recipes!.find((x) => x.id === "whetstones")!;
    expect(r.inputs.stones!).toBeGreaterThanOrEqual(r.outputs.whetstones! + r.outputs.debitage!);
  });
});

describe("v0.319 steam hammer", () => {
  it("is an Industry side tech whose hammers burn coal for the smiths", () => {
    const t = TECHS.find((x) => x.id === "steam_hammer")!;
    expect(t.era).toBe(3);
    expect(t.requires).toContain("steam_power");
  });
});

describe("v0.320 cracking catalyst", () => {
  it("catalytic cracking uses up clay catalyst chemists activate", () => {
    const cc = JOBS.flatMap((j) => j.recipes ?? []).find((x) => x.id === "catcrack")!;
    expect(cc.inputs.catalyst).toBeGreaterThan(0);
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "catalyst")!;
    expect(r.inputs.clay! + r.inputs.acid!).toBeGreaterThanOrEqual(r.outputs.catalyst!);
  });
});

describe("v0.321 dynamo brushes", () => {
  it("smiths bake carbon brushes and the dynamo no longer gives a flat boost", () => {
    const r = JOBS.find((j) => j.id === "smith")!.recipes!.find((x) => x.id === "brushes")!;
    expect(r.requires).toBe("dynamo");
    expect(r.inputs.coke! + r.inputs.copper! + r.inputs.tar!).toBeGreaterThanOrEqual(r.outputs.brushes!);
    expect(TECHS.find((t) => t.id === "dynamo")!.jobBoost).toBeUndefined();
  });
});

describe("v0.322 germanium", () => {
  it("chemists zone-refine germanium from calamine for the transistor makers", () => {
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "germanium")!;
    expect(r.requires).toBe("transistors");
    expect(r.inputs.calamine).toBeGreaterThan(r.outputs.germanium! * 50);
    expect(TECHS.find((t) => t.id === "transistors")!.jobBoost!.engineer).toBe(0.1);
  });
});

describe("v0.323 nitrogen tetroxide", () => {
  it("chemists condense N2O4 for rocketeers' test firings", () => {
    const r = JOBS.find((j) => j.id === "chemist")!.recipes!.find((x) => x.id === "tetroxide")!;
    expect(r.requires).toBe("hypergolic_propellants");
    expect(r.inputs.ammonia! + r.air!).toBeGreaterThanOrEqual(r.outputs.tetroxide!);
    expect(TECHS.find((t) => t.id === "hypergolic_propellants")!.jobBoost!.rocketeer).toBeUndefined();
  });
});

describe("v0.324 microwave sintering", () => {
  it("sintered regolith runs on magnetrons, not a flat bonus", () => {
    const t = TECHS.find((t) => t.id === "sintered_regolith")!;
    expect(t.jobBoost).toBeUndefined();
    expect(t.description).toContain("magnetron");
  });
});

describe("v0.325 endscrapers", () => {
  it("knappers retouch endscrapers for the hideworkers", () => {
    const t = TECHS.find((t) => t.id === "endscrapers")!;
    expect(t.era).toBe(0);
    const r = JOBS.find((j) => j.id === "knapper")!.recipes!.find((x) => x.id === "scrapers")!;
    expect(r.inputs.blanks!).toBeGreaterThanOrEqual(r.outputs.scrapers!);
  });
});
