// The playthrough bot on seed 2, in its own file so it runs alongside the others.
import { describe, it } from "vitest";
import { reachesMars } from "./mars";

describe("full playthrough", () => {
  it("a simple player reaches Mars (seed 2)", () => reachesMars(2));
});
