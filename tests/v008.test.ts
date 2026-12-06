// v0.08: the slow clock, survival (sleep, cold, hunger, rot, accidents, death, game over),
// discovery (samples, naturalists, elements by era) and the save upgrade.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { DAY, moment } from "../src/core/calendar";
import { migratePayload, SCHEMA } from "../src/core/migrate";

function colony(seed = 11, loc = "aegean", t = 0) {
  const s = freshState();
  s.loc = loc;
  s.t = t;
  const g = new Game(s, rng(seed));
  return { g, c: new Colony(g, seed) };
}
/** run whole game minutes */
function run(c: Colony, minutes: number, step = 0.5) { for (let i = 0; i < minutes / step && !c.game.s.over; i++) c.tick(step); }
/** the game time at a given local hour on day d */
const at = (d: number, hour: number) => d * DAY + (hour - 7) * 60;

describe("v0.08 slow clock", () => {
  it("one simulated second is a game minute and a year has 365 days", () => {
    const { g, c } = colony();
    run(c, 24 * 60);
    expect(c.env.day).toBe(1);
    expect(c.env.dayOfMonth).toBe(21);
    expect(Math.round(c.env.timeOfDay * 24)).toBe(7);
    g.s.t = 365 * DAY; c.refreshEnv();
    expect(c.env.year).toBe(1);
    expect(c.env.month).toBe(2);
  });
});

describe("v0.08 survival", () => {
  it("people sleep at night and work by day", () => {
    const { g, c } = colony();
    g.s.level = 3; c.earth.syncUnits();
    for (const u of c.earth.workers) c.earth.setJob(u, "gatherer");
    g.s.t = at(0, 21); run(c, 3 * 60); // to midnight
    expect(c.earth.workers.every((u) => u.state === "sleep" || u.then === "sleep")).toBe(true);
    run(c, 10 * 60); // to 10:00
    expect(c.earth.workers.some((u) => u.state === "work" || u.state === "walk")).toBe(true);
  });

  it("food rots faster in the heat, barely when frozen, and slower once preserved", () => {
    const { g } = colony();
    const k = (c: number) => g.spoilRate({ kelvin: 273.15 + c });
    expect(k(30) / k(20)).toBeCloseTo(2, 1);
    expect(k(-5)).toBeLessThan(k(5) * 0.1);
    const warm = k(25);
    g.s.techs.preserving = 1;
    expect(k(25)).toBeCloseTo(warm * 0.75, 6);
    g.s.builds.rootcellar = 1;
    expect(k(25)).toBeLessThan(warm * 0.75);
  });

  it("people starve to death without food, and then the colony is over", () => {
    const { g, c } = colony(3);
    g.s.level = 2; c.earth.syncUnits();
    g.s.r.food = 0;
    for (const n of c.earth.nodes) if (n.type === "berry") n.amount = 0;
    let over = false;
    c.onGameOver = () => { over = true; };
    run(c, 5 * DAY, 1);
    expect(g.s.dead).toBe(2);
    expect(over).toBe(true);
    expect(g.s.over?.cause).toBe("hunger");
    expect(c.alive).toBe(0);
    // nobody new walks into a dead camp, and time stops
    g.gainXP(10000);
    expect(c.earth.workers.length).toBe(0);
    const t = g.s.t; c.tick(1); expect(g.s.t).toBe(t);
  });

  it("a Siberian January kills without firewood, and a fire keeps people alive", () => {
    const jan = at(302, 18); // 15 January, evening
    const cold = colony(5, "taiga", jan);
    cold.g.s.r.food = 300;
    cold.g.s.level = 2; cold.c.earth.syncUnits(); // v0.328: alone, the first person collapses instead of dying
    run(cold.c, DAY, 1);
    expect(cold.g.s.dead).toBeGreaterThanOrEqual(1);
    expect(cold.g.s.deaths[0].cause).toBe("the cold");

    const warm = colony(5, "taiga", jan);
    warm.g.s.r.food = 300; warm.g.s.r.sticks = 300; warm.g.s.r.wood = 300;
    run(warm.c, 0.75 * DAY, 1);
    expect(warm.g.s.dead).toBe(0);
    expect(warm.c.fuelUse).toBeGreaterThan(0);
    expect(warm.g.s.r.sticks).toBeLessThan(300);
  });

  it("dangerous work hurts people now and then, and they rest until healed", () => {
    // chance, so a few colonies: someone in one of them gets hurt within a fortnight
    let hurt = 0;
    for (const seed of [8, 9, 10]) {
      if (hurt) break;
      const { g, c } = colony(seed);
      for (const t of ["stone_tools", "mining"]) g.s.techs[t] = 1;
      g.s.level = 8; c.earth.syncUnits();
      g.s.r.food = 300;
      for (const u of c.earth.workers) c.earth.setJob(u, "woodcutter");
      c.earth.onInjury = () => hurt++;
      for (let d = 0; d < 14 && !hurt; d++) { run(c, DAY, 1); g.s.r.food = 300; }
    }
    expect(hurt).toBeGreaterThan(0);
  });
});

