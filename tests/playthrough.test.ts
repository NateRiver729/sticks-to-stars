// Plays the whole game with a simple strategy and checks it can be finished.
// This guards against balance or world changes that make the ending unreachable.
import { describe, expect, it } from "vitest";
import { BODIES, BODY } from "../src/data/bodies";
import { BUILDINGS } from "../src/data/buildings";
import { JOBS } from "../src/data/jobs";
import { MISSIONS } from "../src/data/missions";
import { NODE_KINDS } from "../src/data/nodes";
import { TECHS } from "../src/data/techs";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { World } from "../src/world/world";

// What the bot wants each worker doing, in priority order after food.
const ORDER = ["thinker", "gatherer", "woodcutter", "scholar", "digger", "brickmaker", "miner", "smelter", "researcher", "coalminer", "smelter", "steelworker", "driller", "refiner", "engineer", "rocketeer", "digger", "miner", "driller", "refiner", "engineer", "rocketeer", "steelworker", "scholar", "thinker"];
const MOON_JOBS = ["o2tech", "watertech", "regolithminer", "iceminer", "lunarscientist", "moonminer", "he3miner"];
const STATION_BUILDING: Record<string, string> = { farmer: "farm", brickmaker: "kiln", scholar: "library", smelter: "furnace", steelworker: "steelmill", refiner: "refinery", engineer: "chipfab", researcher: "lab", rocketeer: "launchpad", o2tech: "o2plant", watertech: "waterplant" };
const MISSION_ORDER = ["lunar_probe", "crewed_orbit", "lunar_landing", "mars_probe", "moon_crew", "venus_probe", "asteroid_survey", "jupiter_probe", "titan_probe", "mars_colony"];

