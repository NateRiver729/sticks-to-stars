// Plays the whole game with a simple strategy and checks it can be finished.
// This guards against balance or world changes that make the ending unreachable.
import { describe, expect, it } from "vitest";
import { BODIES, BODY } from "../src/data/bodies";
import { BUILDINGS } from "../src/data/buildings";
import { JOBS } from "../src/data/jobs";
import { MISSIONS } from "../src/data/missions";
import { NODE_KINDS } from "../src/data/nodes";
import { PARTS } from "../src/data/parts";
import { TECHS } from "../src/data/techs";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import type { World } from "../src/world/world";

// What the bot wants each worker doing, in priority order after food.
const ORDER = ["thinker", "gatherer", "woodcutter", "scholar", "digger", "brickmaker", "miner", "collier", "smelter", "woodcutter", "collier", "woodcutter", "miner", "collier", "quarrier", "limeburner", "researcher", "coalminer", "smelter", "woodcutter", "steelworker", "driller", "refiner", "engineer", "miner", "smelter", "rocketeer", "digger", "miner", "driller", "refiner", "engineer", "rocketeer", "steelworker", "miner", "smelter", "collier", "miner", "scholar", "thinker"];
const MOON_JOBS = ["o2tech", "watertech", "regolithminer", "iceminer", "lunarscientist", "moonminer", "he3miner"];
const STATION_BUILDING: Record<string, string> = { limeburner: "limekiln", collier: "clamp", farmer: "farm", herder: "pasture", brickmaker: "kiln", scholar: "library", smelter: "furnace", steelworker: "steelmill", refiner: "refinery", engineer: "chipfab", researcher: "lab", rocketeer: "launchpad", o2tech: "o2plant", watertech: "waterplant" };
const BY_COST = [...TECHS].sort((a, b) => (a.cost.knowledge ?? 0) - (b.cost.knowledge ?? 0));
const MISSION_ORDER = ["lunar_probe", "crewed_orbit", "lunar_landing", "mars_probe", "moon_crew", "venus_probe", "asteroid_survey", "jupiter_probe", "titan_probe", "mars_colony"];

/** optional side branches a simple player leaves alone: they don't lead to rockets */
const SIDE = new Set(["bayer_process", "hall_heroult", "aluminium_alloys", "alumina_ceramics", "kroll_process", "dsa_anodes", "silicon_smelting", "siemens_process", "crystal_growth", "planar_process", "clean_rooms"]);

