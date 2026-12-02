// Plays the whole game with a simple strategy and checks it can be finished.
// This guards against balance or world changes that make the ending unreachable.
import { describe, expect, it } from "vitest";
import { BUILDINGS } from "../src/data/buildings";
import { JOBS } from "../src/data/jobs";
import { NODE_KINDS } from "../src/data/nodes";
import { TECHS } from "../src/data/techs";
import { Game, freshState } from "../src/game/game";
import { rng } from "../src/world/map";
import { World } from "../src/world/world";

// What the bot wants each worker doing, in priority order after food.
const FIELD = ["gatherer", "woodcutter", "digger", "miner", "coalminer", "driller"];
const STATION = ["thinker", "scholar", "brickmaker", "smelter", "smelter", "miner", "steelworker", "refiner", "engineer", "researcher", "rocketeer"];
const STATION_BUILDING: Record<string, string> = { farmer: "farm", brickmaker: "kiln", scholar: "library", smelter: "furnace", steelworker: "steelmill", refiner: "refinery", engineer: "chipfab", researcher: "lab", rocketeer: "launchpad" };

export function play(seed: number, maxSeconds = 3 * 3600) {
  const random = rng(seed);
  const g = new Game(freshState(), random);
  const w = new World(g, seed);
  let sec = 0;
  for (; sec < maxSeconds && !g.s.won; sec++) {
    // you gather by hand for the first 15 minutes, whatever is scarcest
    if (sec < 900 && sec % 3 === 0) {
      const p = w.player;
      if (p.state === "hold" || p.state === "idle") {
        const want = ["sticks", "stones", "fiber", "food", "wood"].filter((r) => r !== "wood" || g.has("stone_tools")).sort((a, b) => g.s.r[a as "food"] - g.s.r[b as "food"])[0];
        const kind = NODE_KINDS.find((k) => k.gives === want)!;
        const n = w.nodes.filter((x) => x.type === kind.id && w.canHarvest(x)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
        if (n) w.command(p, n.x, n.y);
      }
    }
    for (const t of TECHS) if (g.techAvailable(t.id) && g.canAfford(t.cost)) g.research(t.id);
    if (g.population >= g.housing) for (const id of ["apartment", "house", "hut", "leanto"]) if (w.canBuild(id)) { w.autoPlace(id); break; }
    for (const id of ["campfire", "farm", "kiln", "library", "furnace", "warehouse", "steelmill", "refinery", "chipfab", "lab", "launchpad"]) {
      const have = g.s.builds[id] ?? 0;
      const limit = id === "farm" ? Math.ceil(w.jobCount("farmer") / 3) + 1 : id === "library" ? 3 : id === "warehouse" ? 2 : have ? have + (needsMore(w, id) ? 1 : 0) : 1;
      if (have < limit && w.canBuild(id)) w.autoPlace(id);
    }
    if ((g.s.builds.satellite ?? 0) < 3 && w.canBuild("satellite")) w.launch("satellite");
    if (w.canBuild("colonyship")) w.launch("colonyship");

    if (sec % 10 === 0) rebalance(g, w);
    for (let k = 0; k < 10; k++) w.tick(0.1);
  }
  return { g, w, minutes: sec / 60 };
}

function needsMore(w: World, building: string) {
  const job = Object.entries(STATION_BUILDING).find(([, b]) => b === building)?.[0];
  return !!job && w.strandedCount(job) > 0;
}

function rebalance(g: Game, w: World) {
  // free everyone, then hand out jobs: enough food first, then spread across what's unlocked
  for (const j of JOBS) while (w.jobCount(j.id) > 0) w.assign(j.id, -1);
  const ff = g.foodFactor;
  const food = g.has("farming") && (g.s.builds.farm ?? 0) > 0 ? "farmer" : "forager";
  const rate = food === "farmer" ? 1.6 : 0.6; // foragers lose time walking
  const need = Math.ceil(((g.population * 0.2) / (rate * ff)) * (g.has("life_support") ? 2 : 1.4));
  for (let i = 0; i < need; i++) w.assign(food, 1);
  const open = [...FIELD, ...STATION].filter((id) => g.has(JOBS.find((j) => j.id === id)!.requires));
  for (let i = 0; w.idleWorkers > 0 && i < 500; i++) w.assign(open[i % open.length], 1);
}

describe("full playthrough", () => {
  it.each([1, 2, 3])("a simple player reaches Mars (seed %i)", (seed) => {
    const { g, minutes } = play(seed);
    expect(g.s.won).toBe(true);
    expect(Object.keys(g.s.techs)).toHaveLength(TECHS.length);
    expect(minutes).toBeLessThan(150);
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

  it("every unlock points at a real tech and every station is a real building", () => {
    const ids = new Set(TECHS.map((t) => t.id));
    const bids = new Set(BUILDINGS.map((b) => b.id));
    for (const x of [...JOBS, ...BUILDINGS, ...NODE_KINDS]) if (x.requires) expect(ids, x.id).toContain(x.requires);
    for (const j of JOBS) for (const s of j.stations ?? []) expect(bids, j.id).toContain(s);
  });
});

describe("world", () => {
  it("every map has the early resources within reach of camp", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const w = new World(new Game(freshState()), seed);
      for (const t of ["deadwood", "rock", "grass", "berry", "tree"]) {
        const near = w.nodes.filter((n) => n.type === t && Math.hypot(n.x - w.camp.x, n.y - w.camp.y) < 12);
        expect(near.length, `seed ${seed} ${t}`).toBeGreaterThan(2);
      }
    }
  });
});
