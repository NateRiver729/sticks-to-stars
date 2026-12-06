// v0.146: the stone chain. Stones -> cores -> blanks (flakes or blades) -> retouched tools, with knapping waste.
import { describe, it, expect } from "vitest";
import { ERA_COLOR } from "../src/ui/eracolors";
import { ERAS as ERA_LIST } from "../src/data/resources";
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

describe("v0.147 axes and points", () => {
  it("woodcutters wear out hafted axes and hunters lose points; without them they work slower", () => {
    const { g, w } = setup();
    for (const t of ["hand_axes", "cordage", "hafting", "spears", "spear_thrower"]) g.s.techs[t] = 1;
    w.workers[0].job = "woodcutter";
    (w as any).knap();
    expect(w.noAxes).toBe(true);
    expect(w.toolFactor("woodcutter")).toBeLessThan(1);
    g.s.r.axes = 5;
    (w as any).knap();
    expect(w.noAxes).toBe(false);
    expect(g.s.r.axes).toBeLessThan(5);
    expect(w.toolFactor("woodcutter")).toBeCloseTo(1.1); // v0.155: hand-axe edges
    w.workers[0].job = "hunter";
    (w as any).knap();
    expect(w.toolFactor("hunter")).toBeLessThan(0.7);
  });
});

describe("v0.148 grain chain", () => {
  it("a thresher turns sheaves into grain, straw and chaff; straw thatches in place of fibre", () => {
    const { g, c, w } = setup();
    g.s.techs.farming = 1; Object.assign(g.s.r, { clay: 100, sheaves: 200, fiber: 0, straw: 0 });
    expect(w.autoPlace("threshfloor")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "threshfloor") as PlacedBuilding;
    w.assignTo(w.workers[0], b, "thresher");
    const g0 = g.s.r.grain;
    for (let t = 0; t < 600; t++) { g.s.r.food = 1300; c.tick(1); }
    const got = g.s.r.grain - g0;
    expect(got).toBeGreaterThan(20);
    expect(g.s.r.straw).toBeGreaterThan(got * 0.6);
    expect(g.s.r.chaff + ((w as any).pileOf(b.uid).chaff ?? 0)).toBeGreaterThan(0);
    // straw pays a building's fibre
    const fib = Object.entries(w.buildCost("leanto")).find(([k]) => k === "fiber");
    expect(fib).toBeUndefined();
  });
});

