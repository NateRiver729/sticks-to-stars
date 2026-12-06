// v0.17: machines you design. Parts per slot, wear and breakdowns, spare parts, refits, and accident inquiries.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { DAY } from "../src/core/calendar";
import { DESIGNS, LESSONS, defaultParts, partOf } from "../src/data/machines";
import { TECHS } from "../src/data/techs";
import { BUILDING } from "../src/data/buildings";
import { WIND } from "../src/data/power";
import type { PlacedBuilding } from "../src/world/world";

function setup(seed = 4) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  for (const t of ["fire", "stone_tools", "the_wheel", "pottery", "kilns", "masonry", "smelting", "mining", "charcoal_burning", "bellows", "metal_tools", "water_wheel", "carpentry", "windmills"]) g.s.techs[t] = 1;
  Object.assign(g.s.r, { food: 1300, wood: 2000, stones: 1000, bricks: 800, metal: 500, fiber: 500, clay: 800, charcoal: 500, copperore: 500 });
  g.s.builds.house = 5;
  return { g, c, w: c.earth };
}
const placed = (w: ReturnType<typeof setup>["w"], kind: string) => { expect(w.autoPlace(kind), kind).toBeTruthy(); return w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding; };
function run(s: ReturnType<typeof setup>, minutes: number, until?: () => boolean) {
  for (let t = 0; t < minutes && !(until && until()); t++) { s.g.s.r.food = 1300; s.c.tick(1); }
}

describe("v0.17 designs", () => {
  it("every machine has slots of real parts, each needing a real tech, and starts with the first of each", () => {
    const techs = new Set(TECHS.map((t) => t.id));
    for (const [kind, slots] of Object.entries(DESIGNS)) {
      expect(BUILDING[kind], kind).toBeTruthy();
      for (const sl of slots) {
        expect(sl.options[0].requires, `${kind}.${sl.id} default`).toBeUndefined();
        for (const o of sl.options) { if (o.requires) expect(techs.has(o.requires), o.requires).toBe(true); expect(o.life).toBeGreaterThan(0); }
      }
    }
    const s = setup();
    const f = placed(s.w, "furnace");
    expect(f.machine!.parts).toEqual(defaultParts("furnace"));
    expect(Object.values(f.machine!.cond).every((x) => x === 1)).toBe(true);
  });

  it("refits need the know-how and materials, stop the machine, and the crew fit the part", () => {
    const s = setup(), { g, w } = s;
    const f = placed(w, "furnace");
    expect(w.setPart(f, "lining", "firebrick")).toBe(false); // no Refractories yet
    g.s.techs.refractories = 1;
    const bricks = g.s.r.bricks;
    expect(w.setPart(f, "lining", "firebrick")).toBe(true);
    expect(g.s.r.bricks).toBe(bricks - 25);
    expect(w.machineRunning(f)).toBe(false);
    expect(w.setPart(f, "blast", "bellows")).toBe(false); // one fitting at a time
    w.assignTo(w.workers[0], f, "smelter");
    run(s, 2 * DAY, () => !f.machine!.fit);
    expect(f.machine!.parts.lining).toBe("firebrick");
    expect(w.machineRunning(f)).toBe(true);
    // a hotter furnace: firebrick adds its heat to what recipes can reach
    expect(w.designHeat(f)).toBe(partOf("furnace", "lining", "firebrick")!.heat);
  });

  it("parts change what the machine does: a downdraught kiln burns less wood per brick", () => {
    const a = setup(), b = setup();
    for (const s of [a, b]) { s.g.s.techs.engineering = 1; s.g.s.r.bricks = 0; } // v0.125: a full brick store stops the kiln
    const ka = placed(a.w, "kiln"), kb = placed(b.w, "kiln");
    kb.machine!.parts.type = "downdraught";
    for (const [s, k] of [[a, ka], [b, kb]] as const) s.w.assignTo(s.w.workers[0], k, "brickmaker");
    // wood burned for each unit of clay fired
    const use = (s: typeof a) => { const w0 = s.g.s.r.wood, c0 = s.g.s.r.clay; run(s, 600); return (w0 - s.g.s.r.wood) / (c0 - s.g.s.r.clay); };
    const plain = use(a), down = use(b);
    expect(down / plain).toBeCloseTo(0.75, 2);
    void ka; void kb;
  });

  it("windmills: a fantail keeps the sails in the wind, spring sails work in stronger winds", () => {
    const { w } = setup();
    const m = placed(w, "windmill");
    w.env = { ...w.env!, wind: 7 };
    const tail = w.primePower(m);
    m.machine!.parts.winding = "fantail";
    expect(w.primePower(m)).toBeCloseTo(tail / 0.85, 5);
    w.env = { ...w.env!, wind: 17 / WIND.hub / (w.tileAt(m.x, m.y) === 4 ? WIND.hill : 1) };
    expect(w.primePower(m)).toBe(0);
    m.machine!.parts.sails = "spring";
    expect(w.primePower(m)).toBeGreaterThan(0);
  });
});

