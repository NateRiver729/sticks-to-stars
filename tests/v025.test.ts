// v0.25: logistics and vehicles. Road-load physics against hand calculations, then wagonways,
// trains and lorries hauling in the colony.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { PlacedBuilding } from "../src/world/world";
import { BUILDING } from "../src/data/buildings";
import { VEHICLE } from "../src/data/vehicles";
import { CRR, fuelKg, maxTrainKg, roadLoad, topSpeed, G } from "../src/science/vehicles";

type W = Colony["earth"];
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;

describe("v0.25 the physics of hauling", () => {
  it("adds up rolling resistance and air drag", () => {
    // 10 t on a road (Crr 0.012) at 10 m/s: 0.012·10000·9.81 + ½·1.225·4·100 = 1177 + 245 N
    expect(roadLoad(10000, 0.012, 10, 4)).toBeCloseTo(0.012 * 10000 * G + 0.5 * 1.225 * 4 * 100, 6);
    // at top speed the power at the wheels equals F·v
    const v = topSpeed(30, 6000, 0.02);
    expect(roadLoad(6000, 0.02, v) * v).toBeCloseTo(30000 * 0.85, -1);
  });
  it("rolls steel on steel about thirty times easier than a wheel on gravel", () => {
    expect(CRR.gravel / CRR.rail).toBeGreaterThan(10);
    // a 40 t engine with μ = 0.25 could start well over a thousand tonnes on level track
    expect(maxTrainKg(40000, 0.25)).toBeGreaterThan(1e6);
    // and moving a tonne a kilometre by rail costs a small fraction of the road's fuel
    expect(fuelKg(1000, CRR.rail, 1000, 0.3, 42.6) / fuelKg(1000, CRR.gravel, 1000, 0.3, 42.6)).toBeLessThan(0.1);
  });
  it("gives each vehicle a sensible load for its power", () => {
    // a horse's 750 W at its pace pulls the loaded wagon on oak rails (Crr about 0.006) but not on a road
    const ww = VEHICLE.wagonway, pull = ww.animal!.W / ww.animal!.pace;
    expect(pull).toBeGreaterThan(0.006 * (ww.mass + ww.payload) * G);
    expect(pull).toBeLessThan(CRR.gravel * (ww.mass + ww.payload) * G);
    // a loaded steam train still makes a reasonable speed on rails
    const s = VEHICLE.steam_loco;
    expect(topSpeed(s.kW, s.mass + s.payload, CRR.rail)).toBeGreaterThan(8);
  });
});

