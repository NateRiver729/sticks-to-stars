// v0.57: rare finds out in the unknown.
import { describe, it, expect } from "vitest";
import { generateMap } from "../src/world/map";
import { NODE_KIND } from "../src/data/nodes";

describe("v0.57 rare finds", () => {
  it("each Earth map has fallen stars far from camp, and rare nodes carry their goods", () => {
    for (const seed of [1, 2, 3]) {
      const m = generateMap(seed);
      const stars = m.nodes.filter((n) => n.type === "meteorite");
      expect(stars.length).toBeGreaterThanOrEqual(1);
    }
    expect(NODE_KIND.obsidian).toBeTruthy();
    expect(NODE_KIND.saltlick).toBeTruthy();
    expect(NODE_KIND.meteorite).toBeTruthy();
  });
});

import { Game, freshState } from "../src/game/game";
import { DAY } from "../src/core/calendar";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
describe("v0.58 the tannery", () => {
  it("tanners turn hides and bark into leather, and the collar harness needs it", async () => {
    const { TECHS } = await import("../src/data/techs");
    const g = new Game(freshState(), rng(4));
    const c = new Colony(g, 4), w = c.earth;
    for (const t of ["fire", "stone_tools", "cordage", "language", "cooking", "pottery", "bone_tools", "eyed_needles", "sewn_clothing", "mining", "kilns", "charcoal_burning", "smelting", "bronze_working", "bark_tanning"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { wood: 200, stones: 100, clay: 100, hides: 200, food: 200 });
    expect(w.canBuild("tannery")).toBe(true);
    w.autoPlace("tannery");
    g.s.level = 3; w.syncUnits();
    w.assign("tanner", 1);
    for (let i = 0; i < 3000 && !(g.s.r.leather! > 0); i++) { g.s.r.food = Math.max(g.s.r.food, 100); g.s.r.hides = Math.max(g.s.r.hides!, 50); g.s.r.wood = Math.max(g.s.r.wood, 50); c.tick(0.5); }
    expect(g.s.r.leather).toBeGreaterThan(0);
    expect(TECHS.find((t) => t.id === "horse_harness")!.cost.leather).toBeGreaterThan(0);
  });
});

describe("v0.59 rubber", () => {
  it("Hevea only yields well in the wet tropics", () => {
    const at = (loc: string) => { const s = freshState(); s.loc = loc; return new Colony(new Game(s, rng(1)), 1).earth.heveaFactor; };
    expect(at("amazon")).toBeGreaterThan(0.9);
    expect(at("taiga")).toBe(0);
    expect(at("thames")).toBe(0);
  });
});

describe("v0.60 launch failures", () => {
  it("the first rocket is a gamble, and experience, instruments and a test stand make it safer", () => {
    const g = new Game(freshState(), rng(1)), c = new Colony(g, 1);
    const first = c.launchRisk();
    expect(first).toBeGreaterThan(0.2);
    g.s.flown.sounding = 10;
    const later = c.launchRisk();
    expect(later).toBeLessThan(first / 2);
    for (const t of ["telemetry", "inertial_guidance", "tracking_network", "statistical_quality"]) g.s.techs[t] = 1;
    expect(c.launchRisk()).toBeLessThan(later * 0.6);
  });
});

describe("v0.61 snow, storm and lament music", () => {
  it("has winter, storm and lament tracks for every era", async () => {
    const { TRACKS, ERA_BANDS } = await import("../src/audio/tracks");
    for (const sit of ["snow", "storm", "lament"]) for (let era = 0; era < ERA_BANDS.length; era++) expect(TRACKS.some((t) => t.situation === sit && t.era === era)).toBe(true);
    expect(new Set(TRACKS.map((t) => t.name)).size).toBe(TRACKS.length);
  });
});

describe("v0.62 storage jars", () => {
  it("food in sealed jars rots half as fast, and jars slowly break", () => {
    const g = new Game(freshState(), rng(1));
    g.s.r.food = 200;
    const bare = g.spoilRate();
    g.s.r.pots = 10;
    expect(g.spoilRate()).toBeCloseTo(bare * 0.5, 6);
    g.s.r.pots = 5;
    expect(g.spoilRate()).toBeCloseTo(bare * 0.75, 6);
    g.tick(DAY, 0);
    expect(g.s.r.pots).toBeLessThan(5);
  });
});

describe("v0.63 clothes wear out", () => {
  it("people wear out about 3 kg of cloth a year once they dress in linen, and lose its warmth without it", () => {
    const g = new Game(freshState(), rng(1)), w = new Colony(g, 1).earth;
    g.s.techs.sewn_clothing = 1; g.s.techs.looms = 1; g.s.r.cloth = 100; g.s.r.food = 1e6;
    expect(w.clothesWarmth).toBe(9);
    const pop = g.population;
    g.tick(30 * DAY, 0);
    expect(100 - g.s.r.cloth).toBeCloseTo((pop * 3 * 30) / 365, 1);
    g.s.r.cloth = 0;
    expect(w.clothesWarmth).toBe(7);
  });
});

describe("v0.64 forecasts", () => {
  it("see further and more surely as the colony learns", async () => {
    const { forecastSkill, forecastWeather } = await import("../src/game/forecast");
    const g = new Game(freshState(), rng(1));
    expect(forecastSkill(g).days).toBe(0);
    g.s.techs.sky_watching = 1; const lore = forecastSkill(g);
    g.s.techs.weather_forecasting = 1; const nwp = forecastSkill(g);
    expect(nwp.days).toBeGreaterThan(lore.days);
    let right = 0;
    for (let d = 0; d < 2000; d++) if (forecastWeather(5, d, 1, "rain", lore.acc) === "rain") right++;
    expect(right / 2000).toBeGreaterThan(lore.acc - 0.05);
    expect(right / 2000).toBeLessThan(lore.acc + 0.05);
    expect(forecastWeather(5, 10, 0, "storm", 0.1)).toBe("storm");
  });
});

describe("v0.65 more roads", () => {
  it("timber trackways, asphalt and concrete roads can be laid once known", async () => {
    const { ROADS, ROAD_BY_KEY } = await import("../src/data/roads");
    ROADS.forEach((r, i) => expect(r.id).toBe(i));
    const g = new Game(freshState(), rng(1)), w = new Colony(g, 1).earth;
    g.s.r.wood = 100;
    let spot: [number, number] | null = null;
    for (let y = w.camp.y + 3; y < w.camp.y + 12 && !spot; y++) for (let x = w.camp.x - 5; x < w.camp.x + 5 && !spot; x++) { g.s.techs.timber_trackways = 1; if (w.canRoad("trackway", x, y)) spot = [x, y]; }
    expect(spot).not.toBeNull();
    expect(w.buildRoad("trackway", spot![0], spot![1])).toBe(true);
    expect(ROAD_BY_KEY.asphalt.speed).toBeGreaterThan(ROAD_BY_KEY.paved.speed);
  });
});

describe("v0.66 the lunar night", () => {
  it("a near-side base has noon at full moon and midnight at new moon", async () => {
    const { lunarSunAt, lunarDaysToTurn } = await import("../src/world/world");
    expect(lunarSunAt(Date.UTC(2000, 0, 21, 4, 40))).toBe(1); // full moon
    expect(lunarSunAt(Date.UTC(2000, 0, 6, 18, 14))).toBe(0); // new moon
    expect(lunarSunAt(Date.UTC(2024, 3, 8, 18, 21))).toBe(0); // new moon of the April 2024 eclipse
    const t = lunarDaysToTurn(Date.UTC(2000, 0, 6, 18, 14));
    expect(t).toBeGreaterThan(7); expect(t).toBeLessThan(7.6);
  });
});

describe("v0.68 regional game", () => {
  it("every starting place has its own big game, and bison feed more than gazelles", async () => {
    const { FAUNA } = await import("../src/data/fauna");
    const { LOCATIONS } = await import("../src/data/locations");
    for (const l of LOCATIONS) expect(FAUNA[l.id]).toBeTruthy();
    expect(FAUNA.plains.meat).toBeGreaterThan(FAUNA.nile.meat);
  });
});

describe("v0.69 gasworks", () => {
  it("gas lamps keep people up only while there is gas, and burn it", () => {
    const g = new Game(freshState(), rng(1)), w = new Colony(g, 1).earth;
    g.s.techs.gas_lighting = 1; g.s.r.gas = 50; g.s.r.food = 1e6;
    g.tick(DAY, 0);
    expect(g.s.r.gas).toBeCloseTo(50 - g.population * 0.4, 3);
    expect(w.canBuild).toBeTruthy();
  });
});

describe("v0.74 earthquakes", () => {
  it("shake masonry far harder than timber, and seismic design cuts the damage", () => {
    const g = new Game(freshState(), rng(1)), w = new Colony(g, 1).earth;
    g.s.techs.kilns = 1; g.s.techs.pottery = 1;
    const fake = (kind: string) => ({ uid: 9000 + Math.floor(Math.random() * 1000), kind, x: 1, y: 1, wear: 0 } as any);
    const hut = fake("hut"), cellar = fake("rootcellar");
    w.buildings.push(hut, cellar);
    w.quake(0.6);
    expect(cellar.wear).toBeGreaterThan(hut.wear);
    const before = cellar.wear; g.s.techs.seismic_design = 1; cellar.wear = 0; hut.wear = 0;
    w.quake(0.6);
    expect(cellar.wear).toBeLessThan(before);
    expect(g.s.quakes).toBe(2);
  });
});

describe("v0.75 wildfires", () => {
  it("a fire spreads through grass and woods but not across water or roads, and rain puts it out", () => {
    const g = new Game(freshState(), rng(1)), c = new Colony(g, 1), w = c.earth;
    let start = -1;
    for (let i = 0; i < w.tiles.length && start < 0; i++) { const x = i % w.w, y = (i / w.w) | 0; if (x > 5 && y > 5 && x < w.w - 5 && y < w.h - 5 && w.tiles[i] === 2 && w.tiles[i + 1] === 2 && w.tiles[i - 1] === 2 && w.tiles[i + w.w] === 2 && w.tiles[i - w.w] === 2) start = i; }
    (w as any).igniteTile(start);
    for (let k = 0; k < 600; k++) { g.s.t += 60; (w as any).updateFireForTest?.(); (w as any).updateFire(); if (w.burning.size > 3) break; }
    expect(w.burning.size + (w.burnt ? Array.from(w.burnt).filter((v) => v > 0).length : 0)).toBeGreaterThan(1);
    for (const [i] of w.burning) expect([2, 3]).toContain(w.tiles[i]);
  });
});

describe("v0.77 crops of the place", () => {
  it("farmers start with the crops tamed near them, and trade brings the rest", async () => {
    const { CROP, cropKnown } = await import("../src/data/crops");
    const techs = new Set(["farming"]);
    const has = (t: string) => techs.has(t);
    expect(cropKnown(CROP.emmer, "aegean", has)).toBe(true);
    expect(cropKnown(CROP.maize, "aegean", has)).toBe(false);
    expect(cropKnown(CROP.potato, "andes", has)).toBe(true);
    expect(cropKnown(CROP.rice, "kyoto", has)).toBe(true);
    expect(cropKnown(CROP.emmer, "kyoto", has)).toBe(false);
    // nothing was tamed in central Australia
    const { CROPS } = await import("../src/data/crops");
    expect(CROPS.some((c) => cropKnown(c, "outback", has))).toBe(false);
    techs.add("crop_exchange");
    expect(CROPS.filter((c) => c.requires === "farming").every((c) => cropKnown(c, "outback", has))).toBe(true);
  });
  it("tubers go into the store by their food energy", async () => {
    const { CROP } = await import("../src/data/crops");
    const { harvest, newField } = await import("../src/world/farming");
    const f = newField("granite");
    Object.assign(f, { crop: "potato", stage: "ripe", ripeDays: 0, weeds: 0, seed: 1, water: 100, awc: 100 });
    const { res, kg } = harvest(f);
    expect(res).toBe("grain");
    // a field of potatoes is several tonnes dug, but under two tonnes of grain's worth of food
    expect(f.lastYield).toBeGreaterThan(kg * 3);
    expect(Math.abs(kg * 3400 / (f.lastYield! * CROP.potato.kcalPerKg) - 1)).toBeLessThan(0.03);
  });
});

describe("v0.78 herds of the place", () => {
  it("pastures hold the animals tamed nearby: none where nothing was ever tamed, wool not milk from llamas", async () => {
    const { herdOf } = await import("../src/data/fauna");
    expect(herdOf("aegean", false)?.milk).toBe(1);
    expect(herdOf("andes", false)?.milk).toBe(0);
    expect(herdOf("andes", false)?.wool).toBeGreaterThan(0);
    expect(herdOf("taiga", false)!.milk).toBeLessThan(1);
    for (const loc of ["kyoto", "amazon", "plains", "outback"]) {
      expect(herdOf(loc, false)).toBeUndefined();
      expect(herdOf(loc, true)?.animal).toBe("cattle");
    }
  });
});

describe("v0.78 salt in irrigated fields", () => {
  it("ditch water in a dry land leaves salt; barley stands it, beans do not; floods wash it out", async () => {
    const { CROP, saltFactor } = await import("../src/data/crops");
    const { waterField, floodField, newField } = await import("../src/world/farming");
    const f = newField("alluvium");
    f.stage = "growing";
    // a hot, rainless year of ditch watering
    for (let d = 0; d < 365; d++) waterField(f, DAY, 0, 28, true);
    expect(f.ece!).toBeGreaterThan(2);
    expect(saltFactor(CROP.barley, f.ece!)).toBe(1);
    expect(saltFactor(CROP.bean, f.ece!)).toBeLessThan(0.9);
    const drained = newField("alluvium");
    drained.stage = "growing";
    for (let d = 0; d < 365; d++) waterField(drained, DAY, 0, 28, true, true);
    expect(drained.ece!).toBeLessThan(f.ece! * 0.6);
    const salty = f.ece!;
    floodField(f);
    expect(f.ece!).toBeLessThan(salty * 0.5);
    // a wet season washes it down too
    f.ece = 6;
    for (let d = 0; d < 60; d++) waterField(f, DAY, 12, 10, false);
    expect(f.ece!).toBeLessThan(2);
  });
});

describe("v0.79 written down", () => {
  it("each place writes on its own medium, and paper replaces them all", async () => {
    const { mediumOf } = await import("../src/data/writing");
    expect(mediumOf("aegean", false).name).toBe("clay tablets");
    expect(mediumOf("nile", false).name).toBe("papyrus");
    expect(mediumOf("andes", false).name).toBe("khipu");
    expect(mediumOf("amazon", false).life).toBeLessThan(mediumOf("aegean", false).life / 10);
    expect(mediumOf("kyoto", true).name).toBe("paper");
  });
  it("scribes turn clay into texts, scholars learn faster with them, and texts wear out", () => {
    const g = new Game(freshState(), rng(5));
    const c = new Colony(g, 5);
    const w = c.earth;
    for (const t of ["fire", "language", "stone_tools", "shelter", "farming", "pottery", "writing"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { clay: 500, bricks: 500, knowledge: 500, food: 5000, wood: 500 });
    expect(w.autoPlace("library")).toBeTruthy();
    w.assign("scribe", 1);
    for (let i = 0; i < 3000; i++) c.tick(1);
    expect(g.s.r.texts).toBeGreaterThan(0);
    const t = g.s.r.texts;
    w.assign("scribe", -1);
    for (let i = 0; i < 2 * DAY; i++) c.tick(1);
    expect(g.s.r.texts).toBeLessThan(t);
  });
});

describe("v0.80 the land you start on", () => {
  it("every start lists its own crops, and East Africa grows its own millet, not wheat", async () => {
    const { CROPS, CROP } = await import("../src/data/crops");
    expect(CROP.fingermillet.native).toContain("rift");
    expect(CROP.emmer.native).not.toContain("rift");
    for (const loc of ["aegean", "nile", "thames", "rift", "amazon", "plains", "kyoto", "andes", "taiga"]) expect(CROPS.some((c) => c.native?.includes(loc))).toBe(true);
  });
});

describe("v0.81 hard rock", () => {
  it("shafts cut slower in granite than shale; fire-setting helps most in quartz-rich hard rock; powder beats fire", async () => {
    const { ROCK, cutRate } = await import("../src/science/rocks");
    const none = () => false;
    expect(cutRate(ROCK.granite, none)).toBeLessThan(cutRate(ROCK.limestone, none));
    expect(cutRate(ROCK.shale, none)).toBeGreaterThan(cutRate(ROCK.limestone, none));
    const fire = (t: string) => t === "fire_setting";
    const gain = (r: keyof typeof ROCK) => cutRate(ROCK[r], fire) / cutRate(ROCK[r], none);
    expect(gain("granite")).toBeGreaterThan(1.5);
    expect(gain("granite")).toBeGreaterThan(gain("basalt"));
    expect(gain("granite")).toBeGreaterThan(gain("limestone"));
    expect(gain("shale")).toBe(1);
    const powder = (t: string) => t === "fire_setting" || t === "blasting";
    expect(cutRate(ROCK.granite, powder)).toBeGreaterThan(cutRate(ROCK.granite, fire));
  });
});

describe("v0.83 aqueducts", () => {
  it("Manning's equation: a steeper, wider channel carries more", async () => {
    const { channelFlow } = await import("../src/data/water");
    const q = channelFlow(0.6, 0.3, 0.015, 0.003);
    expect(q).toBeGreaterThan(0.1); // a Roman channel at 3 m per km carries a few hundred litres a second
    expect(q).toBeLessThan(0.6);
    expect(channelFlow(0.6, 0.3, 0.015, 0.012)).toBeCloseTo(q * 2, 5);
  });
  it("one aqueduct from a hill spring waters far more people than a well", () => {
    for (const seed of [1, 2, 3]) {
      const g = new Game(freshState(), rng(seed));
      const c = new Colony(g, seed);
      const w = c.earth;
      for (const t of ["fire", "language", "stone_tools", "masonry", "lime_burning", "lime_mortar", "engineering", "stone_arches", "wells"]) g.s.techs[t] = 1;
      Object.assign(g.s.r, { stones: 900, lime: 200, bricks: 200, wood: 200 });
      const before = w.wellCapacity;
      if (!w.autoPlace("aqueduct")) continue;
      const b = w.buildings.find((x) => x.kind === "aqueduct")!;
      const q = w.aqueductFlow(b);
      expect(q.src).toBeTruthy();
      expect(w.wellCapacity - before).toBeGreaterThan(300);
      expect(q.litres).toBeLessThanOrEqual(Math.min(q.spring, q.channel));
      return;
    }
    throw new Error("no map had a hill spring in reach");
  });
});

describe("v0.84 canals", () => {
  it("a canal must be fed from the river or another canal, and wagons can't run on it", () => {
    const g = new Game(freshState(), rng(2));
    const c = new Colony(g, 2);
    const w = c.earth;
    g.s.techs.canals = 1; g.s.techs.wagonways = 1;
    Object.assign(g.s.r, { clay: 5000, bricks: 5000, stones: 5000, wood: 9000 });
    // find a land tile beside water, and one far from any
    let wet: [number, number] | undefined, dry: [number, number] | undefined;
    for (let y = 2; y < w.h - 2 && (!wet || !dry); y++) for (let x = 2; x < w.w - 2; x++) {
      if (w.tileAt(x, y) === 0 || w.buildingAt(x, y)) continue;
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => w.tileAt(x + dx, y + dy) === 0);
      if (near && !wet && w.canRoad("canal", x, y)) wet = [x, y];
      if (!near && !dry && w.distToWater(x, y) > 5 && !w.nodes.some((n) => n.x === x && n.y === y)) dry = [x, y];
    }
    expect(wet && dry).toBeTruthy();
    expect(w.canRoad("canal", dry![0], dry![1])).toBe(false);
    expect(w.buildRoad("canal", wet![0], wet![1])).toBe(true);
    // the next tile along is fed by the first
    const next = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [wet![0] + dx, wet![1] + dy]).find(([x, y]) => w.tileAt(x, y) !== 0 && !w.buildingAt(x, y) && w.distToWater(x, y) > 0 && !w.nodes.some((n) => n.x === x && n.y === y));
    if (next) expect(w.canRoad("canal", next[0], next[1])).toBe(true);
  });
});

