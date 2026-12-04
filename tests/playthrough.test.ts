// Plays the whole game with a simple strategy and checks it can be finished.
// This guards against balance or world changes that make the ending unreachable. Seeds 2 and 3 have
// files of their own so the three runs go side by side.
import { describe, expect, it } from "vitest";
import { TECHS } from "../src/data/techs";
import { play } from "./bot";
import { reachesMars } from "./mars";
import { BODIES, BODY } from "../src/data/bodies";
import { BUILDINGS } from "../src/data/buildings";
import { JOBS } from "../src/data/jobs";
import { MISSIONS } from "../src/data/missions";
import { NODE_KINDS } from "../src/data/nodes";
import { PARTS } from "../src/data/parts";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";

describe("full playthrough", () => {
  it("a simple player reaches Mars (seed 1)", () => reachesMars(1));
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
    const { g, c } = play(3, 30 * 3600, undefined, 1);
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
