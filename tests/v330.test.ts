// v0.330: gentler first winters, and the menu shows the version properly
import { describe, it, expect } from "vitest";
import { firstWinters } from "../src/world/world";
import { DAY } from "../src/core/calendar";

describe("v0.330 gentle first winters", () => {
  it("cold hurts half as fast in year one, three quarters in year two, fully after", () => {
    expect(firstWinters(100 * DAY)).toBe(0.5);
    expect(firstWinters(400 * DAY)).toBe(0.75);
    expect(firstWinters(800 * DAY)).toBe(1);
    expect(firstWinters(5000 * DAY)).toBe(1);
  });
});
