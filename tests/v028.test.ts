// v0.28: electronics and computers. Switching elements against the machines that used them, then
// valve works and computer rooms in the colony.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { PlacedBuilding } from "../src/world/world";
import { JOBS } from "../src/data/jobs";
import { DESIGNS } from "../src/data/machines";
import { TECHS } from "../src/data/techs";
import { MEMORY, SWITCHES, TUBE_KG, TUBE_MAKEUP, addTime, computeKnowledge, downtime, effectiveAdds } from "../src/science/electronics";

type W = Colony["earth"];
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;
function spot(w: W, kind: string) {
  const out: { x: number; y: number }[] = [];
  for (let y = 1; y < w.h - 1; y++) for (let x = 1; x < w.w - 1; x++) if (w.canPlace(kind, x, y)) out.push({ x, y });
  out.sort((a, b) => Math.hypot(a.x - w.camp.x, a.y - w.camp.y) - Math.hypot(b.x - w.camp.x, b.y - w.camp.y));
  return out[0];
}

describe("v0.28 the machines", () => {
  it("matches the historic machines", () => {
    // Mark I: about 3 additions a second; ENIAC: 5,000, 17,468 tubes, 150 kW; IBM 7090: 4.36 µs an addition
    expect(SWITCHES.relay.adds).toBe(3);
    expect(SWITCHES.tube.count).toBe(17468);
    expect(SWITCHES.tube.kW).toBe(150);
    expect(addTime(SWITCHES.tube.adds)).toBeCloseTo(200e-6, 9);
    expect(addTime(SWITCHES.transistor.adds) * 1e6).toBeCloseTo(4.36, 1);
    // each generation is faster, and draws less power per addition
    const order = ["relay", "tube", "transistor", "ic"].map((k) => SWITCHES[k]);
    for (let i = 1; i < order.length; i++) {
      expect(order[i].adds).toBeGreaterThan(order[i - 1].adds);
      expect(order[i].kW / order[i].adds).toBeLessThan(order[i - 1].kW / order[i - 1].adds);
    }
    // ENIAC after the heaters were run gently: a tube about every two days, a few minutes' downtime a day
    expect(1 / SWITCHES.tube.failsPerDay).toBe(2);
    expect(downtime(SWITCHES.tube.failsPerDay, SWITCHES.tube.fixMin)).toBeLessThan(0.01);
    expect(downtime(1e6, 10)).toBe(1);
  });

  it("a tube's weight and makeup add up, and the tube option needs one for every switch", () => {
    expect(TUBE_MAKEUP.glass + TUBE_MAKEUP.copper).toBeCloseTo(1, 9);
    const tm = JOBS.find((j) => j.id === "tubemaker")!;
    // what goes in matches what comes out, by the tube's makeup
    expect(tm.inputs!.glass! + tm.inputs!.copper!).toBeCloseTo(tm.outputs.tubes!, 9);
    expect(tm.inputs!.glass! / tm.outputs.tubes!).toBeCloseTo(TUBE_MAKEUP.glass, 9);
    const tube = DESIGNS.computer[0].options.find((o) => o.id === "tube")!;
    expect(tube.cost.tubes!).toBeCloseTo(SWITCHES.tube.count * TUBE_KG, -1);
  });

  it("a fast machine on paper tape waits on the reader; knowledge grows with the log of speed", () => {
    expect(effectiveAdds(SWITCHES.tube.adds, MEMORY.tape.feed)).toBe(MEMORY.tape.feed);
    expect(effectiveAdds(SWITCHES.relay.adds, MEMORY.tape.feed)).toBe(3);
    // tape suits relays better than plugboards do; delay lines beat both on tubes
    expect(computeKnowledge(3, MEMORY.tape.share, MEMORY.tape.feed)).toBeGreaterThan(computeKnowledge(3, MEMORY.plugboard.share));
    const tube = (m: string) => computeKnowledge(SWITCHES.tube.adds, MEMORY[m].share, MEMORY[m].feed);
    expect(tube("delayline")).toBeGreaterThan(tube("plugboard"));
    expect(tube("plugboard")).toBeGreaterThan(tube("tape"));
    // ten times the speed adds about the same step
    expect(computeKnowledge(1e5, 1) - computeKnowledge(1e4, 1)).toBeCloseTo(computeKnowledge(1e4, 1) - computeKnowledge(1e3, 1), 2);
    // each memory option in the design matches one in the science, and each switch too
    for (const o of DESIGNS.computer[0].options) expect(SWITCHES[o.id], o.id).toBeTruthy();
    for (const o of DESIGNS.computer[1].options) expect(MEMORY[o.id], o.id).toBeTruthy();
    for (const o of [...DESIGNS.computer[0].options, ...DESIGNS.computer[1].options]) if (o.requires) expect(TECHS.some((t) => t.id === o.requires), o.requires).toBe(true);
  });
});

