// v0.38: the Stone Age larder and quarry: game trails, fishing spots, flint nodules.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { JOBS } from "../src/data/jobs";

describe("v0.38 the Stone Age larder", () => {
  for (const seed of [1, 5, 9]) it(`seed ${seed} has game, fish and flint`, () => {
    const g = new Game(freshState(), rng(seed));
    const w = new Colony(g, seed).earth;
    const count = (t: string) => w.nodes.filter((n) => n.type === t).length;
    expect(count("game")).toBeGreaterThanOrEqual(3);
    expect(count("fish")).toBeGreaterThanOrEqual(2);
    expect(count("flint")).toBeGreaterThan(0);
  });
  it("hunters and fishers need their lore", () => {
    expect(JOBS.find((j) => j.id === "hunter")!.requires).toBe("spears");
    expect(JOBS.find((j) => j.id === "fisher")!.requires).toBe("fishing");
    expect(JOBS.find((j) => j.id === "gatherer")!.nodes).toContain("flint");
  });
});