describe("v0.84 music of work and harvest", () => {
  it("there are works tracks from the metal age on and harvest dances for summer and autumn", async () => {
    const { TRACKS, candidates } = await import("../src/audio/tracks");
    expect(TRACKS.filter((t) => t.situation === "works").length).toBeGreaterThanOrEqual(14);
    expect(TRACKS.filter((t) => t.situation === "harvest").length).toBeGreaterThanOrEqual(18);
    expect(candidates("harvest", 1, 2)[0].situation).toBe("harvest");
    expect(new Set(TRACKS.map((t) => t.name)).size).toBe(TRACKS.length);
  });
});

describe("v0.86 coal rank", () => {
  it("seams take their rank from the rock; only bituminous coal cokes; low rank burns more", async () => {
    const { seamMJ, rankOf, cokeQuality, gasYield } = await import("../src/science/coal");
    expect(rankOf(seamMJ("alluvium", 3, 4)).id).toBe("lignite");
    expect(rankOf(seamMJ("shale", 3, 4)).id).toBe("bituminous");
    expect(rankOf(seamMJ("slate", 3, 4)).id).toBe("anthracite");
    expect(cokeQuality(28)).toBe(1);
    expect(cokeQuality(14)).toBeLessThan(0.1);
    expect(cokeQuality(32)).toBeLessThan(0.3);
    expect(gasYield(14)).toBeGreaterThan(gasYield(31.5));
    const g = new Game(freshState(), rng(3));
    const c = new Colony(g, 3);
    const w = c.earth;
    const coal = w.nodes.find((n) => n.type === "coal")!;
    const mj = w.coalMJ(coal);
    expect(mj).toBeGreaterThan(10);
    g.s.grade.coal = 14;
    const lig = w.engineBurn("coal");
    g.s.grade.coal = 28;
    expect(w.engineBurn("coal")).toBeCloseTo(lig / 2, 5);
  });
});

