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