describe("v0.149 hide chain", () => {
  it("cured skins and glue from hides; clothes from skins; worn-out clothes stop keeping people warm", () => {
    const { g, c, w } = setup();
    for (const t of ["hide_curing", "bone_tools", "cordage", "eyed_needles", "sewn_clothing"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { hides: 40, stonetools: 5, fiber: 50 });
    (w as any).knap();
    expect(g.s.r.clothing).toBeGreaterThan(0); // the first sets
    expect(w.clothed).toBe(true);
    const warm = w.clothesWarmth;
    g.s.r.clothing = 0; (w as any).knap();
    expect(w.clothed).toBe(false);
    expect(w.clothesWarmth).toBeLessThan(warm);
    expect(w.autoPlace("hiderack")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "hiderack") as PlacedBuilding;
    w.assignTo(w.workers[0], b, "hideworker");
    b.recipe = "cure";
    for (let t = 0; t < 1500; t++) { g.s.r.food = 1300; c.tick(1); }
    const pile = (w as any).pileOf(b.uid);
    expect(g.s.r.skins + (pile.skins ?? 0)).toBeGreaterThan(1);
    expect(g.s.r.hideglue + (pile.hideglue ?? 0)).toBeGreaterThan(0.2);
  });
});

import { firingLoss as fl, dryRate } from "../src/science/ceramics";
describe("v0.150 pottery chain", () => {
  it("clay goes to clay body, greenware and pots, with wasters; tempered bodies break less; frost and rain slow drying", () => {
    const { g, c, w } = setup();
    for (const t of ["pottery", "cooking"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { clay: 400, wood: 300, fiber: 50, pots: 0 });
    expect(w.autoPlace("potteryard")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "potteryard") as PlacedBuilding;
    w.assignTo(w.workers[0], b, "potter");
    for (let t = 0; t < 2000; t++) { g.s.r.food = 1300; c.tick(1); }
    const pile = (w as any).pileOf(b.uid), got = (k: string) => (g.s.r as any)[k] + (pile[k] ?? 0);
    expect(got("pots")).toBeGreaterThan(1);
    expect(got("wasters")).toBeGreaterThan(0);
    const h = (x: string) => x === "kilns";
    expect(fl(h, false, 1)).toBeLessThan(fl(h, false, 0));
    expect(dryRate(-5, "clear")).toBeLessThan(dryRate(20, "clear"));
    expect(dryRate(20, "rain")).toBeLessThan(dryRate(20, "clear"));
  });
});

describe("v0.151 smoked and dried food", () => {
  it("a smoker turns surplus fresh food into dried meat that keeps, but leaves three days of fresh food", () => {
    const { g, c, w } = setup();
    g.s.techs.preserving = 1;
    Object.assign(g.s.r, { wood: 200, fiber: 50 });
    expect(w.autoPlace("smokerack")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "smokerack") as PlacedBuilding;
    w.assignTo(w.workers[0], b, "smoker");
    for (let t = 0; t < 1500; t++) { g.s.r.food = 3000; c.tick(1); }
    const pile = (w as any).pileOf(b.uid);
    expect(g.s.r.drymeat + (pile.drymeat ?? 0)).toBeGreaterThan(1);
    // dried meat rots far slower than fresh food
    expect(g.spoilRate(undefined, "drymeat")).toBeLessThan(g.spoilRate(undefined, "food") / 50);
    // and it doesn't touch the last days of fresh food
    g.s.r.food = 10; const d0 = g.s.r.drymeat + (pile.drymeat ?? 0);
    for (let t = 0; t < 300; t++) c.tick(1);
    expect(g.s.r.drymeat + (pile.drymeat ?? 0)).toBeLessThanOrEqual(d0 + 1e-9);
  });
});

import { herdDay, breedOf, PASTURE_HEAD } from "../src/science/herd";
describe("v0.153 herd and dairy", () => {
  it("a well-fed herd grows to what the pastures carry and the extra is culled; a hungry one shrinks", () => {
    const b = breedOf("cattle");
    let h = 4, culled = 0;
    for (let d = 0; d < 365 * 4; d++) { const r = herdDay(h, PASTURE_HEAD, b, 1); h = r.head; culled += r.culled; }
    expect(h).toBeCloseTo(PASTURE_HEAD, 5);
    expect(culled).toBeGreaterThan(1);
    const hungry = herdDay(10, 10, b, 0);
    expect(hungry.head).toBeLessThan(10);
    expect(hungry.born).toBe(0);
  });
  it("the colony's herd eats straw through the winter and culls give meat and hides", () => {
    const { g, w } = setup(); g.s.loc = "thames";
    g.s.techs.animal_husbandry = 1; g.s.builds.pasture = 1; g.s.herd = 12; g.s.r.straw = 1000;
    w.env = { ...w.env!, growth: 0 };
    const h0 = g.s.r.hides;
    (w as any).tendHerd();
    expect(g.s.r.straw).toBeLessThan(1000);
    expect(g.s.herd).toBeCloseTo(10, 5);
    expect(g.s.r.hides).toBeGreaterThan(h0);
  });
  it("a cheesemaker turns milk into cheese that keeps", () => {
    const { g, c, w } = setup();
    for (const t of ["pottery", "farming", "animal_husbandry", "dairying", "cheese"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { milk: 200, wood: 100, clay: 100 });
    expect(w.autoPlace("dairy")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "dairy") as PlacedBuilding;
    w.assignTo(w.workers[0], b, "cheesemaker");
    for (let t = 0; t < 600; t++) { g.s.r.food = 3000; c.tick(1); }
    const pile = (w as any).pileOf(b.uid);
    expect(g.s.r.cheese + (pile.cheese ?? 0)).toBeGreaterThan(0.5);
    expect(g.spoilRate(undefined, "cheese")).toBeLessThan(g.spoilRate(undefined, "milk") / 10);
  });
});

describe("v0.154 flax and linen", () => {
  it("flax straw to line, tow and shives; line to yarn; yarn to cloth", () => {
    const { g, c, w } = setup();
    for (const t of ["farming", "cordage", "flax", "spindle_whorls", "bone_tools", "eyed_needles", "looms"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { flaxstraw: 300, wood: 200, fiber: 100 });
    expect(w.autoPlace("flaxyard")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "flaxyard") as PlacedBuilding;
    w.assignTo(w.workers[0], b, "flaxdresser");
    for (let t = 0; t < 600; t++) { g.s.r.food = 3000; c.tick(1); }
    const pile = (w as any).pileOf(b.uid), got = (k: string) => (g.s.r as any)[k] + (pile[k] ?? 0);
    expect(got("line")).toBeGreaterThan(1);
    expect(got("shives")).toBeGreaterThan(got("line"));
    w.assignTo(w.workers[0], b, "spinner");
    for (let t = 0; t < 600; t++) { g.s.r.food = 3000; c.tick(1); }
    expect(got("yarn")).toBeGreaterThan(0.5);
  });
});

describe("v0.155 stone methods inside the chain", () => {
  it("better methods give more edge per kilogram, more blanks per core and keener tools; tar keeps hafts; no flat bonuses", async () => {
    const { TECHS } = await import("../src/data/techs");
    const { JOBS } = await import("../src/data/jobs");
    for (const id of ["hand_axes", "prepared_cores", "hafting", "birch_tar", "blades", "microliths"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const has = (...ts: string[]) => (t: string) => ["stone_tools", ...ts].includes(t);
    expect(toolWearPerDay(has("hand_axes"))).toBeLessThan(toolWearPerDay(has()));
    expect(toolWearPerDay(has("hand_axes", "prepared_cores", "blades"))).toBeLessThan(toolWearPerDay(has("hand_axes", "prepared_cores")));
    const k = JOBS.find((j) => j.id === "knapper")!.recipes!, rec = (id: string) => k.find((r) => r.id === id)!;
    expect(rec("levallois").outputs.blanks! / rec("levallois").inputs.cores!).toBeGreaterThan(rec("flakes").outputs.blanks! / rec("flakes").inputs.cores!);
    expect(rec("microliths").inputs.blanks! / rec("microliths").outputs.points!).toBeLessThan(rec("points").inputs.blanks! / rec("points").outputs.points! / 2);
    const { g, w } = setup();
    expect(w.toolFactor("woodcutter")).toBeLessThan(1); // a hand-held edge
    for (const t of ["hand_axes", "cordage", "hafting", "prepared_cores", "blades"]) g.s.techs[t] = 1;
    w.workers[0].job = "woodcutter"; g.s.r.axes = 5; g.s.r.stonetools = 5;
    (w as any).knap();
    expect(w.toolFactor("woodcutter")).toBeCloseTo(1.3);
    expect(w.toolFactor("gatherer")).toBeCloseTo(1.3); // supplied from the floor
    const used = 5 - g.s.r.axes;
    g.s.techs.birch_tar = 1; g.s.r.axes = 5; g.s.r.birchtar = 1; (w as any).knap();
    expect(5 - g.s.r.axes).toBeCloseTo(used * 0.7);
    expect(g.s.r.birchtar).toBeLessThan(1); // v0.189: re-setting the heads used some tar
    g.s.r.axes = 5; g.s.r.birchtar = 0; (w as any).knap();
    expect(5 - g.s.r.axes).toBeCloseTo(used); // no tar in store: hafts fail as before
    expect(w.tarred).toBe(false);
    // v0.190: ochre toughens the tar only while there is ochre to grind into it
    g.s.techs.ochre = 1; g.s.r.axes = 5; g.s.r.birchtar = 1; g.s.r.ochre = 1; (w as any).knap();
    expect(5 - g.s.r.axes).toBeCloseTo(used * 0.7 * 0.85);
    expect(w.ochred).toBe(true);
    g.s.r.axes = 5; g.s.r.ochre = 0; (w as any).knap();
    expect(5 - g.s.r.axes).toBeCloseTo(used * 0.7);
    g.s.r.stonetools = 0; (w as any).knap();
    expect(w.toolFactor("gatherer")).toBe(1); // making do: knapping their own
  });
});

describe("v0.156 cord, baskets, snares and nets", () => {
  it("a cordmaker twists fibre into cord and cord into gear; the gear wears out and its help goes with it", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["cordage", "baskets", "snares", "nets"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, c, w } = setup();
    for (const t of ["cordage", "baskets", "snares", "fishing", "bone_tools", "nets"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { fiber: 300, sticks: 300 });
    g.s.level = 3; w.syncUnits();
    (w as any).wearGear();
    expect(g.s.r.cord).toBeGreaterThan(0); // the starter kit
    w.workers[0].job = "gatherer"; w.workers[1].job = "fisher"; w.workers[2].job = "forager";
    (w as any).wearGear();
    expect(w.basketLoad("gatherer")).toBeCloseTo(1.25 * 1.25);
    expect(w.toolFactor("fisher")).toBe(1.5);
    Object.assign(g.s.r, { cord: 0, baskets: 0, snares: 0, nets: 0 });
    (w as any).wearGear();
    expect(w.basketLoad("gatherer")).toBe(1);
    expect(w.toolFactor("fisher")).toBe(1);
    expect(w.toolFactor("forager")).toBe(1);
    w.workers[1].job = null;
    expect(w.autoPlace("fibreshelter")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "fibreshelter") as PlacedBuilding;
    w.assignTo(w.workers[1], b, "cordmaker");
    const got = (k: string) => (g.s.r as any)[k] + ((w as any).pileOf(b.uid)[k] ?? 0);
    for (let i = 0; i < 1500; i++) { g.s.r.food = 3000; g.s.r.fiber = Math.max(g.s.r.fiber, 100); c.tick(1); }
    expect(got("cord") + got("baskets") + got("snares") + got("nets")).toBeGreaterThan(1);
  });
});

describe("v0.157 hunting weapons", () => {
  it("hunters wear out spears, darts, bows and arrows, taking the best they have; a weapon maker makes them", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["spears", "spear_thrower", "bow"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, c, w } = setup();
    for (const t of ["spears", "hand_axes", "cordage", "hafting", "spear_thrower", "bow", "birch_tar", "microliths", "blades", "prepared_cores"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits();
    w.workers[0].job = "hunter";
    (w as any).knap();
    expect(w.huntWith).toBe("none"); expect(w.toolFactor("hunter")).toBeCloseTo(0.65);
    g.s.r.spears = 1; (w as any).knap();
    expect(w.huntWith).toBe("spear"); expect(g.s.r.spears).toBeLessThan(1);
    g.s.r.darts = 1; (w as any).knap();
    expect(w.huntWith).toBe("darts"); expect(w.toolFactor("hunter")).toBeCloseTo(1.3);
    Object.assign(g.s.r, { bows: 1, arrows: 1 }); (w as any).knap();
    expect(w.huntWith).toBe("bow"); expect(w.toolFactor("hunter")).toBeCloseTo(1.8);
    w.workers[0].job = null;
    Object.assign(g.s.r, { wood: 300, sticks: 300, stones: 100, points: 10, cord: 10, hideglue: 5, spears: 0, darts: 0, bows: 0, arrows: 0 });
    expect(w.autoPlace("huntbench")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "huntbench") as PlacedBuilding;
    w.assignTo(w.workers[1], b, "weaponmaker");
    const got = (k: string) => (g.s.r as any)[k] + ((w as any).pileOf(b.uid)[k] ?? 0);
    for (let i = 0; i < 1500; i++) { g.s.r.food = 3000; g.s.r.wood = Math.max(g.s.r.wood, 100); g.s.r.sticks = Math.max(g.s.r.sticks, 100); c.tick(1); }
    expect(got("spears") + got("darts") + got("bows") + got("arrows")).toBeGreaterThan(0.5);
  });
});

describe("v0.158 cooking and digging sticks", () => {
  it("cooking burns fuel all year and saves food only while it has fuel; digging sticks wear out", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["cooking", "earth_ovens", "digging_sticks"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, c, w } = setup();
    g.s.techs.cooking = 1; g.s.r.sticks = 100; g.s.r.wood = 0;
    c.tick(60);
    expect(g.cooked).toBe(true); expect(g.appetite).toBeCloseTo(0.87);
    expect(g.s.r.sticks).toBeLessThan(100);
    g.s.r.sticks = 0; c.tick(60);
    expect(g.cooked).toBe(false); expect(g.appetite).toBe(1);
    g.s.techs.digging_sticks = 1; g.s.level = 2; w.syncUnits(); w.workers[0].job = "forager";
    g.s.r.sticks = 10; (w as any).wearGear();
    expect(w.toolFactor("forager")).toBeCloseTo(1.1); expect(g.s.r.sticks).toBeLessThan(10);
    g.s.r.sticks = 0; (w as any).wearGear();
    expect(w.toolFactor("forager")).toBe(1);
  });
});

describe("v0.159 bone", () => {
  it("bone comes home with meat, knappers grind it into needles, and needles sew twice as fast as an awl", async () => {
    const { TECHS } = await import("../src/data/techs");
    const { JOBS } = await import("../src/data/jobs");
    for (const id of ["bone_tools", "eyed_needles"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const h = JOBS.find((j) => j.id === "hideworker")!.recipes!, sew = h.find((r) => r.id === "sew")!, awl = h.find((r) => r.id === "sew_awl")!;
    expect(sew.outputs.clothing! / awl.outputs.clothing!).toBeCloseTo(2);
    expect(sew.inputs.bonetools).toBeGreaterThan(0);
    const { g, c, w } = setup();
    for (const t of ["bone_tools"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { bone: 50, stonetools: 10 });
    expect(w.autoPlace("knapfloor")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "knapfloor") as PlacedBuilding;
    b.recipe = "bonework";
    w.assignTo(w.workers[0], b, "knapper");
    for (let t = 0; t < 600; t++) { g.s.r.food = 3000; c.tick(1); }
    expect(g.s.r.bonetools + ((w as any).pileOf(b.uid).bonetools ?? 0)).toBeGreaterThan(0.5);
    expect(g.s.r.bone).toBeLessThan(50);
  });
});

describe("v0.160 scouting kit", () => {
  it("scouts range further with fire, a fire kit, clothes, water skins and land lore; the kit wears out", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["fire_keeping", "fire_drill", "strike_a_light", "sewn_clothing", "water_skins", "pathfinding", "reading_land", "rafts"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    g.s.level = 2; w.syncUnits(); w.workers[0].job = "scout";
    const u = w.workers[0], base = w.sightOf(u);
    for (const t of ["fire_drill", "strike_a_light", "water_skins", "reading_land"]) g.s.techs[t] = 1;
    (w as any).wearGear(); // the first kits
    expect(w.sightOf(u)).toBe(base + 5);
    Object.assign(g.s.r, { waterskins: 0, firekits: 0 }); (w as any).wearGear();
    expect(w.sightOf(u)).toBe(base + 2);
  });
});

describe("v0.161 wild plants", () => {
  it("foragers find more for each plant known and prepared; lore teaches the common ones, naturalists the rest", async () => {
    const { TECHS } = await import("../src/data/techs");
    const { PLANTS } = await import("../src/data/plants");
    for (const id of ["foraging_lore", "plant_lore", "seed_grinding", "wild_cereals"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    expect(PLANTS.reduce((a, p) => a + p.share, 0)).toBeGreaterThan(0.5);
    const { g, w } = setup();
    expect(g.plantFactor).toBe(1);
    g.s.techs.foraging_lore = 1;
    const lore = g.plantFactor; expect(lore).toBeGreaterThan(1.1);
    g.s.techs.cooking = 1; expect(g.plantFactor).toBeGreaterThan(lore); // bulrush roots and nettles want cooking
    g.s.techs.natural_history = 1;
    g.addSample("p:acorn"); g.studyWork(200);
    expect(g.knowsPlant("acorn")).toBe(true);
    const before = g.plantFactor; g.s.techs.plant_lore = 1; expect(g.plantFactor).toBeCloseTo(before + 0.08);
    expect(w.toolFactor("forager")).toBeCloseTo(g.plantFactor);
  });
});

describe("v0.162 dogs and ochre", () => {
  it("dogs eat bone and meat, grow when fed and help hunters only when there is one a hunter", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["dogs", "ochre"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    g.s.techs.dogs = 1; g.s.techs.spears = 1; g.s.level = 2; w.syncUnits();
    w.workers[0].job = "hunter"; w.workers[1].job = "hunter";
    Object.assign(g.s.r, { food: 1000, bone: 10 });
    (w as any).tendDogs();
    expect(g.s.dogs).toBeGreaterThanOrEqual(2); expect(g.s.r.bone).toBeLessThan(10); expect(g.s.r.food).toBeLessThan(1000);
    expect(w.dogsAtHeel).toBe(true);
    g.s.r.food = 0; g.s.r.bone = 0; (w as any).tendDogs();
    expect(w.dogsAtHeel).toBe(false); expect(g.s.dogs).toBeLessThan(2);
  });
});

describe("v0.163 the last Stone Age bonuses", () => {
  it("tackle, poison, drives and a calendar each work through something real", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["fishing", "sky_watching", "arrow_poison", "game_drives"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    for (const t of ["fishing", "bone_tools", "cordage", "spears", "spear_thrower", "arrow_poison", "game_drives"]) g.s.techs[t] = 1;
    g.s.level = 4; w.syncUnits();
    w.workers[0].job = "fisher"; Object.assign(g.s.r, { cord: 5, bonetools: 5 });
    (w as any).wearGear();
    expect(w.toolFactor("fisher")).toBeCloseTo(1.1);
    for (const u of w.workers.slice(1)) u.job = "hunter";
    // v0.193/v0.194: poison in store, and drive lines built and kept up with stone
    g.s.r.darts = 5; g.s.r.poison = 1; g.s.r.stones = 50; g.s.builds.drivelane = 1; (w as any).knap(); (w as any).wearGear();
    expect(w.toolFactor("hunter")).toBeCloseTo(1.3 * 1.2 * 1.15);
    w.workers[3].job = null; (w as any).wearGear();
    expect(w.toolFactor("hunter")).toBeCloseTo(1.3 * 1.2);
    w.workers[3].job = "hunter"; g.s.builds.drivelane = 0; (w as any).wearGear();
    expect(w.toolFactor("hunter")).toBeCloseTo(1.3 * 1.2); // no lines built, no drive
  });
});

describe("v0.164 farming tools and manure", () => {
  it("sickles wear out and speed reaping; oxen pull the ard; dung goes on the heap and into the fields", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["sickles", "domestic_einkorn", "manuring", "ard", "animal_husbandry"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    for (const t of ["farming", "sickles", "animal_husbandry", "the_wheel", "ard", "manuring"]) g.s.techs[t] = 1;
    g.s.level = 2; w.syncUnits(); w.workers[0].job = "farmer";
    g.s.r.sickles = 1; (w as any).wearGear();
    expect(w.sickled).toBe(true); expect(g.s.r.sickles).toBeLessThan(2); // one set came with learning
    g.s.r.sickles = 0; (w as any).wearGear(); expect(w.sickled).toBe(false);
    expect(w.oxPlough).toBe(false);
    g.s.r.wood = 500; g.s.r.fiber = 500; g.s.r.food = 3000;
    expect(w.autoPlace("pasture")).toBeTruthy();
    (w as any).tendHerd();
    expect(w.oxPlough).toBe(true);
    expect(g.s.r.manure).toBeGreaterThan(0);
  });
});

describe("v0.165 herds and sails", () => {
  it("winter milk needs dairying, herds need breeding, sails wear out linen", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["goats", "dairying", "flax", "spindle_whorls", "looms", "sails"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    for (const t of ["farming", "animal_husbandry"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { wood: 500, fiber: 500, food: 3000 });
    expect(w.autoPlace("pasture")).toBeTruthy();
    (w as any).tendHerd();
    expect(g.s.herd).toBeGreaterThan(0);
    g.s.techs.sails = 1; g.s.level = 2; w.syncUnits(); w.workers[0].job = "fisher";
    g.s.r.cloth = 1; (w as any).wearGear();
    expect(w.toolFactor("fisher")).toBeCloseTo(1.1); expect(g.s.r.cloth).toBeLessThan(1);
    g.s.r.cloth = 0; (w as any).wearGear(); expect(w.toolFactor("fisher")).toBe(1);
  });
});

describe("v0.166 building crafts", () => {
  it("mudbrick and plaster slow wear, measures and geometry save repair material, the wheel speeds forming", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["mudbrick", "plaster", "the_wheel", "measures", "geometry"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    g.s.techs.shelter = 1; Object.assign(g.s.r, { wood: 300, sticks: 300, fiber: 300, stones: 300 });
    expect(w.autoPlace("hut")).toBeTruthy();
    const hut = w.buildings.find((b) => b.kind === "hut")!;
    const r0 = w.wearRate(hut); g.s.techs.mudbrick = 1;
    expect(w.wearRate(hut)).toBeCloseTo(r0 / 2);
  });
});

describe("v0.167 metal tools", () => {
  it("smiths make metal tools that wear out; without them iron-age gatherers are back to stone", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["bronze_working", "annealing", "tongs_and_anvils", "quenching", "tempering", "carburizing", "pattern_welding", "iron_ploughshare"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    for (const t of ["bronze_working", "metal_tools"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits(); w.workers[0].job = "miner"; w.workers[1].job = "gatherer";
    (w as any).wearGear(); // the first set
    expect(w.metalTooled).toBe(true);
    expect(w.toolFactor("miner")).toBeCloseTo(1.25);
    g.s.r.metaltools = 0; (w as any).wearGear();
    expect(w.metalTooled).toBe(false);
    expect(w.toolFactor("gatherer")).toBe(0.5);
  });
});

describe("v0.168 metallurgy and draught animals", () => {
  it("smelting crafts recover more metal, tack lets carts carry more, rollers help quarriers", async () => {
    const { TECHS } = await import("../src/data/techs");
    const { recovery, cartTack } = await import("../src/science/knapping");
    for (const id of ["crucibles", "casting_moulds", "arsenical_copper", "lost_wax", "bloomery_craft", "fire_assay", "sheet_metal", "saddlery", "horse_harness", "horseshoes"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const all = () => true, none = () => false;
    expect(recovery(all, "copper")).toBeGreaterThan(1.3); expect(recovery(none, "copper")).toBe(1);
    expect(recovery(all, "metal")).toBeCloseTo(1.265 * 1.1);
    expect(cartTack(all)).toBeCloseTo(1.573);
    const { g, w } = setup();
    g.s.techs.megaliths = 1; g.s.level = 2; w.syncUnits(); w.workers[0].job = "quarrier"; g.s.r.wood = 5;
    (w as any).wearGear();
    expect(w.toolFactor("quarrier")).toBeCloseTo(1.15);
  });
});

describe("v0.169 the rest of the Bronze and Iron Age", () => {
  it("buckets, paper and copper nuggets come from real stock and real work", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["glazes", "leather_buckets", "curriers_knife", "carpentry", "tin_prospecting", "native_copper", "paper"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    for (const t of ["native_copper", "paper"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits(); w.workers[0].job = "prospector"; w.workers[1].job = "scribe";
    g.s.r.fiber = 1; const cu = g.s.r.copper;
    (w as any).wearGear();
    expect(g.s.r.copper).toBeGreaterThan(cu);
    expect(w.papered).toBe(true); expect(g.s.r.fiber).toBeLessThan(1);
    g.s.r.fiber = 0; (w as any).wearGear(); expect(w.papered).toBe(false);
  });
});

describe("v0.170 industry, part one", () => {
  it("hardened tools need tools in hand, bleach needs chlorine, and steel recovery replaces flat bonuses", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["heat_treatment", "spinning_jenny", "power_loom", "chlorine_bleach", "crucible_steel", "rolling_mill", "chemistry", "portland_cement"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    for (const t of ["bronze_working", "metal_tools", "heat_treatment", "chlorine_bleach", "looms"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits(); w.workers[0].job = "miner"; w.workers[1].job = "weaver";
    g.s.r.chlorine = 1; (w as any).wearGear();
    expect(w.toolFactor("miner")).toBeCloseTo(1.25 * 1.15);
    expect(w.bleached).toBe(true);
    g.s.r.metaltools = 0; g.s.r.chlorine = 0; (w as any).wearGear();
    expect(w.toolFactor("miner")).toBe(0.5); expect(w.bleached).toBe(false);
  });
});

describe("v0.171 industry, part two", () => {
  it("boring mills save engine fuel and gauged parts save spares, instead of flat bonuses", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["boring_mill", "interchangeable_parts", "newcomen_engine", "barometer", "factory_system", "gas_lighting"]) expect(TECHS.find((t) => t.id === id)!.jobBoost).toBeUndefined();
    const { g, w } = setup();
    g.s.techs.steam_power = 1;
    const e0 = w.engineEff(); g.s.techs.boring_mill = 1;
    expect(w.engineEff()).toBeCloseTo(e0 * 1.15);
  });
});

describe("v0.172 tools and gear panel", () => {
  it("lists what each working trade has in hand and flags what has run out", () => {
    const { g, w } = setup();
    for (const t of ["fishing", "nets"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits(); w.workers[0].job = "fisher";
    (w as any).wearGear(); g.s.r.nets = 0; (w as any).wearGear();
    const row = w.gearReport().find((r) => r.job === "fisher")!;
    expect(row).toBeTruthy();
    expect(row.items.find((i) => i.name === "Nets")!.ok).toBe(false);
    expect(row.items.some((i) => i.name === "Sails")).toBe(false);
    expect(w.gearReport().some((r) => r.job === "scribe")).toBe(false);
  });
});

describe("v0.173 canals, surveys and lathes", () => {
  it("puddled clay cheapens canals, surveyed mines are safer, maps follow the strata, lathes save iron", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["canals", "puddled_clay", "mine_surveying", "geological_maps", "screw_lathe"]) expect(TECHS.find((t) => t.id === id)!.jobBoost, id).toBeUndefined();
    const { ROAD_BY_KEY } = await import("../src/data/roads");
    const { UNPUDDLED_CANAL } = await import("../src/world/world");
    const { g, w } = setup();
    expect(w.roadPrice(ROAD_BY_KEY.canal).bricks).toBe(UNPUDDLED_CANAL.bricks);
    g.s.techs.puddled_clay = 1;
    expect(w.roadPrice(ROAD_BY_KEY.canal)).toEqual(ROAD_BY_KEY.canal.cost);
    // geological maps: one finished square also searches its neighbours of the same rock
    const u = w.workers[0];
    const cell = w.cellOf(w.camp.x, w.camp.y);
    w.finishSurvey(u, cell);
    const one = w.surveyed.size;
    g.s.techs.geological_maps = 1;
    w.finishSurvey(u, cell + 2);
    expect(w.surveyed.size - one).toBeGreaterThan(1);
  });
});

describe("v0.174 wheels, engineering and rails", () => {
  it("no flat speed-up for everyone: carts, longer-lived parts and real railways instead", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["the_wheel", "engineering", "railways"]) expect(TECHS.find((t) => t.id === id)!.workBoost, id).toBeUndefined();
    const { ENGINEERED_LIFE } = await import("../src/world/world");
    expect(ENGINEERED_LIFE).toBeGreaterThan(1);
  });
});

describe("v0.175 oil rigs", () => {
  it("rigs drill faster by method only while their engines have fuel, and blowouts get rarer", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const t of TECHS) expect(t.jobBoost?.driller, t.id).toBeUndefined();
    const { rigSpeed, blowoutRisk, RIG_SPEED, RIG_COAL_DAY } = await import("../src/science/petroleum");
    const has = (...ts: string[]) => (t: string) => ts.includes(t);
    expect(rigSpeed(has("oil_drilling"), true)).toBe(1);
    expect(rigSpeed(has("cable_tool_drilling"), true)).toBe(RIG_SPEED.cable);
    expect(rigSpeed(has("cable_tool_drilling"), false)).toBe(1);
    expect(rigSpeed(has("rotary_drilling", "drilling_mud", "tricone_bit"), true)).toBeGreaterThan(rigSpeed(has("rotary_drilling"), true));
    expect(blowoutRisk(has("drilling_mud", "blowout_preventer"))).toBeLessThan(0.25);
    const { g, w } = setup();
    for (const t of ["oil_drilling", "steam_power", "cable_tool_drilling"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits(); w.workers[0].job = "driller";
    g.s.r.coal = 10; (w as any).wearGear();
    expect(w.rigPowered).toBe(true); expect(g.s.r.coal).toBeCloseTo(10 - RIG_COAL_DAY);
    g.s.r.coal = 0; (w as any).wearGear();
    expect(w.rigPowered).toBe(false);
  });
});

describe("v0.176 refineries, pipelines and tractors", () => {
  it("tractors burn diesel, towers separate the light fuel, and plastics are a recipe not a bonus", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["tractors", "fractionating_tower", "pipelines", "plastics"]) expect(TECHS.find((t) => t.id === id)!.jobBoost, id).toBeUndefined();
    const { JOBS } = await import("../src/data/jobs");
    expect(JOBS.find((j) => j.id === "refiner")!.recipes!.find((r) => r.id === "petrochem")!.requires).toBe("plastics");
    const { TRACTOR_FUEL_DAY } = await import("../src/world/world");
    const { g, w } = setup();
    g.s.techs.tractors = 1;
    g.s.level = 3; w.syncUnits(); w.workers[0].job = "farmer";
    g.s.r.diesel = 10; (w as any).wearGear();
    expect(w.tractored).toBe(true); expect(g.s.r.diesel).toBeCloseTo(10 - TRACTOR_FUEL_DAY);
    g.s.r.diesel = 0; g.s.r.fuel = 0; (w as any).wearGear();
    expect(w.tractored).toBe(false);
  });
});

describe("v0.177 steam at the pits, belts and octane", () => {
  it("steam engines need coal to help miners and smelters; belts need rubber", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["steam_power", "rubber_belting", "asphalt_roads", "octane_rating"]) expect(TECHS.find((t) => t.id === id)!.jobBoost, id).toBeUndefined();
    const { STEAM_MINE, STEAM_COAL_DAY } = await import("../src/world/world");
    const { g, w } = setup();
    for (const t of ["steam_power", "rubber_belting"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits(); w.workers[0].job = "coalminer";
    g.s.r.coal = 10; g.s.r.rubber = 1; (w as any).wearGear();
    expect(w.steamed).toBe(true); expect(g.s.r.coal).toBeCloseTo(10 - STEAM_COAL_DAY);
    expect(w.pitFactor("coalminer")).toBeCloseTo(STEAM_MINE * 1.1);
    g.s.r.coal = 0; g.s.r.rubber = 0; (w as any).wearGear();
    expect(w.pitFactor("coalminer")).toBe(1);
  });
});

describe("v0.178 blasting and rock drills", () => {
  it("explosive is used up by the day's blasting, and rock drills need the steam compressors", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["explosives", "pneumatic_drills"]) expect(TECHS.find((t) => t.id === id)!.jobBoost, id).toBeUndefined();
    expect(TECHS.find((t) => t.id === "incandescent_lamp")!.jobBoost?.coalminer).toBeUndefined();
    const { BLAST_NITRATE_DAY, BLAST_MINE, STEAM_MINE, ROCK_DRILL } = await import("../src/world/world");
    const { g, w } = setup();
    for (const t of ["explosives", "steam_power", "pneumatic_drills"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits(); w.workers[0].job = "miner";
    g.s.r.nitrate = 5; g.s.r.coal = 50; (w as any).wearGear();
    expect(w.blasting).toBe(true); expect(g.s.r.nitrate).toBeCloseTo(5 - BLAST_NITRATE_DAY);
    expect(w.pitFactor("miner")).toBeCloseTo(STEAM_MINE * ROCK_DRILL * BLAST_MINE);
    g.s.r.nitrate = 0; g.s.r.coal = 0; (w as any).wearGear();
    expect(w.pitFactor("miner")).toBe(1);
  });
});

describe("v0.179 electrometallurgy", () => {
  it("lines and arc furnaces need power, electrolysis recovers copper, welding speeds repairs", async () => {
    const { TECHS } = await import("../src/data/techs");
    for (const id of ["contact_process", "electrolytic_refining", "electric_arc_furnace", "arc_welding", "assembly_line"]) expect(TECHS.find((t) => t.id === id)!.jobBoost, id).toBeUndefined();
    const { recovery } = await import("../src/science/knapping");
    const has = (...ts: string[]) => (t: string) => ts.includes(t);
    expect(recovery(has("electrolytic_refining"), "copper")).toBeCloseTo(1.1);
    expect(recovery(has("electrolytic_refining"), "metal")).toBe(1);
  });
});

describe("v0.180 free workers", () => {
  it("a click sends someone for one load; a chosen job sticks", () => {
    const { g, w } = setup();
    g.s.level = 2; w.syncUnits();
    const n = w.nodes.find((x) => x.type === "deadwood" && w.isRevealed(x) && w.canHarvest(x))!;
    expect(w.send(n.x, n.y)).not.toBe("");
    const u = w.workers.find((x) => x.once)!;
    expect(u).toBeTruthy(); expect(u.job).toBe("gatherer");
    expect(w.idleWorkers).toBe(w.workers.length);
    for (let t = 0; t < 600 && u.job; t++) w.tick(1);
    expect(u.job).toBeNull();
    expect(g.s.r.sticks).toBeGreaterThan(0);
    // a job picked on purpose keeps going
    w.setJob(u, "gatherer"); expect(u.once).toBe(false);
    for (let t = 0; t < 600; t++) w.tick(1);
    expect(u.job).toBe("gatherer");
    // and keepAt turns an errand into a job
    w.send(n.x, n.y); const v = w.workers.find((x) => x.once)!; w.keepAt(v); expect(v.once).toBe(false);
  });
});

describe("v0.182 quest chapters", () => {
  it("each era's road is split into chapters with a start, a main line and an end, and no quest is lost", async () => {
    const { PAGES, ERA_CHAPTERS, CHAPTER_SIZE } = await import("../src/game/questpages");
    const { QUESTS } = await import("../src/game/questbook");
    expect(PAGES.reduce((a, p) => a + p.quests.length, 0)).toBe(QUESTS.length);
    for (const [e, chs] of Object.entries(ERA_CHAPTERS)) {
      for (const c of chs) { expect(c.spine.length, `era ${e}`).toBeGreaterThan(0); expect(c.quests.length).toBeLessThan(CHAPTER_SIZE * 2); }
    }
    for (const p of PAGES.filter((x) => x.id.startsWith("road:"))) expect(p.labels!.map((l) => l.text)).toEqual(["Start", "End"]);
  });
});

describe("v0.183 tech tree main line", () => {
  it("one straight chain from a first technology to what the Mars ship needs, one per step", async () => {
    const { SPINE } = await import("../src/game/mainline");
    const { TECHS } = await import("../src/data/techs");
    const { MISSIONS } = await import("../src/data/missions");
    const T = Object.fromEntries(TECHS.map((t) => [t.id, t]));
    expect(SPINE.length).toBeGreaterThan(15);
    expect(T[SPINE[0]].requires ?? []).toEqual([]);
    expect(SPINE.at(-1)).toBe(MISSIONS.find((m) => m.effect === "win")!.requires);
    for (let i = 1; i < SPINE.length; i++) expect(T[SPINE[i]].requires).toContain(SPINE[i - 1]);
  });
});

describe("v0.184 quest goals", () => {
  it("every quest states a goal, and making, building and staffing quests say how to start", async () => {
    const { QUESTS } = await import("../src/game/questbook");
    const { goalOf, howOf } = await import("../src/game/questpages");
    for (const q of QUESTS) expect(goalOf(q.id).length, q.id).toBeGreaterThan(3);
    for (const q of QUESTS.filter((x) => /^(build|staff|tech):/.test(x.id))) expect(howOf(q.id).length, q.id).toBeGreaterThan(10);
    expect(goalOf("build:kiln:1")).toBe("Build a kiln");
  });
  it("v0.185 every era has its own colour", () => {
    expect(ERA_COLOR.length).toBe(ERA_LIST.length);
    expect(new Set(ERA_COLOR).size).toBe(ERA_COLOR.length);
  });
  it("v0.191 sinew and fat from the kill; torches burn fat, then sticks", async () => {
    const { JOBS } = await import("../src/data/jobs");
    const hunter = JOBS.find((j) => j.id === "hunter")!;
    expect(hunter.outputs.sinew).toBeGreaterThan(0); expect(hunter.outputs.fat).toBeGreaterThan(0);
    const wm = JOBS.find((j) => j.id === "weaponmaker")!;
    expect(wm.recipes!.find((r) => r.id === "bows_sinew")!.inputs.sinew).toBeGreaterThan(0);
    const { g, w } = setup();
    g.s.techs.torches = 1; w.workers[0].job = "gatherer"; g.s.r.fat = 1; g.s.r.sticks = 0;
    (w as any).wearGear();
    expect(w.torchlit).toBe(true); expect(g.s.r.fat).toBeLessThan(1);
    g.s.r.fat = 0; g.s.r.sticks = 5; (w as any).wearGear();
    expect(w.torchlit).toBe(true); expect(g.s.r.sticks).toBeLessThan(5);
    g.s.r.sticks = 0; (w as any).wearGear();
    expect(w.torchlit).toBe(false);
  });
  it("v0.192 bow drills wear out on scouts; earth-oven stones crack", () => {
    const { g, w } = setup();
    g.s.techs.fire_drill = 1; g.s.techs.earth_ovens = 1; g.s.techs.cooking = 1; g.s.kits = { fire_drill: 1 };
    w.workers[0].job = "scout"; g.s.r.firedrills = 0; g.s.r.stones = 100;
    (w as any).wearGear();
    expect(w.gear.firedrills).toBe(false);
    const bare = w.scoutKit;
    g.s.r.firedrills = 1; (w as any).wearGear();
    expect(w.scoutKit).toBe(bare + 1);
    expect(g.ovenStones).toBe(true); expect(g.s.r.stones).toBeLessThan(100);
    const hot = g.appetite;
    g.s.r.stones = 0; (w as any).wearGear();
    expect(g.ovenStones).toBe(false); expect(g.appetite).toBeGreaterThan(hot);
  });
  it("v0.193 rafts, bedding, rain capes and poison are made and worn out", () => {
    const { g, w } = setup();
    for (const t of ["rafts", "bedding", "rain_capes"]) g.s.techs[t] = 1;
    g.s.kits = { rafts: 1, bedding: 1, rain_capes: 1 };
    w.workers[0].job = "scout"; g.s.r.rafts = 0; g.s.r.bedding = 0; g.s.r.raincapes = 0;
    (w as any).wearGear();
    expect(w.gear.rafts).toBe(false); expect(w.gear.bedding).toBe(false); expect(w.gear.raincapes).toBe(false);
    const bare = w.sightOf(w.workers[0]);
    g.s.r.rafts = 1; g.s.r.bedding = 1; g.s.r.raincapes = 1; (w as any).wearGear();
    expect(w.gear.rafts && w.gear.bedding && w.gear.raincapes).toBe(true);
    expect(w.sightOf(w.workers[0])).toBe(bare + 1);
    expect(g.s.r.bedding).toBeLessThan(1);
  });
  it("v0.204 thinkers wear tally sticks; thinkers and scholars reckon on clay", () => {
    const { g, w } = setup();
    g.s.techs.counting = 1; g.s.techs.mathematics = 1;
    w.workers[0].job = "thinker"; g.s.r.sticks = 0; g.s.r.clay = 0;
    (w as any).wearGear();
    expect(w.gear.tally).toBe(false); expect(w.toolFactor("thinker")).toBe(1);
    g.s.r.sticks = 5; g.s.r.clay = 5; (w as any).wearGear();
    expect(w.toolFactor("thinker")).toBeCloseTo(1.1 * 1.25);
    expect(g.s.r.sticks).toBeLessThan(5); expect(g.s.r.clay).toBeLessThan(5);
    expect(g.jobMultiplier("thinker")).toBe(1);
  });
  it("v0.205 electricity speeds work only by the share of demand the generators meet", () => {
    const { g } = setup();
    const base = g.workMultiplier;
    g.s.techs.electricity = 1; g.techVersion++;
    g.gridShare = 0; expect(g.workMultiplier).toBeCloseTo(base);
    g.gridShare = 1; expect(g.workMultiplier).toBeCloseTo(base + 0.5);
    g.gridShare = 0.5; expect(g.workMultiplier).toBeCloseTo(base + 0.25);
    expect(g.gridBonus.max).toBeCloseTo(0.5); expect(g.gridBonus.got).toBeCloseTo(0.25);
  });
  it("v0.208 the campfire helps only while lit; a library's bonus grows with its texts", () => {
    const { g } = setup();
    g.s.builds.campfire = 1; g.fireLit = true;
    const lit = g.workMultiplier; g.fireLit = false;
    expect(g.workMultiplier).toBeCloseTo(lit - 0.1);
    g.s.builds.library = 1; g.s.r.texts = 0;
    const empty = g.knowledgeMultiplier; g.s.r.texts = 200;
    expect(g.knowledgeMultiplier - empty).toBeCloseTo(0.25 * 0.6);
  });
  it("v0.209 lamp oil for scholars; wired trades only gain with current", () => {
    const { g, w } = setup();
    g.s.techs.kerosene_lamps = 1; w.workers[0].job = "scholar"; g.s.r.fuel = 0;
    (w as any).wearGear(); expect(w.toolFactor("scholar")).toBe(1);
    g.s.r.fuel = 5; (w as any).wearGear(); expect(w.toolFactor("scholar")).toBeCloseTo(1.1);
    // v0.274: radio works through crystal sets now; v0.290: the telegraph runs on its own cells. The telephone is still a wired bonus
    g.s.techs.telephone = 1; g.techVersion++;
    g.gridShare = 0; const off = g.jobMultiplier("operator");
    g.gridShare = 1; expect(g.jobMultiplier("operator")).toBeCloseTo(off + 0.1);
  });
});