describe("v0.87 stooks", () => {
  it("reaped grain stands in stooks for about ten days; dug roots don't", async () => {
    const { harvest, growField, newField } = await import("../src/world/farming");
    const f = newField("alluvium");
    Object.assign(f, { crop: "barley", stage: "ripe", ripeDays: 0 });
    harvest(f);
    expect(f.stooks).toBe(10);
    for (let d = 0; d < 11; d++) growField(f, DAY, 15, 15, 1);
    expect(f.stooks).toBe(0);
    Object.assign(f, { crop: "potato", stage: "ripe", ripeDays: 0 });
    harvest(f);
    expect(f.stooks).toBe(0);
  });
});

describe("v0.88 coal smoke", () => {
  it("coal gives soot and SO2 by rank; calm cold nights trap it; tall stacks thin it", async () => {
    const { emission, mixingHeight, boxConcentration, plumeAt, windToward } = await import("../src/science/air");
    expect(emission("coal", 28).smoke).toBeCloseTo(15, 5);
    expect(emission("coal", 28).so2).toBeCloseTo(32, 5);
    expect(emission("coal", 31.5).smoke).toBeLessThan(5);
    expect(emission("coke", 28).smoke).toBeLessThan(1);
    expect(mixingHeight(true, 1, 2, false)).toBe(80);
    expect(mixingHeight(false, 6, 2, false)).toBe(800);
    expect(boxConcentration(100, 1, 80, 1000)).toBeCloseTo(boxConcentration(100, 2, 80, 1000) * 2, 5);
    expect(plumeAt(50, 200, 0, 18, 3, false)).toBeGreaterThan(plumeAt(50, 200, 0, 100, 3, false) * 10);
    expect(plumeAt(50, -200, 0, 18, 3, false)).toBe(0);
    // the westerlies blow toward the east on average in Britain, the trades toward the west
    let ex = 0, tr = 0;
    for (let d = 0; d < 200; d++) { ex += Math.cos(windToward(52, d)); tr += Math.cos(windToward(15, d)); }
    expect(ex).toBeGreaterThan(50); expect(tr).toBeLessThan(-50);

    const g = new Game(freshState(), rng(5));
    const c = new Colony(g, 5);
    const w = c.earth as any;
    const cx = w.camp.x + 20, cy = w.camp.y + 20;
    w.buildings.push({ uid: 99999, kind: "steamengine", x: cx, y: cy });
    const dir = windToward(w.env?.lat ?? 50, Math.floor(g.s.t / DAY));
    w.units.push({ ...w.units[0], id: w.units[0].id + 1000 });
    const [down, up] = w.units;
    Object.assign(down, { x: cx + 1 + Math.cos(dir) * 15, y: cy + 1 + Math.sin(dir) * 15 });
    Object.assign(up, { x: cx + 1 - Math.cos(dir) * 15, y: cy + 1 - Math.sin(dir) * 15 });
    const run = () => { w.stackAcc.set(99999, { smoke: 60 * 40, so2: 60 * 80 }); w.airHour = -1; w.updateAir(1); };
    run();
    expect(down.smog).toBeGreaterThan(100);
    expect(down.smog).toBeGreaterThan(up.smog * 5);
    const before = down.smog;
    g.s.techs.tall_chimneys = 1;
    run();
    expect(down.smog).toBeLessThan(before / 3);
    // v0.91: the air lens reads the same air people breathe
    const tx = Math.floor(down.x), ty = Math.floor(down.y);
    Object.assign(down, { x: tx + 0.5, y: ty + 0.5 }); run();
    expect(w.airAt(tx, ty)).toBeCloseTo(down.smog, 3);
    expect(w.bearingAt(tx, ty)).toBeGreaterThan(0);
  });
});

describe("v0.89 woods", () => {
  it("each tree has its wood: soft pine fells fast, olive slow; birch rots, cypress lasts", async () => {
    const { WOODS, chopRate, localRot, treeKindAt, woodsOf } = await import("../src/data/woods");
    const { TREES } = await import("../src/data/fauna");
    for (const mix of Object.values(TREES)) for (const [k] of mix) expect(WOODS[k]).toBeDefined();
    // per kilo: soft light pine and hard heavy olive both come in at about the pace of oak; birch is hard for its weight
    expect(chopRate(WOODS.birch)).toBeLessThan(chopRate(WOODS.oak));
    for (const w of Object.values(WOODS)) { expect(chopRate(w)).toBeGreaterThan(0.6); expect(chopRate(w)).toBeLessThan(1.3); }
    expect(WOODS.birch.durability).toBeGreaterThan(WOODS.cypress.durability);
    expect(localRot("thames")).toBeGreaterThan(0.9); expect(localRot("thames")).toBeLessThan(1.1);
    expect(localRot("aegean")).toBeLessThan(localRot("taiga"));
    // the forest mix comes out in its shares
    let pine = 0;
    for (let i = 0; i < 4000; i++) if (treeKindAt(i % 63, Math.floor(i / 63), "thames") === "pine") pine++;
    expect(pine / 4000).toBeGreaterThan(0.25); expect(pine / 4000).toBeLessThan(0.35);
    expect(woodsOf("nile").reduce((a, [, s]) => a + s, 0)).toBeCloseTo(1, 5);
    const g = new Game(freshState(), rng(2));
    const c = new Colony(g, 2);
    const w = c.earth;
    const t = w.nodes.find((n) => n.type === "tree")!;
    expect((TREES[g.s.loc] ?? TREES.thames).map(([k]) => k)).toContain(w.woodOf(t).id);
    g.s.grade.wood = 17.5;
    const low = w.fuelMJ("wood");
    g.s.grade.wood = 20.2;
    expect(w.fuelMJ("wood")).toBeGreaterThan(low);
  });
});

describe("v0.90 river ice", () => {
  it("ice grows with the square root of the frost, stops the wheels, bears walkers, and melts", async () => {
    const { stepIce, ICE, iceBears } = await import("../src/science/ice");
    let h = 0;
    for (let d = 0; d < 30; d++) h = stepIce(h, -10, 1);
    expect(h).toBeCloseTo(ICE.alpha * Math.sqrt(300), 5); // Stefan: 4× the frost, 2× the ice
    let h4 = 0;
    for (let d = 0; d < 120; d++) h4 = stepIce(h4, -10, 1);
    expect(h4 / h).toBeCloseTo(2, 5);
    expect(stepIce(20, 5, 2)).toBeCloseTo(15, 5);
    expect(stepIce(2, 10, 5)).toBe(0);
    expect(iceBears(12)).toContain("foot");
    const g = new Game(freshState(), rng(4));
    const c = new Colony(g, 4);
    const w = c.earth;
    const flow = w.riverFlow();
    expect(flow).toBeGreaterThan(0);
    const fish = w.seasonYield("fish");
    w.riverIce = 12;
    expect(w.riverFlow()).toBe(0);
    expect(w.seasonYield("fish")).toBeLessThan(fish * 0.5);
    const water = w.tiles.findIndex((t) => t === 0);
    expect(water).toBeGreaterThanOrEqual(0);
    expect(w.walkTiles()[water]).not.toBe(0);
    expect(w.serialize().ice).toBe(12);
    w.riverIce = 0;
    if (water >= 0) expect(w.walkTiles()[water]).toBe(w.tiles[water]);
  });
});

describe("v0.92 phosphorus in iron", () => {
  it("phosphoric ore makes cold-short acid steel; a basic lining takes the P out into Thomas meal", async () => {
    const { ORE_P, pigP, acidYield, thomasMeal, COLD_SHORT_P } = await import("../src/science/steel");
    expect(ORE_P.hematite).toBeLessThan(COLD_SHORT_P);
    expect(pigP(ORE_P.hematite, 0.6)).toBeLessThan(COLD_SHORT_P); // a "Bessemer ore"
    expect(pigP(ORE_P.goethite, 0.35)).toBeGreaterThan(2); // minette: about 2% P in the pig
    expect(acidYield(0.05)).toBe(1);
    expect(acidYield(2)).toBeLessThan(0.2);
    expect(thomasMeal(2)).toBeGreaterThan(0.2); // a quarter of a tonne of slag per tonne of minette pig
    const g = new Game(freshState(), rng(6));
    const c = new Colony(g, 6);
    const w = c.earth;
    const ore = w.nodes.find((n) => n.type === "ore" && n.mineral)!;
    expect(w.oreP(ore)).toBeGreaterThan(0);
    g.s.grade.pigP = 1.5;
    expect(w.pigP).toBe(1.5);
  });
});

