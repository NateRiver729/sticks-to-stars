// v0.332: the outlook strip, days of food, to the cold season, of firewood
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { coldSpell, daysText, daysLong, toneOf } from "../src/game/outlook";
import { DAY } from "../src/core/calendar";

describe("v0.332 outlook strip", () => {
  it("counts down to the cold season, and to its end once it comes", () => {
    const a = coldSpell("thames", 0)!; // 20 March in London: still cold, ends in spring
    expect(a.cold).toBe(true);
    expect(a.days).toBeGreaterThan(5); expect(a.days).toBeLessThan(80);
    const b = coldSpell("thames", 120 * DAY)!; // mid July: cold comes in autumn
    expect(b.cold).toBe(false);
    expect(b.days).toBeGreaterThan(60); expect(b.days).toBeLessThan(140);
    expect(coldSpell("amazon", 0)).toBeNull(); // never cold enough for the hearth
  });
  it("firewood lasts longer with more in store and is endless when nothing burns", () => {
    const s = freshState(); s.loc = "taiga";
    const g = new Game(s, rng(2)); const c = new Colony(g, 2);
    c.tick(1);
    g.s.r.sticks = 10; g.s.r.wood = 0;
    const few = c.firewoodDays;
    g.s.r.sticks = 100;
    expect(c.firewoodDays).toBeCloseTo(few * 10, 5);
    expect(few).toBeGreaterThan(0);
    const w = freshState(); w.loc = "amazon";
    const g2 = new Game(w, rng(2)); const c2 = new Colony(g2, 2); c2.tick(1);
    expect(c2.firewoodDays).toBe(Infinity); // no cooking yet, never cold
  });
  it("short and long day texts and urgency", () => {
    expect(daysText(0.5)).toBe("12 h"); expect(daysText(12.7)).toBe("12 d"); expect(daysText(90)).toBe("3 mo"); expect(daysText(Infinity)).toBe("∞");
    expect(daysLong(12.7)).toBe("12 days"); expect(daysLong(1 / 24)).toBe("1 hour");
    expect(toneOf(2)).toBe("bad"); expect(toneOf(5)).toBe("warn"); expect(toneOf(30)).toBe("ok");
  });
});
