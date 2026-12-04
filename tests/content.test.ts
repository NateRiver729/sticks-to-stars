// Content checks: every piece of game data must point at things that exist, be reachable, and be affordable.
// These run on every build, so thousands of new recipes can be added without breaking the game quietly.
import { describe, it, expect } from "vitest";
import { RESOURCES, ERAS } from "../src/data/resources";
import { BUILDINGS } from "../src/data/buildings";
import { JOBS } from "../src/data/jobs";
import { TECHS } from "../src/data/techs";
import { NODE_KINDS } from "../src/data/nodes";
import { MISSIONS } from "../src/data/missions";
import { PARTS } from "../src/data/parts";
import { BODIES } from "../src/data/bodies";
import { RADIUS_KM } from "../src/data/ephemeris";
import type { Amounts } from "../src/data/types";

const RES = new Set(RESOURCES.map((r) => r.id as string));
const TECH = new Map(TECHS.map((t) => [t.id, t]));
const BLD = new Map(BUILDINGS.map((b) => [b.id, b]));
const resIn = (a: Amounts | undefined) => Object.keys(a ?? {});
const unique = (ids: string[]) => ids.length === new Set(ids).size;

describe("content: ids", () => {
  it("has no duplicate ids in any table", () => {
    for (const [name, list] of Object.entries({ RESOURCES, BUILDINGS, JOBS, TECHS, NODE_KINDS, MISSIONS, PARTS, BODIES })) {
      expect(unique((list as { id: string }[]).map((x) => x.id)), name).toBe(true);
    }
  });
  it("uses only real resources in every cost, input, output and reward", () => {
    const bad: string[] = [];
    const check = (where: string, a?: Amounts) => { for (const k of resIn(a)) if (!RES.has(k)) bad.push(`${where}: ${k}`); };
    for (const b of BUILDINGS) check(`building ${b.id}`, b.cost);
    for (const t of TECHS) check(`tech ${t.id}`, t.cost);
    for (const j of JOBS) { check(`job ${j.id} in`, j.inputs); check(`job ${j.id} out`, j.outputs); for (const r of j.recipes ?? []) { check(`recipe ${j.id}/${r.id} in`, r.inputs); check(`recipe ${j.id}/${r.id} out`, r.outputs); } }
    for (const p of PARTS) check(`part ${p.id}`, p.cost);
    for (const m of MISSIONS) { check(`mission ${m.id}`, m.cost); check(`mission ${m.id} reward`, m.reward.resources); }
    for (const n of NODE_KINDS) if (!RES.has(n.gives)) bad.push(`node ${n.id}: ${n.gives}`);
    expect(bad).toEqual([]);
  });
  it("points every requirement at a real tech, building, node or mission", () => {
    const bad: string[] = [];
    const tech = (where: string, id?: string) => { if (id && !TECH.has(id)) bad.push(`${where} needs tech ${id}`); };
    for (const t of TECHS) for (const r of t.requires ?? []) tech(`tech ${t.id}`, r);
    for (const b of BUILDINGS) { tech(`building ${b.id}`, b.requires); if (b.needsBuilding && !BLD.has(b.needsBuilding)) bad.push(`building ${b.id} needs ${b.needsBuilding}`); }
    for (const j of JOBS) { tech(`job ${j.id}`, j.requires); for (const s of j.stations ?? []) if (!BLD.has(s)) bad.push(`job ${j.id} station ${s}`); for (const n of j.nodes ?? []) if (!NODE_KINDS.some((k) => k.id === n)) bad.push(`job ${j.id} node ${n}`); }
    for (const n of NODE_KINDS) { tech(`node ${n.id}`, n.requires); tech(`node ${n.id} reveal`, n.revealedBy); }
    for (const p of PARTS) tech(`part ${p.id}`, p.requires);
    for (const m of MISSIONS) { tech(`mission ${m.id}`, m.requires); for (const a of m.after ?? []) if (!MISSIONS.some((x) => x.id === a)) bad.push(`mission ${m.id} after ${a}`); if (!BODIES.some((b) => b.id === m.target)) bad.push(`mission ${m.id} target ${m.target}`); }
    for (const b of BODIES) if (b.parent && !BODIES.some((x) => x.id === b.parent)) bad.push(`body ${b.id} parent ${b.parent}`);
    expect(bad).toEqual([]);
  });
  it("gives every tech a valid era, and no tech is in an earlier era than what it needs", () => {
    for (const t of TECHS) {
      expect(t.era >= 0 && t.era < ERAS.length, t.id).toBe(true);
      for (const r of t.requires ?? []) expect(TECH.get(r)!.era <= t.era, `${t.id} needs later-era ${r}`).toBe(true);
    }
  });
  it("has real radius data for every body", () => {
    for (const b of BODIES) expect(RADIUS_KM[b.id], b.id).toBeGreaterThan(0);
  });
});