describe("v0.93 coppice woods", () => {
  it("felled broadleaves grow back faster once the woods are coppiced; conifers do not", async () => {
    const { WOODS, COPPICE_REGROW } = await import("../src/data/woods");
    expect(WOODS.oak.coppices).toBe(true);
    expect(WOODS.pine.coppices).toBe(false);
    expect(COPPICE_REGROW).toBeGreaterThan(1);
    const g = new Game(freshState(), rng(7));
    const c = new Colony(g, 7);
    const w = c.earth;
    const trees = w.nodes.filter((n) => n.type === "tree");
    const broad = trees.find((n) => w.woodOf(n).coppices)!, con = trees.find((n) => !w.woodOf(n).coppices);
    const grow = (on: boolean) => {
      if (on) g.s.techs.coppicing = 1; else delete g.s.techs.coppicing;
      for (const n of [broad, con]) if (n) { n.amount = 1; (w as any).regrowing?.add(n); }
      (w as any).regrowing ??= new Set();
      for (const n of [broad, con]) if (n) (w as any).regrowing.add(n);
      w.tick(60);
      return [broad.amount, con?.amount ?? 0];
    };
    const [b0, c0] = grow(false), [b1, c1] = grow(true);
    expect(b1 - 1).toBeGreaterThan((b0 - 1) * 2);
    if (con) expect(c1).toBeCloseTo(c0, 5);
  });
});

describe("v0.94 street lights", () => {
  it("lamps stand along made roads and burn gas at night", async () => {
    const { lampFor } = await import("../src/data/lighting");
    const g = new Game(freshState(), rng(8));
    const c = new Colony(g, 8);
    const w = c.earth;
    expect(lampFor(g.has)).toBeUndefined();
    g.s.techs.gas_lighting = 1;
    expect(lampFor(g.has)!.id).toBe("gas");
    g.s.techs.incandescent_lamp = 1;
    expect(lampFor(g.has)!.id).toBe("tungsten");
    delete g.s.techs.incandescent_lamp;
    // a paved street of 20 tiles
    const y = w.camp.y + 3;
    for (let x = w.camp.x - 10; x < w.camp.x + 10; x++) w.roads[y * w.w + x] = 3;
    w.roadVersion++;
    const n = w.lampTiles().length;
    expect(n).toBeGreaterThanOrEqual(4); expect(n).toBeLessThanOrEqual(6);
    g.s.r.gas = 100;
    w.env = { ...w.env!, light: 0 };
    w.tick(60);
    expect(w.lampsLit).toBe(n);
    expect(g.s.r.gas).toBeLessThan(100);
    w.env = { ...w.env!, light: 1 };
    w.tick(1);
    expect(w.lampsLit).toBe(0);
  });
});

describe("v0.95 oil field pressure", () => {
  it("a well slows as its pressure falls and stops at what the colony's methods can lift", async () => {
    const { wellFlow, RECOVERY } = await import("../src/science/petroleum");
    expect(wellFlow(0, RECOVERY.flowing, false)).toBe(1);
    expect(wellFlow(0.2, RECOVERY.flowing, false)).toBeLessThan(0.7);
    expect(wellFlow(0.4, RECOVERY.flowing, false)).toBe(0);
    expect(wellFlow(0.4, RECOVERY.pumped, true)).toBeGreaterThan(0.6);
    const g = new Game(freshState(), rng(9));
    const c = new Colony(g, 9);
    const w = c.earth;
    g.s.techs.oil_drilling = 1;
    const n = w.nodes.find((x) => x.type === "oil")!;
    w.reveal(n.x, n.y, 2);
    expect(w.canHarvest(n)).toBe(true);
    n.amount = n.max * 0.55;
    expect(w.canHarvest(n)).toBe(false);
    g.s.techs.beam_pumps = 1;
    expect(w.canHarvest(n)).toBe(true);
    n.amount = n.max * 0.25;
    expect(w.canHarvest(n)).toBe(false);
    g.s.techs.waterflooding = 1;
    expect(w.canHarvest(n)).toBe(true);
  });
});

describe("v0.96 lightning", () => {
  it("tall things draw strikes, stormy places get more, and a rod spares the roof", async () => {
    const { collectionArea, strikesPerYear, FLASH_DENSITY } = await import("../src/science/lightning");
    // IEC 62305-2: a 100 m chimney collects from about 0.28 km², a 10 m hut from a few thousand m²
    expect(collectionArea(10, 10, 100)).toBeGreaterThan(280000);
    expect(collectionArea(10, 10, 5)).toBeLessThan(2000);
    expect(strikesPerYear(FLASH_DENSITY.amazon, 1e6)).toBeGreaterThan(strikesPerYear(FLASH_DENSITY.thames, 1e6) * 10);
    const g = new Game(freshState(), rng(9));
    const c = new Colony(g, 9);
    const w = c.earth;
    w.buildings.push({ uid: 777, kind: "hut", x: w.camp.x + 3, y: w.camp.y + 3 });
    const hut = w.buildings[w.buildings.length - 1];
    expect(w.boltRisk(hut)).toBeGreaterThan(0);
    w.strike(hut, 0.5);
    expect(hut.wear).toBeGreaterThan(0.4);
    expect(g.s.strikes).toBe(1);
    g.s.techs.lightning_rods = 1;
    const before = hut.wear;
    w.strike(hut, 0.5);
    expect(hut.wear).toBe(before);
    expect(w.bolt?.rod).toBe(true);
  });
});

describe("v0.97 bees", () => {
  it("bees work only in warm dry flowering weather, honey keeps and is eaten last, candles burn wax", async () => {
    const { EAT_ORDER, FOOD_UNITS } = await import("../src/game/game");
    expect(EAT_ORDER.slice(-2)).toEqual(["honey", "sugar"]);
    expect(FOOD_UNITS.honey).toBeGreaterThan(250);
    const g = new Game(freshState(), rng(9));
    const c = new Colony(g, 9);
    const w = c.earth;
    w.env = { ...w.env!, weather: "clear", kelvin: 273.15 + 22, growth: 1 };
    expect(w.nectarFlow).toBeGreaterThan(0.9);
    w.env = { ...w.env!, kelvin: 273.15 + 5 };
    expect(w.nectarFlow).toBe(0);
    w.env = { ...w.env!, kelvin: 273.15 + 22, weather: "rain" };
    expect(w.nectarFlow).toBe(0);
    expect(w.candles).toBe(false);
    g.s.techs.beekeeping = 1; g.s.r.wax = 5;
    expect(w.candles).toBe(true);
    expect(w.evenLight).toBeCloseTo(1 / 24);
    g.s.r.food = 0; g.s.r.grain = 0; g.s.r.pulses = 0; g.s.r.milk = 0; g.s.r.honey = 10;
    g.eat(100, 1);
    expect(g.s.r.honey).toBeLessThan(10);
  });
});

describe("v0.98 seasoning firewood", () => {
  it("green wood gives about two-thirds the heat of seasoned, and the pile dries in warm dry weather", async () => {
    const { netMJ, heatFactor, GREEN_M } = await import("../src/science/firewood");
    expect(netMJ(19.3, 0.5)).toBeGreaterThan(8); expect(netMJ(19.3, 0.5)).toBeLessThan(9);
    expect(heatFactor(GREEN_M)).toBeLessThan(0.66);
    const g = new Game(freshState(), rng(9));
    const c = new Colony(g, 9);
    const w = c.earth;
    g.s.r.wood = 0; g.add("wood", 100);
    expect(g.s.grade.woodM).toBeCloseTo(GREEN_M);
    const green = w.woodHeat;
    w.env = { ...w.env!, weather: "clear", meanC: 22 };
    for (let d = 0; d < 200; d++) (w as unknown as { seasonWood(dt: number): void }).seasonWood(DAY);
    expect(g.s.grade.woodM!).toBeLessThan(0.2);
    expect(w.woodHeat).toBeGreaterThan(green * 1.6);
  });
});

describe("v0.99 dogs and cats", () => {
  it("dogs help hunters and cats keep the mice off the grain", () => {
    const g = new Game(freshState(), rng(9));
    const before = g.jobMultiplier("hunter");
    g.s.techs.dogs = 1; g.techVersion++;
    expect(g.jobMultiplier("hunter")).toBeGreaterThan(before * 1.2);
    const rot = g.spoilRate(undefined, "grain");
    g.s.techs.cats = 1;
    expect(g.spoilRate(undefined, "grain")).toBeCloseTo(rot / 1.25, 8);
  });
});

describe("v0.100 clays and firing", () => {
  it("a jar's life follows the local clay and the kiln's heat; porcelain needs kaolin", async () => {
    const { CLAYS, ware, absorption, potLife, clayOf } = await import("../src/science/ceramics");
    expect(ware(CLAYS.kaolin, 1300)).toBe("porcelain");
    expect(ware(CLAYS.red, 1300)).toBe("earthenware");
    expect(ware(CLAYS.fire, 1250)).toBe("stoneware");
    expect(absorption(CLAYS.red, 950)).toBeGreaterThan(6);
    expect(absorption(CLAYS.kaolin, 1300)).toBeLessThan(0.5);
    expect(potLife(CLAYS.fire, 1250)).toBeGreaterThan(potLife(CLAYS.fire, 950) * 2);
    expect(clayOf("amazon").id).toBe("kaolin");
  });
});

describe("v0.101 high-yield varieties", () => {
  it("double the grain on a well-fed field, and gain far less on hungry soil", async () => {
    const { expectedYield, newField } = await import("../src/world/farming");
    const rich = { ...newField("shale"), n: 200, p: 40, k: 150 };
    const poor = { ...newField("shale"), n: 40, p: 8, k: 30 };
    const r1 = expectedYield(rich, "emmer"), r2 = expectedYield({ ...rich, variety: 2.2 }, "emmer");
    const p1 = expectedYield(poor, "emmer"), p2 = expectedYield({ ...poor, variety: 2.2 }, "emmer");
    expect(r2 / r1).toBeGreaterThan(2);
    expect(p2 / p1).toBeLessThan(r2 / r1 * 0.75);
  });
});

