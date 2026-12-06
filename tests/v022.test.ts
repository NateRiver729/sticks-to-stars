// v0.22: electricity. Ohm's law and line losses against hand calculations; power by wire, AC
// against DC, turbine power stations, battery houses and blackouts in the colony.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { PlacedBuilding } from "../src/world/world";
import { BATTERY, TURBINE, POWER_USE } from "../src/data/power";
import { FUEL_MJ } from "../src/data/power";
import { amps, leadAcidKWh, lineLoss, lineResistance, RHO_COPPER, GRIDS } from "../src/science/electric";
import { carnot } from "../src/science/heat";

type W = Colony["earth"];
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;
function spot(w: W, kind: string, ok: (x: number, y: number) => boolean = () => true) {
  const out: { x: number; y: number }[] = [];
  for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.w - 1; x++) if (w.canPlace(kind, x, y) && ok(x, y)) out.push({ x, y });
  out.sort((a, b) => Math.hypot(a.x - w.camp.x, a.y - w.camp.y) - Math.hypot(b.x - w.camp.x, b.y - w.camp.y));
  return out[0];
}

describe("v0.22 the physics of wires", () => {
  it("follows Ohm and Joule", () => {
    // 1 km of 25 mm² copper, out and back: 2 × 1.68e-8 × 1000 / 25e-6 = 1.344 Ω
    expect(lineResistance(1000, 25e-6)).toBeCloseTo(1.344, 3);
    expect(amps(22, 220)).toBeCloseTo(100, 6);
    // 22 kW at 220 V: 100 A, 13.44 kW lost in 1.344 Ω... a share of 0.61
    expect(lineLoss(22, 220, 1000, 25e-6)).toBeCloseTo((22000 * 1.344) / 220 ** 2, 4);
    // ten times the voltage, a hundredth the loss
    expect(lineLoss(22, 2200, 1000, 25e-6) / lineLoss(22, 220, 1000, 25e-6)).toBeCloseTo(0.01, 6);
    expect(RHO_COPPER).toBe(1.68e-8);
    expect(leadAcidKWh(1000)).toBeCloseTo(35, 6);
    expect(GRIDS.map((k) => k.volts)).toEqual([...GRIDS.map((k) => k.volts)].sort((a, b) => a - b));
  });
  it("keeps the turbine under Carnot and above a piston engine", () => {
    expect(TURBINE.eff).toBeLessThan(carnot(TURBINE.steamC + 273.15, 313));
    expect(TURBINE.eff).toBeGreaterThan(0.08);
    expect(BATTERY.eff).toBeLessThan(1);
  });
});

describe("v0.22 the electric colony", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "mining", "smelting", "charcoal_burning", "the_wheel", "water_wheel", "engineering", "coal", "steam_power", "watt_engine", "high_pressure_steam", "steel", "electricity", "steam_turbine", "storage_batteries", "lead_chamber", "chemistry"]) g.s.techs[t] = 1;
    g.techVersion++;
    Object.assign(g.s.r, { food: 1300, wood: 3000, stones: 2000, bricks: 2000, clay: 500, coal: 3000, steel: 500, copper: 500, lead: 500, ore: 500, charcoal: 500, metal: 1000 });
    g.s.builds.house = 5; g.s.level = 8; c.earth.syncUnits();
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };

  it("sends power by wire to a furnace far from the engine, losing some on the way; AC loses less", () => {
    const s = setup(), { g, w } = s;
    const f = spot(w, "furnace")!; w.place("furnace", f.x, f.y);
    const furnace = placed(w, "furnace");
    const e = spot(w, "steamengine", (x, y) => Math.hypot(x - f.x, y - f.y) > 12)!; w.place("steamengine", e.x, e.y);
    const eng = placed(w, "steamengine");
    w.assignTo(w.workers[0], eng, "engineman");
    w.assignTo(w.workers[1], furnace, "smelter");
    for (let t = 0; t < 400 && !(w.powerIn.get(furnace.uid) ?? 0); t++) run(s, 1);
    const dc = w.powerIn.get(furnace.uid)!, used = w.powerUsed.get(eng.uid)!;
    expect(w.wiredIn.get(furnace.uid)).toBeGreaterThan(0);
    expect(dc).toBeLessThan(used); // something was lost
    expect(w.wireEff(eng, furnace, POWER_USE.furnace.kW)).toBeLessThan(0.85);
    g.s.techs.alternating_current = 1; g.techVersion++;
    expect(w.wireEff(eng, furnace, POWER_USE.furnace.kW)).toBeGreaterThan(w.gridKind().volts > 1000 ? 0.84 : 1);
  });

  it("a power station gives 300 kW by wire and burns coal by its efficiency", () => {
    const s = setup(), { w } = s;
    const p = spot(w, "powerstation")!;
    expect(w.place("powerstation", p.x, p.y)).toBe(true);
    const ps = placed(w, "powerstation");
    w.assignTo(w.workers[0], ps, "engineman"); w.assignTo(w.workers[1], ps, "engineman");
    for (let t = 0; t < 400 && w.primePower(ps) < TURBINE.kW; t++) run(s, 1);
    expect(w.primePower(ps)).toBe(TURBINE.kW);
    // a day at full power burns kW·86400/(η·29 MJ)
    const perDay = (TURBINE.kW * 86400 * 1000) / (w.engineEff(ps) * FUEL_MJ.coal * 1e6);
    expect(perDay).toBeGreaterThan(4000);
    expect(perDay).toBeLessThan(15000);
  });

  it("batteries store spare power and the grid trips when far too little arrives", () => {
    const s = setup(), { g, w } = s;
    const wh = spot(w, "waterwheel")!; w.place("waterwheel", wh.x, wh.y);
    const bt = spot(w, "batteries", (x, y) => Math.hypot(x - wh.x, y - wh.y) < 8)!; w.place("batteries", bt.x, bt.y);
    const bank = placed(w, "batteries");
    run(s, 120);
    expect(bank.charge ?? 0).toBeGreaterThan(0);
    expect(bank.charge!).toBeLessThanOrEqual(BATTERY.kWh);
    // a steel mill (15 kW) and a furnace far away on one small wheel, with the battery empty: blackout
    bank.charge = 0;
    const m = spot(w, "steelmill", (x, y) => Math.hypot(x - wh.x, y - wh.y) > 8)!; w.place("steelmill", m.x, m.y);
    const mill = placed(w, "steelmill");
    for (let i = 2; i < 6; i++) w.assignTo(w.workers[i], mill, "steelworker");
    g.s.r.metal = 500;
    for (let t = 0; t < 600 && w.blackoutUntil <= g.s.t; t++) { run(s, 1); bank.charge = 0; }
    expect(w.blackoutUntil).toBeGreaterThan(g.s.t);
    run(s, 1);
    expect(w.wiredIn.get(mill.uid) ?? 0).toBe(0);
  });
});
