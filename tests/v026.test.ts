// v0.26: medicine and health. Epidemic maths against Kermack–McKendrick, and diseases, nursing,
// antisepsis, vaccines and antibiotics (with resistance) in the colony.
import { describe, it, expect } from "vitest";
import { Game, freshState } from "../src/game/game";
import { Colony } from "../src/world/colony";
import { rng } from "../src/world/map";
import { DAY } from "../src/core/calendar";
import type { PlacedBuilding } from "../src/world/world";
import { ANTIBIOTIC, DISEASE, DISEASES, DOSE, RESISTANCE, beta, caseFatality, finalSize } from "../src/science/disease";

type W = Colony["earth"];
const placed = (w: W, kind: string) => w.buildings.filter((b) => b.kind === kind).at(-1) as PlacedBuilding;

describe("v0.26 epidemiology", () => {
  it("solves the final size of an epidemic", () => {
    // z = 1 − e^(−R0 z): R0 = 2 reaches 79.7% of a closed population; R0 below 1 fizzles
    expect(finalSize(2)).toBeCloseTo(0.797, 3);
    expect(finalSize(1.5)).toBeCloseTo(0.583, 3);
    expect(finalSize(0.9)).toBe(0);
    const z = finalSize(3);
    expect(z).toBeCloseTo(1 - Math.exp(-3 * z), 9);
  });
  it("a simple SIR run with beta = R0/days lands on the same final size", () => {
    const d = DISEASE.influenza, b = beta(d), g = 1 / ((d.days[0] + d.days[1]) / 2);
    let S = 0.999, I = 0.001, R = 0;
    for (let t = 0; t < 2000; t += 0.01) { const inf = b * S * I * 0.01, rec = g * I * 0.01; S -= inf; I += inf - rec; R += rec; }
    expect(R).toBeCloseTo(finalSize(d.r0), 2);
  });
  it("uses published death rates, and treatment cuts them the way it did", () => {
    // cholera: a third die untreated, about 1% with nursing and rehydration
    expect(DISEASE.cholera.cfr).toBeGreaterThan(0.25);
    expect(caseFatality(DISEASE.cholera, { care: true, rehydration: true })).toBeLessThan(0.015);
    // nursing without rehydration helps cholera far less
    expect(caseFatality(DISEASE.cholera, { care: true })).toBeGreaterThan(0.1);
    // antibiotics work on bacteria, not on flu, and resistance takes the edge off
    expect(caseFatality(DISEASE.sepsis, { antibiotics: true })).toBeCloseTo(DISEASE.sepsis.cfr * ANTIBIOTIC, 9);
    expect(caseFatality(DISEASE.influenza, { antibiotics: true })).toBe(DISEASE.influenza.cfr);
    expect(caseFatality(DISEASE.sepsis, { antibiotics: true, resistance: 0.5 })).toBeGreaterThan(caseFatality(DISEASE.sepsis, { antibiotics: true }));
    for (const d of DISEASES) { expect(d.cfr).toBeGreaterThan(0); expect(d.cfr).toBeLessThan(1); expect(d.days[1]).toBeGreaterThanOrEqual(d.days[0]); }
  });
});