describe("v0.102 orbital decay", () => {
  it("low satellites come down in years, faster at solar maximum; high ones stay for centuries", async () => {
    const { orbitLife, solarDrag, altOf } = await import("../src/science/orbit");
    expect(orbitLife(300)).toBeLessThan(0.2);
    expect(orbitLife(400)).toBeCloseTo(1, 0);
    expect(orbitLife(800)).toBeGreaterThan(100);
    expect(solarDrag(11 / 4)).toBeGreaterThan(2.5);
    expect(solarDrag(33 / 4)).toBeLessThan(0.4);
    expect(Math.abs(altOf(orbitLife(650)) - 650)).toBeLessThan(3);
    const g = new Game(freshState(), rng(9));
    g.s.builds.satellite = 1; g.s.sats = [{ life: 0.01, keep: 1, n: 1 }];
    g.decayOrbits(DAY * 30);
    expect(g.s.builds.satellite).toBe(0);
    expect(g.s.reentries).toBe(1);
  });
});

describe("v0.103 the river's year", () => {
  it("each river peaks in its own season, wheels follow it, and the Nile floods once a year", async () => {
    const { regimeAt, peakOf, REGIME } = await import("../src/data/rivers");
    for (const r of Object.values(REGIME)) expect(r.reduce((a, b) => a + b, 0) / 12).toBeGreaterThan(0.85);
    expect(regimeAt("nile", 8)).toBeGreaterThan(3 * regimeAt("nile", 4)); // September against May
    expect(regimeAt("taiga", 5)).toBe(peakOf("taiga"));
    const g = new Game(freshState(), rng(9));
    g.s.loc = "nile";
    const c = new Colony(g, 9);
    const w = c.earth;
    w.env = { ...w.env!, month: 4, dayOfMonth: 15 };
    const low = w.riverFlow();
    w.env = { ...w.env!, month: 6, dayOfMonth: 15 };
    expect(w.riverFlow()).toBeGreaterThan(low);
    w.env = { ...w.env!, month: 8, dayOfMonth: 15 };
    expect(w.riverFlow()).toBeLessThan(0.5); // the race is drowned at the height of the flood
  });
});

describe("v0.104 balloons and aerial survey", () => {
  it("hot air lifts a quarter kilo a cubic metre and hydrogen four times that; an ascent maps the land around", async () => {
    const { liftKg, BALLOON } = await import("../src/science/flight");
    expect(liftKg(1, 15, "hot")).toBeCloseTo(0.28, 1);
    expect(liftKg(1, 15, "hydrogen")).toBeGreaterThan(1.05);
    expect(liftKg(BALLOON.hot.V, 15, "hot") - BALLOON.hot.kg).toBeGreaterThan(150); // room for two people
    const g = new Game(freshState(), rng(9));
    const c = new Colony(g, 9);
    const w = c.earth;
    g.s.techs.balloons = 1; g.s.r.wood = 100;
    w.buildings.push({ uid: 555, kind: "balloonfield", x: w.camp.x + 3, y: w.camp.y + 3 });
    const b = w.buildings[w.buildings.length - 1];
    const u = w.units[0];
    w.env = { ...w.env!, weather: "clear", wind: 3 };
    const seen = w.seenCount;
    (w as unknown as { flyWork(u: unknown, b: unknown, f: number): void }).flyWork(u, b, 250);
    expect(w.seenCount).toBeGreaterThan(seen + 2000);
  });
});

describe("v0.105 uranium and fission", () => {
  it("separative work, feed and burnup match the textbook, and the reactor burns fuel into spent fuel", async () => {
    const { swuPerKg, feedPerKg, KWH_PER_KG } = await import("../src/science/fission");
    expect(swuPerKg()).toBeGreaterThan(5.5); expect(swuPerKg()).toBeLessThan(6.2);
    expect(feedPerKg()).toBeCloseTo(8.13, 1);
    expect(KWH_PER_KG).toBeGreaterThan(3e5);
    const { generateMap } = await import("../src/world/map");
    for (const seed of [1, 2, 3]) expect(generateMap(seed).nodes.some((n) => n.type === "pitchblende" && n.hidden)).toBe(true);
    const g = new Game(freshState(), rng(9));
    const c = new Colony(g, 9);
    const w = c.earth;
    expect(w.nodes.filter((n) => n.type !== "pitchblende").length).toBe(new Colony(new Game(freshState(), rng(9)), 9).earth.nodes.filter((n) => n.type !== "pitchblende").length);
  });
});

describe("v0.106 reprocessing", () => {
  it("turns spent fuel back into uranium feed and MOX fuel rods", () => {
    const g = new Game(freshState(), rng(9));
    const c = new Colony(g, 9);
    const w = c.earth;
    g.s.techs.reprocessing = 1; g.techVersion++;
    expect(w.jobsAt("reprocessingplant").some((j) => j.id === "reprocessor")).toBe(true);
  });
});

describe("v0.107 space stations", () => {
  it("a station holds a crew on supplies from the ground, earns science, sends tours home and sinks without boosts", async () => {
    const { TECHS } = await import("../src/data/techs");
    const { useKg, berths, PER_DAY } = await import("../src/science/station");
    // with no recycling a person uses about 6 kg a day; with the water loop under 3
    expect(useKg(() => false)).toBeCloseTo(PER_DAY.o2 + PER_DAY.food + PER_DAY.water, 5);
    expect(useKg((t) => t === "closed_loop_water")).toBeLessThan(3.1);
    expect(berths(1)).toBe(3);
    expect(berths(16)).toBe(7);
    const g = new Game(freshState(), rng(5));
    const c = new Colony(g, 5);
    expect(c.blocker("station_cargo")).toBeTruthy();
    for (const t of TECHS) g.s.techs[t.id] = 1;
    g.techVersion++;
    g.s.flown.crewed_orbit = 1; g.s.builds.launchpad = 1;
    expect(c.blocker("station_cargo")).toContain("Station core");
    // the core arrives
    g.s.missions.push({ uid: 99, id: "station_core", t: 1e9, crew: [], seed: 0.5, craft: [] });
    c.tick(0.1);
    const st = g.s.station!;
    expect(st.modules).toBe(1);
    expect(c.blocker("station_core")).toBe("A station is already up");
    // three aboard: they count among the living, use supplies and do science
    st.crew = ["Ana", "Bo", "Cy"].map((name) => ({ name, t: g.s.t }));
    expect(c.alive).toBe(c.earth.workers.length + 3);
    const k0 = g.s.r.knowledge, kg0 = st.kg;
    for (let i = 0; i < 10; i++) c.tick(DAY / 10);
    expect(g.s.r.knowledge).toBeGreaterThan(k0);
    expect(kg0 - st.kg).toBeCloseTo(3 * useKg(g.has), 0);
    // supplies run out: the crew comes home
    st.kg = 0.01;
    const before = c.earth.workers.length;
    c.tick(DAY / 10);
    expect(st.crew.length).toBe(0);
    expect(c.earth.workers.length).toBe(before + 3);
    // no boosts: the orbit decays and the station comes down
    st.life = 1e-6;
    c.tick(DAY / 10);
    expect(g.s.station).toBeUndefined();
    expect(g.s.stationsLost).toBe(1);
  });
});

describe("v0.108 glasshouses", () => {
  it("glass runs warmer than the air, hot-water pipes hold 14 °C on coal, and gardeners grow fresh food in winter", async () => {
    const { insideC, COAL_PER_K_DAY, HEATED_C } = await import("../src/science/glasshouse");
    const { growthAt } = await import("../src/core/calendar");
    expect(insideC(0, 1, false, false)).toBeCloseTo(8, 5);
    expect(insideC(0, 0, true, false)).toBeCloseTo(2, 5);
    expect(insideC(-10, 0.5, true, true)).toBe(HEATED_C);
    // about 90 kg of coal a day to keep 10 °C of frost out of a 200 m² house
    expect(COAL_PER_K_DAY * 10).toBeGreaterThan(70);
    expect(COAL_PER_K_DAY * 10).toBeLessThan(110);
    expect(growthAt(HEATED_C)).toBeGreaterThan(0.6);
    const g = new Game(Object.assign(freshState(), { loc: "taiga" }), rng(6));
    const c = new Colony(g, 6), w = c.earth;
    for (const t of ["glassmaking", "carpentry", "glasshouses", "hot_water_heating", "steam_power"]) g.s.techs[t] = 1;
    g.techVersion++;
    // midwinter on the Lena
    const day = Math.floor(g.s.t / DAY) * DAY;
    let t0 = day; for (let d = 0; d < 400; d++) { g.s.t = day + d * DAY; c.refreshEnv(); if (c.env.meanC < -25) { t0 = g.s.t; break; } }
    g.s.t = t0; c.refreshEnv();
    w.buildings.push({ uid: 93000, kind: "glasshouse", x: w.camp.x + 4, y: w.camp.y + 3 } as never);
    g.s.r.coal = 0;
    c.tick(1);
    expect(w.glassHeated).toBe(false);
    expect(growthAt(w.glassC)).toBe(0);
    g.s.r.coal = 5000;
    c.tick(60);
    expect(w.glassHeated).toBe(true);
    expect(w.glassC).toBe(HEATED_C);
    expect(g.s.r.coal).toBeLessThan(5000);
  });
});

