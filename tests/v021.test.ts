// v0.21: heat and fluids. Carnot limits, steam tables, pipe friction, heat exchangers and vessel
// stress against textbook values; condensers, pumping stations and tanks in the colony.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { PlacedBuilding } from "../src/world/world";
import { ENGINES, CONDENSER_K } from "../src/data/power";
import { DESIGNS } from "../src/data/machines";
import { carnot, satT, satP, friction, headLoss, pipeFlow, pumpKW, counterflowEffectiveness, hoopStress, burstBar, evaporation } from "../src/science/heat";

type W = Colony["earth"];
function spot(w: W, kind: string, ok: (x: number, y: number) => boolean = () => true) {
  const out: { x: number; y: number }[] = [];
  for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.w - 1; x++) if (w.canPlace(kind, x, y) && ok(x, y)) out.push({ x, y });
  out.sort((a, b) => Math.hypot(a.x - w.camp.x, a.y - w.camp.y) - Math.hypot(b.x - w.camp.x, b.y - w.camp.y));
  return out[0];
}
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;

describe("v0.21 the science of heat and flow", () => {
  it("knows water's boiling point under pressure (steam tables)", () => {
    expect(satT(1.01325)).toBeCloseTo(100, 0);
    expect(satT(4.76)).toBeGreaterThan(148); // steam tables: 150 °C at 4.76 bar
    expect(satT(4.76)).toBeLessThan(152);
    expect(satP(120)).toBeCloseTo(1.985, 1);
  });
  it("keeps every engine under the Carnot limit, even with its best parts", () => {
    const best = Math.max(...DESIGNS.steamengine.flatMap((s) => s.options.map((o) => o.eff ?? 1))) * 1.07 * 1.1;
    for (const e of ENGINES) expect(e.eff * best, e.id).toBeLessThan(carnot(satT(e.bar) + 273.15, CONDENSER_K.cold));
    expect(carnot(373, 373)).toBe(0);
  });
  it("gets pipe friction right (Moody chart)", () => {
    expect(friction(1000, 0, 0.1)).toBeCloseTo(0.064, 5); // laminar
    expect(friction(1e5, 0, 0.1)).toBeCloseTo(0.018, 2); // smooth turbulent
    expect(friction(1e6, 0.001, 0.1)).toBeCloseTo(0.038, 2); // rough
    // twice the flow costs about four times the head; a wider pipe much less
    expect(headLoss(0.02, 1000, 0.15, 0.001) / headLoss(0.01, 1000, 0.15, 0.001)).toBeGreaterThan(3.5);
    expect(headLoss(0.02, 1000, 0.3, 0.001)).toBeLessThan(headLoss(0.02, 1000, 0.15, 0.001) / 20);
    // the flow solver spends exactly the pump's power
    const q = pipeFlow(15, 0.5, 20, 1000, 0.15, 0.001);
    expect(pumpKW(q, 20 + headLoss(q, 1000, 0.15, 0.001), 0.5)).toBeCloseTo(15, 1);
  });
  it("heat exchangers, vessels and cooling towers", () => {
    expect(counterflowEffectiveness(1, 1)).toBeCloseTo(0.5, 5);
    expect(counterflowEffectiveness(3, 0.5)).toBeGreaterThan(counterflowEffectiveness(1, 0.5));
    expect(counterflowEffectiveness(50, 0.5)).toBeLessThanOrEqual(1);
    expect(hoopStress(10, 1, 0.01)).toBeCloseTo(50, 5); // 1 MPa × 1 m / 2 cm
    expect(burstBar(400, 1, 0.01)).toBeCloseTo(80, 5);
    expect(evaporation(2257 / 3.6)).toBeCloseTo(1000, 5);
  });
});

describe("v0.21 in the colony", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "wells", "engineering", "sanitation", "coal", "steam_power", "watt_engine", "thermometer", "thermodynamics", "cooling_towers", "water_mains"]) g.s.techs[t] = 1;
    Object.assign(g.s.r, { food: 1300, wood: 3000, stones: 1000, bricks: 1000, metal: 400, coal: 2000 });
    g.s.builds.house = 5;
    return { g, c, w: c.earth };
  }
  it("engines far from cold water waste fuel, until a cooling tower stands by", () => {
    const { w } = setup();
    const at = spot(w, "steamengine", (x, y) => w.distToWater(x, y) > 6 && !w.buildings.some((b) => b.kind === "well" && Math.hypot(b.x - x, b.y - y) < 6))!;
    expect(w.place("steamengine", at.x, at.y)).toBe(true);
    const e = placed(w, "steamengine");
    expect(w.coolingWater(e)).toBe(false);
    const warm = w.engineEff(e);
    const t = spot(w, "coolingtower", (x, y) => Math.abs(x - at.x) <= 2 && Math.abs(y - at.y) <= 2)!;
    expect(w.place("coolingtower", t.x, t.y)).toBe(true);
    expect(w.coolingWater(e)).toBe(true);
    expect(w.engineEff(e)).toBeGreaterThan(warm);
    expect(w.engineEff(e)).toBeLessThan(w.engineCarnot(e));
  });
  it("a powered pumping station waters the town, more through a better main", () => {
    const { g, c, w } = setup();
    g.s.level = 4; w.syncUnits();
    const at = spot(w, "waterworks")!;
    expect(w.place("waterworks", at.x, at.y)).toBe(true);
    const ww = placed(w, "waterworks");
    const eng = spot(w, "steamengine", (x, y) => Math.abs(x - at.x) <= 3 && Math.abs(y - at.y) <= 3)!;
    expect(w.place("steamengine", eng.x, eng.y)).toBe(true);
    const e = placed(w, "steamengine");
    w.assignTo(w.workers[0], e, "engineman");
    w.assignTo(w.workers[1], ww, "waterman");
    for (let t = 0; t < 400 && w.waterworksFlow(ww) <= 0; t++) { g.s.r.food = 1300; c.tick(1); }
    const elm = w.waterworksServes(ww);
    expect(elm).toBeGreaterThan(100);
    g.s.techs.blast_furnace = 1;
    ww.machine!.parts.main = "castiron";
    expect(w.waterworksServes(ww)).toBeGreaterThan(elm);
    expect(w.wellCapacity).toBeGreaterThanOrEqual(w.waterworksServes(ww));
  });
  it("tanks hold more of every liquid but nothing solid", () => {
    const { g } = setup();
    const acid = g.cap("acid"), stone = g.cap("stones");
    g.s.builds.tank = 1;
    expect(g.cap("acid")).toBe(acid + 2000);
    expect(g.cap("stones")).toBe(stone);
  });
});
