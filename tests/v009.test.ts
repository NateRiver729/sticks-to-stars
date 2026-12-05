// v0.09: rocks and ores. Geology under the map, ore deposits with real minerals and grades,
// prospectors finding buried deposits, and ore quality carried into storage and smelting.
import { describe, it, expect } from "vitest";
import { Game, freshState, gradeFactor } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { generateMap, rng, Tile } from "../src/world/map";
import { ROCKS, ROCK, ORE_TYPES, ORE_TYPE } from "../src/science/rocks";
import { MINERAL } from "../src/science/minerals";
import { massPercent } from "../src/science/chem";
import { DAY } from "../src/core/calendar";
import { NODE_KIND } from "../src/data/nodes";

function colony(seed = 11) {
  const g = new Game(freshState(), rng(seed));
  return { g, c: new Colony(g, seed) };
}

describe("v0.09 rocks", () => {
  it("every rock is made of real minerals that add up to 100%", () => {
    for (const r of ROCKS) {
      expect(r.minerals.reduce((a, [, p]) => a + p, 0), r.id).toBe(100);
      for (const [m] of r.minerals) expect(MINERAL[m], `${r.id}: ${m}`).toBeTruthy();
      expect(r.density > 1.5 && r.density < 3.4, r.id).toBe(true);
      expect(r.source.length).toBeGreaterThan(10);
    }
    // basalt is heavier than granite, which is heavier than sandstone
    expect(ROCK.basalt.density).toBeGreaterThan(ROCK.granite.density);
    expect(ROCK.granite.density).toBeGreaterThan(ROCK.sandstone.density);
  });

  it("puts hard rock in the hills and river sediment by the water", () => {
    for (const seed of [1, 2, 3]) {
      const m = generateMap(seed);
      const kinds = new Set<string>();
      for (let i = 0; i < m.w * m.h; i++) {
        const rk = ROCKS[m.rock[i]];
        kinds.add(rk.id);
        if (m.tiles[i] === Tile.Hill) expect(["igneous", "metamorphic"]).toContain(rk.kind);
        if (m.tiles[i] === Tile.Water || m.tiles[i] === Tile.Sand) expect(rk.id).toBe("alluvium");
      }
      expect(kinds.size, `seed ${seed}`).toBeGreaterThanOrEqual(6);
    }
  });
});

describe("v0.09 ores", () => {
  it("never makes ore richer than its pure mineral, and grade ranges are real", () => {
    for (const o of ORE_TYPES) for (const [m] of o.minerals) {
      const pure = massPercent(MINERAL[m].formula)[o.metal] / 100;
      expect(pure, `${o.node}: ${m}`).toBeGreaterThan(o.grade[0]);
    }
    for (const seed of [1, 2, 3, 4]) {
      const m = generateMap(seed);
      for (const n of m.nodes) {
        const o = ORE_TYPE[n.type];
        if (!o) { expect(n.grade).toBeUndefined(); continue; }
        expect(n.mineral && o.minerals.some(([id]) => id === n.mineral)).toBe(true);
        const pure = massPercent(MINERAL[n.mineral!].formula)[o.metal] / 100;
        expect(n.grade!).toBeGreaterThanOrEqual(o.grade[0] - 1e-9);
        expect(n.grade!).toBeLessThan(pure);
      }
    }
  });

  it("forms deposits in the rocks they really form in", () => {
    let ok = 0, all = 0;
    for (const seed of [1, 2, 3, 4, 5]) {
      const m = generateMap(seed);
      for (const n of m.nodes) {
        if (!ORE_TYPE[n.type]) continue;
        all++;
        if (ROCKS[m.rock[n.y * m.w + n.x]].ores.includes(n.type)) ok++;
      }
    }
    expect(ok / all).toBeGreaterThan(0.85);
  });

  it("has every kind of ore within reach of camp", () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const m = generateMap(seed);
      for (const t of ["ore", "coppervein", "galena", "tinlode", "placer"] as const) {
        const near = m.nodes.filter((n) => n.type === t && !n.hidden && Math.hypot(n.x - m.camp.x, n.y - m.camp.y) < 27);
        expect(near.length, `seed ${seed} ${t}`).toBeGreaterThan(0);
      }
    }
  });

  it("is the same world every time for a seed", () => {
    const a = generateMap(7), b = generateMap(7);
    expect(a.nodes.map((n) => [n.type, n.x, n.y, n.grade])).toEqual(b.nodes.map((n) => [n.type, n.x, n.y, n.grade]));
    expect(Array.from(a.rock)).toEqual(Array.from(b.rock));
  });

  it("mixes the grade of ore in storage by mass, and richer ore gives more metal", () => {
    const g = new Game(freshState());
    g.add("copperore", 10, false, 0.2);
    g.add("copperore", 30, false, 0.1);
    expect(g.s.grade.copperore).toBeCloseTo(0.125, 6);
    g.s.grade.ore = 0.6;
    const rich = gradeFactor(g.s, "ore");
    g.s.grade.ore = 0.3;
    expect(rich / gradeFactor(g.s, "ore")).toBeCloseTo(2, 6);
  });
});

describe("v0.09 prospecting", () => {
  it("keeps buried deposits hidden until a prospector finds one", () => {
    const { g, c } = colony(6);
    const w = c.earth;
    const buried = w.nodes.filter((n) => n.hidden);
    expect(buried.length).toBeGreaterThan(5);
    for (const n of buried) expect(w.nodeAt(n.x, n.y)).toBeUndefined();
    for (const t of ["stone_tools", "language", "natural_history", "prospecting", "mining"]) g.s.techs[t] = 1;
    g.s.level = 3; w.syncUnits();
    g.s.r.food = 300;
    for (const u of w.workers) w.setJob(u, "prospector");
    let found = 0;
    w.onFind = () => found++;
    for (let d = 0; d < 10 && !found; d++) { for (let i = 0; i < DAY; i++) c.tick(1); g.s.r.food = 300; }
    expect(w.surveyed.size).toBeGreaterThan(4);
    expect(found).toBeGreaterThan(0);
    const n = w.nodes.find((x) => w.found.has(x.id))!;
    expect(w.nodeAt(n.x, n.y)).toBe(n);
    // and it survives a save
    const c2 = new Colony(new Game(JSON.parse(JSON.stringify(g.s))), 6, JSON.parse(JSON.stringify(c.serialize())));
    expect(c2.earth.found.has(n.id)).toBe(true);
    expect(c2.earth.surveyed.size).toBe(w.surveyed.size);
  });

  it("miners bring home the grade of the deposit they worked", () => {
    const { g, c } = colony(2);
    const w = c.earth;
    for (const t of ["stone_tools", "mining"]) g.s.techs[t] = 1;
    g.s.r.food = 300;
    const n = w.nodes.find((x) => x.type === "coppervein" && !x.hidden)!;
    expect(w.sendTo(w.workers[0], n)).toBe(true);
    for (let i = 0; i < 600 && !(g.s.r.copperore > 0); i++) c.tick(1);
    expect(g.s.r.copperore).toBeGreaterThan(0);
    expect(g.s.grade.copperore).toBeCloseTo(n.grade!, 6);
    expect(NODE_KIND.coppervein.gives).toBe("copperore");
  });
});