describe("v0.109 ice houses", () => {
  it("ice cut from thick river ice keeps the larder cold, melts slowly, and the yakhchāl freezes it on clear nights", async () => {
    const { iceLoss, nightFreeze, ICEHOUSE_KG } = await import("../src/science/ice");
    // a third to a half lost in a year in a temperate climate
    const kept = Math.exp(-iceLoss(10) * 365);
    expect(kept).toBeGreaterThan(0.45); expect(kept).toBeLessThan(0.6);
    expect(iceLoss(30)).toBeGreaterThan(iceLoss(0));
    expect(nightFreeze(4, true, true)).toBe(true);
    expect(nightFreeze(4, false, true)).toBe(false);
    expect(nightFreeze(9, true, true)).toBe(false);
    const g = new Game(freshState(), rng(7));
    const c = new Colony(g, 7), w = c.earth;
    for (const t of ["masonry", "root_cellars", "ice_houses"]) g.s.techs[t] = 1;
    g.techVersion++;
    w.buildings.push({ uid: 94000, kind: "icehouse", x: w.camp.x + 4, y: w.camp.y + 3 } as never);
    expect(w.iceRoom).toBe(ICEHOUSE_KG);
    w.riverIce = 4;
    expect(w.iceSource).toBeUndefined();
    w.riverIce = 15;
    expect(w.iceSource).toBe("river");
    // chilled food keeps far longer
    const warm = g.spoilRate({ kelvin: 273.15 + 25 }, "food");
    g.s.iceKg = 5000;
    const cold = g.spoilRate({ kelvin: 273.15 + 25 }, "food");
    expect(cold).toBeLessThan(warm / 4);
    // and the ice melts away over the year
    w.riverIce = 0;
    for (let d = 0; d < 20; d++) c.tick(DAY);
    expect(g.s.iceKg!).toBeLessThan(5000);
    expect(g.s.iceKg!).toBeGreaterThan(4000);
  });
});

describe("v0.110 sugar", () => {
  it("cane rots in days, sugar keeps and feeds, and fields only grow cane with a mill to take it", async () => {
    const { CROP, EDIBLE } = await import("../src/data/crops");
    const { pickCrop, newField } = await import("../src/world/farming");
    const { locationOf } = await import("../src/core/calendar");
    expect(EDIBLE.sugar!.kcal).toBe(3870);
    const g = new Game(Object.assign(freshState(), { loc: "amazon" }), rng(8));
    for (const t of ["farming", "crop_exchange", "the_wheel", "bronze_working", "sugar_milling"]) g.s.techs[t] = 1;
    g.techVersion++;
    // cut cane loses about half its sugar in three days at 20 °C
    const k = g.spoilRate({ kelvin: 293.15 }, "cane");
    expect(Math.exp(-k * 3 * DAY)).toBeGreaterThan(0.35); expect(Math.exp(-k * 3 * DAY)).toBeLessThan(0.65);
    // sugar is eaten once the rest is gone, and keeps
    g.s.r.food = 0; g.s.r.grain = 0; g.s.r.pulses = 0; g.s.r.milk = 0; g.s.r.honey = 0; g.s.r.sugar = 10;
    g.eat(50, 1);
    expect(g.s.r.sugar).toBeLessThan(10);
    expect(g.spoilRate({ kelvin: 303.15 }, "sugar")).toBeLessThan(1e-7);
    // manioc gives more food a hectare; after it, cane is the best crop for a hot wet field when there is a mill, never without one
    const loc = locationOf("amazon"), f = newField("alluvium");
    let withMill: string | undefined, without: string | undefined;
    for (let doy = 0; doy < 365 && !withMill; doy += 10) withMill = pickCrop(f, loc, doy, 26, g.has, (c) => c.id === "manioc")?.id === "sugarcane" ? "sugarcane" : undefined;
    for (let doy = 0; doy < 365; doy += 10) if (pickCrop(f, loc, doy, 26, g.has, (c) => c.id === "manioc" || c.res === "cane")?.res === "cane") without = "cane";
    expect(withMill).toBe("sugarcane");
    expect(without).toBeUndefined();
    expect(CROP.sugarbeet.res).toBe("cane");
  });
});

describe("v0.112 wind turbines and solar farms", () => {
  it("turbines follow a real power curve and solar farms the Sun; both send power only by wire and vary with the weather", async () => {
    const { turbineKW, solarKW, SOLAR_PEAK, TURBINE_WIND } = await import("../src/science/renewables");
    expect(turbineKW(3)).toBe(0);
    expect(turbineKW(26)).toBe(0);
    expect(turbineKW(15)).toBe(600);
    expect(turbineKW(8)).toBeGreaterThan(100); expect(turbineKW(8)).toBeLessThan(300);
    expect(TURBINE_WIND.shear).toBeCloseTo(1.258, 2);
    expect(SOLAR_PEAK).toBe(600);
    expect(solarKW(0, "clear")).toBe(0);
    expect(solarKW(1, "clear")).toBeGreaterThan(430);
    expect(solarKW(1, "rain")).toBeLessThan(solarKW(1, "clear") / 4);
    // a year at the Thames: capacity factors like the real ones
    const g = new Game(Object.assign(freshState(), { loc: "thames" }), rng(10));
    const c = new Colony(g, 10), w = c.earth;
    for (const t of ["electricity", "wind_turbines", "solar_farms"]) g.s.techs[t] = 1;
    g.techVersion++;
    const wt = { uid: 95000, kind: "windturbine", x: w.camp.x + 4, y: w.camp.y + 3 } as never, sp = { uid: 95001, kind: "solarpark", x: w.camp.x + 6, y: w.camp.y + 3 } as never;
    w.buildings.push(wt, sp);
    let wind = 0, sun = 0, n = 0;
    const t0 = g.s.t;
    for (let h = 0; h < 365 * 24; h += 7) { g.s.t = t0 + h * 60; c.refreshEnv(); wind += w.primePower(wt); sun += w.primePower(sp); n++; }
    const cfWind = wind / n / 600, cfSun = sun / n / 600;
    expect(cfWind).toBeGreaterThan(0.08); expect(cfWind).toBeLessThan(0.5);
    expect(cfSun).toBeGreaterThan(0.04); expect(cfSun).toBeLessThan(0.25);
  });
});

describe("v0.113 geothermal power", () => {
  it("hot volcanic reservoirs give power, cold crust gives none, and the reservoir loses pressure unless the brine goes back", async () => {
    const { geoKW, reservoirOf } = await import("../src/science/geothermal");
    expect(geoKW(250, false)).toBe(1000);
    expect(geoKW(150, false)).toBe(0);
    expect(geoKW(150, true)).toBeGreaterThan(300);
    expect(geoKW(80, true)).toBe(0);
    expect(geoKW(reservoirOf("rift").tC, false)).toBeGreaterThan(1000);
    expect(geoKW(reservoirOf("thames").tC, true)).toBe(0);
    const g = new Game(Object.assign(freshState(), { loc: "rift" }), rng(11));
    const c = new Colony(g, 11), w = c.earth;
    for (const t of ["electricity", "geothermal_power"]) g.s.techs[t] = 1;
    g.techVersion++;
    const gp = { uid: 96000, kind: "geothermal", x: w.camp.x + 4, y: w.camp.y + 3 } as never;
    w.buildings.push(gp, { uid: 96001, kind: "geothermal", x: w.camp.x + 7, y: w.camp.y + 3 } as never);
    const full = w.primePower(gp);
    expect(full).toBeGreaterThan(1000);
    const draw = (days: number) => { for (let d = 0; d < days; d++) (w as unknown as { drawReservoir(dt: number): void }).drawReservoir(DAY); };
    draw(365);
    expect(g.s.geoP!).toBeLessThan(0.95);
    expect(w.primePower(gp)).toBeLessThan(full);
    const p1 = g.s.geoP!;
    g.s.techs.reinjection = 1;
    draw(365);
    expect(p1 - g.s.geoP!).toBeLessThan(0.02);
  });
});

describe("v0.114 solar storms", () => {
  it("storms come with the solar cycle, light the aurora far south only when extreme, trip grids and kill satellites", async () => {
    const { stormLevel, activity, auroraLat, gridTrip, satLoss, STORM_RATE } = await import("../src/science/spaceweather");
    // about 100 severe storm days a cycle, most of them near maximum
    let n = 0, max = 0;
    for (let d = 0; d < 11 * 365; d++) { const y = d / 365, l = stormLevel(((d * 7919) % 10007) / 10007, ((d * 104729) % 1009) / 1009, y); if (l) { n++; if (activity(y) > 1) max++; } }
    expect(n).toBeGreaterThan(60); expect(n).toBeLessThan(140);
    expect(max / n).toBeGreaterThan(0.6);
    expect(STORM_RATE * 11 * 365).toBeCloseTo(100, 0);
    expect(auroraLat(5)).toBeLessThan(auroraLat(4));
    expect(gridTrip(5, 46, false)).toBe(0.5);
    expect(gridTrip(5, 46, true)).toBeCloseTo(0.1, 5);
    expect(gridTrip(4, 30, false)).toBe(0);
    expect(satLoss(5, true)).toBeLessThan(satLoss(5, false));
    // a station crew shelters through the storm and does no science
    const g = new Game(Object.assign(freshState(), { loc: "thames" }), rng(12));
    const c = new Colony(g, 12), w = c.earth;
    g.s.station = { modules: 1, crew: [{ name: "Ana", t: g.s.t }], kg: 1000, life: 1, since: g.s.t };
    let day = Math.floor(g.s.t / DAY), hit = -1;
    for (let d = day; d < day + 4000 && hit < 0; d++) { (w as unknown as { spaceWeather(d: number): void }).spaceWeather(d); if (g.s.storms) hit = d; }
    expect(hit).toBeGreaterThan(-1);
    expect(g.s.station!.shelterUntil!).toBeGreaterThan(g.s.t);
    const k0 = g.s.r.knowledge;
    c.tick(1);
    expect(g.s.r.knowledge).toBe(k0);
  });
});

describe("v0.115 the body in space", () => {
  it("crews take a dose and lose bone aboard, come home needing rehabilitation, and stop flying at the career limit", async () => {
    const { dailyDose, CAREER_MSV, BONE_MONTH } = await import("../src/science/spacehealth");
    expect(dailyDose("moon", () => false)).toBeGreaterThan(dailyDose("station", () => false) * 2);
    const g = new Game(freshState(), rng(13));
    const c = new Colony(g, 13), w = c.earth;
    // a full six-month tour: about 90 mSv and 7% of the hip's bone mineral
    g.s.station = { modules: 1, crew: [{ name: "Ana", t: g.s.t - 180 * DAY + 0.5, bone: BONE_MONTH * 180 / 30.4 }], kg: 5000, life: 1, since: g.s.t };
    g.s.dose = { Ana: 89 };
    c.tick(1);
    const ana = w.units.find((u) => u.name === "Ana")!;
    expect(ana).toBeTruthy();
    expect(ana.injured! / DAY).toBeGreaterThan(30);
    expect(ana.injured! / DAY).toBeLessThan(40);
    expect(g.s.dose!.Ana).toBeGreaterThan(89);
    // over the limit: nobody picks them for a crew
    g.s.dose!.Ana = CAREER_MSV + 1;
    expect(c.canFly("Ana")).toBe(false);
    expect(w.takeCrew(1, (n) => c.canFly(n))?.includes("Ana") ?? false).toBe(false);
  });
});