describe("v0.28 in the colony", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "mining", "smelting", "charcoal_burning", "the_wheel", "water_wheel", "engineering", "coal", "steam_power", "watt_engine", "high_pressure_steam", "steel", "electricity", "steam_turbine", "salt_making", "glassmaking", "telegraph", "relays", "vacuum_tubes", "stored_program"]) g.s.techs[t] = 1;
    g.techVersion++;
    Object.assign(g.s.r, { food: 1300, wood: 3000, stones: 2000, bricks: 2000, coal: 3000, steel: 1000, copper: 1000, glass: 500, metal: 1000 });
    g.s.builds.house = 5; g.s.level = 8; c.earth.syncUnits();
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };
  const power = (s: ReturnType<typeof setup>, a: number, b: number) => {
    const { w } = s, ps = spot(w, "powerstation")!; expect(w.place("powerstation", ps.x, ps.y)).toBe(true);
    const st = placed(w, "powerstation");
    w.assignTo(w.workers[a], st, "engineman"); w.assignTo(w.workers[b], st, "engineman");
  };

  it("a valve works makes tubes from glass and copper, only with power", () => {
    const s = setup(), { g, w } = s;
    const p = spot(w, "valveworks")!; expect(w.place("valveworks", p.x, p.y)).toBe(true);
    const vw = placed(w, "valveworks");
    w.assignTo(w.workers[0], vw, "tubemaker");
    run(s, 200);
    const tubes = () => g.s.r.tubes + (w.piles.get(vw.uid)?.tubes ?? 0);
    expect(tubes()).toBe(0);
    expect(w.units.find((u) => u.building === vw.uid)!.waiting).toBe("power");
    power(s, 1, 2);
    const glass = g.s.r.glass;
    run(s, 600);
    expect(tubes()).toBeGreaterThan(1);
    expect(glass - g.s.r.glass).toBeCloseTo(tubes() * TUBE_MAKEUP.glass, 3);
  });

  it("a relay computer gives knowledge; tubes are faster but draw 150 kW and eat tubes as they fail", () => {
    const s = setup(), { g, w } = s;
    power(s, 1, 2);
    const p = spot(w, "computer")!; expect(w.place("computer", p.x, p.y)).toBe(true);
    const cm = placed(w, "computer");
    expect(cm.machine!.parts).toEqual({ switching: "relay", memory: "tape" });
    expect(w.useKW(cm)).toBe(SWITCHES.relay.kW);
    w.assignTo(w.workers[0], cm, "operator");
    run(s, 100);
    let k0 = g.s.r.knowledge; run(s, 300);
    const relayRate = (g.s.r.knowledge - k0) / 300;
    expect(relayRate).toBeGreaterThan(0);
    // fit tubes and plugboards
    g.s.r.tubes = 600;
    expect(w.setPart(cm, "switching", "tube")).toBe(true);
    expect(g.s.r.tubes).toBeCloseTo(600 - 524, 6);
    for (let i = 0; i < 40 && cm.machine!.fit; i++) run(s, 60);
    expect(cm.machine!.parts.switching).toBe("tube");
    expect(w.setPart(cm, "memory", "delayline")).toBe(true);
    for (let i = 0; i < 40 && cm.machine!.fit; i++) run(s, 60);
    expect(w.useKW(cm)).toBe(SWITCHES.tube.kW);
    expect(w.computerRate(cm)).toBeGreaterThan(5 * computeKnowledge(3, MEMORY.tape.share, MEMORY.tape.feed));
    const op = w.units.find((u) => u.building === cm.uid)!;
    for (let i = 0; i < 1500 && op.state !== "station"; i++) run(s, 1);
    k0 = g.s.r.knowledge; run(s, 60);
    expect((g.s.r.knowledge - k0) / 60).toBeGreaterThan(relayRate * 3);
    // force a failure: a tube from stock and a few minutes down
    cm.tubeOut = true; const tb = g.s.r.tubes;
    for (let i = 0; i < 1500 && cm.tubeOut; i++) run(s, 1);
    expect(g.s.r.tubes).toBeCloseTo(tb - TUBE_KG, 6);
    expect(cm.down!).toBeGreaterThan(g.s.t);
    // none in stock: the machine waits
    cm.down = undefined; cm.tubeOut = true; g.s.r.tubes = 0;
    for (let i = 0; i < 1500 && op.waiting !== "tubes"; i++) run(s, 1);
    expect(w.units.find((u) => u.building === cm.uid)!.waiting).toBe("tubes");
  });

  it("keeps a computer's state through a save", () => {
    const { g, c, w } = setup();
    const p = spot(w, "computer")!; w.place("computer", p.x, p.y);
    const cm = placed(w, "computer"); cm.fails = 3; cm.machine!.parts.memory = "delayline";
    const json = JSON.parse(JSON.stringify({ game: g.s, colony: c.serialize() }));
    const g2 = new Game(json.game), c2 = new Colony(g2, json.colony.earth.seed, json.colony);
    const b = c2.earth.buildings.find((x) => x.uid === cm.uid)!;
    expect(b.fails).toBe(3);
    expect(c2.earth.computerOf(b)!.mem.id).toBe("delayline");
  });
});