describe("v0.17 wear and spare parts", () => {
  it("parts wear while the machine works and break; the crew replace them, from spares if there are any", () => {
    const s = setup(), { g, w } = s;
    const f = placed(w, "furnace");
    w.assignTo(w.workers[0], f, "smelter");
    run(s, 300, () => w.workers[0].state === "station" && w.workers[0].timer > 0);
    const before = f.machine!.cond.lining;
    run(s, 600);
    expect(f.machine!.cond.lining).toBeLessThan(before);
    // wear it right through
    g.s.r.spares = 10;
    f.machine!.cond.lining = 0.0001;
    run(s, 30, () => !!w.brokenSlot(f) || !!f.machine!.fit);
    expect(w.machineRunning(f)).toBe(false);
    run(s, DAY, () => w.machineRunning(f));
    expect(w.machineRunning(f)).toBe(true);
    expect(f.machine!.cond.lining).toBe(1);
    expect(g.s.r.spares).toBe(10 - partOf("furnace", "lining", "clay")!.spares);
  });

  it("without spares a replacement takes its materials and twice the work", () => {
    const { g, w } = setup();
    const f = placed(w, "furnace");
    f.machine!.cond.lining = 0;
    g.s.r.spares = 0;
    expect(w.replaceCost(f, "lining")).toEqual({ spares: 0, cost: { clay: 15 } });
    g.s.r.spares = 5;
    expect(w.replaceCost(f, "lining")).toEqual({ spares: 1, cost: {} });
  });

  it("smiths make spare parts at a workshop from iron, wood and charcoal", () => {
    const s = setup(), { g, w } = s;
    g.s.techs.bronze_working = 1; g.s.r.bronze = 50; g.s.r.metaltools = 500; // v0.167: the workshop is a bronze-age smithy; tools already in stock, so it makes spares
    const ws = placed(w, "workshop");
    w.assignTo(w.workers[0], ws, "smith");
    run(s, 2 * DAY);
    expect(g.s.r.spares + w.pileAt(ws.uid)).toBeGreaterThan(5);
  });
});

describe("v0.17 accident inquiries", () => {
  it("each accident opens an inquiry; holding one costs knowledge and makes that kind a quarter rarer", () => {
    const { g } = setup();
    expect(g.safetyMult("felling")).toBe(1);
    g.openInquiry("felling", "Ada hurt at work");
    g.openInquiry("felling", "Bo hurt at work");
    expect(g.s.inquiries!.length).toBe(1);
    expect(g.s.inquiries![0].count).toBe(2);
    const q = g.s.inquiries![0];
    g.s.r.knowledge = 0;
    expect(g.holdInquiry(q.id)).toBeUndefined();
    g.s.r.knowledge = 10000;
    const cost = g.inquiryCost("felling");
    expect(g.holdInquiry(q.id)).toBe(LESSONS.find((l) => l.cause === "felling")!.findings[0]);
    expect(g.s.r.knowledge).toBe(10000 - cost);
    expect(g.safetyMult("felling")).toBeCloseTo(0.75);
    expect(g.inquiryCost("felling")).toBeGreaterThan(cost);
    for (let i = 0; i < 6; i++) { g.openInquiry("felling", "again"); const x = g.s.inquiries?.find((y) => y.cause === "felling"); if (x) g.holdInquiry(x.id); }
    expect(g.safetyMult("felling")).toBeCloseTo(0.75 ** 4);
    expect(g.s.inquiries?.some((y) => y.cause === "felling")).toBeFalsy(); // nothing left to learn
  });

  it("boilers with better valves burst less", () => {
    const { g, w } = setup();
    g.s.techs.coal = 1; g.s.techs.engineering = 1; g.s.techs.steam_power = 1; g.s.techs.thermometer = 1; g.s.techs.watt_engine = 1;
    const e = placed(w, "steamengine");
    const lever = w.boilerRisk(e);
    e.machine!.parts.valve = "spring";
    expect(w.boilerRisk(e)).toBeCloseTo(lever * 0.6, 8);
    g.s.safety = { boiler: 2 };
    expect(w.boilerRisk(e)).toBeCloseTo(lever * 0.6 * 0.75 ** 2, 8);
  });
});

describe("v0.17 saves", () => {
  it("keep parts, wear, fittings, inquiries and lessons", () => {
    const { g, c, w } = setup();
    const f = placed(w, "furnace");
    f.machine!.cond.lining = 0.37;
    g.s.techs.refractories = 1;
    w.setPart(f, "lining", "firebrick");
    g.openInquiry("mining", "a fall of rock");
    g.s.safety = { furnace: 1 };
    const c2 = new Colony(new Game(JSON.parse(JSON.stringify(g.s))), 4, JSON.parse(JSON.stringify(c.serialize())));
    const f2 = c2.earth.buildings.find((b) => b.kind === "furnace")!;
    expect(f2.machine).toEqual(f.machine);
    expect(c2.game.s.inquiries).toEqual(g.s.inquiries);
    expect(c2.game.safetyMult("furnace")).toBeCloseTo(0.75);
  });
});