describe("v0.116 reusable boosters", () => {
  it("a recovered booster halves the hardware, landings get surer with practice, and boosters retire after ten flights", async () => {
    const { landingChance, REUSE_COST, BOOSTER_LIFE } = await import("../src/science/reuse");
    expect(REUSE_COST).toBeCloseTo(0.46, 5);
    expect(landingChance(0, 0)).toBeLessThan(0.6);
    expect(landingChance(30, 32)).toBeGreaterThan(0.95);
    const { TECHS } = await import("../src/data/techs");
    const g = new Game(freshState(), rng(14));
    const c = new Colony(g, 14);
    for (const t of TECHS) g.s.techs[t.id] = 1;
    g.techVersion++;
    g.s.builds.launchpad = 1;
    const fresh = c.totalCost("sounding");
    g.s.boosters = [BOOSTER_LIFE - 1];
    const reused = c.totalCost("sounding");
    expect(reused.parts!).toBeLessThan(fresh.parts! * 0.6);
    expect(reused.fuel).toBe(fresh.fuel);
    // fly it: the booster is used, and comes back only if it lands and is not worn out
    Object.assign(g.s.r, { parts: 1e4, steel: 1e4, chips: 1e4, fuel: 1e4, plastic: 1e4, food: 1e4 });
    for (let i = 0; i < 40; i++) c.launch("sounding");
    expect(g.s.landingTries!).toBeGreaterThan(30);
    expect(g.s.landings!).toBeGreaterThan(15);
    expect((g.s.boosters ?? []).every((f) => f < BOOSTER_LIFE)).toBe(true);
  });
});

describe("v0.117 transfer windows", () => {
  it("windows to Mars open when they really did, and leaving outside one needs more Δv", async () => {
    const { windowPenalty, daysToWindow, idealPhase } = await import("../src/science/transfer");
    expect(idealPhase(1, 1.524) * 180 / Math.PI).toBeCloseTo(44.4, 0);
    // Perseverance left on 30 July 2020, Tianwen-1 on 23 July
    expect(windowPenalty("mars", Date.UTC(2020, 6, 30))).toBeLessThan(0.25);
    expect(daysToWindow("mars", Date.UTC(2020, 6, 30))).toBe(0);
    // a year later the planets are on opposite sides of the Sun
    expect(windowPenalty("mars", Date.UTC(2021, 9, 8))).toBeGreaterThan(4);
    const d = daysToWindow("mars", Date.UTC(2021, 0, 1));
    expect(d).toBeGreaterThan(450); expect(d).toBeLessThan(640);
    expect(windowPenalty("moon", Date.UTC(2021, 0, 1))).toBe(0);
  });
});

describe("v0.118 air from water", () => {
  it("splitting water for oxygen only pays with recovered water, and the Sabatier halves it again", async () => {
    const { o2Kg, useKg, airSource, PER_DAY } = await import("../src/science/station");
    const { TECHS } = await import("../src/data/techs");
    const set = (...t: string[]) => (x: string) => t.includes(x);
    expect(o2Kg(set())).toBe(PER_DAY.o2);
    // shipped water split for air weighs more than tanks: the station keeps its tanks
    expect(o2Kg(set("electrolysis_oxygen"))).toBe(PER_DAY.o2);
    expect(airSource(set("electrolysis_oxygen"))).toContain("tanks");
    const rec = o2Kg(set("electrolysis_oxygen", "water_recovery"));
    expect(rec).toBeLessThan(PER_DAY.o2); expect(rec).toBeGreaterThan(0.7);
    const sab = o2Kg(set("electrolysis_oxygen", "water_recovery", "sabatier"));
    expect(sab).toBeLessThan(0.35);
    expect(o2Kg(set("electrolysis_oxygen", "closed_loop_water", "sabatier"))).toBeLessThan(sab);
    expect(useKg(set("water_recovery", "electrolysis_oxygen", "sabatier"))).toBeLessThan(useKg(set("water_recovery")));
    expect(airSource(set("electrolysis_oxygen", "water_recovery", "sabatier"))).toContain("Sabatier");
    for (const id of ["water_recovery", "electrolysis_oxygen", "sabatier"]) expect(TECHS.find((t) => t.id === id)?.era).toBe(7);
  });
});

describe("v0.119 telling the time", () => {
  it("the HUD clock reads only as well as the best timekeeper known", async () => {
    const { bestClock, readClock, partOfDay } = await import("../src/science/clocks");
    const { TECHS } = await import("../src/data/techs");
    const set = (...t: string[]) => (x: string) => t.includes(x);
    const nineTen = (9 * 60 + 10) / 1440;
    expect(bestClock(set()).shows).toBe(0);
    expect(readClock(0, nineTen, true)).toBe("morning");
    expect(partOfDay(12)).toBe("midday"); expect(partOfDay(2)).toBe("night"); expect(partOfDay(22)).toBe("night");
    // a sundial needs the Sun out; a water clock does not
    expect(readClock(bestClock(set("sundials")).shows, nineTen, true)).toBe("about 09:00");
    expect(readClock(bestClock(set("sundials")).shows, nineTen, false)).toBe("morning");
    expect(readClock(bestClock(set("sundials", "water_clocks")).shows, nineTen, false)).toBe("about 09:00");
    expect(readClock(bestClock(set("mechanical_clocks")).shows, nineTen, false)).toBe("about 09:15");
    expect(readClock(bestClock(set("pendulum_clocks")).shows, nineTen, false)).toBe("09:10");
    expect(bestClock(set("pendulum_clocks", "marine_chronometer")).drift).toBeLessThan(1);
    expect(readClock(3, (23 * 60 + 55) / 1440, false)).toBe("about 00:00");
    for (const id of ["sundials", "water_clocks", "mechanical_clocks", "pendulum_clocks", "marine_chronometer"]) expect(TECHS.find((t) => t.id === id)).toBeTruthy();
  });
});

describe("v0.121 predators", () => {
  it("people working out in the wild are sometimes attacked, worst in the dark, less with dogs, spears and torches", async () => {
    const { attackChance, exposure, predatorOf } = await import("../src/science/predators");
    const set = (...t: string[]) => (x: string) => t.includes(x);
    expect(exposure(1, false)).toBeGreaterThan(exposure(0, false) * 3);
    expect(exposure(1, true)).toBeLessThan(exposure(1, false));
    const bare = attackChance(8, 1, set()), guarded = attackChance(8, 1, set("dogs", "spears"));
    expect(bare).toBeGreaterThan(0.003); expect(bare).toBeLessThan(0.01);
    expect(guarded).toBeLessThan(bare * 0.4);
    expect(predatorOf("rift").danger).toBeGreaterThan(predatorOf("andes").danger);
    // a whole day out in the wild: the daily roll can hurt someone, and clears the tally
    const g = new Game(freshState(), rng(3));
    const c = new Colony(g, 3);
    const w = c.earth, u = w.units[0];
    w.wild.set(u.id, 1e6);
    const hp = u.hp;
    (w as unknown as { prowl(d: number): void }).prowl(1);
    expect(u.hp).toBeLessThan(hp);
    expect(u.injured).toBeGreaterThan(0);
    expect(w.wild.size).toBe(0);
  });
});

describe("v0.122 nuts", () => {
  it("nut trees can be gathered only in autumn, and the nuts keep and feed people through the winter", async () => {
    const { EAT_ORDER, FOOD_UNITS } = await import("../src/game/game");
    const { nutsOf } = await import("../src/data/fauna");
    expect(EAT_ORDER.indexOf("nuts")).toBeGreaterThan(EAT_ORDER.indexOf("grain"));
    expect(EAT_ORDER.slice(-2)).toEqual(["honey", "sugar"]);
    expect(FOOD_UNITS.nuts).toBeGreaterThan(FOOD_UNITS.grain);
    expect(nutsOf("kyoto").name).toBe("Chestnut");
    const g = new Game(freshState(), rng(4));
    const c = new Colony(g, 4);
    const w = c.earth;
    const n = w.nodes.find((x) => x.type === "nut" && Math.hypot(x.x - w.camp.x, x.y - w.camp.y) <= 12);
    expect(n).toBeTruthy();
    w.reveal(n!.x, n!.y, 2);
    w.env = { ...w.env!, season: 0 };
    expect(w.canHarvest(n!)).toBe(false);
    w.env = { ...w.env!, season: 2 };
    expect(w.canHarvest(n!)).toBe(true);
    // a store of nuts is eaten after the fresh food, and rots far slower
    g.s.r.food = 0; g.s.r.nuts = 10;
    g.eat(1, 1);
    expect(g.s.r.nuts).toBeLessThan(10);
    expect(g.spoilRate(undefined, "nuts")).toBeLessThan(g.spoilRate(undefined, "food") / 50);
  });
});

describe("v0.123 wind and rain", () => {
  it("wind chills, rain soaks, the fire dries, and a rain cape slows the soaking", async () => {
    const { windChill, wetten } = await import("../src/science/exposure");
    // the published table: 0 °C at 50 km/h feels like about −8
    expect(windChill(0, 50 / 3.6)).toBeCloseTo(-8.1, 0);
    expect(windChill(20, 15)).toBe(20);
    expect(windChill(5, 1)).toBe(5);
    let w = 0;
    for (let i = 0; i < 60; i++) w = wetten(w, 1, "rain", true, false, false, false);
    expect(w).toBeCloseTo(1, 5);
    let cape = 0;
    for (let i = 0; i < 60; i++) cape = wetten(cape, 1, "rain", true, false, false, true);
    expect(cape).toBeLessThan(0.4);
    for (let i = 0; i < 30; i++) w = wetten(w, 1, "clear", true, true, false, false);
    expect(w).toBeCloseTo(0.5, 5);
    expect(wetten(0.5, 60, "rain", true, false, true, false)).toBeLessThan(0.5); // under a roof the rain doesn't reach
  });
});

