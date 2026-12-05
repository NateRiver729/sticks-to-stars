// v0.35–v0.37: a blind start, the sky found body by body, a world to find, ore that changes as it's
// dug, toolstone and unknown plants.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng, MAP_SIZE } from "../src/world/map";
import { World } from "../src/world/world";
import { knownBody, skyMapOpen, bodiesKnown, FOUND_BY } from "../src/game/sky";
import { BODIES } from "../src/data/bodies";
import { gradeAt, mineralAt, KNAP } from "../src/science/rocks";
import { QUEST, QUESTS } from "../src/game/questbook";
import { CHAPTERS, MILESTONES, QUEST_NAMES } from "../src/data/questnames";
import { TECHS } from "../src/data/techs";

function setup(seed = 5) {
  const g = new Game(freshState(), rng(seed));
  const c = new Colony(g, seed);
  return { g, c, w: c.earth };
}

describe("v0.35 a blind start", () => {
  it("starts knowing only the land around camp, and people see as they walk", () => {
    const { g, c, w } = setup();
    expect(w.explored).toBeGreaterThan(0);
    expect(w.explored).toBeLessThan(0.01);
    expect(w.isSeen(w.camp.x, w.camp.y)).toBe(true);
    const before = w.seenCount;
    g.s.level = 3; w.syncUnits();
    w.assign("scout", 1);
    for (let i = 0; i < 2000; i++) { g.s.r.food = 300; c.tick(0.5); }
    expect(w.seenCount).toBeGreaterThan(before * 2);
  });
  it("hides unseen nodes from the map but lets workers go looking", () => {
    const { w } = setup();
    const far = w.nodes.find((n) => !w.isSeen(n.x, n.y) && n.amount >= 1 && w.isRevealed(n))!;
    expect(w.nodeSeenAt(far.x, far.y)).toBeUndefined();
    expect(w.nodeAt(far.x, far.y)).toBe(far);
  });
  it("keeps what has been seen through a save, and old saves see everything", () => {
    const { g, w } = setup();
    w.reveal(w.camp.x + 20, w.camp.y, 4);
    const save = w.serialize();
    const back = new World(g, "earth", 1, save);
    expect(back.seenCount).toBe(w.seenCount);
    const old = { ...save, seen: undefined, size: undefined };
    const oldW = new World(g, "earth", 1, old);
    expect(oldW.explored).toBe(1);
    expect(oldW.w).toBe(150);
  });
});

describe("v0.35 the sky", () => {
  it("knows only the Sun, the Moon and Earth at first, and finds the rest in real order", () => {
    const g = new Game(freshState(), rng(1));
    expect(skyMapOpen(g)).toBe(false);
    expect(bodiesKnown(g)).toBe(3);
    expect(knownBody(g, "mars")).toBe(false);
    g.s.techs.sky_watching = 1;
    expect(knownBody(g, "mars")).toBe(true);
    expect(knownBody(g, "uranus")).toBe(false);
    g.s.techs.astronomy = 1;
    expect(skyMapOpen(g)).toBe(true);
    for (const t of ["lenses", "reflecting_telescope", "great_refractors", "astrophotography"]) g.s.techs[t] = 1;
    expect(bodiesKnown(g)).toBe(Object.keys(FOUND_BY).length);
    // every body in the game has a discovery entry, and every tech it names exists
    for (const b of BODIES) expect(FOUND_BY[b.id], b.id).toBeTruthy();
    for (const f of Object.values(FOUND_BY)) if (f.tech) expect(TECHS.some((t) => t.id === f.tech), f.tech).toBe(true);
  });
});

describe("v0.35 the main quest lines", () => {
  it("names every chapter, opens each with a start quest and closes it with its era goal", () => {
    CHAPTERS.forEach((ch, e) => {
      expect(QUEST[`start:${e}`].title).toBe(ch.start);
      if (QUEST[`era:${e}`]) { expect(QUEST[`era:${e}`].title).toBe(ch.end); expect(QUEST[`era:${e}`].req).toContain(`start:${e}`); }
    });
    expect(QUEST["start:1"].req).toEqual(["era:0"]);
  });
  it("uses every hand-written name, and no two main-line quests share one", () => {
    for (const k of Object.keys(QUEST_NAMES)) expect(QUESTS.some((q) => q.id === k || q.id === `${k}:1`), k).toBe(true);
    const names = QUESTS.filter((q) => q.task).map((q) => q.title);
    expect(new Set(names).size).toBe(names.length);
  });
  it("has goals that aren't technologies on the main lines", () => {
    for (const m of MILESTONES) expect(QUEST[m.id].req).toEqual([`start:${m.era}`]);
    expect(new Set(MILESTONES.map((m) => m.kind)).size).toBeGreaterThanOrEqual(5);
  });
});

describe("v0.36 a world to find", () => {
  it("is four times the land it was", () => {
    expect(MAP_SIZE.earth.w * MAP_SIZE.earth.h).toBe(4 * 150 * 110);
    const { w } = setup();
    expect(w.w).toBe(300);
  });
  it("works the rich oxide zone first, then leaner primary sulfide ore", () => {
    expect(gradeAt(0.2, 1)).toBe(0.2);
    expect(gradeAt(0.2, 0.7)).toBe(0.2);
    expect(gradeAt(0.2, 0.3)).toBeLessThan(0.2);
    expect(gradeAt(0.2, 0)).toBeCloseTo(0.11, 5);
    expect(mineralAt("malachite", 0.9)).toBe("malachite");
    expect(mineralAt("malachite", 0.4)).toBe("chalcopyrite");
    expect(mineralAt("galena", 0.1)).toBe("galena");
  });
});

describe("v0.37 Stone Age depth", () => {
  it("makes stone tools only as good as the best toolstone found", () => {
    const g = new Game(freshState(), rng(2));
    g.s.techs.stone_tools = 1;
    expect(g.handMultiplier).toBe(1.5);
    g.s.toolstone = KNAP.granite.q;
    expect(g.handMultiplier).toBeLessThan(1.35);
    g.s.toolstone = KNAP.limestone.q;
    expect(g.handMultiplier).toBe(1.5);
    g.s.toolstone = 0.2; g.s.techs.metal_tools = 1;
    expect(g.handMultiplier).toBe(2);
    expect(KNAP.limestone.q).toBeGreaterThan(KNAP.basalt.q);
    expect(KNAP.basalt.q).toBeGreaterThan(KNAP.granite.q);
  });
  it("records toolstone when stones come home", () => {
    const { g, c, w } = setup();
    w.assign("gatherer", 1);
    g.s.r.sticks = 999; g.s.r.fiber = 999; // so the gatherer fetches stones
    for (let i = 0; i < 1500 && g.s.toolstone == null; i++) { g.s.r.food = 300; c.tick(0.5); }
    expect(g.s.toolstone).toBeGreaterThan(0);
    expect(g.s.toolstoneName).toBeTruthy();
  });
});
