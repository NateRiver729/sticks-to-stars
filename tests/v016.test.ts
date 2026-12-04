// v0.16: water, wind and steam. Wheels on the bank, windmills, steam engines and the machines they drive.
import { stepIce } from "../src/science/ice";
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng, Tile } from "../src/world/map";
import { moment, DAY } from "../src/core/calendar";
import { LOCATIONS } from "../src/data/locations";
import { ENGINES, FUEL_MJ, POWER_USE, WHEELS, WIND } from "../src/data/power";
import type { PlacedBuilding } from "../src/world/world";

function setup(seed = 4) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  for (const t of ["stone_tools", "the_wheel", "pottery", "kilns", "masonry", "water_wheel", "smelting", "mining", "charcoal_burning", "carpentry", "metal_tools", "windmills"]) g.s.techs[t] = 1;
  Object.assign(g.s.r, { food: 1300, wood: 2000, stones: 1000, bricks: 500, metal: 500, fiber: 500, clay: 500 });
  g.s.builds.house = 5;
  return { g, c, w: c.earth };
}
type W = ReturnType<typeof setup>["w"];
/** first free spot (nearest the camp) where this can go */
function spot(w: W, kind: string, ok: (x: number, y: number) => boolean = () => true) {
  const out: { x: number; y: number }[] = [];
  for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.w - 1; x++) if (w.canPlace(kind, x, y) && ok(x, y)) out.push({ x, y });
  out.sort((a, b) => Math.hypot(a.x - w.camp.x, a.y - w.camp.y) - Math.hypot(b.x - w.camp.x, b.y - w.camp.y));
  return out[0];
}
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;

describe("v0.16 wind", () => {
  it("blows around each place's mean, harder in storms and calmer in fog", () => {
    for (const loc of LOCATIONS) {
      let sum = 0, n = 0;
      for (let d = 0; d < 365; d++) for (const h of [0.1, 0.4, 0.7]) { sum += moment({ t: d * DAY + h * DAY, seed: 7, loc: loc.id }).wind; n++; }
      expect(sum / n, loc.id).toBeGreaterThan(loc.wind * 0.75);
      expect(sum / n, loc.id).toBeLessThan(loc.wind * 1.35);
    }
    const storms: number[] = [], fogs: number[] = [], all: number[] = [];
    for (let d = 0; d < 2000; d++) {
      const m = moment({ t: d * DAY + 0.5 * DAY, seed: 3, loc: "thames" });
      all.push(m.wind);
      if (m.weather === "storm") storms.push(m.wind);
      if (m.weather === "fog") fogs.push(m.wind);
    }
    const mean = (a: number[]) => a.reduce((x, y) => x + y, 0) / a.length;
    if (storms.length) expect(mean(storms)).toBeGreaterThan(mean(all));
    if (fogs.length) expect(mean(fogs)).toBeLessThan(mean(all));
  });

  it("windmills give ½ρAv³Cp: nothing in a calm, eight times the power for twice the wind, furled in a gale", () => {
    const { w } = setup();
    expect(w.windPower(2)).toBe(0);
    expect(w.windPower(WIND.furl + 1)).toBe(0);
    expect(w.windPower(8) / w.windPower(4)).toBeCloseTo(8, 1);
    expect(w.windPower(14)).toBe(WIND.rated);
    // a 20 m mill in a 6 m/s breeze makes a few kilowatts (Athens is near sea level)
    expect(w.windPower(6)).toBeGreaterThan(3);
    expect(w.windPower(6)).toBeLessThan(7);
  });
});

describe("v0.16 water wheels", () => {
  it("go only on a river bank, and give ρgQhη: more once millwrights add a fall", () => {
    const { g, w } = setup();
    const inland = spot(w, "hut", (x, y) => w.distToWater(x, y) > 3);
    if (inland) expect(w.canPlace("waterwheel", inland.x, inland.y)).toBe(false);
    const bank = spot(w, "waterwheel");
    expect(bank).toBeTruthy();
    expect(w.place("waterwheel", bank.x, bank.y)).toBe(true);
    const b = placed(w, "waterwheel");
    const k = WHEELS.undershot;
    expect(w.wheelKind(b).id).toBe("undershot");
    expect(w.primePower(b)).toBeCloseTo((1000 * 9.81 * k.flow * k.head * k.eff * w.riverFlow()) / 1000, 5);
    const under = w.primePower(b);
    g.s.techs.millwrighting = 1;
    expect(w.primePower(b)).toBeGreaterThan(under * 1.5);
  });

  it("stop when the river freezes", () => {
    const { g, w } = setup();
    g.s.loc = "taiga";
    const bank = spot(w, "waterwheel")!;
    w.place("waterwheel", bank.x, bank.y);
    const b = placed(w, "waterwheel");
    // v0.90: two days at -30 °C put 17 cm of ice on the river (Stefan's law); the thaw clears it
    w.riverIce = stepIce(0, -30, 2);
    expect(w.primePower(b)).toBe(0);
    w.riverIce = stepIce(w.riverIce, 12, 5);
    w.env = { ...w.env!, meanC: 12 };
    expect(w.primePower(b)).toBeGreaterThan(0);
  });
});

