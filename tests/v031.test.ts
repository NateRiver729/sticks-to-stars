// v0.31: the long road. A slower pace (food and air excepted), arrivals that wait for a bed, early
// science, and the quest book.
import { describe, it, expect } from "vitest";
import { Game, freshState, xpNeed } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { LIFELINE_JOBS } from "../src/world/world";
import { TECHS } from "../src/data/techs";
import { QUEST, QUESTS, checkQuests, isOpen } from "../src/game/questbook";

function setup(pace = 1, seed = 4) {
  const s = freshState(); s.pace = pace;
  const g = new Game(s, rng(seed));
  const c = new Colony(g, seed);
  for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "counting"]) g.s.techs[t] = 1;
  g.techVersion++;
  Object.assign(g.s.r, { food: 1300, wood: 500, stones: 500, bricks: 200 });
  g.s.builds.house = 5; g.s.level = 6; c.earth.syncUnits();
  return { g, c, w: c.earth };
}
const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };

describe("v0.31 pace", () => {
  it("food, water and air jobs always work at full speed", () => {
    expect(LIFELINE_JOBS.has("forager")).toBe(true);
    expect(LIFELINE_JOBS.has("farmer")).toBe(true);
    expect(LIFELINE_JOBS.has("thinker")).toBe(false);
    expect(LIFELINE_JOBS.has("woodcutter")).toBe(false);
  });

  it("a slow pace slows thinking tenfold", () => {
    const k = (pace: number) => {
      const s = setup(pace), { g, w } = s;
      for (let i = 0; i < 3; i++) w.assign("thinker", 1);
      run(s, 60); // walk to the fire
      const k0 = g.s.r.knowledge; run(s, 240);
      return g.s.r.knowledge - k0;
    };
    const fast = k(1), slow = k(0.1);
    expect(fast).toBeGreaterThan(0);
    expect(slow / fast).toBeCloseTo(0.1, 1);
  });

  it("levelling is slower and steepens the further you go, with no bed needed", () => {
    const s = setup(0.1), { g } = s;
    const before = g.s.xp; g.gainXP(10);
    expect(g.s.xp - before).toBeCloseTo(10 * Math.sqrt(0.1), 9);
    // each level asks steadily more than the old curve, and the gap widens
    expect(g.xpFor(2)).toBeGreaterThan(xpNeed(2));
    expect(g.xpFor(20) / xpNeed(20)).toBeGreaterThan(g.xpFor(5) / xpNeed(5));
    for (let l = 2; l < 40; l++) expect(g.xpFor(l + 1)).toBeGreaterThan(g.xpFor(l));
    // no beds at all: newcomers still come
    g.s.builds.house = 0; g.s.builds.hut = 0; g.s.builds.leanto = 0;
    const lv = g.s.level;
    g.gainXP(g.xpFor(lv) * 2 / Math.sqrt(0.1));
    expect(g.s.level).toBeGreaterThan(lv);
    // the old pace keeps the old curve
    expect(setup(1).g.xpFor(10)).toBe(xpNeed(10));
  });
});

describe("v0.31 early science", () => {
  it("adds a ladder of early science with real effects", () => {
    // v0.163/v0.166: sky watching, measures and geometry work through real systems now (v146.test.ts), not job bonuses
    // v0.204: counting now works through tally sticks (worn gear), tested in v146
    // v0.238: lenses now work through ground lenses (worn gear), tested in v238
    // v0.299: experiment now works through air pumps (worn gear), tested in v238
    // v0.309: natural philosophy now works through wax tablets (worn gear), tested in v238
    for (const id of ["astronomy"]) {
      const t = TECHS.find((x) => x.id === id)!;
      expect(t, id).toBeTruthy();
      expect(Object.keys(t.jobBoost ?? {}).length, id).toBeGreaterThan(0);
    }
    expect(TECHS.find((t) => t.id === "counting")!.era).toBe(0);
  });
});

describe("v0.31 quest book", () => {
  it("has over a thousand quests, unique ids, and every prerequisite exists", () => {
    // v0.34 cut the counting ladders down to real steps up; still well over a thousand quests
    expect(QUESTS.length).toBeGreaterThan(1000);
    expect(new Set(QUESTS.map((q) => q.id)).size).toBe(QUESTS.length);
    for (const q of QUESTS) for (const r of q.req) expect(QUEST[r], `${q.id} needs ${r}`).toBeTruthy();
    for (const q of QUESTS) expect(q.goal, q.id).toBeGreaterThan(0);
  });

  it("every quest can be reached: no prerequisite loops", () => {
    const seen = new Map<string, number>();
    const depth = (id: string, stack: Set<string>): number => {
      if (seen.has(id)) return seen.get(id)!;
      expect(stack.has(id), `loop at ${id}`).toBe(false);
      stack.add(id);
      const d = 1 + Math.max(0, ...QUEST[id].req.map((r) => depth(r, stack)));
      stack.delete(id); seen.set(id, d);
      return d;
    };
    for (const q of QUESTS) depth(q.id, new Set());
  });

  it("marks quests done as the colony works, rung by rung", () => {
    const s = setup(), { g, c, w } = s;
    expect(isOpen(g, QUEST["make:sticks:1"])).toBe(true);
    expect(QUEST["make:sticks:1000"]).toBeUndefined(); // v0.334: the mastery ladders are cut
    for (let i = 0; i < 3; i++) w.assign("gatherer", 1);
    run(s, 240);
    c.checkQuests();
    expect(g.s.quests!["make:sticks:1"]).toBeDefined();
    expect(g.s.quests!["tech:fire"]).toBeDefined();
    expect(g.s.quests!["level:2"]).toBeDefined();
    // a quest stays done even when the stock is spent
    g.s.r.sticks = 0;
    checkQuests(c.questCtx());
    expect(g.s.quests!["make:sticks:1"]).toBeDefined();
  });
});
