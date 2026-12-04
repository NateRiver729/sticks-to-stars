// v0.32: the progression audit. Research costs that hold you back, one clear next goal from the first
// spark to Mars, a quest book that lines up with the tech tree, and no dead stretches.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { TECHS, ERA_SCALE } from "../src/data/techs";
import { MISSIONS } from "../src/data/missions";
import { QUEST, QUESTS, QUEST_CHILDREN } from "../src/game/questbook";
import { MAIN_MISSIONS, MAIN_TECHS, nextGoal, techDepth } from "../src/game/mainline";
import { rng } from "../src/world/map";
import { play } from "./bot";

const TECH = Object.fromEntries(TECHS.map((t) => [t.id, t]));

describe("v0.32 the tree lines up", () => {
  it("no tech belongs to an earlier era than something it needs", () => {
    for (const t of TECHS) for (const r of t.requires ?? []) expect(TECH[r].era, `${t.id} needs ${r}`).toBeLessThanOrEqual(t.era);
  });

  it("research gets dearer era by era", () => {
    for (let e = 1; e < ERA_SCALE.length; e++) expect(ERA_SCALE[e]).toBeGreaterThanOrEqual(ERA_SCALE[e - 1]);
    const median = (e: number) => { const c = TECHS.filter((t) => t.era === e).map((t) => t.cost.knowledge ?? 0).sort((a, b) => a - b); return c[c.length >> 1]; };
    for (let e = 2; e <= 8; e++) expect(median(e), `era ${e}`).toBeGreaterThan(median(e - 1));
  });

  it("no quest sits in an earlier chapter than a quest it needs", () => {
    for (const q of QUESTS) for (const r of q.req) expect(QUEST[r].chapter, `${q.id} needs ${r}`).toBeLessThanOrEqual(q.chapter);
  });

  it("every tech quest needs exactly the quests for the techs it needs", () => {
    for (const t of TECHS) expect(QUEST[`tech:${t.id}`].req.sort()).toEqual((t.requires ?? []).map((r) => `tech:${r}`).sort());
  });

  it("minerals and elements fold under one branch each", () => {
    expect(QUEST_CHILDREN["hub:minerals"].length).toBeGreaterThan(20);
    expect(QUEST_CHILDREN["hub:elements"].length).toBeGreaterThan(50);
    expect(QUESTS.filter((q) => q.group === "Minerals" && q.id !== "hub:minerals").every((q) => q.req.includes("hub:minerals"))).toBe(true);
  });
});

describe("v0.32 one clear next goal", () => {
  it("the main line runs through every mission the Mars ship needs, and every tech under them", () => {
    expect(MAIN_MISSIONS.at(-1)).toBe(MISSIONS.find((m) => m.effect === "win")!.id);
    for (const m of MAIN_MISSIONS) {
      const def = MISSIONS.find((x) => x.id === m)!;
      for (const a of def.after ?? []) expect(MAIN_MISSIONS.indexOf(a)).toBeLessThan(MAIN_MISSIONS.indexOf(m));
      expect(MAIN_TECHS).toContain(def.requires);
    }
    // a tech always comes after what it needs
    for (const t of MAIN_TECHS) for (const r of TECH[t].requires ?? []) expect(MAIN_TECHS.indexOf(r), `${t} after ${r}`).toBeLessThan(MAIN_TECHS.indexOf(t));
  });

  it("a new colony is pointed at a first tech it can start on", () => {
    const g = new Game(freshState(), rng(1));
    const n = nextGoal(g, () => null)!;
    expect(n.kind).toBe("tech");
    expect(TECH[n.id].requires ?? []).toEqual([]);
    expect(techDepth(n.id)).toBe(0);
    expect(n.step).toBe(1);
  });

  it("while playing, there is always a next goal, the count only goes up, and quests keep coming", () => {
    let last = 0, lastQuests = 0, quietHours = 0;
    play(1, 12 * 3600, (sec, g, c) => {
      if (sec % 600) return;
      const n = nextGoal(g, (m) => c.blocker(m));
      expect(n).not.toBeNull();
      expect(n!.step).toBeGreaterThanOrEqual(last);
      last = n!.step;
      if (sec % 3600 === 0 && sec) {
        const q = Object.keys(g.s.quests ?? {}).length;
        if (q === lastQuests) quietHours++;
        lastQuests = q;
      }
    }, 1);
    // no hour in the first twelve passes without a quest done
    expect(quietHours).toBe(0);
    expect(last).toBeGreaterThan(10);
  });
});

describe("v0.32 the quest skill tree", async () => {
  const { TRUNK, PARENT, KIDS, layoutQuestMap, NODE_W, NODE_H } = await import("../src/game/questmap");
  it("the trunk is the main line, in climbing order, ending with the Mars ship", () => {
    expect(TRUNK.at(-1)).toBe(`mission:${MAIN_MISSIONS.at(-1)}:1`);
    const techs = TRUNK.filter((id) => id.startsWith("tech:")).map((id) => id.slice(5));
    expect(techs).toEqual(MAIN_TECHS);
    for (let i = 1; i < TRUNK.length; i++) for (const r of QUEST[TRUNK[i]].req) if (TRUNK.includes(r)) expect(TRUNK.indexOf(r)).toBeLessThan(i);
  });
  it("every quest hangs from one parent and every branch leads back to the trunk", () => {
    for (const q of QUESTS) {
      let id = q.id, n = 0;
      while (!TRUNK.includes(id)) { id = PARENT[id]; expect(id, q.id).toBeTruthy(); expect(++n).toBeLessThan(500); }
    }
    const kids = Object.values(KIDS).reduce((s, k) => s + k.length, 0);
    expect(kids + TRUNK.length).toBe(QUESTS.length);
  });
  it("a branch never starts before the trunk step its quest needs", () => {
    // a quest's parent is at least as far along the trunk as any of its requirements
    const along = (id: string): number => (TRUNK.includes(id) ? TRUNK.indexOf(id) : along(PARENT[id]));
    for (const q of QUESTS) if (!TRUNK.includes(q.id)) for (const r of q.req) expect(along(PARENT[q.id]), `${q.id} needs ${r}`).toBeGreaterThanOrEqual(along(r));
  });
  it("lays out every card without overlaps", () => {
    const { pos } = layoutQuestMap();
    expect(Object.keys(pos).length).toBe(QUESTS.length);
    const rows = new Map<number, number[]>();
    for (const p of Object.values(pos)) (rows.get(p.y) ?? rows.set(p.y, []).get(p.y)!).push(p.x);
    for (const [y, xs] of rows) { xs.sort((a, b) => a - b); for (let i = 1; i < xs.length; i++) expect(xs[i] - xs[i - 1], `row ${y}`).toBeGreaterThanOrEqual(NODE_W); }
    expect(NODE_H).toBeGreaterThan(0);
  });
});