export function play(seed: number, maxSeconds = 26 * 3600, watch?: (sec: number, g: Game, c: Colony) => void) {
  const random = rng(seed);
  const g = new Game(freshState(), random);
  const c = new Colony(g, seed);
  const w = c.earth;
  let sec = 0;
  for (; sec < maxSeconds && !g.s.won; sec++) {
    // cheapest first, so one big tech never starves the small ones
    for (const t of BY_COST) if (!SIDE.has(t.id) && g.techAvailable(t.id) && g.canAfford(t.cost)) g.research(t.id);
    if (g.population >= g.housing) {
      if (c.moon && c.moon.canBuild("habitat") && c.moonPeople >= 3) c.moon.autoPlace("habitat");
      for (const id of ["apartment", "house", "hut", "leanto"]) if (w.canBuild(id)) { w.autoPlace(id); break; }
    }
    for (const id of ["campfire", "well", "pasture", "farm", "kiln", "clamp", "limekiln", "library", "furnace", "warehouse", "steelmill", "refinery", "chipfab", "lab", "launchpad"]) {
      const have = g.s.builds[id] ?? 0;
      const limit = id === "well" ? have + (w.cleanWater < 1 ? 1 : 0) : id === "farm" ? (g.population >= 8 ? 1 : 0) : id === "pasture" ? Math.ceil(g.population / 8) : id === "library" ? 3 : id === "warehouse" ? 2 : have ? have + (needsMore(w, id) ? 1 : 0) : 1;
      if (have < limit && w.canBuild(id)) w.autoPlace(id);
    }
    if (c.moon) for (const id of ["o2plant", "waterplant", "solarfarm", "moonlab"]) {
      const have = g.s.builds[id] ?? 0;
      if ((have === 0 || needsMore(c.moon, id)) && c.moon.canBuild(id)) c.moon.autoPlace(id);
    }
    if ((g.s.builds.satellite ?? 0) < 3 && w.canBuild("satellite")) w.launchSatellite();
    for (const id of MISSION_ORDER) {
      if (id === "moon_crew" && (g.s.flown.moon_crew ?? 0) + g.s.missions.filter((m) => m.id === "moon_crew").length >= 2) continue;
      if (id === "moon_crew" && !g.has("ice_mining")) continue; // no ice, no water: wait before sending people to live there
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
  const keepIdle = crewWanted(c);
  // work out how many of each job we want, then only move the people who need to change
  const ff = g.foodFactor;
  // food: milk from pastures first, berries for the rest; one field of grain for the stores
  const low = g.foodDays < 2;
  const units = g.population <= 2 && g.foodDays > 1 ? 0 : g.population * 0.12 * (low ? 2.2 : 1.4) / ff;
  const total = Math.max(0, w.workers.length - keepIdle);
  const want: Record<string, number> = {};
  let left = total;
  const herd = Math.min(left, (g.s.builds.pasture ?? 0) * 2, Math.ceil(units / 2));
  want.herder = herd; left -= herd;
  const forage = Math.min(left, Math.max(units > 0 ? 1 : 0, Math.ceil((units - herd * 2) / 0.6)));
  want.forager = forage; left -= forage;
  if ((g.s.builds.farm ?? 0) > 0 && left > 4) { want.farmer = 2; left -= 2; }
  // wood runs out first in a big colony: put a couple more people on the axes when it does
  if (g.has("stone_tools") && g.s.r.wood < 60 && left > 8) { want.woodcutter = 2; left -= 2; }
  // rockets burn a lot of fuel: when it runs low, staff the refinery harder (v0.25: more techs made this tighter)
  if ((g.s.builds.refinery ?? 0) > 0 && g.s.r.fuel < 150 && g.s.r.oil > 50 && left > 8) { want.refiner = 2; left -= 2; }
  const open = ORDER.filter((id) => g.has(JOBS.find((j) => j.id === id)!.requires));
  for (let i = 0; left > 0; i++, left--) want[open[i % open.length]] = (want[open[i % open.length]] ?? 0) + 1;
  for (const j of JOBS) if (j.surface === "earth") while (w.jobCount(j.id) > (want[j.id] ?? 0)) w.assign(j.id, -1);
  for (const [j, n] of Object.entries(want)) while (w.jobCount(j) < n && w.idleWorkers > keepIdle) if (!w.assign(j, 1)) break;
}

function rebalanceMoon(g: Game, m: World) {
  // air and water first, whichever is shorter; then everything else in turn
  const open = MOON_JOBS.filter((id) => g.has(JOBS.find((j) => j.id === id)!.requires));
  const water = ["iceminer", "watertech"], air = ["regolithminer", "o2tech"];
  const first = g.s.r.water < g.s.r.oxygen ? [...water, ...air] : [...air, ...water];
  const order = [...first.filter((id) => open.includes(id)), ...open.filter((id) => !first.includes(id))];
  const want: Record<string, number> = {};
  for (let i = 0; i < m.workers.length; i++) want[order[i % order.length]] = (want[order[i % order.length]] ?? 0) + 1;
  for (const j of JOBS) if (j.surface === "moon") while (m.jobCount(j.id) > (want[j.id] ?? 0)) m.assign(j.id, -1);
  for (const [j, n] of Object.entries(want)) while (m.jobCount(j) < n && m.idleWorkers > 0) if (!m.assign(j, 1)) break;
}

describe("full playthrough", () => {
  it.each([1, 2, 3])("a simple player reaches Mars (seed %i)", (seed) => {
    const { g, minutes } = play(seed);
    expect(g.s.won).toBe(true);
    // the bot reaches Mars before the last few expensive techs (fusion, ion drive, nuclear power, side chemistry, early computers; light metals are left alone)
    expect(Object.keys(g.s.techs).length).toBeGreaterThan(TECHS.length - SIDE.size - 20);
    expect(minutes).toBeGreaterThan(150); // the game should take a while
    expect(minutes).toBeLessThan(1600); // v0.10: metals from charcoal made the game longer; v0.22: the bot researches every cheap tech on the way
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
    for (const p of PARTS) if (p.requires) expect(ids, p.id).toContain(p.requires);
    const jids = new Set(JOBS.map((j) => j.id));
    for (const t of TECHS) for (const j of Object.keys(t.jobBoost ?? {})) expect(jids, t.id).toContain(j);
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
    const { g, c } = play(3, 21 * 3600);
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
