// v0.334: Z cut the mastery chapters; the road, First steps, minerals and elements stay
import { describe, it, expect } from "vitest";
import { PAGES } from "../src/game/questpages";
import { QUESTS, QUEST, roadOf } from "../src/game/questbook";

describe("v0.334 no mastery chapters", () => {
  it("has no mastery pages and no ladder quests", () => {
    expect(PAGES.some((p) => p.id.startsWith("more:"))).toBe(false);
    for (const q of QUESTS) expect(q.group === "First steps" || /^(hub|mineral|element):/.test(q.id) || roadOf(q), q.id).toBe(true);
    for (const q of QUESTS) for (const r of q.req) expect(QUEST[r], `${q.id} waits on ${r}`).toBeTruthy();
    expect(QUEST["tech:mining"]).toBeTruthy(); expect(QUEST["make:sticks:1"]).toBeTruthy();
  });
});