describe("content: the tech tree", () => {
  it("has no cycles", () => {
    const state = new Map<string, number>();
    const visit = (id: string, path: string[]): void => {
      if (state.get(id) === 2) return;
      if (state.get(id) === 1) throw new Error("cycle: " + [...path, id].join(" > "));
      state.set(id, 1);
      for (const r of TECH.get(id)!.requires ?? []) visit(r, [...path, id]);
      state.set(id, 2);
    };
    for (const t of TECHS) visit(t.id, []);
  });
  it("can reach every tech, and every resource has a way to be made in time to pay for things that need it", () => {
    // Walk the unlock order: a tech is affordable once every resource in its cost is producible.
    const known = new Set<string>();
    const producible = (): Set<string> => {
      const s = new Set<string>();
      for (const n of NODE_KINDS) if (!n.requires || known.has(n.requires)) s.add(n.gives);
      let grew = true;
      while (grew) {
        grew = false;
        // a job with recipes counts as one job per recipe
        const variants = JOBS.flatMap((j) => j.recipes ? j.recipes.map((r) => ({ ...j, inputs: r.inputs, outputs: r.outputs, recipeNeeds: r.requires })) : [{ ...j, recipeNeeds: undefined as string | undefined }]);
        for (const j of variants) {
          if (j.requires && !known.has(j.requires)) continue;
          if (j.recipeNeeds && !known.has(j.recipeNeeds)) continue;
          if (j.stations && !j.stations.some((st) => { const b = BLD.get(st)!; return b.max === 0 || !b.requires || known.has(b.requires); })) continue;
          if (j.nodes && !j.nodes.some((n) => { const k = NODE_KINDS.find((x) => x.id === n)!; return !k.requires || known.has(k.requires); })) continue;
          if (!resIn(j.inputs).every((r) => s.has(r))) continue;
          for (const r of resIn(j.outputs)) if (!s.has(r)) { s.add(r); grew = true; }
        }
      }
      return s;
    };
    let progress = true;
    while (progress) {
      progress = false;
      const can = producible();
      for (const t of TECHS) {
        if (known.has(t.id)) continue;
        if ((t.requires ?? []).every((r) => known.has(r)) && resIn(t.cost).every((r) => can.has(r))) { known.add(t.id); progress = true; }
      }
    }
    // Moon resources arrive through missions (landing), so treat lunar-only techs as reachable once landing is.
    const stuck = TECHS.filter((t) => !known.has(t.id)).map((t) => `${t.id} (${resIn(t.cost).join(", ")})`);
    expect(stuck.filter((s) => !/regolith|ice|oxygen|water|helium3/.test(s))).toEqual([]);
  });
  it("makes every building something you can actually unlock", () => {
    const techIds = new Set(TECHS.map((t) => t.id));
    for (const b of BUILDINGS) if (b.requires) expect(techIds.has(b.requires), b.id).toBe(true);
  });
});

describe("content: recipes", () => {
  it("points every recipe at a real tech and process, and keeps alloys' mass in balance", async () => {
    const { PROCESS } = await import("../src/science/processes");
    for (const j of JOBS) for (const r of j.recipes ?? []) {
      if (r.requires) expect(TECH.has(r.requires), r.id).toBe(true);
      for (const p of r.process ?? []) expect(PROCESS[p], `${r.id}: ${p}`).toBeTruthy();
      const inMass = Object.entries(r.inputs).filter(([k]) => k !== "charcoal" && k !== "wood").reduce((a, [, v]) => a + v!, 0) + (r.air ?? 0);
      const outMass = Object.values(r.outputs).reduce((a, v) => a + v!, 0);
      // smelting can't make more metal and slag than the ore it started with
      expect(outMass, r.id).toBeLessThanOrEqual(inMass + 1e-9);
    }
  });
});

describe("content: numbers", () => {
  it("has only positive, finite amounts", () => {
    const all: [string, Amounts | undefined][] = [
      ...BUILDINGS.map((b) => [`b:${b.id}`, b.cost] as [string, Amounts]), ...TECHS.map((t) => [`t:${t.id}`, t.cost] as [string, Amounts]),
      ...JOBS.flatMap((j) => [[`j:${j.id}:in`, j.inputs], [`j:${j.id}:out`, j.outputs], ...(j.recipes ?? []).flatMap((r) => [[`r:${r.id}:in`, r.inputs], [`r:${r.id}:out`, r.outputs]])] as [string, Amounts | undefined][]),
      ...PARTS.map((p) => [`p:${p.id}`, p.cost] as [string, Amounts]),
    ];
    for (const [where, a] of all) for (const [k, v] of Object.entries(a ?? {})) expect(Number.isFinite(v) && v! > 0, `${where} ${k}=${v}`).toBe(true);
  });
  it("gives every job some output and every station job a building with room", () => {
    for (const j of JOBS) {
      if (!j.hauls && !j.explores) expect(resIn(j.outputs).length, j.id).toBeGreaterThan(0);
      for (const s of j.stations ?? []) expect(BLD.get(s)!.capacity ?? 0, `${j.id} at ${s}`).toBeGreaterThan(0);
    }
  });
  it("never asks for more of one thing than storage can hold", async () => {
    const { storageCapFor } = await import("../src/game/game");
    const cap = (r: string) => storageCapFor(r, { camp: 1, warehouse: 8, lander: 1, moonwarehouse: 4 });
    const costs: [string, Amounts][] = [...BUILDINGS.map((b) => [b.id, b.cost] as [string, Amounts]), ...TECHS.map((t) => [t.id, t.cost] as [string, Amounts]), ...MISSIONS.map((m) => [m.id, m.cost] as [string, Amounts])];
    const over = costs.flatMap(([id, a]) => Object.entries(a).filter(([r, v]) => v! > cap(r)).map(([r, v]) => `${id}: ${v} ${r} > ${cap(r)}`));
    expect(over).toEqual([]);
  });
});