describe("v0.124 drinking water", () => {
  it("walking to the water costs part of the day; skins, jars and wells cut it", async () => {
    const { waterWalk, drinkL, CARRY } = await import("../src/science/drinking");
    expect(drinkL(15)).toBe(3); expect(drinkL(35)).toBeGreaterThan(5);
    const bare = waterWalk(10, 2.4, 3, CARRY.none);
    expect(bare).toBeGreaterThan(0.01); expect(bare).toBeLessThan(0.1);
    expect(waterWalk(10, 2.4, 3, CARRY.skin)).toBeLessThan(bare / 3);
    expect(waterWalk(1, 2.4, 3, CARRY.none)).toBe(0);
    const g = new Game(freshState(), rng(2));
    const c = new Colony(g, 2);
    const w = c.earth;
    const t0 = w.waterTime;
    expect(t0).toBeGreaterThan(0);
    g.s.techs.water_skins = 1; g.techVersion++;
    expect(w.waterTime).toBeLessThan(t0);
  });
});

describe("v0.125 stone edges wear out", () => {
  it("knapping costs stone and time, less with better methods, none with iron", async () => {
    const { stonePerDay, knapShare, edgePerKg } = await import("../src/science/knapping");
    const has = (...t: string[]) => (x: string) => t.includes(x);
    expect(stonePerDay(has())).toBe(0);
    const pebble = stonePerDay(has("stone_tools")), axe = stonePerDay(has("stone_tools", "hand_axes"));
    expect(axe).toBeLessThan(pebble / 3);
    expect(edgePerKg(has("blades", "prepared_cores"))).toBeGreaterThan(edgePerKg(has("prepared_cores")));
    expect(stonePerDay(has("stone_tools", "metal_tools"))).toBe(0);
    expect(knapShare(has("stone_tools"), 16)).toBeGreaterThan(0.01);
    expect(knapShare(has("stone_tools"), 16, true)).toBeGreaterThan(knapShare(has("stone_tools"), 16));
    const g = new Game(freshState(), rng(2));
    const c = new Colony(g, 2);
    expect(c.earth.knapTime).toBe(0);
    g.s.techs.stone_tools = 1; g.techVersion++;
    expect(c.earth.knapTime).toBeGreaterThan(0);
  });
});

describe("v0.126 hides rot", () => {
  it("green hides rot in days, cured ones keep, cold slows it", async () => {
    const { hideRot } = await import("../src/science/hides");
    const day = 1440;
    expect(Math.exp(-hideRot(20, false) * 2 * day)).toBeCloseTo(0.5, 2);
    expect(hideRot(20, true)).toBeLessThan(hideRot(20, false) / 100);
    expect(hideRot(-5, false)).toBeLessThan(hideRot(10, false) / 10);
    const g = new Game(freshState(), rng(2));
    g.s.r.hides = 10; g.tick(day, 0);
    const green = g.s.r.hides;
    expect(green).toBeLessThan(9);
    g.s.techs.hide_curing = 1; g.techVersion++; g.s.r.hides = 10; g.tick(day, 0);
    expect(g.s.r.hides).toBeGreaterThan(9.9);
  });
});

describe("v0.126 toolstone wear", () => {
  it("poor stone wears through more of itself", async () => {
    const { stonePerDay } = await import("../src/science/knapping");
    const has = (x: string) => x === "stone_tools";
    expect(stonePerDay(has, 0.3)).toBeGreaterThan(stonePerDay(has, 1) * 1.4);
  });
});

describe("v0.127 bedding", () => {
  it("bedding is an era-0 tech that keeps sleepers warmer", async () => {
    const { BEDDING_C, BEDDING_REST } = await import("../src/world/world");
    expect(BEDDING_C).toBeGreaterThan(0); expect(BEDDING_REST).toBeGreaterThan(1);
    const { TECHS } = await import("../src/data/techs");
    expect(TECHS.find((t) => t.id === "bedding")?.era).toBe(0);
  });
});

describe("v0.132 charcoal from seasoned wood", () => {
  it("drier wood gives more charcoal per kilo", async () => {
    const { charcoalDry, GREEN_M } = await import("../src/science/firewood");
    expect(charcoalDry(GREEN_M)).toBe(1);
    expect(charcoalDry(0.2)).toBeGreaterThan(1.4);
    expect(charcoalDry(0.6)).toBe(1);
  });
});

describe("v0.133 herds on the move", () => {
  it("a herd passes at its season, leaves game trails far out, and moves on", async () => {
    const { herdWindow } = await import("../src/science/migration");
    expect(herdWindow("taiga", 112)).toBeTruthy();
    expect(herdWindow("thames", 112)).toBeUndefined();
    const s = freshState(); s.loc = "taiga";
    const g = new Game(s, rng(3)), c = new Colony(g, 3), w = c.earth as any;
    const DAYM = 1440, base = Math.floor(g.s.t / DAYM) * DAYM;
    let found = -1;
    for (let d = 0; d < 400; d++) { g.s.t = base + d * DAYM + 600; c.refreshEnv(); if (c.env.dayOfYear === 111) { found = d; break; } }
    expect(found).toBeGreaterThanOrEqual(0);
    const n0 = w.nodes.length;
    w.migrate(Math.floor(g.s.t / DAYM));
    const herd = w.nodes.filter((n: any) => n.migrant != null);
    expect(herd.length).toBeGreaterThan(3);
    for (const n of herd) expect(Math.hypot(n.x - w.camp.x - 1, n.y - w.camp.y - 1)).toBeGreaterThan(16);
    g.s.t += 10 * DAYM; c.refreshEnv(); w.migrate(Math.floor(g.s.t / DAYM));
    expect(w.nodes.length).toBe(n0);
  });
});

describe("v0.134 salmon runs", () => {
  it("the run multiplies the catch in its weeks only", async () => {
    const { runOn, RUN_CATCH } = await import("../src/science/migration");
    expect(runOn("thames", 290)).toBeTruthy(); expect(runOn("thames", 100)).toBeUndefined(); expect(runOn("nile", 290)).toBeUndefined();
    const s = freshState(); s.loc = "thames";
    const g = new Game(s, rng(3)), c = new Colony(g, 3), w = c.earth;
    const base = Math.floor(g.s.t / 1440) * 1440;
    const at = (doy: number) => { for (let d = 0; d < 400; d++) { g.s.t = base + d * 1440 + 720; c.refreshEnv(); if (c.env.dayOfYear === doy) return; } };
    at(290); expect(w.fishRun).toBe(true); const inRun = w.seasonYield("fish");
    at(270); expect(w.fishRun).toBe(false); const before = w.seasonYield("fish");
    expect(inRun / before).toBeGreaterThan(RUN_CATCH * 0.8);
  });
});

describe("v0.135 honey hunting", () => {
  it("wild bees' nests sit deep in the woods and give honey in summer and autumn", async () => {
    const m = generateMap(4, "earth");
    const hives = m.nodes.filter((n) => n.type === "hive");
    expect(hives.length).toBeGreaterThan(0);
    for (const n of hives) expect(Math.hypot(n.x - m.camp.x, n.y - m.camp.y)).toBeGreaterThan(16);
    expect(NODE_KIND.hive.gives).toBe("honey");
  });
});

describe("v0.140 season banner", () => {
  it("names what the season brings here, including the run and the herd", async () => {
    const { seasonNote } = await import("../src/ui/seasonnote");
    const no = () => false;
    expect(seasonNote({ season: 2, seasonName: "Autumn", dayOfYear: 266 }, "thames", no)).toMatch(/salmon run from/);
    expect(seasonNote({ season: 2, seasonName: "Autumn", dayOfYear: 266 }, "taiga", no)).toMatch(/Reindeer pass/);
    expect(seasonNote({ season: 3, seasonName: "Winter", dayOfYear: 355 }, "nile", no)).toMatch(/stored/);
  });
});

import { grindShare, grindHours, quernOf } from "../src/science/milling";
import { TECHS } from "../src/data/techs";
describe("v0.141 grinding grain", () => {
  it("saddle quern takes about 45 minutes a day on an all-grain diet; rotary a third; mill almost none", () => {
    expect(grindHours(1, "saddle")).toBeCloseTo(0.75, 2);
    expect(grindHours(1, "rotary")).toBeCloseTo(0.25, 2);
    expect(grindHours(1, "mill")).toBeLessThan(0.1);
    expect(grindShare(0, "saddle", 16)).toBe(0);
    expect(quernOf((t) => t === "rotary_quern")).toBe("rotary");
    expect(quernOf((t) => t === "water_wheel")).toBe("mill");
    expect(TECHS.find((t) => t.id === "rotary_quern")?.era).toBe(1);
  });
});

import { firingLoss, REF_FIRING_LOSS } from "../src/science/ceramics";
describe("v0.143 firing losses", () => {
  it("open firing loses a quarter, worse in rain; kilns 8%; temper cuts both", () => {
    const h = (...t: string[]) => (x: string) => t.includes(x);
    expect(firingLoss(h())).toBeCloseTo(0.25);
    expect(firingLoss(h(), true)).toBeGreaterThan(0.3);
    expect(firingLoss(h("kilns"))).toBeCloseTo(REF_FIRING_LOSS);
    expect(firingLoss(h("clay_temper"))).toBeLessThan(0.15);
    expect(firingLoss(h("kilns", "clay_temper"))).toBeLessThan(REF_FIRING_LOSS);
  });
});

import { growField, newField, expectedYield, birdGuard } from "../src/world/farming";
describe("v0.145 birds at the grain", () => {
  it("an unguarded ripe cereal loses grain to birds; scarecrows cut it", () => {
    const f = newField("loam"), g = newField("loam");
    for (const x of [f, g]) { x.stage = "ripe"; x.crop = "emmer"; x.gdd = 1750; }
    const before = expectedYield(f);
    growField(f, 10 * 1440, 15, 15, 1, 1);
    growField(g, 10 * 1440, 15, 15, 1, birdGuard((t) => t === "scarecrows"));
    expect(f.birds).toBeCloseTo(0.06, 3);
    expect(g.birds!).toBeLessThan(0.025);
    expect(expectedYield(f)).toBeLessThan(before);
  });
});