describe("v0.16 steam engines", () => {
  it("need an engine man and fuel, and burn it by their efficiency", () => {
    const { g, c, w } = setup();
    g.s.techs.coal = 1; g.s.techs.engineering = 1; g.s.techs.steam_power = 1;
    g.s.r.coal = 5000;
    const at = spot(w, "steamengine")!;
    expect(w.place("steamengine", at.x, at.y)).toBe(true);
    const e = placed(w, "steamengine");
    expect(w.primePower(e)).toBe(0); // nobody to fire it
    w.assignTo(w.workers[0], e, "engineman");
    for (let t = 0; t < 400 && !w.engineCrewed(e); t++) { g.s.r.food = 1300; c.tick(1); }
    expect(w.primePower(e)).toBe(ENGINES[0].kW);
    // Newcomen: about 1.5 tonnes of coal a day at full power
    expect(w.engineBurn("coal")).toBeCloseTo((4000 * 86400) / (0.008 * 29e6), 3);
    expect(w.engineBurn("coal")).toBeGreaterThan(1000);
    const newcomen = w.engineBurn("coal") / ENGINES[0].kW;
    g.s.techs.thermometer = 1; g.s.techs.watt_engine = 1;
    expect(w.engineKind().id).toBe("watt");
    expect(w.engineBurn("coal") / w.engineKind().kW).toBeLessThan(newcomen / 3);
    // seasoned wood has half the heat of coal, so twice as much goes in (v0.98: green wood more again)
    g.s.grade.woodM = 0.2;
    expect(w.engineBurn("wood")).toBeCloseTo(w.engineBurn("coal") * (FUEL_MJ.coal / FUEL_MJ.wood), 3);
  });

  it("only burn fuel for the power they give", () => {
    const { g, c, w } = setup();
    g.s.techs.coal = 1; g.s.techs.engineering = 1; g.s.techs.steam_power = 1;
    g.s.r.coal = 5000;
    const at = spot(w, "steamengine")!;
    w.place("steamengine", at.x, at.y);
    const e = placed(w, "steamengine");
    w.assignTo(w.workers[0], e, "engineman");
    for (let t = 0; t < 600; t++) { g.s.r.food = 1300; c.tick(1); }
    expect(g.s.r.coal).toBeCloseTo(5000, 3); // nothing to drive
  });
});

describe("v0.16 power to machines", () => {
  it("drives machines only in reach, speeds up their workers, and the grid takes it anywhere", () => {
    const { g, c, w } = setup();
    const bank = spot(w, "waterwheel")!;
    w.place("waterwheel", bank.x, bank.y);
    const wheel = placed(w, "waterwheel");
    // a kiln right beside the wheel
    const near = spot(w, "kiln", (x, y) => w.gap(wheel, { uid: -1, kind: "kiln", x, y }) <= 2)!;
    expect(near).toBeTruthy();
    w.place("kiln", near.x, near.y);
    const kiln = placed(w, "kiln");
    w.assignTo(w.workers[0], kiln, "brickmaker");
    for (let t = 0; t < 600 && !w.powerIn.get(kiln.uid); t++) { g.s.r.food = 1300; c.tick(1); }
    expect(w.powerIn.get(kiln.uid)).toBeGreaterThan(0);
    expect(w.powerShare(kiln)).toBeCloseTo(Math.min(1, w.primePower(wheel) / POWER_USE.kiln.kW), 3);
    expect(w.powerUsed.get(wheel.uid)).toBeCloseTo(w.powerIn.get(kiln.uid)!, 5);
    // a kiln far away gets nothing until there's electricity
    const far = spot(w, "kiln", (x, y) => w.gap(wheel, { uid: -1, kind: "kiln", x, y }) > 6);
    if (far) {
      w.place("kiln", far.x, far.y);
      const k2 = placed(w, "kiln");
      w.assignTo(w.workers[1] ?? w.workers[0], k2, "brickmaker");
      for (let t = 0; t < 400; t++) { g.s.r.food = 1300; c.tick(1); }
      expect(w.powerIn.get(k2.uid) ?? 0).toBe(0);
      g.s.techs.electricity = 1;
      expect(w.powerReach(k2)).toBe(Infinity);
    }
  });

  it("mine pumps lift what their power allows, less the deeper the mine", () => {
    const { w } = setup();
    expect(w.liftPerDay(4, 50)).toBeCloseTo((4000 * 86400 * 0.5) / (1000 * 9.81 * 50), 3);
    expect(w.liftPerDay(4, 100)).toBeCloseTo(w.liftPerDay(4, 50) / 2, 5);
    expect(w.liftPerDay(0, 50)).toBe(0);
  });
});

describe("v0.16 saves", () => {
  it("keep wheels, mills and engines, and the power comes back the same", () => {
    const { g, c, w } = setup();
    const bank = spot(w, "waterwheel")!;
    w.place("waterwheel", bank.x, bank.y);
    const at = spot(w, "windmill")!;
    w.place("windmill", at.x, at.y);
    c.tick(1);
    const c2 = new Colony(new Game(JSON.parse(JSON.stringify(g.s))), 4, JSON.parse(JSON.stringify(c.serialize())));
    c2.tick(1); c.tick(1);
    const w2 = c2.earth;
    for (const kind of ["waterwheel", "windmill"]) {
      const a = placed(w, kind), b = placed(w2, kind);
      expect(b).toMatchObject({ x: a.x, y: a.y });
      expect(w2.primePower(b)).toBeCloseTo(w.primePower(a), 5);
    }
    expect(Tile.Water).toBe(0);
  });
});
