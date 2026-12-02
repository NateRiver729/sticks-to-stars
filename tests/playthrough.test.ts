// Plays the whole game with a simple greedy strategy and checks it can be finished.
// This guards against balance changes that make the end unreachable.
import { describe, expect, it } from "vitest";
import { BUILDINGS } from "../src/data/buildings";
import { JOBS } from "../src/data/jobs";
import { TECHS } from "../src/data/techs";
import { Game, freshState } from "../src/game/game";

function seeded(seed: number) {
  return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
}

const ORDER = ["gatherer", "thinker", "woodcutter", "digger", "scholar", "miner", "brickmaker", "smelter", "coalminer", "steelworker", "driller", "refiner", "engineer", "researcher", "rocketeer"];

function play(seed: number, maxSeconds = 3 * 3600) {
  const g = new Game(freshState(), seeded(seed));
  let sec = 0;
  for (; sec < maxSeconds && !g.s.won; sec++) {
    if (sec < 600) for (let c = 0; c < 3; c++) {
      const k = (["sticks", "stones", "fiber", "food"] as const).slice().sort((a, b) => g.s.r[a] - g.s.r[b])[0];
      g.gather(k);
    }
    for (const t of TECHS) if (g.techAvailable(t.id) && g.canAfford(t.cost)) g.research(t.id);
    if (g.population >= g.housing) for (const id of ["apartment", "house", "hut", "leanto"]) if (g.canBuild(id)) { g.build(id); break; }
    for (const id of ["campfire", "library", "satellite", "colonyship"]) {
      if (id === "satellite" && (g.s.builds.satellite ?? 0) >= 3) continue;
      if (g.canBuild(id)) g.build(id);
    }
    if (sec % 5 === 0) {
      for (const k in g.s.jobs) g.s.jobs[k] = 0;
      const ff = 0.5 + 0.5 * (g.s.health / 100);
      const food = g.has("farming") ? "farmer" : "forager";
      const need = Math.ceil((g.population * 0.2) / ((g.has("farming") ? 1.6 : 0.6) * ff) * (g.has("life_support") ? 2 : 1.3));
      g.s.jobs[food] = Math.min(g.workers, need);
      const open = ORDER.filter((id) => g.has(JOBS.find((j) => j.id === id)!.requires));
      for (let i = 0; g.assigned < g.workers; i++) { const id = open[i % open.length]; g.s.jobs[id] = (g.s.jobs[id] ?? 0) + 1; }
    }
    for (let k = 0; k < 10; k++) g.tick(0.1);
  }
  return { g, minutes: sec / 60 };
}

describe("full playthrough", () => {
  it.each([1, 2, 3])("a greedy player reaches Mars (seed %i)", (seed) => {
    const { g, minutes } = play(seed);
    expect(g.s.won).toBe(true);
    expect(Object.keys(g.s.techs)).toHaveLength(TECHS.length);
    expect(minutes).toBeLessThan(120);
  });
});

describe("game data", () => {
  it("every tech requirement exists and the tree has no cycles", () => {
    const ids = new Set(TECHS.map((t) => t.id));
    for (const t of TECHS) for (const r of t.requires ?? []) expect(ids, `${t.id} needs ${r}`).toContain(r);
    const seen = new Set<string>();
    let progress = true;
    while (progress) {
      progress = false;
      for (const t of TECHS) if (!seen.has(t.id) && (t.requires ?? []).every((r) => seen.has(r))) { seen.add(t.id); progress = true; }
    }
    expect(seen.size).toBe(TECHS.length);
  });

  it("every job and building unlock points at a real tech", () => {
    const ids = new Set(TECHS.map((t) => t.id));
    for (const x of [...JOBS, ...BUILDINGS]) if (x.requires) expect(ids, x.id).toContain(x.requires);
  });
});