describe("v0.26 in the colony", () => {
  function setup(seed = 4) {
    const g = new Game(freshState(), rng(seed));
    const c = new Colony(g, seed);
    for (const t of ["fire", "language", "stone_tools", "pottery", "kilns", "masonry", "farming", "herbal_medicine"]) g.s.techs[t] = 1;
    g.techVersion++;
    Object.assign(g.s.r, { food: 1300, wood: 2000, stones: 2000, bricks: 500, fiber: 300 });
    g.s.builds.house = 10; g.s.level = 10; c.earth.syncUnits();
    return { g, c, w: c.earth };
  }
  const run = (s: ReturnType<typeof setup>, n: number) => { for (let t = 0; t < n; t++) { s.g.s.r.food = 1300; s.c.tick(1); } };

  it("a doctor at a clinic takes patients in, up to six each", () => {
    const s = setup(), { w } = s;
    expect(w.autoPlace("clinic")).toBeTruthy();
    const cl = placed(w, "clinic");
    const doc = w.workers[0];
    w.assignTo(doc, cl, "doctor");
    for (let t = 0; t < 120 && doc.state !== "station"; t++) run(s, 1);
    expect(w.careRoom()).toBe(6);
    const pt = w.workers[1];
    expect(w.infect(pt, "dysentery")).toBe(true);
    expect(pt.treated).toBe(true);
    expect(w.careRoom()).toBe(5);
    // no catching the same thing twice at once, and immunity after cholera
    expect(w.infect(pt, "cholera")).toBe(false);
  });

  it("flu spreads person to person, more in a crowd, and leaves people immune", () => {
    const s = setup(), { g, w } = s;
    g.s.builds.house = 0; // everyone crowded into the camp
    w.infect(w.workers[0], "influenza");
    let most = 0;
    for (let t = 0; t < 20 * DAY; t += 60) { run(s, 60); most = Math.max(most, w.units.filter((u) => u.disease === "influenza").length); }
    const caught = w.units.filter((u) => u.immune?.influenza).length;
    expect(most).toBeGreaterThan(1);
    expect(caught).toBeGreaterThan(2);
    // recovered people don't catch it again this year
    const r = w.units.find((u) => u.immune?.influenza)!;
    expect(w.infect(r, "influenza")).toBe(false);
  });

  it("antisepsis makes wounds far safer: germ theory cuts infections about fivefold", () => {
    const count = (germ: boolean) => {
      const { g, w } = setup(7);
      if (germ) g.s.techs.germ_theory = 1;
      let n = 0;
      for (let i = 0; i < 4000; i++) { const u = w.workers[i % w.workers.length]; u.disease = undefined; u.sick = undefined; (w as unknown as { wounded(u: unknown): void }).wounded(u); if (u.disease === "sepsis") n++; }
      return n;
    };
    const before = count(false), after = count(true);
    expect(before / 4000).toBeGreaterThan(0.15);
    expect(after / 4000).toBeLessThan(0.07);
  });

  it("antibiotics save lives but breed resistance; vaccines give immunity", () => {
    const s = setup(), { g, w } = s;
    g.s.techs.germ_theory = 1; g.s.techs.antibiotics = 1; g.s.techs.vaccines = 1; g.techVersion++;
    g.s.r.medicine = 10;
    let fatal = 0;
    for (let i = 0; i < 300; i++) { const u = w.workers[i % w.workers.length]; u.disease = undefined; u.sick = undefined; u.fatal = undefined; w.infect(u, "sepsis"); if (u.fatal) fatal++; }
    expect(g.s.resistance!).toBeGreaterThan(0.3);
    expect(g.s.r.medicine).toBeCloseTo(10 - 300 * DOSE.course, 6);
    // with resistance building up, far fewer died than the 40% untreated
    expect(fatal / 300).toBeLessThan(0.3);
    // resistance fades slowly without use
    const r0 = g.s.resistance!;
    for (const u of w.units) { u.disease = undefined; u.sick = undefined; u.fatal = undefined; }
    run(s, 10 * DAY / 10);
    expect(g.s.resistance!).toBeLessThan(r0);
    expect(g.s.resistance!).toBeGreaterThan(r0 - RESISTANCE.decayPerDay * 2);
    // a doctor with nobody to nurse vaccinates everyone
    w.autoPlace("clinic");
    w.assignTo(w.workers[0], placed(w, "clinic"), "doctor");
    run(s, 600);
    const tetanus = w.units.filter((u) => u.vax?.tetanus !== undefined).length;
    expect(tetanus).toBeGreaterThan(w.units.length / 2);
    expect(w.units.filter((u) => (u.immune?.tetanus ?? 0) > g.s.t).length).toBeGreaterThan(tetanus * 0.8);
  });

  it("keeps a patient's disease through a save", () => {
    const { g, c, w } = setup();
    w.infect(w.workers[1], "tuberculosis");
    const json = JSON.parse(JSON.stringify({ game: g.s, colony: c.serialize() }));
    const g2 = new Game(json.game), c2 = new Colony(g2, json.colony.earth.seed, json.colony);
    const u = c2.earth.units.find((x) => x.id === w.workers[1].id)!;
    expect(u.disease).toBe("tuberculosis");
    expect(u.sick).toBeGreaterThan(0);
  });
});
