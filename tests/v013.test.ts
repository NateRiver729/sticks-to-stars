// v0.13: water. Wells and the rock they're dug in, dirty water and dysentery, soil water and drought,
// ditches from the river, and floods that drown crops but leave silt.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng, Tile } from "../src/world/map";
import { AQUIFER, WATER_PER_PERSON } from "../src/data/water";
import { ROCKS } from "../src/science/rocks";
import { DAY } from "../src/core/calendar";
import { dryness, expectedYield, floodField, newField, waterFactor, waterField } from "../src/world/farming";

function setup(seed = 4) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  g.s.r.food = 1300;
  return { g, c, w: c.earth };
}

describe("v0.13 wells", () => {
  it("has an aquifer for every rock, with gravel and limestone best and granite poorest", () => {
    for (const r of ROCKS) expect(AQUIFER[r.id], r.id).toBeTruthy();
    expect(AQUIFER.alluvium.yield).toBeGreaterThan(AQUIFER.granite.yield * 5);
    expect(AQUIFER.limestone.yield).toBeGreaterThan(AQUIFER.shale.yield);
    expect(AQUIFER.alluvium.depth).toBeLessThan(AQUIFER.limestone.depth);
    // a well serves somewhere between a hamlet and a village
    for (const a of Object.values(AQUIFER)) {
      expect(a.yield / WATER_PER_PERSON).toBeGreaterThanOrEqual(25);
      expect(a.yield / WATER_PER_PERSON).toBeLessThanOrEqual(400);
    }
  });

  it("wells give clean water by the rock they're in, and clean water stops the sickness", () => {
    const { g, c, w } = setup();
    for (let i = 0; i < 3; i++) g.gainXP(1000);
    g.s.builds.house = 5;
    while (w.workers.length < 6) c.tick(1);
    const people = Math.max(1, w.workers.length);
    expect(w.cleanWater).toBe(0);
    expect(w.sickRate).toBeGreaterThan(0);
    g.s.techs.pottery = 1; g.s.techs.wells = 1;
    Object.assign(g.s.r, { stones: 100, wood: 100 });
    expect(w.autoPlace("well")).toBeTruthy();
    const b = w.buildings.find((x) => x.kind === "well")!;
    expect(w.wellServes(b)).toBe(Math.floor(AQUIFER[w.rockAt(b.x, b.y).id].yield / WATER_PER_PERSON));
    expect(w.cleanWater).toBeCloseTo(Math.min(1, w.wellServes(b) / people));
    if (w.cleanWater >= 1) expect(w.sickRate).toBe(0);
    g.s.techs.water_treatment = 1;
    expect(w.cleanWater).toBe(1);
  });

  it("dirty water makes people sick: they rest, lose health, and get better", () => {
    const { g, c, w } = setup();
    const u = w.workers[0];
    u.sick = 1.5 * DAY;
    const hp = u.hp;
    for (let t = 0; t < 600; t++) { g.s.r.food = 1300; c.tick(1); }
    expect(u.ailing).toBe("sick");
    expect(u.hp).toBeLessThan(hp);
    for (let t = 0; t < 2 * DAY; t++) { g.s.r.food = 1300; c.tick(1); }
    expect(u.sick).toBeUndefined();
    // sanitation cuts it by 70%
    const before = w.sickRate;
    g.s.techs.sanitation = 1;
    expect(w.sickRate).toBeCloseTo(before * 0.3);
  });
});

describe("v0.13 soil water", () => {
  it("dries out in hot weather without rain, and a dry spell cuts the harvest", () => {
    const f = newField("sandstone");
    f.stage = "growing"; f.crop = "barley";
    const wet = { ...f };
    for (let d = 0; d < 40; d++) waterField(f, DAY, 0, 28, false);
    expect(f.water).toBeLessThan(5);
    expect(dryness(f)).toBeLessThan(0.2);
    expect(waterFactor(f)).toBeLessThan(0.7);
    for (let d = 0; d < 40; d++) waterField(wet, DAY, 8, 28, false);
    expect(waterFactor(wet)).toBeCloseTo(1, 2);
    expect(expectedYield(f)).toBeLessThan(expectedYield(wet));
    // ditches keep it from drying out
    const ditch = newField("sandstone");
    ditch.stage = "growing"; ditch.crop = "barley";
    for (let d = 0; d < 40; d++) waterField(ditch, DAY, 0, 28, true);
    expect(waterFactor(ditch)).toBe(1);
  });

  it("deep river soil holds more water than thin sandstone soil", () => {
    expect(newField("alluvium").awc!).toBeGreaterThan(newField("sandstone").awc! * 2);
  });

  it("ditches need the know-how, water nearby and a farmer", () => {
    const { g, w } = setup();
    g.s.techs.farming = 1;
    Object.assign(g.s.r, { wood: 100, stones: 100 });
    w.autoPlace("farm");
    const b = w.buildings.find((x) => x.kind === "farm")!;
    expect(w.irrigated(b)).toBe(false);
    g.s.techs.irrigation = 1;
    w.assign("farmer", 1);
    w.workers[0].building = b.uid;
    expect(w.irrigated(b)).toBe(w.distToWater(b.x + 1, b.y + 1) <= 10);
  });

  it("measures distance to the nearest river or lake", () => {
    const { w } = setup();
    const i = w.tiles.findIndex((t) => t === Tile.Water);
    expect(w.distToWater(i % w.w, Math.floor(i / w.w))).toBe(0);
    const j = w.tiles.findIndex((t, k) => t !== Tile.Water && w.tiles[k - 1] === Tile.Water);
    expect(w.distToWater(j % w.w, Math.floor(j / w.w))).toBe(1);
  });
});

describe("v0.13 floods", () => {
  it("drown the crop but leave silt", () => {
    const f = newField("alluvium");
    f.stage = "growing"; f.crop = "emmer";
    const n = f.n;
    expect(floodField(f)).toBe("emmer");
    expect(f.stage).toBe("fallow");
    expect(f.n).toBeGreaterThan(n);
    expect(f.water).toBe(f.awc);
  });

  it("come after heavy rain, cover low land by the river, slow people, and go down again", () => {
    const { g, c, w } = setup();
    const before = w.flooded.size;
    expect(before).toBe(0);
    w.rainRecent = 80;
    c.tick(1);
    const any = w.tiles.some((t, i) => (t === 1 || t === 2) && w.distToWater(i % w.w, (i / w.w) | 0) <= 2 && ROCKS[w.rock[i]].id === "alluvium");
    expect(w.flooded.size > 0).toBe(any);
    if (any) {
      const i = [...w.flooded][0];
      expect(w.groundSpeed(i % w.w, (i / w.w) | 0)).toBeLessThan(0.5);
      w.rainRecent = 0;
      g.s.t = w.floodUntil + 1;
      c.tick(1);
      expect(w.flooded.size).toBe(0);
    }
  });
});

describe("v0.13 saves", () => {
  it("keep sickness", () => {
    const { g, c, w } = setup();
    w.workers[0].sick = 1234;
    const c2 = new Colony(new Game(JSON.parse(JSON.stringify(g.s))), 4, JSON.parse(JSON.stringify(c.serialize())));
    expect(c2.earth.workers[0].sick).toBe(1234);
  });
});