describe("v0.25 in the colony", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "mining", "metal_tools", "carpentry", "farming", "animal_husbandry", "the_wheel", "ox_carts", "smelting", "charcoal_burning", "coal", "steam_power", "steel", "railways", "wagonways", "oil_drilling", "refining", "combustion_engine", "motor_vehicles"]) g.s.techs[t] = 1;
    g.techVersion++;
    Object.assign(g.s.r, { food: 1300, wood: 20000, stones: 5000, bricks: 2000, clay: 500, coal: 3000, steel: 20000, copper: 500, fuel: 500 });
    g.s.builds.house = 5; g.s.builds.warehouse = 100; g.s.level = 8; c.earth.syncUnits();
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };
  /** a works east of the store with a straight line of rails between (clearing any trees or stones in the way) */
  function line(w: W, kind: string) {
    const store = w.buildings.find((b) => BUILDING[b.kind].storage)!;
    const size = BUILDING[store.kind].size;
    for (let dy = 0; dy < 8; dy++) {
      const ry = store.y + size + dy, x0 = store.x, x1 = store.x + size + 14;
      const clear = (x: number, y: number) => { w.nodes = w.nodes.filter((n) => !(n.x === x && n.y === y)); };
      let ok = true;
      for (let x = x0; x < x1; x++) if (w.blocks(w.tileAt(x, ry)) || w.buildingAt(x, ry)) ok = false;
      for (let yy = store.y + size; yy < ry; yy++) if (w.blocks(w.tileAt(x0, yy)) || w.buildingAt(x0, yy)) ok = false;
      if (!ok) continue;
      for (const ky of [ry + 1, ry - 2]) {
        const kx = x1 - 2;
        for (let y = ky; y < ky + 2; y++) for (let x = kx; x < kx + 2; x++) clear(x, y);
        if (!w.canPlace("kiln", kx, ky)) continue;
        for (let x = x0; x < x1; x++) { clear(x, ry); w.buildRoad(kind, x, ry); }
        for (let yy = store.y + size; yy < ry; yy++) { clear(x0, yy); w.buildRoad(kind, x0, yy); }
        w.place("kiln", kx, ky);
        return placed(w, "kiln");
      }
    }
    return undefined;
  }

  it("haulers take a horse and wagon down a wagonway: tonnes per trip instead of a cart's load", () => {
    const s = setup(), { g, w } = s;
    const kiln = line(w, "wagonway")!;
    expect(kiln).toBeTruthy();
    expect(w.railRoute(kiln, "any")).toBeTruthy();
    expect(w.railRoute(kiln, "steel")).toBeUndefined();
    w.pileOf(kiln.uid).bricks = 3000; g.s.r.bricks = 0;
    w.assign("hauler", 1);
    let most = 0, rode = false;
    for (let t = 0; t < 300; t++) { run(s, 1); for (const u of w.units) { if (u.vehicle === "wagonway") rode = true; if (u.carry && u.vehicle === "wagonway") most = Math.max(most, u.carry.amt); } }
    expect(rode).toBe(true);
    expect(most).toBeGreaterThan(1000);
    expect(g.s.r.bricks).toBeGreaterThan(1000);
  });

  it("a steam train hauls on steel rails and burns coal for the trip; with no engine shed it's a wagon", () => {
    const s = setup(), { g, w } = s;
    const kiln = line(w, "rail")!;
    expect(kiln).toBeTruthy();
    w.pileOf(kiln.uid).bricks = 30000; g.s.r.bricks = 0;
    w.assign("hauler", 1);
    run(s, 60);
    expect(w.units.some((u) => u.vehicle === "wagonway")).toBe(true); // no shed yet: horse wagons on the steel rails
    // an engine shed somewhere near camp
    let placedShed = false;
    for (let y = w.camp.y - 12; y < w.camp.y + 12 && !placedShed; y++) for (let x = w.camp.x - 12; x < w.camp.x + 12 && !placedShed; x++) if (w.canPlace("engineshed", x, y)) placedShed = w.place("engineshed", x, y);
    expect(placedShed).toBe(true);
    const coal0 = g.s.r.coal;
    let most = 0;
    for (let t = 0; t < 400; t++) { run(s, 1); for (const u of w.units) if (u.carry && u.vehicle === "steam_loco") most = Math.max(most, u.carry.amt); }
    expect(most).toBeGreaterThan(10000);
    expect(g.s.r.coal).toBeLessThan(coal0);
  });

  it("a garage's lorries carry three tonnes, and a steel body and diesel engine change what they can do", () => {
    const s = setup(), { g, w } = s;
    let ok = false;
    for (let y = w.camp.y - 12; y < w.camp.y + 12 && !ok; y++) for (let x = w.camp.x - 12; x < w.camp.x + 12 && !ok; x++) if (w.canPlace("garage", x, y)) ok = w.place("garage", x, y);
    expect(ok).toBe(true);
    const gar = placed(w, "garage");
    const std = w.vehicleStats("lorry", gar.uid);
    expect(std.payload).toBe(3000);
    expect(std.fuel).toBe("fuel");
    // a lorry on open ground is slower than on paving, and both beat walking
    const slow = w.speedOn("lorry", gar.uid, w.camp.x, w.camp.y, 3000);
    expect(slow).toBeGreaterThan(1.39);
    expect(slow).toBeLessThanOrEqual(std.cap);
    w.autoPlace("kiln");
    const kiln = placed(w, "kiln");
    w.pileOf(kiln.uid).bricks = 5000; g.s.r.bricks = 0;
    w.assign("hauler", 1);
    const fuel0 = g.s.r.fuel;
    let most = 0;
    for (let t = 0; t < 200; t++) { run(s, 1); for (const u of w.units) if (u.carry && u.vehicle === "lorry") most = Math.max(most, u.carry.amt); }
    expect(most).toBeGreaterThan(1000);
    expect(g.s.r.fuel).toBeLessThan(fuel0);
    // refit: diesel engine and a steel body
    g.s.techs.diesel_engine = 1; g.s.techs.bessemer = 1; g.techVersion++;
    g.s.r.diesel = 200;
    gar.machine!.parts.engine = "diesel"; gar.machine!.parts.body = "steel";
    const big = w.vehicleStats("lorry", gar.uid);
    expect(big.payload).toBe(5000);
    expect(big.kW).toBeGreaterThan(std.kW);
    expect(big.eff).toBeGreaterThan(std.eff);
  });
});