describe("v0.08 discovery", () => {
  it("gatherers bring back samples and a naturalist identifies them", () => {
    const { g, c } = colony(4);
    for (const t of ["language", "natural_history"]) g.s.techs[t] = 1;
    g.s.level = 4; c.earth.syncUnits();
    g.s.r.sticks = 100; g.s.r.stones = 100; g.s.r.fiber = 100;
    expect(c.earth.autoPlace("naturalist")).toBe(true);
    const hut = c.earth.buildings.find((b) => b.kind === "naturalist")!;
    const [a, b, d, e] = c.earth.workers;
    c.earth.setJob(a, "gatherer"); c.earth.setJob(b, "gatherer"); c.earth.setJob(d, "gatherer");
    c.earth.assignTo(e, hut, "naturalist");
    for (let i = 0; i < 10 && !Object.keys(g.s.known).some((k) => k.startsWith("min:")); i++) { run(c, DAY, 1); g.s.r.food = 300; g.s.r.stones = 0; }
    const minerals = Object.keys(g.s.known).filter((k) => k.startsWith("min:"));
    expect(minerals.length).toBeGreaterThan(0);
    // identifying a mineral teaches its elements
    expect(Object.keys(g.s.known).some((k) => k.startsWith("el:"))).toBe(true);
  });

  it("elements become known as the era reaches their discovery", () => {
    const { g } = colony();
    g.learnByEra();
    expect(g.knows("el:Fe")).toBe(false);
    g.s.techs.coal = 1; // the Industry era (about 1800)
    g.learnByEra();
    expect(g.knows("el:Fe")).toBe(true); // known since antiquity
    expect(g.knows("el:O")).toBe(true); // 1774
    expect(g.knows("el:He")).toBe(false); // 1868
  });
});

describe("v0.08 saves", () => {
  it("upgrades a v0.07 save to the slow clock, keeping the time of year", () => {
    const old = { schema: 2, cal: 2880 * 1.5, game: { t: 2880 * 1.5, r: { food: 10 }, builds: { camp: 1 }, level: 2 }, colony: { earth: { units: [{ id: 1, name: "Ash", x: 1, y: 1, job: null }] } } };
    const p = migratePayload<{ schema: number; game: { t: number; loc: string; dead: number; samples: object }; colony: { earth: { units: { hp: number }[] } } }>(old);
    expect(p.schema).toBe(SCHEMA);
    expect(p.game.t).toBeCloseTo(1.5 * 365 * DAY);
    expect(p.game.loc).toBe("aegean");
    expect(p.game.dead).toBe(0);
    expect(p.colony.earth.units[0].hp).toBe(100);
    expect(moment({ t: p.game.t, seed: 1 }).year).toBe(1);
  });
});