export function play(seed: number, maxSeconds = 10 * 3600, watch?: (sec: number, g: Game, c: Colony) => void) {
  const random = rng(seed);
  const g = new Game(freshState(), random);
  const c = new Colony(g, seed);
  const w = c.earth;
  let sec = 0;
  for (; sec < maxSeconds && !g.s.won; sec++) {
    // you gather by hand for the first 20 minutes, whatever is scarcest
    const p = w.player!;
    if (sec < 1200 && sec % 3 === 0 && (p.state === "hold" || p.state === "idle")) {
      const want = ["sticks", "stones", "fiber", "food", "wood"].filter((r) => r !== "wood" || g.has("stone_tools")).sort((a, b) => g.s.r[a as "food"] - g.s.r[b as "food"])[0];
      const kind = NODE_KINDS.find((k) => k.gives === want && k.surface === "earth")!;
      const n = w.nodes.filter((x) => x.type === kind.id && w.canHarvest(x)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
      if (n) w.command(p, n.x, n.y);
    }
    for (const t of TECHS) if (g.techAvailable(t.id) && g.canAfford(t.cost)) g.research(t.id);
    if (g.population >= g.housing) {
      if (c.moon && c.moon.canBuild("habitat") && c.moonPeople >= 3) c.moon.autoPlace("habitat");
      for (const id of ["apartment", "house", "hut", "leanto"]) if (w.canBuild(id)) { w.autoPlace(id); break; }
    }
    for (const id of ["campfire", "farm", "kiln", "library", "furnace", "warehouse", "steelmill", "refinery", "chipfab", "lab", "launchpad"]) {
      const have = g.s.builds[id] ?? 0;
      const limit = id === "farm" ? Math.ceil(w.jobCount("farmer") / 3) + 1 : id === "library" ? 3 : id === "warehouse" ? 2 : have ? have + (needsMore(w, id) ? 1 : 0) : 1;
      if (have < limit && w.canBuild(id)) w.autoPlace(id);
    }
    if (c.moon) for (const id of ["o2plant", "waterplant", "solarfarm", "moonlab"]) {
      const have = g.s.builds[id] ?? 0;
      if ((have === 0 || needsMore(c.moon, id)) && c.moon.canBuild(id)) c.moon.autoPlace(id);
    }
    if ((g.s.builds.satellite ?? 0) < 3 && w.canBuild("satellite")) w.launchSatellite();
    for (const id of MISSION_ORDER) {
      if (id === "moon_crew" && (g.s.flown.moon_crew ?? 0) + g.s.missions.filter((m) => m.id === "moon_crew").length >= 2) continue;
      if (!c.blocker(id)) c.launch(id);
    }

    if (sec % 10 === 0) { rebalance(g, c); if (c.moon) rebalanceMoon(g, c.moon); }
    for (let k = 0; k < 10; k++) c.tick(0.1);
    watch?.(sec, g, c);
  }
  return { g, c, minutes: sec / 60 };
}

function needsMore(w: World, building: string) {
  const job = Object.entries(STATION_BUILDING).find(([, b]) => b === building)?.[0];
  return !!job && w.strandedCount(job) > 0;
}

/** Workers a crewed mission is waiting for. */
function crewWanted(c: Colony) {
  for (const id of MISSION_ORDER) {
    const def = MISSIONS.find((m) => m.id === id)!;
    if (!def.crew) continue;
    if (id === "moon_crew" && (c.game.s.flown.moon_crew ?? 0) >= 2) continue;
    const why = c.blocker(id);
    if (why && (why.includes("idle") || why === "Not enough materials")) return def.crew;
  }
  return 0;
}

function rebalance(g: Game, c: Colony) {
  const w = c.earth;
  for (const j of JOBS) if (j.surface === "earth") while (w.jobCount(j.id) > 0) w.assign(j.id, -1);
  const keepIdle = crewWanted(c);
  const ff = g.foodFactor;
  const food = g.has("farming") && (g.s.builds.farm ?? 0) > 0 ? "farmer" : "forager";
  const rate = food === "farmer" ? 1.3 : 0.6;
  const need = Math.ceil(((g.population * 0.12) / (rate * ff)) * (g.s.r.food < 30 ? 2.2 : 1.4));
  for (let i = 0; i < need && w.idleWorkers > keepIdle; i++) w.assign(food, 1);
  const open = ORDER.filter((id) => g.has(JOBS.find((j) => j.id === id)!.requires));
  for (let i = 0; w.idleWorkers > keepIdle && i < 500; i++) w.assign(open[i % open.length], 1);
}

function rebalanceMoon(g: Game, m: World) {
  // only hand jobs to idle people, so nobody is pulled off a trip halfway
  const open = MOON_JOBS.filter((id) => g.has(JOBS.find((j) => j.id === id)!.requires));
  // a new job opened up: reshuffle everyone once
  if (open.some((id) => m.jobCount(id) === 0) && m.workers.length >= open.length) for (const j of JOBS) if (j.surface === "moon") while (m.jobCount(j.id) > 0) m.assign(j.id, -1);
  for (let i = 0; m.idleWorkers > 0 && i < 100; i++) m.assign(open.slice().sort((a, b) => m.jobCount(a) - m.jobCount(b))[0], 1);
}

describe("full playthrough", () => {
  it.each([1, 2, 3])("a simple player reaches Mars (seed %i)", (seed) => {
    const { g, minutes } = play(seed);
    expect(g.s.won).toBe(true);
    expect(Object.keys(g.s.techs).length).toBeGreaterThan(TECHS.length - 4);
    expect(minutes).toBeGreaterThan(150); // the game should take a while
    expect(minutes).toBeLessThan(600);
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

  it("every unlock, station, mission and body reference is real", () => {
    const ids = new Set(TECHS.map((t) => t.id));
    const bids = new Set(BUILDINGS.map((b) => b.id));
    for (const x of [...JOBS, ...BUILDINGS, ...NODE_KINDS]) if (x.requires) expect(ids, x.id).toContain(x.requires);
    for (const j of JOBS) for (const s of j.stations ?? []) expect(bids, j.id).toContain(s);
    for (const m of MISSIONS) { expect(ids, m.id).toContain(m.requires); expect(BODY[m.target], m.id).toBeTruthy(); }
    for (const b of BODIES) if (b.parent) expect(BODY[b.parent], b.id).toBeTruthy();
  });
});

describe("world", () => {
  it("every map has the early resources within reach of camp", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const c = new Colony(new Game(freshState()), seed);
      for (const t of ["deadwood", "rock", "grass", "berry", "tree"]) {
        const near = c.earth.nodes.filter((n) => n.type === t && Math.hypot(n.x - c.earth.camp.x, n.y - c.earth.camp.y) < 12);
        expect(near.length, `seed ${seed} ${t}`).toBeGreaterThan(2);
      }
    }
  });
});

describe("saving", () => {
  it("a colony with a Moon base survives a save and load", () => {
    const { g, c } = play(3, 5 * 3600);
    expect(c.moon).toBeTruthy();
    const json = JSON.parse(JSON.stringify({ game: g.s, colony: c.serialize() }));
    const g2 = new Game(json.game);
    const c2 = new Colony(g2, json.colony.earth.seed, json.colony);
    expect(c2.earth.workers.length).toBe(c.earth.workers.length);
    expect(c2.moon!.workers.length).toBe(c.moon!.workers.length);
    expect(c2.earth.buildings.length).toBe(c.earth.buildings.length);
    for (let i = 0; i < 100; i++) c2.tick(0.1);
    expect(c2.earth.workers.length + c2.moonPeople + c2.inFlight).toBe(g2.workers);
  });
});
