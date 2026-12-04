// v0.12: farming. Real crops and seasons, soil from the rock below, livestock, and what people eat.
import { describe, it, expect } from "vitest";
import { Game, freshState, FOOD_UNITS, FOOD_PER_PERSON, VITC_DAYS } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { CROP, CROPS, EDIBLE, FIELD_HA, SOIL } from "../src/data/crops";
import { canSow, expectedYield, growField, harvest, newField, nutrientFactor, phFactor, pickCrop, seasonGDD } from "../src/world/farming";
import { DAY } from "../src/core/calendar";
import { LOCATION } from "../src/data/locations";
import { ROCKS } from "../src/science/rocks";

function setup(seed = 4) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  return { g, c, w: c.earth };
}

describe("v0.12 crops and soil", () => {
  it("uses real numbers: food energy, protein and seed rates", () => {
    for (const c of CROPS) {
      if (!c.store && c.res !== "cane" && c.res !== "flaxstraw") { // v0.154: flax feeds nobody
        expect(c.kcalPerKg).toBeGreaterThan(3000);
        expect(c.kcalPerKg).toBeLessThan(3800);
      }
      // seed is a small share of the harvest (Old World grain gave 4–10 times the seed; maize and millet far more)
      expect(c.yield * 1000 / c.seed).toBeGreaterThan(4);
      if (c.native?.includes("aegean") && c.res !== "flaxstraw") expect(c.yield * 1000 / c.seed).toBeLessThan(12);
      expect(c.ph[0]).toBeLessThan(c.ph[1]);
    }
    // peas have about twice the protein of grain
    expect(CROP.pea.proteinPct / CROP.emmer.proteinPct).toBeGreaterThan(1.5);
    // a person eats about 2,000 kcal a day
    expect(FOOD_PER_PERSON * DAY * EDIBLE.food!.kcal).toBeGreaterThan(1900);
    expect(FOOD_PER_PERSON * DAY * EDIBLE.food!.kcal).toBeLessThan(2100);
    // a kilo of grain feeds one person for about a day and a half
    expect(FOOD_UNITS.grain / (FOOD_PER_PERSON * DAY)).toBeCloseTo(1.7, 1);
  });

  it("gives every rock a soil, acid over granite and alkaline over limestone", () => {
    for (const r of ROCKS) expect(SOIL[r.id], r.id).toBeTruthy();
    expect(SOIL.granite.ph).toBeLessThan(6);
    expect(SOIL.limestone.ph).toBeGreaterThan(7.5);
    // rye grows on sour soil, wheat struggles there
    expect(phFactor(CROP.rye, SOIL.granite.ph)).toBe(1);
    expect(phFactor(CROP.emmer, SOIL.granite.ph)).toBeLessThan(1);
    // barley copes with chalky ground
    expect(phFactor(CROP.barley, SOIL.limestone.ph)).toBe(1);
  });

  it("follows the law of the minimum: the scarcest nutrient sets the harvest", () => {
    const rich = { n: 200, p: 50, k: 200 };
    expect(nutrientFactor(CROP.emmer, rich).f).toBeCloseTo(1, 2);
    const noN = nutrientFactor(CROP.emmer, { ...rich, n: 5 });
    expect(noN.short).toBe("N");
    expect(noN.f).toBeLessThan(0.45);
    // peas make their own nitrogen
    expect(nutrientFactor(CROP.pea, { ...rich, n: 0 }).f).toBeCloseTo(1, 2);
    expect(nutrientFactor(CROP.emmer, { ...rich, p: 2 }).short).toBe("P");
  });

  it("grain takes nitrogen out and peas put it back", () => {
    const f = newField("alluvium");
    f.stage = "ripe"; f.crop = "emmer";
    const n0 = f.n;
    const { res, kg } = harvest(f);
    expect(res).toBe("grain");
    expect(kg).toBeGreaterThan(FIELD_HA * 1000 * 0.8);
    expect(f.n).toBeLessThan(n0);
    expect(f.stage).toBe("fallow");
    const n1 = f.n;
    f.stage = "ripe"; f.crop = "pea";
    harvest(f);
    expect(f.n).toBeGreaterThan(n1);
    // and the auto picker puts peas in after a grain crop
    f.last = "emmer"; f.n = 30;
    const loc = LOCATION.aegean;
    expect(pickCrop(f, loc, 100, 16, () => true)?.id).toBe("pea");
  });
});

