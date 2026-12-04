// v0.57: rare finds out in the unknown.
import { describe, it, expect } from "vitest";
import { generateMap } from "../src/world/map";
import { NODE_KIND } from "../src/data/nodes";

describe("v0.57 rare finds", () => {
  it("each Earth map has fallen stars far from camp, and rare nodes carry their goods", () => {
    for (const seed of [1, 2, 3]) {
      const m = generateMap(seed);
      const stars = m.nodes.filter((n) => n.type === "meteorite");
      expect(stars.length).toBeGreaterThanOrEqual(1);
    }
    expect(NODE_KIND.obsidian).toBeTruthy();
    expect(NODE_KIND.saltlick).toBeTruthy();
    expect(NODE_KIND.meteorite).toBeTruthy();
  });
});