describe("v0.12 seasons", () => {
  it("sows in spring, not in winter, and knows a short northern summer", () => {
    const aegean = LOCATION.aegean, taiga = LOCATION.taiga;
    expect(canSow(aegean, 100, 15, CROP.barley)).toBe(true); // April in Athens
    expect(canSow(aegean, 300, 18, CROP.barley)).toBe(true); // and in autumn: Greek barley is winter-sown
    expect(canSow(taiga, 15, -38, CROP.rye)).toBe(false); // a Siberian January
    // Yakutsk: a short, hot summer gives barley enough warmth but not much more
    expect(seasonGDD(taiga, 150, CROP.barley)).toBeGreaterThan(CROP.barley.gdd);
    expect(seasonGDD(taiga, 250, CROP.barley)).toBeLessThan(CROP.barley.gdd);
  });

  it("grows by degree-days, gets weedy, and frost kills it", () => {
    const f = newField("shale");
    f.stage = "growing"; f.crop = "barley"; f.seed = 1;
    let days = 0;
    while (f.stage === "growing" && days < 400) { growField(f, DAY, 15, 12, 1); days++; }
    expect(f.stage).toBe("ripe");
    expect(days).toBeGreaterThanOrEqual(Math.floor(CROP.barley.gdd / 15) - 1);
    expect(days).toBeLessThanOrEqual(Math.ceil(CROP.barley.gdd / 15) + 1);
    expect(f.weeds).toBeGreaterThan(0.5); // nobody weeded it
    const weedy = expectedYield(f);
    f.weeds = 0;
    expect(expectedYield(f)).toBeGreaterThan(weedy);
    // left standing, ripe grain sheds
    const now = expectedYield(f);
    growField(f, 30 * DAY, 15, 12, 1);
    expect(expectedYield(f)).toBeLessThan(now);
    const g = newField("shale");
    g.stage = "growing"; g.crop = "pea";
    expect(growField(g, 60, 2, -8, 0.2)).toBe("frost");
    expect(g.stage).toBe("fallow");
  });
});

describe("v0.12 farms in the world", () => {
  it("farmers till and sow a field in spring, taking seed from the store", () => {
    const { g, c, w } = setup();
    g.s.techs.farming = 1; g.s.techs.animal_husbandry = 1;
    Object.assign(g.s.r, { wood: 100, stones: 100, food: 1300, grain: 600 });
    expect(w.autoPlace("farm")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "farm")!;
    for (let i = 0; i < 3; i++) g.gainXP(1000);
    g.s.builds.house = 5; // beds for everyone, so crowding doesn't slow them
    while (w.workers.length < 4) c.tick(1);
    for (let i = 0; i < 3; i++) w.assign("farmer", 1);
    expect(w.fieldOf(b).ph).toBeCloseTo(SOIL[w.rockAt(b.x + 1, b.y + 1).id].ph);
    for (let t = 0; t < 6 * DAY && w.fieldOf(b).stage === "fallow"; t++) { g.s.r.food = 1300; c.tick(1); }
    const f = w.fieldOf(b);
    expect(f.stage).toBe("growing");
    expect(CROP[f.crop!].res).toBe("grain");
    expect(f.seed).toBe(1);
    expect(g.s.r.grain).toBeLessThan(600);
  });

  it("a herder brings in milk, and pasture dung feeds a field nearby", () => {
    const { g, c, w } = setup();
    g.s.techs.farming = 1; g.s.techs.animal_husbandry = 1;
    Object.assign(g.s.r, { wood: 200, stones: 100, fiber: 100, food: 1300 });
    expect(w.autoPlace("pasture")).toBeTruthy();
    expect(w.autoPlace("farm")).toBeTruthy();
    const farm = w.buildings.find((x) => x.kind === "farm")!, pasture = w.buildings.find((x) => x.kind === "pasture")!;
    const near = Math.hypot(farm.x - pasture.x, farm.y - pasture.y) <= 12;
    const n0 = w.fieldOf(farm).n;
    w.assign("herder", 1);
    let milk = 0;
    for (let t = 0; t < DAY; t++) { g.s.r.food = 1300; c.tick(1); milk += w.rates.milk ?? 0; }
    expect(g.s.r.milk + w.pileAt(pasture.uid)).toBeGreaterThan(0);
    if (near) expect(w.fieldOf(farm).n).toBeGreaterThan(n0);
  });
});

describe("v0.12 eating", () => {
  it("eats what spoils first, then peas and grain, and counts all of it as food", () => {
    const g = new Game(freshState(), rng(1));
    Object.assign(g.s.r, { food: 50, milk: 0.5, grain: 10, pulses: 4 });
    expect(g.foodDays).toBeCloseTo((50 + 0.5 * FOOD_UNITS.milk + 10 * FOOD_UNITS.grain + 4 * FOOD_UNITS.pulses) / (FOOD_PER_PERSON * DAY));
    g.eat(50, 1);
    expect(g.s.r.milk).toBe(0);
    expect(g.s.r.food).toBeCloseTo(50 - (50 - 0.5 * FOOD_UNITS.milk));
    expect(g.s.r.grain).toBe(10);
    g.eat(100, 1);
    expect(g.s.r.grain).toBeLessThan(10);
    expect(g.s.r.pulses).toBeLessThan(4);
    expect(g.hasFood).toBe(true);
  });

  it("grain alone for months brings scurvy; berries or milk cure it", () => {
    const { g, c, w } = setup();
    Object.assign(g.s.r, { food: 0, grain: 5000, sticks: 500, wood: 500 });
    for (let d = 0; d < VITC_DAYS + 2; d++) g.eat(FOOD_PER_PERSON * DAY, DAY);
    expect(g.s.vitC).toBe(0);
    expect(g.scurvy).toBe(true);
    const hp = w.workers[0].hp;
    for (let t = 0; t < 600; t++) c.tick(1);
    expect(w.workers[0].ailing).toBe("scurvy");
    expect(w.workers[0].hp).toBeLessThan(hp + 1);
    g.s.r.milk = 500;
    g.eat(FOOD_PER_PERSON * DAY, DAY);
    expect(g.scurvy).toBe(false);
  });

  it("milk sours in a day, grain keeps for years, and a granary keeps it longer", () => {
    const g = new Game(freshState(), rng(1));
    const k20 = { kelvin: 293.15 };
    const half = (res: "milk" | "grain") => Math.LN2 / g.spoilRate(k20, res) / DAY;
    expect(half("milk")).toBeLessThan(1);
    expect(half("grain")).toBeGreaterThan(365);
    const before = half("grain");
    g.s.builds.granary = 1;
    expect(half("grain")).toBeCloseTo(before * 3);
  });
});

describe("v0.12 saves", () => {
  it("keep fields, diet and vitamin C", () => {
    const { g, c, w } = setup();
    g.s.techs.farming = 1;
    Object.assign(g.s.r, { wood: 100, stones: 100 });
    w.autoPlace("farm");
    const b = w.buildings.find((x) => x.kind === "farm")!;
    const f = w.fieldOf(b);
    f.stage = "growing"; f.crop = "rye"; f.gdd = 321; f.n = 12.5;
    g.s.vitC = 33;
    const g2 = new Game(JSON.parse(JSON.stringify(g.s)));
    const c2 = new Colony(g2, 4, JSON.parse(JSON.stringify(c.serialize())));
    const b2 = c2.earth.buildings.find((x) => x.kind === "farm")!;
    expect(b2.field).toMatchObject({ stage: "growing", crop: "rye", gdd: 321, n: 12.5 });
    expect(g2.s.vitC).toBe(33);
  });
});
